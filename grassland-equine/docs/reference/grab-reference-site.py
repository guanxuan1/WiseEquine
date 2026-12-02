# -*- coding: utf-8 -*-
"""抓取参考站点的设计规格：计算样式、设计变量、动效时序、三断点截图。

产出：
  site/            三断点截图
  styles.json      全站元素计算样式
  tokens.json      颜色/字号/间距梯度 + 字体族
  anim.json        CSS 动画/过渡的实际关键帧与时序
  spec.md          人工可读的规格摘要
"""
import json, os, sys, io, re, asyncio

sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', line_buffering=True)
from playwright.async_api import async_playwright

URL = 'https://landonorris.com/'
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, 'site')
os.makedirs(OUT, exist_ok=True)

STYLE_KEYS = ['display','position','width','height','margin','padding','color',
              'background-color','background-image','font-family','font-size',
              'font-weight','line-height','letter-spacing','text-transform',
              'border-radius','border','border-bottom','box-shadow','gap',
              'grid-template-columns','flex-direction','justify-content',
              'align-items','transition','animation','transform','opacity','z-index']

EXTRACT_JS = """
(keys) => {
  const out = [];
  const els = [...document.querySelectorAll('body *')].slice(0, 900);
  for (const el of els) {
    const cs = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    const style = {};
    for (const k of keys) {
      const v = cs.getPropertyValue(k);
      if (v && v !== 'none' && v !== 'normal' && v !== 'auto' && v !== '0px')
        style[k] = v.trim();
    }
    const txt = (el.textContent || '').trim();
    out.push({
      tag: el.tagName,
      cls: (typeof el.className === 'string' ? el.className : '').slice(0, 90),
      text: txt.slice(0, 60),
      box: {x: Math.round(r.x), y: Math.round(r.y),
            w: Math.round(r.width), h: Math.round(r.height)},
      style
    });
  }
  return out;
}
"""

TOKEN_JS = """
() => {
  const colors = {}, fonts = {}, sizes = {}, spaces = {}, radii = {}, shadows = {};
  const bump = (o, k) => { if (k) o[k] = (o[k] || 0) + 1; };
  const sheets = [...document.styleSheets];
  let ruleText = '';
  for (const s of sheets) {
    try { for (const r of s.cssRules) ruleText += r.cssText + '\\n'; } catch(e) {}
  }
  for (const m of ruleText.matchAll(/#[0-9a-fA-F]{3,8}\\b/g)) bump(colors, m[0].toLowerCase());
  for (const m of ruleText.matchAll(/rgba?\\([^)]+\\)/g)) bump(colors, m[0].toLowerCase());
  for (const m of ruleText.matchAll(/font-family:\\s*([^;}]+)/gi)) bump(fonts, m[1].trim());
  for (const m of ruleText.matchAll(/font-size:\\s*([^;}]+)/gi)) bump(sizes, m[1].trim());
  for (const m of ruleText.matchAll(/(?:margin|padding)[^;}]*?(-?\\d+(?:\\.\\d+)?(?:px|rem|em))/gi)) bump(spaces, m[1]);
  for (const m of ruleText.matchAll(/border-radius:\\s*([^;}]+)/gi)) bump(radii, m[1].trim());
  for (const m of ruleText.matchAll(/box-shadow:\\s*([^;}]+)/gi)) bump(shadows, m[1].trim().slice(0,80));
  // 计算样式里的实际字体（更准）
  const usedFonts = {}, usedSizes = {}, usedColors = {}, usedRadii = {};
  for (const el of [...document.querySelectorAll('body *')].slice(0, 900)) {
    const cs = getComputedStyle(el);
    bump(usedFonts, cs.fontFamily);
    bump(usedSizes, cs.fontSize);
    bump(usedColors, cs.color);
    bump(usedRadii, cs.borderRadius);
  }
  const top = (o, n) => Object.entries(o).sort((a,b)=>b[1]-a[1]).slice(0, n || 30);
  return {
    colors: top(colors), fonts: top(fonts), sizes: top(sizes),
    spaces: top(spaces, 24), radii: top(radii, 12), shadows: top(shadows, 12),
    usedFonts: top(usedFonts, 12), usedSizes: top(usedSizes, 24),
    usedColors: top(usedColors, 30), usedRadii: top(usedRadii, 12)
  };
}
"""

