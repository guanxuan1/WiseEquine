"""准备跑姿演示用的影片与海报。

源文件（放在 scripts/assets/）：
    gait-loop-source.mp4  → gait-loop.mp4       跑姿演示循环片
    gait-side-source.png  → gait-poster.webp    影片首帧的封面
    gait-rear-source.png  → gait-rear.webp      正后方机位的说明图

为什么要重封装：
    门户里的循环影片一律静音内联播放，片源不该带声音。源片带一条 AAC 音轨，
    而音视频样点在同一个 mdat 里交错存放（视频 124 样点、声音 163 样点，
    两者穿插），所以不能只删掉 moov 里的音轨 —— 那样只是把声音留在文件里当死字节。
    这里把视频样点按顺序抽出来重新连续排布，只写视频轨，再改写 stco 的块偏移。
    样点内容一个字节都没动，所以画面无损、音轨消失、文件小 88 KB。

为什么海报要单独存一份：
    影片首帧就是侧拍这张图。浏览器要先拿到首帧才画画面，另存一份小图当 poster，
    可以让影片还在加载时先有一张可读的静帧。

输出：
    gait-loop.mp4       只有视频轨，H.264，1152×768，5.17 秒，124 帧
    gait-poster.webp    1536×1024 的封面（侧拍）
    gait-rear.webp      1536×1024 的正后方机位说明图
"""

import struct
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
ASSETS = ROOT / "scripts" / "assets"
MEDIA = ROOT / "frontend" / "public" / "media"

CONTAINERS = ("moov", "trak", "mdia", "minf", "stbl")

# mvhd 里 next_track_ID 的位置。full box 的 version 与 flags 各占前面的字节。
MVHD_NEXT_TRACK_ID = {0: 96, 1: 108}


def read_box(buf: bytes, offset: int) -> tuple[str, int, int]:
    """返回 (类型, 内容起点, 内容终点)。size 为 0 或 1 的长盒按实际长度处理。"""
    size = struct.unpack(">I", buf[offset:offset + 4])[0]
    kind = buf[offset + 4:offset + 8].decode("latin1", errors="replace")
    header = 8
    if size == 1:
        size = struct.unpack(">Q", buf[offset + 8:offset + 16])[0]
        header = 16
    if size == 0:
        size = len(buf) - offset
    return kind, offset + header, offset + size


def children(buf: bytes, start: int, end: int):
    offset = start
    while offset < end - 8:
        kind, body, stop = read_box(buf, offset)
        yield kind, offset, body, stop
        offset = stop


def find_boxes(buf: bytes, start: int, end: int, want: str):
    for kind, offset, body, stop in children(buf, start, end):
        if kind == want:
            yield offset, body, stop
        if kind in CONTAINERS:
            yield from find_boxes(buf, body, stop, want)


def handler_of(buf: bytes, trak_start: int, trak_end: int) -> str:
    """取一条 trak 的轨道类型：vide / soun。"""
    for kind, _off, body, stop in children(buf, trak_start + 8, trak_end):
        if kind != "mdia":
            continue
        for sub, _o, sbody, sstop in children(buf, body, stop):
            if sub == "hdlr":
                return buf[sbody + 8:sbody + 12].decode("latin1", errors="replace")
    return ""


def sample_sizes(buf: bytes, stsz_body: int) -> list[int]:
    """stsz：version/flags(4) → sample_size(4) → sample_count(4) → 表。"""
    count = struct.unpack(">I", buf[stsz_body + 8:stsz_body + 12])[0]
    fixed = struct.unpack(">I", buf[stsz_body + 4:stsz_body + 8])[0]
    if fixed:
        return [fixed] * count
    return [
        struct.unpack(">I", buf[stsz_body + 12 + i * 4:stsz_body + 16 + i * 4])[0]
        for i in range(count)
    ]


