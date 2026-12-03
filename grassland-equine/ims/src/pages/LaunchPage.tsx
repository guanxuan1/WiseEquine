const systems = [
  {
    href: '/system/?hall=opc',
    hall: '太阳花马基因星图',
    subtitle: '白音锡勒耐力选育',
    desc: '在册太阳花马与耐力、印记、祖源对照。点开看个体档案，不把演示数字当成育种值。',
    tags: ['太阳花马', '花形印记', '一万米'],
  },
  {
    href: '/system/?hall=training',
    hall: '太阳花马繁育厅',
    subtitle: '种公马吉祥如意',
    desc: '对照种公马与母马的已录入资料。公开记录中的种公马是吉祥如意。',
    tags: ['吉祥如意', '种公马', '母马'],
  },
  {
    href: '/command/',
    hall: '白音锡勒牧场',
    subtitle: '牧场三维演示',
    desc: '牧场场景演示。太阳花马的档案与选配在前两处。',
    tags: ['白音锡勒', '牧场', '演示'],
  },
] as const

export function LaunchPage() {
  return (
    <div className="relative h-full overflow-hidden bg-[#11160f] text-[#f6f5e9]">
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 80% 60% at 50% -10%, rgba(220, 240, 157, 0.16), transparent 55%), radial-gradient(ellipse 50% 40% at 80% 90%, rgba(87, 99, 67, 0.28), transparent 50%), linear-gradient(180deg, #11160f 0%, #222c1f 100%)',
        }}
      />
      <div
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            'radial-gradient(1px 1px at 12% 22%, rgba(255,255,255,0.45) 50%, transparent 51%), radial-gradient(1px 1px at 38% 68%, rgba(255,255,255,0.28) 50%, transparent 51%), radial-gradient(1px 1px at 71% 18%, rgba(255,255,255,0.35) 50%, transparent 51%), radial-gradient(1px 1px at 86% 54%, rgba(255,255,255,0.22) 50%, transparent 51%), radial-gradient(1px 1px at 24% 88%, rgba(255,255,255,0.2) 50%, transparent 51%)',
        }}
      />

      <a
          href="/breeding"
          data-ims-keep="true"
          className="absolute left-6 top-6 z-20 text-[12px] tracking-[0.18em] text-[#c5caba] transition hover:text-[#f6f5e9]"
        >
          ← 返回数字育种
        </a>
        <div className="relative z-10 mx-auto flex h-full w-full max-w-6xl flex-col justify-center px-6 py-10">
        <header className="text-center">
          <p className="text-[11px] tracking-[0.42em] text-[#c5caba]">白音锡勒</p>
          <h1 className="mt-3 text-[26px] font-light tracking-[0.16em] text-white sm:text-[32px]">
            太阳花马智能管理
          </h1>
          <p className="mt-2 text-[12px] tracking-[0.28em] text-white/35">系统启动入口</p>
        </header>

        <div className="mt-10 grid items-stretch gap-4 md:grid-cols-3">
          {systems.map((sys) => (
            <a
              key={sys.href}
              href={sys.href}
              className="group flex min-h-[300px] flex-col rounded-[14px] border border-[#576343]/40 bg-[#fbfbf6] px-6 py-6 text-[#24291d] transition hover:border-[#222c1f]"
            >
              <p className="text-[12px] tracking-[0.16em] text-[#576343]">{sys.subtitle}</p>
              <h2 className="mt-3 text-[1.55rem] leading-snug font-bold tracking-normal">{sys.hall}</h2>
              <p className="mt-3 text-[14px] leading-7 text-[#576343]">{sys.desc}</p>
              <div className="mt-auto flex flex-wrap gap-2 pt-6">
                {sys.tags.map((tag) => (
                  <span key={tag} className="rounded-lg bg-[#e9e7d9] px-2.5 py-1 text-[12px] text-[#24291d]">
                    {tag}
                  </span>
                ))}
              </div>
              <p className="mt-5 text-[14px] font-bold text-[#222c1f]">进入</p>
            </a>
          ))}
        </div>
      </div>
    </div>
  )
}
