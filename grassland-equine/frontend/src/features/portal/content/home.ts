// 影片为 null 时，保留该幕的摄影构图。
export const media = {
  hero: '/media/hero-field.webp',
  heroLoop: '/media/hero-field.mp4' as string | null,
  bloodline: '/media/bloodline.webp',
  winterHerd: '/media/winter-herd.webp',
  pasture: '/media/pasture.webp',
  racing: '/media/racing.webp',
  racingLoop: '/media/racing-loop.mp4' as string | null,
  racingPoster: '/media/racing-loop.webp',
  championFilm: null as string | null,
  film: '/media/grassland-film.mp4' as string | null,
  filmLoop: '/media/grassland-loop.mp4' as string | null,
  filmPoster: '/media/film-poster.webp',
  breedFieldLoop: '/media/breed-field-loop.mp4' as string | null,
  breedFieldPoster: '/media/breed-field-poster.webp',
  mareFoal: '/media/mare-foal.webp',
  sirePortrait: '/media/sire-portrait.webp',
  damPortrait: '/media/dam-portrait.webp',
  fieldStudy: '/media/field-study.webp',
  studYard: '/media/stud-yard.webp',
  dailyCare: '/media/daily-care.webp',
  pastureMeasure: '/media/pasture-measure.webp',
  pastureHandover: '/media/pasture-handover.webp',
  mareDairy: '/media/mare-dairy.webp',
  dairyProducts: '/media/dairy-products.webp',
  marketCatalogue: '/media/market-catalogue.webp',
  raceTack: '/media/race-tack.webp',
  fieldRace: '/media/field-race.webp',
  trainingReplay: '/media/track-replay.mp4' as string | null,
  trainingPoster: '/media/track-replay.webp',
  running: '/media/hero.webp',
  // 报头「双马对冲」用的两张图：已裁成马的竖幅肖像（见 scripts/crop-charge-horses.py），
  // 直接 cover 铺满左右半屏。左边三匹马群头朝右，右边黄衣骑手头朝左。
  chargeHorseLeft: '/media/charge-horse-left.webp',
  chargeHorseRight: '/media/charge-horse-right.webp',
  hoof: '/media/hoof-in-grass.webp',
  dusk: '/media/return-at-dusk.webp',
}

export const opening = {
  title: '草原之上',
  english: 'On the Steppe.',
  intro: '从草原上的第一步，到赛场与牧场留下的每一份记录。',
  alt: '辽阔的草原上，一匹栗色马向右奔跑',
}

export const film = {
  alt: '一群马越过草坡，沿着山谷奔跑',
  captions: null as string | null,
}