def chunk_map(buf: bytes, stsc_body: int) -> list[tuple[int, int]]:
    """stsc：version/flags(4) → entry_count(4) → 条目(首个块序号, 每块样点数)。"""
    count = struct.unpack(">I", buf[stsc_body + 4:stsc_body + 8])[0]
    out = []
    for i in range(count):
        base = stsc_body + 8 + i * 12
        out.append((
            struct.unpack(">I", buf[base:base + 4])[0],
            struct.unpack(">I", buf[base + 4:base + 8])[0],
        ))
    return out


def chunk_offsets(buf: bytes, stco_body: int) -> list[int]:
    """stco：version/flags(4) → entry_count(4) → 表。"""
    count = struct.unpack(">I", buf[stco_body + 4:stco_body + 8])[0]
    return [
        struct.unpack(">I", buf[stco_body + 8 + i * 4:stco_body + 12 + i * 4])[0]
        for i in range(count)
    ]


def build_stco(offsets: list[int]) -> bytes:
    payload = struct.pack(">I", 0) + struct.pack(">I", len(offsets))
    for offset in offsets:
        payload += struct.pack(">I", offset)
    return struct.pack(">I", len(payload) + 8) + b"stco" + payload


def sample_offsets(mapping: list[tuple[int, int]], offsets: list[int],
                   sizes: list[int]) -> list[int]:
    """把「块 → 样点」的映射展开成每个样点的文件偏移。

    同一个块里的样点是连续存放的，但每个样点长度不同，所以块内偏移要按
    已用字节累加，不能用「第几个样点」直接当偏移。
    """
    out: list[int] = []
    index = 0
    sample = 0
    for chunk, offset in enumerate(offsets):
        while index + 1 < len(mapping) and mapping[index + 1][0] <= chunk + 1:
            index += 1
        cursor = offset
        for _ in range(mapping[index][1]):
            if sample >= len(sizes):
                break
            out.append(cursor)
            cursor += sizes[sample]
            sample += 1
    return out


def patch_mvhd(buf: bytes, offset: int, body: int, stop: int) -> bytes:
    """删掉音轨后，把 next_track_ID 指回视频轨（track id 1）。"""
    version = buf[body]
    position = MVHD_NEXT_TRACK_ID.get(version)
    if position is None or body + position + 4 > stop:
        return buf[offset:stop]
    patched = bytearray(buf[body:stop])
    patched[position:position + 4] = struct.pack(">I", 1)
    return buf[offset:offset + 4] + b"mvhd" + bytes(patched)


def rebuild_moov(buf: bytes, moov_body: int, moov_end: int,
                 new_offsets: list[int], offset_base: int = 0) -> bytes:
    """重建 moov：去掉音轨，把视频的 stco 改成新的块偏移。

    offset_base 是文件里 mdat 数据区之前的字节数。抽出来的样点是相对
    mdat 数据区排布的，而 stco 记的是文件的绝对位置，所以要加上这一段，
    否则播放器会去 moov 里取像素，画面全黑。
    """
    kept = bytearray()
    for kind, offset, body, stop in children(buf, moov_body, moov_end):
        if kind == "mvhd":
            kept += patch_mvhd(buf, offset, body, stop)
            continue
        if kind != "trak":
            kept += buf[offset:stop]
            continue
        if handler_of(buf, offset, stop) == "soun":
            continue

        # 视频轨：只换掉 stco，其余原样保留。
        track = bytearray()
        for sub, sub_off, sub_body, sub_stop in children(buf, body, stop):
            if sub != "mdia":
                track += buf[sub_off:sub_stop]
                continue
            media = bytearray()
            for msub, m_off, m_body, m_stop in children(buf, sub_body, sub_stop):
                if msub != "minf":
                    media += buf[m_off:m_stop]
                    continue
                minf = bytearray()
                for isub, i_off, i_body, i_stop in children(buf, m_body, m_stop):
                    if isub != "stbl":
                        minf += buf[i_off:i_stop]
                        continue
                    stbl = bytearray()
                    for tsub, t_off, _t_body, t_stop in children(buf, i_body, i_stop):
                        if tsub == "stco":
                            stbl += build_stco([o + offset_base for o in new_offsets])
                        else:
                            stbl += buf[t_off:t_stop]
                    minf += struct.pack(">I", len(stbl) + 8) + b"stbl" + stbl
                media += struct.pack(">I", len(minf) + 8) + b"minf" + minf
            track += struct.pack(">I", len(media) + 8) + b"mdia" + media
        kept += struct.pack(">I", len(track) + 8) + b"trak" + track
    return struct.pack(">I", len(kept) + 8) + b"moov" + kept


