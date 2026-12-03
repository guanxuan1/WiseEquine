const base =
  'pointer-events-auto inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-white/16 bg-black/50 px-3 py-1.5 backdrop-blur-md transition hover:border-white/35 hover:bg-black/70'

/** 整页离开当前系统，卸掉 React / 三维 / 定时器，再回到数字育种模块首页。 */
const moduleHome = '/breeding'

export function stopRunningSystem() {
  window.location.replace(moduleHome)
}

export function BackToEntry() {
  return (
    <a
      href={moduleHome}
      data-ims-keep="true"
      className={base}
      onClick={(e) => {
        e.preventDefault()
        stopRunningSystem()
      }}
    >
      <span className="text-[14px] leading-none text-white/75" aria-hidden>
        ←
      </span>
      <span className="text-[13px] leading-none text-white/92">返回</span>
    </a>
  )
}
