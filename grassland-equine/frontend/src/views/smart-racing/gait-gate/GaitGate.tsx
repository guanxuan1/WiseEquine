import { useLayoutEffect, useRef } from 'react'
import { useScrollSequence } from '../../../features/portal/hooks/useScrollSequence'
import './gait-gate.css'

const motionQuery = '(prefers-reduced-motion: no-preference) and (min-height: 38rem) and (min-width: 20rem)'
const clamp01 = (value: number) => Math.max(0, Math.min(1, value))

/**
 * 「跑姿分析」在入口贴住时只做水平收拢，字留在贴顶层里，不跟滚轮上下抖。
 * 贴顶结束后，再沿一条只上升的直线收到马匹卡片页左上角。
 * 减动效或矮屏时直接停在卡片页左上角，入口里仍留着收拢后的大字。
 */
export function GaitParkTitle() {
  const titleRef = useRef<HTMLParagraphElement>(null)

  useLayoutEffect(() => {
    const title = titleRef.current
    const gate = document.getElementById('smart-gait-entry')
    const fan = document.getElementById('smart-gait')
    if (!title || !gate || !fan) return
    const motion = window.matchMedia(motionQuery)
    const word = gate.querySelector<HTMLElement>('.gait-gate__word--a')
    if (!word) return
    // 取到之后另存一份，闭包里不再受空值收窄的局限。
    const anchorWord: HTMLElement = word
    let frame = 0
    let homeX = 0
    let homeY = 0
    let anchorX = 0
    let anchorY = 0
    let anchorReady = false

    function readHome() {
      if (!title || getComputedStyle(title).position === 'fixed') return
      homeX = title.offsetLeft
      homeY = title.offsetTop
    }

    function restInFan() {
      if (!title || !gate) return
      title.style.position = ''
      title.style.top = ''
      title.style.left = ''
      title.style.transform = ''
      title.style.visibility = ''
      title.style.setProperty('--park', '1')
      title.style.setProperty('--meet', '1')
      gate.classList.remove('is-title-traveling')
    }

    function place() {
      frame = 0
      if (!title || !gate || !fan) return
      readHome()
      if (!motion.matches) {
        restInFan()
        anchorReady = false
        return
      }
      const vh = window.innerHeight
      const gateTop = gate.getBoundingClientRect().top
      const fanBox = fan.getBoundingClientRect()
      if (gateTop > vh * 0.2) {
        restInFan()
        anchorReady = false
        return
      }
      const travel = Math.max(1, gate.offsetHeight - vh)
      const meet = clamp01(-gateTop / travel / 0.78)
      const park = clamp01(1 - fanBox.top / vh)
      if (fanBox.top >= vh - 1) {
        const box = anchorWord.getBoundingClientRect()
        if (box.width > 0) {
          anchorX = box.left
          anchorY = box.top
          anchorReady = true
        }
      }
      if (park <= 0 || park >= 0.999 || !anchorReady) {
        restInFan()
        if (park <= 0) title.style.visibility = 'hidden'
        return
      }
      gate.classList.add('is-title-traveling')
      title.style.visibility = ''
      title.style.position = 'fixed'
      title.style.top = '0px'
      title.style.left = '0px'
      title.style.setProperty('--park', park.toFixed(4))
      title.style.setProperty('--meet', '1')
      const x = anchorX + (fanBox.left + homeX - anchorX) * park
      const y = anchorY + (homeY - anchorY) * park
      title.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(place)
    }
    function onResize() {
      if (!title) return
      title.style.position = ''
      title.style.top = ''
      title.style.left = ''
      anchorReady = false
      schedule()
    }
    schedule()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', onResize)
    motion.addEventListener('change', schedule)
    return () => {
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', onResize)
      motion.removeEventListener('change', schedule)
      if (frame) cancelAnimationFrame(frame)
      gate.classList.remove('is-title-traveling')
    }
  }, [])

  return <p className="gait-park" ref={titleRef} aria-hidden="true">
    <span className="gait-park__a">
      <span className="gait-gate__script" lang="en">AI</span>
      跑姿
    </span>
    <span className="gait-park__b">分析</span>
  </p>
}

/**
 * 赛事概况下方的 AI 跑姿入口。
 * 构图取自 landonorris.com 的 ON TRACK / OFF TRACK。
 * 整屏贴住，滚轮把两侧影像和标题从画面两边收到中间。
 * 两列都停在本页，进入下面的跑姿分析，不进数字育种。
 * 两侧是抠去背景的场景马，左边白马朝右，右边栗马朝左。读数不是实测传感。
 */
export function GaitGate() {
  const { trackRef } = useScrollSequence(1)
  return <section className="gait-gate" id="smart-gait-entry" ref={trackRef} tabIndex={-1} aria-labelledby="smart-gait-entry-title">
    <div className="gait-gate__pin">
    <svg className="gait-gate__lines" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="1.35">
        <path d="M-80 150C160 40 420 230 700 130C980 30 1260 190 1700 80" />
        <path d="M-100 280C180 160 460 370 760 250C1040 140 1320 320 1720 210" />
        <path d="M-60 430C220 310 520 530 820 400C1100 280 1360 480 1740 360" />
        <path d="M-80 590C240 470 540 690 860 550C1140 420 1400 640 1760 510" />
        <path d="M-40 740C260 630 560 860 900 710C1200 580 1460 800 1760 680" />
        <path d="M120 20C280 160 210 340 390 490C560 630 470 790 690 900" />
        <path d="M980 -20C1160 130 1070 330 1270 480C1460 630 1360 800 1600 920" />
        <path d="M210 70c90-80 210-30 200 70-12 110-150 140-230 50-55-60-60-80 30-120z" />
        <path d="M1180 90c110-70 240-10 220 90-18 100-160 130-250 40-60-55-70-90 30-130z" />
      </g>
    </svg>

    <div className="gait-gate__photos">
      <figure className="gait-gate__shot gait-gate__shot--face-right">
        <img
          src="/media/gate-horse-face-right.webp"
          alt=""
          width="1722"
          height="1280"
          decoding="async"
          draggable={false}
        />
      </figure>
      <figure className="gait-gate__shot gait-gate__shot--face-left">
        <img
          src="/media/gate-horse-face-left.webp?v=2"
          alt=""
          width="1025"
          height="880"
          decoding="async"
          draggable={false}
        />
      </figure>
    </div>

    <h2 id="smart-gait-entry-title" className="gait-gate__heading">AI 跑姿分析</h2>

    <div className="gait-gate__stage">
      <p className="gait-gate__word gait-gate__word--a" aria-hidden="true">
        <span className="gait-gate__script" lang="en">AI</span>
        跑姿
      </p>
      <p className="gait-gate__col gait-gate__col--a">
        点开一匹马，<br />看它这一程怎么落蹄。
      </p>

      <p className="gait-gate__word gait-gate__word--b" aria-hidden="true">分析</p>
      <p className="gait-gate__col gait-gate__col--b">
        顺着这一场的名次，<br />看拍数和支撑。
      </p>

      <a className="gait-gate__go" href="#smart-gait">
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path d="M8 3.1v8.3M4.3 8.1 8 11.9l3.7-3.8" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <span className="sr-only">进入下方的跑姿分析</span>
      </a>

      <p className="gait-gate__note">
        读数按落蹄节奏生成，不是实测传感记录。两侧是从场景影像里抠出的马，不对应某一匹参赛马。
      </p>
    </div>
    </div>
  </section>
}