def main() -> None:
    source = (ASSETS / "gait-loop-source.mp4").read_bytes()

    top = list(children(source, 0, len(source)))
    moov = next(item for item in top if item[0] == "moov")

    video_trak = None
    for kind, offset, body, stop in children(source, moov[2], moov[3]):
        if kind == "trak" and handler_of(source, offset, stop) == "vide":
            video_trak = (offset, body, stop)
            break
    if video_trak is None:
        raise SystemExit("源片里没有找到视频轨")

    stsz = next(find_boxes(source, video_trak[1], video_trak[2], "stsz"))
    stsc = next(find_boxes(source, video_trak[1], video_trak[2], "stsc"))
    stco = next(find_boxes(source, video_trak[1], video_trak[2], "stco"))

    sizes = sample_sizes(source, stsz[1])
    mapping = chunk_map(source, stsc[1])
    offsets = chunk_offsets(source, stco[1])
    starts = sample_offsets(mapping, offsets, sizes)
    if len(starts) != len(sizes):
        raise SystemExit(f"样点数量对不上：{len(starts)} vs {len(sizes)}")

    # 按顺序抽出视频样点，重新连续排布
    payload = bytearray()
    new_starts = []
    for start, size in zip(starts, sizes):
        new_starts.append(len(payload))
        payload += source[start:start + size]

    # 新块偏移：每块的首个样点位置，块内样点数沿用原来的分块方式
    new_offsets = []
    index = 0
    sample = 0
    for chunk in range(len(offsets)):
        while index + 1 < len(mapping) and mapping[index + 1][0] <= chunk + 1:
            index += 1
        count = mapping[index][1]
        if sample >= len(new_starts):
            break
        new_offsets.append(new_starts[sample])
        sample += count

    # 组装：ftyp + moov + free + mdat（moov 在前，便于渐进播放）
    ftyp = next(item for item in top if item[0] == "ftyp")
    ftyp_bytes = source[ftyp[1]:ftyp[3]]
    free_bytes = struct.pack(">I", 8) + b"free"

    # moov 的长度不随块偏移的数值改变（偏移固定 4 字节），所以先算一次长度，
    # 再据此算出 mdat 数据区之前的字节数，最后带着这个偏移量重建一次。
    probe = rebuild_moov(source, moov[2], moov[3], new_offsets)
    base = len(ftyp_bytes) + len(probe) + len(free_bytes) + 8
    moov_bytes = rebuild_moov(source, moov[2], moov[3], new_offsets, base)
    if len(moov_bytes) != len(probe):
        raise SystemExit("moov 长度不一致，无法确定 mdat 偏移")

    out = bytearray()
    out += ftyp_bytes
    out += moov_bytes
    out += free_bytes
    out += struct.pack(">I", len(payload) + 8) + b"mdat" + payload

    target = MEDIA / "gait-loop.mp4"
    target.write_bytes(bytes(out))
    print(f"gait-loop.mp4  {len(out) / 1024:.0f} KB  (源 {len(source) / 1024:.0f} KB)  "
          f"视频样点 {len(sizes)} 个")

    for src_name, out_name in (
        ("gait-side-source.png", "gait-poster.webp"),
        ("gait-rear-source.png", "gait-rear.webp"),
    ):
        image = Image.open(ASSETS / src_name).convert("RGB")
        out_path = MEDIA / out_name
        image.save(out_path, "WEBP", quality=88, method=6)
        print(f"{out_name}  {image.width}x{image.height}  {out_path.stat().st_size / 1024:.0f} KB")


if __name__ == "__main__":
    main()
