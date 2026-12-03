import { media } from '../../content/home'

/**
 * 问答区的背景照片。
 *
 * 这一节原先是浅纸色的独立区块，改为满幅雪原实景后，
 * 照片压在下半幅，天际线留在画面上缘，标题浮在上方的净空里，
 * 与上一节的影像手记连成同一片环境。
 */
export const sunflowerChatBackdrop = {
  src: media.winterHerd,
  alt: '雪原上散落的马群，远处是低缓的山脊',
  /** 取景焦点：天际线留在上缘，主体压在画面下缘。 */
  focus: 'center 45%',
}