ANIM_JS = """
() => {
  const anims = [];
  for (const a of document.getAnimations()) {
    const t = a.effect && a.effect.target;
    if (!t) continue;
    let kf = [];
    try { kf = a.effect.getKeyframes().map(k => ({
      offset: k.offset,
      easing: k.easing,
      props: Object.fromEntries(
        ['opacity','transform','letterSpacing','filter','clipPath','backgroundColor',
         'color','borderColor','height','width','translate','scale']
          .filter(p => k[p] !== undefined)
          .map(p => [p, k[p]])
      )
    })); } catch(e) {}
    let timing = {};
    try {
      const tm = a.effect.getTiming();
      timing = {duration: tm.duration, delay: tm.delay, easing: tm.easing,
                iterations: tm.iterations, fill: tm.fill};
    } catch(e) {}
    anims.push({
      target: (typeof t.className === 'string' ? t.className : '').slice(0,80)
              || t.tagName,
      type: a.constructor.name,
      timing, keyframes: kf
    });
  }
  // CSS 里的 transition / animation 声明
  const decls = [];
  for (const s of [...document.styleSheets]) {
    try {
      for (const r of s.cssRules) {
        if (!r.style) continue;
        const tr = r.style.transition, an = r.style.animation;
        if (tr || an) decls.push({
          selector: (r.selectorText || '').slice(0, 90),
          transition: tr || null, animation: an || null,
          timingFunction: r.style.timingFunction || null
        });
      }
    } catch(e) {}
  }
  return {animations: anims, declarations: decls};
}
"""

BREAKPOINTS = [('pc', 1440, 900), ('pad', 834, 1112), ('mobile', 390, 844)]


async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        errors = []
        for name, w, h in BREAKPOINTS:
            ctx = await browser.new_context(viewport={'width': w, 'height': h},
                                          device_scale_factor=1)
            page = await ctx.new_page()
            page.on('pageerror', lambda e: errors.append(str(e)))
            await page.goto(URL, wait_until='networkidle', timeout=60000)
            await page.wait_for_timeout(2500)
            # 触发懒加载 / 滚动进场
            await page.evaluate("""async () => {
                const H = document.body.scrollHeight;
                for (let y = 0; y < H; y += 400) {
                    window.scrollTo(0, y);
                    await new Promise(r => setTimeout(r, 60));
                }
                window.scrollTo(0, 0);
                await new Promise(r => setTimeout(r, 600));
            }""")
            await page.wait_for_timeout(1200)
            await page.screenshot(path=os.path.join(OUT, '%s.png' % name),
                                full_page=True)
            if name == 'pc':
                styles = await page.evaluate(EXTRACT_JS, STYLE_KEYS)
                tokens = await page.evaluate(TOKEN_JS)
                anims = await page.evaluate(ANIM_JS)
                # 悬停态截图（首屏主要可交互元素）
                try:
                    await page.hover('h1, h2')
                    await page.wait_for_timeout(800)
                    await page.screenshot(path=os.path.join(OUT, 'pc_hover.png'),
                                        full_page=False)
                except Exception as e:
                    errors.append('hover: %s' % e)
                # 首屏裁切
                await page.screenshot(path=os.path.join(OUT, 'pc_fold.png'),
                                    full_page=False)
            await ctx.close()
        await browser.close()

    json.dump(styles, open(os.path.join(OUT, '..', 'styles.json'), 'w',
                            encoding='utf-8'), ensure_ascii=False, indent=1)
    json.dump(tokens, open(os.path.join(OUT, '..', 'tokens.json'), 'w',
                           encoding='utf-8'), ensure_ascii=False, indent=1)
    json.dump(anims, open(os.path.join(OUT, '..', 'anim.json'), 'w',
                          encoding='utf-8'), ensure_ascii=False, indent=1)
    print('元素数:', len(styles))
    print('动画数:', len(anims['animations']), '| CSS声明:', len(anims['declarations']))
    print('截图:', os.listdir(OUT))
    if errors:
        print('页面错误:', errors[:5])

asyncio.run(main())
