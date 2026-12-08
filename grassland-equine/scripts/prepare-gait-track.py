"""把逐帧关键点数据转成 TypeScript 模块。

源文件（放在 scripts/assets/）：
    track_data_v2.json  18 个节点 × 124 帧的坐标，已映射到源画幅 1536 × 1024

输出：
    frontend/src/features/breeding/gait/gait-track.ts

上下裁切：
    与 prepare-gait-media.py 同步裁掉上下水印带，把 y 平移到新 viewBox。
    源 JSON 仍保留完整 1536 × 1024 标定，裁切只在生成时发生。

为什么要转成模块而不是放进 public/：
    这份坐标是骨架叠加的动画数据，要随构建打包进 JS。
    放进 public/ 会变成一次额外的运行时请求，而它是页面的一部分，不该单独取。

为什么要压缩成扁平数组：
    每个节点存成 [x0, y0, x1, y1, …] 的扁平数字数组，比嵌套数组小一半，
    读取时再按索引取坐标。

坐标的性质（写在这里，免得下游误当成实测）：
    这是人工精读的 25 个锚帧，加上过锚点的周期样条插值出来的 124 帧连续轨迹，
    末段 6 帧按相位过渡闭合。**不是逐帧运动捕捉。**
"""

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ASSETS = ROOT / "scripts" / "assets"
TARGET = ROOT / "frontend" / "src" / "features" / "breeding" / "gait" / "gait-track.ts"

# 相对源标定 1536×1024。须与 prepare-gait-media.py 的影片裁切比例一致
# （影片 56/88 @ 768 → 海报/轨迹 75/117 @ 1024）。
CROP_TOP = 75
CROP_BOTTOM = 117
SOURCE_HEIGHT = 1024

# 节点顺序固定，输出与读取都用这一份。
NODES = [
    "tail", "hip", "back", "shoulder", "neck", "head",
    "LF0", "LF1", "LF2", "RF0", "RF1", "RF2",
    "LH0", "LH1", "LH2", "RH0", "RH1", "RH2",
]

# 骨线连接关系。
LINKS = [
    ("hip", "back"), ("back", "shoulder"), ("shoulder", "neck"), ("neck", "head"),
    ("hip", "tail"),
    ("shoulder", "LF0"), ("LF0", "LF1"), ("LF1", "LF2"),
    ("shoulder", "RF0"), ("RF0", "RF1"), ("RF1", "RF2"),
    ("hip", "LH0"), ("LH0", "LH1"), ("LH1", "LH2"),
    ("hip", "RH0"), ("RH0", "RH1"), ("RH1", "RH2"),
]

# 需要标注文字的节点，以及文字相对锚点的偏移。
LABELS = {
    "hip": ("髋 / 臀", -30, -27),
    "shoulder": ("肩", -25, 35),
    "head": ("头颈", -30, -20),
    "LF0": ("肘 / 腕", 20, -15),
    "LF2": ("前蹄（近侧）", 7, 30),
    "RF2": ("前蹄（远侧）", -106, -14),
    "LH0": ("后膝", -60, -5),
    "LH2": ("后蹄（近侧）", 12, 32),
    "RH2": ("后蹄（远侧）", -103, 26),
}

VIEWBOX_WIDTH = 1536
VIEWBOX_HEIGHT = SOURCE_HEIGHT - CROP_TOP - CROP_BOTTOM


def flatten(points: list[list[int]]) -> list[int]:
    out: list[int] = []
    for point in points:
        out.append(point[0])
        out.append(point[1] - CROP_TOP)
    return out


def wrap(values: list[int], width: int = 96) -> str:
    """把数字按固定宽度折行输出，保持文件可读。"""
    lines = []
    for index in range(0, len(values), width):
        chunk = values[index:index + width]
        lines.append("  " + ", ".join(str(v) for v in chunk))
    return ",\n".join(lines)


