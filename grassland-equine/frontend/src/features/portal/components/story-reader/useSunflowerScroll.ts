import { useEffect } from 'react'
import { glideScroll } from '../../../../components/scroll/glide-scroll'

/**
 * 太阳花马专题的页面滚动。
 *
 * 这一页的滚动由共用层接管，滚轮推动的是一段有惯性的滑动，
 * 与数字育种页是同一套：手停之后页面还会继续走完剩下的一小段。
 *
 * 这一页自己的规则只有一条：开场舞台的触摸显影锁定期间不接管滚轮，
 * 那一段由舞台自己处理指针轨迹。目录窗口与问答手机里的内容各自能滚，
 * 滚到边之后交回页面继续滚，由共用层按容器余量判断。
 */
export function useSunflowerScroll(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return
    const stage = document.querySelector<HTMLElement>('.sunflower-stage__stage')
    return glideScroll({
      // 触摸显影锁定时页面不滚，指针轨迹才不会被页面滚动打断。
      ignore: target => stage?.classList.contains('is-locked') === true
        || (target instanceof Element && !!target.closest('.sunflower-stage.is-locked')),
    })
  }, [enabled])
}
