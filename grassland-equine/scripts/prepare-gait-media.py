"""准备跑姿演示用的影片与海报。

源文件（放在 scripts/assets/）：
    gait-loop-source.mp4  → gait-loop.mp4       跑姿演示循环片
    gait-side-source.png  → gait-poster.webp    影片首帧的封面
    gait-rear-source.png  → gait-rear.webp      正后方机位的说明图

上下裁切：
    片源四角带有「AI生成」水印。按与骨架同一比例裁掉上下边，
    再静音重编码。裁切量须与 prepare-gait-track.py 保持一致，
    否则骨架会与画面错位。

输出：
    gait-loop.mp4       只有视频轨，H.264，1152×624，5.17 秒，124 帧
    gait-poster.webp    1536×832 的封面（侧拍）
    gait-rear.webp      1536×832 的正后方机位说明图
"""

import shutil
import subprocess
import sys
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
ASSETS = ROOT / "scripts" / "assets"
MEDIA = ROOT / "frontend" / "public" / "media"

# 相对 1152×768 源片。海报按 1536×1024（4/3）换算同一比例。
# 须与 prepare-gait-track.py 中的 CROP_TOP / CROP_BOTTOM 同步。
SOURCE_WIDTH = 1152
SOURCE_HEIGHT = 768
CROP_TOP = 56
CROP_BOTTOM = 88
POSTER_WIDTH = 1536
POSTER_HEIGHT = 1024


def poster_crop() -> tuple[int, int, int]:
    """返回海报裁切后的 (top, bottom, height)。"""
    top = round(CROP_TOP * POSTER_HEIGHT / SOURCE_HEIGHT)
    bottom = round(CROP_BOTTOM * POSTER_HEIGHT / SOURCE_HEIGHT)
    return top, bottom, POSTER_HEIGHT - top - bottom


def require_ffmpeg() -> str:
    path = shutil.which("ffmpeg")
    if not path:
        raise SystemExit("需要 ffmpeg：请先安装后再运行本脚本")
    return path


def encode_loop(ffmpeg: str) -> None:
    source = ASSETS / "gait-loop-source.mp4"
    target = MEDIA / "gait-loop.mp4"
    height = SOURCE_HEIGHT - CROP_TOP - CROP_BOTTOM
    if height % 2:
        raise SystemExit(f"裁切后高度须为偶数，当前 {height}")
    filter_graph = f"crop={SOURCE_WIDTH}:{height}:0:{CROP_TOP}"
    command = [
        ffmpeg, "-y",
        "-i", str(source),
        "-vf", filter_graph,
        "-an",
        "-c:v", "libx264",
        "-pix_fmt", "yuv420p",
        "-crf", "18",
        "-preset", "slow",
        "-movflags", "+faststart",
        "-map_metadata", "-1",
        "-metadata:s:v:0", "handler_name=VideoHandler",
        str(target),
    ]
    result = subprocess.run(command, capture_output=True, text=True)
    if result.returncode != 0:
        sys.stderr.write(result.stderr)
        raise SystemExit("ffmpeg 编码失败")
    print(
        f"gait-loop.mp4  {target.stat().st_size / 1024:.0f} KB  "
        f"{SOURCE_WIDTH}×{height}  crop top={CROP_TOP} bottom={CROP_BOTTOM}"
    )


def write_stills() -> None:
    top, bottom, height = poster_crop()
    for src_name, out_name in (
        ("gait-side-source.png", "gait-poster.webp"),
        ("gait-rear-source.png", "gait-rear.webp"),
    ):
        image = Image.open(ASSETS / src_name).convert("RGB")
        if image.size != (POSTER_WIDTH, POSTER_HEIGHT):
            raise SystemExit(f"{src_name} 尺寸应为 {POSTER_WIDTH}×{POSTER_HEIGHT}，实际 {image.size}")
        cropped = image.crop((0, top, POSTER_WIDTH, POSTER_HEIGHT - bottom))
        out_path = MEDIA / out_name
        cropped.save(out_path, "WEBP", quality=88, method=6)
        print(f"{out_name}  {cropped.width}x{cropped.height}  {out_path.stat().st_size / 1024:.0f} KB")


def main() -> None:
    ffmpeg = require_ffmpeg()
    encode_loop(ffmpeg)
    write_stills()


if __name__ == "__main__":
    main()