def main() -> None:
    source = json.loads((ASSETS / "track_data_v2.json").read_text(encoding="utf-8"))

    missing = [node for node in NODES if node not in source]
    if missing:
        raise SystemExit(f"源数据缺少节点：{missing}")
    extra = [node for node in source if node not in NODES]
    if extra:
        raise SystemExit(f"源数据有未登记的节点：{extra}")

    frames = {node: len(source[node]) for node in NODES}
    if len(set(frames.values())) != 1:
        raise SystemExit(f"各节点帧数不一致：{frames}")
    frame_count = frames[NODES[0]]

    body = [
        "/**",
        " * 逐帧姿态关键点轨迹。",
        " *",
        f" * 18 个节点 × 124 帧，坐标按裁切后的 {VIEWBOX_WIDTH} × {VIEWBOX_HEIGHT} 基准图标定。",
        f" * 源标定 1536 × 1024，生成时裁掉上 {CROP_TOP}、下 {CROP_BOTTOM}，与影片同一画幅。",
        " * 影片同样是 124 帧，所以骨架能逐帧对到画面上。",
        " *",
        " * **数据性质**：这是人工精读的 25 个锚帧，加上过锚点的周期样条插值出来的",
        " * 124 帧连续轨迹，末段 6 帧按相位过渡闭合。**不是逐帧运动捕捉，",
        " * 也不是某一匹参赛马的实测记录**，是通用步态形态的演示。",
        " *",
        " * 这个文件由 `scripts/prepare-gait-track.py` 从源数据生成，不要手改。",
        " */",
        "",
        "/** 关键点节点的名称。 */",
        "export type TrackNode =",
    ]
    for node in NODES:
        body.append(f"  | '{node}'")
    body += [
        "",
        "/** 轨迹的总帧数，与影片的帧数一致。 */",
        f"export const TRACK_N = {frame_count}",
        "",
        "/** 坐标基准画幅。骨架的 viewBox 必须用这一组值，改了就会与影片错位。 */",
        "export const TRACK_VIEWBOX = {",
        f"  width: {VIEWBOX_WIDTH},",
        f"  height: {VIEWBOX_HEIGHT},",
        "} as const",
        "",
        "/**",
        " * 每个节点的逐帧坐标，扁平存成 [x0, y0, x1, y1, …]。",
        " * 帧序与影片一致，第 n 组坐标对应影片的第 n 帧。",
        " */",
        "export const TRACK: Record<TrackNode, readonly number[]> = {",
    ]
    for node in NODES:
        values = flatten(source[node])
        body.append(f"  {node}: [")
        body.append(wrap(values))
        body.append("  ],")
    body += [
        "}",
        "",
        "/** 骨线连接关系。 */",
        "export const TRACK_LINKS: readonly (readonly [TrackNode, TrackNode])[] = [",
    ]
    for a, b in LINKS:
        body.append(f"  ['{a}', '{b}'],")
    body += [
        "]",
        "",
        "/** 需要标注文字的节点：文字内容与相对锚点的偏移。 */",
        "export const TRACK_LABELS: Partial<Record<TrackNode, { text: string, dx: number, dy: number }>> = {",
    ]
    for node, (text, dx, dy) in LABELS.items():
        body.append(f"  {node}: {{ text: '{text}', dx: {dx}, dy: {dy} }},")
    body += [
        "}",
        "",
        "/** 一个节点在某一相位上的坐标。 */",
        "export interface TrackPoint {",
        "  x: number",
        "  y: number",
        "}",
        "",
        "/**",
        " * 取某个节点在某一相位上的坐标。",
        " *",
        " * 相位是 0–1 的周期位置。关键点按帧对齐，帧与帧之间做线性插值，",
        " * 这样在两帧之间也能取到亚帧位置的姿态，画面与骨架不会脱节。",
        " */",
        "export function trackPoint(node: TrackNode, phase: number): TrackPoint {",
        "  const values = TRACK[node]",
        "  const position = ((phase % 1) + 1) % 1 * TRACK_N",
        "  const first = Math.floor(position) % TRACK_N",
        "  const second = (first + 1) % TRACK_N",
        "  const weight = position - Math.floor(position)",
        "  const base = first * 2",
        "  const next = second * 2",
        "  return {",
        "    x: values[base] + (values[next] - values[base]) * weight,",
        "    y: values[base + 1] + (values[next + 1] - values[base + 1]) * weight,",
        "  }",
        "}",
        "",
    ]

    TARGET.write_text("\n".join(body), encoding="utf-8")
    size = TARGET.stat().st_size / 1024
    print(f"gait-track.ts  {len(NODES)} 个节点 × {frame_count} 帧  {size:.1f} KB")


if __name__ == "__main__":
    main()
