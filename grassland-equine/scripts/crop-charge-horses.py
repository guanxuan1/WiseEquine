"""
准备「双马对冲」开场要用的两张图。

源图（用户提供，放在 scripts/assets/）：
    charge-left.jpg   → 左边那块（马群在右半幅，头朝右 → 向着中缝冲）
    charge-right.jpg  → 右边那块（马群在左半幅，头朝左 → 向着中缝冲）

为什么原样使用、不再裁剪：
    前端面板是「左半屏 / 右半屏」，画面用 object-position 取各自靠中缝的一半，
    再叠加横向平移把马头推向中缝。裁剪反而会切掉马腿，破坏冲势。

输出：
    charge-horse-left.webp   左边那块
    charge-horse-right.webp  右边那块
"""

from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
ASSETS = ROOT / "scripts" / "assets"
MEDIA = ROOT / "frontend" / "public" / "media"

# 源图 → 输出名 → 输出宽度
JOBS = [
    ("charge-left.jpg", "charge-horse-left.webp", 1200),
    ("charge-right.jpg", "charge-horse-right.webp", 1700),
]


def main() -> None:
    for src_name, out_name, width in JOBS:
        src = ASSETS / src_name
        img = Image.open(src).convert("RGB")
        if img.width > width:
            height = max(1, round(img.height * width / img.width))
            img = img.resize((width, height), Image.LANCZOS)
        out = MEDIA / out_name
        img.save(out, "WEBP", quality=88, method=6)
        print(f"{src_name} -> {out_name}  {img.width}x{img.height}")


if __name__ == "__main__":
    main()
