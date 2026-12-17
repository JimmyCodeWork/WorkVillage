// Original pixel art for WorkVillage. Each sprite is a grid of palette keys;
// `.` is transparent. The keys map to the colours in ./palette.ts.

import { sprite, type Sprite } from '../pixel/canvas'
import { P } from './palette'

const K: Record<string, number> = {
  k: P.outline,
  s: P.skin,
  S: P.skinShade,
  h: P.hair,
  H: P.hairLight,
  p: P.pants,
  b: P.boot,
  c: P.tunic,
  L: P.leafDark,
  l: P.leaf,
  m: P.leafLight,
  N: P.pineDark,
  n: P.pine,
  o: P.pineLight,
  t: P.bark,
  T: P.barkDark,
  w: P.wood,
  W: P.woodLight,
  d: P.woodDark,
  R: P.stone,
  Q: P.stoneLight,
  q: P.stoneDark,
  y: P.thatch,
  Y: P.thatchDark,
  r: P.roof,
  x: P.roofDark,
  v: P.canvas,
  V: P.canvasShade,
  i: P.window,
  I: P.windowDark,
  D: P.door,
  g: P.soil,
  G: P.soilDark,
  e: P.sprout,
  E: P.crop,
  z: P.grain,
  f: P.fire,
  F: P.fireCore,
  j: P.ember,
  a: P.water,
  u: P.white,
  M: P.metal,
}

const s = (rows: readonly string[]): Sprite => sprite(K, rows)

export const OAK = s([
  '..mmll...',
  '.mmllllL.',
  'mmlllllLL',
  'mllllllLL',
  'mllllllLL',
  'lllllLLLL',
  '.llLLLLL.',
  '..LLtLL..',
  '....t....',
  '....tT...',
  '....tT...',
  '...TttT..',
])

export const PINE = s([
  '....o....',
  '...onN...',
  '...onN...',
  '..oonNN..',
  '...onN...',
  '..oonNN..',
  '.ooonNNN.',
  '..oonNN..',
  '.ooonNNN.',
  'oooonNNNN',
  '....T....',
  '...TtT...',
])

export const BIRCH = s([
  '...mm....',
  '..mmlm...',
  '.mmlllL..',
  '.mlllLL..',
  'mmllllLL.',
  '.lllLLL..',
  '..lLuL...',
  '....u....',
  '....uk...',
  '....u....',
  '....uk...',
  '...uuu...',
])

export const TREES: readonly Sprite[] = [OAK, PINE, BIRCH]

export const STUMP = s([
  '.WWW.',
  'tWwWT',
  'TtTtT',
])

export const ROCK = s([
  '..QQR..',
  '.QQRRR.',
  'QQRRRRq',
  'QRRRRqq',
  'qqqqqqq',
])

export const BOULDER = s([
  '...QQRR...',
  '..QQRRRR..',
  '.QQRRRRRq.',
  'QQRRRRRRqq',
  'QRRRRRRqqq',
  'qqqqqqqqqq',
])

export const ROCKS: readonly Sprite[] = [ROCK, BOULDER]

export const LOG = s([
  'Wwwwd',
  'dwwwd',
])

export const STONE_BLOCK = s([
  'QR',
  'Rq',
])

export const CAMPFIRE: readonly Sprite[] = [
  s([
    '...f...',
    '..fFf..',
    '..fFFf.',
    '.jfFfj.',
    'qwdwdwq',
    '.q.w.q.',
  ]),
  s([
    '..f....',
    '...ff..',
    '..fFFf.',
    '.jFFfj.',
    'qwdwdwq',
    '.q.w.q.',
  ]),
  s([
    '....f..',
    '..ff...',
    '.fFFf..',
    '.jfFFj.',
    'qwdwdwq',
    '.q.w.q.',
  ]),
]

export const EMBERS = s([
  '.......',
  '.......',
  '.......',
  '..jj...',
  'qwdwdwq',
  '.q.w.q.',
])

export const TENT = s([
  '.....d.....',
  '....vdV....',
  '...vvdVV...',
  '..vvvIVVV..',
  '.vvvIIIVVV.',
  'vvvvIIIVVVV',
  'd...III...d',
])

export const HUT = s([
  '.....YY.....',
  '....YyyY....',
  '...YyyyyY...',
  '..YyyyyyyY..',
  '.YyyyyyyyyY.',
  'YYYYYYYYYYYY',
  '.wwwwwwwwww.',
  '.wWwwDDwwWw.',
  '.wiwwDDwwiw.',
  '.wwwwDDwwww.',
  '.ddddDDdddd.',
])

export const WELL = s([
  '.xxxxxx.',
  'xrrrrrrx',
  '.T....T.',
  '.T..M.T.',
  '.T..M.T.',
  'QRRRRRRq',
  'RaaaaaaR',
  'RQRRQRRq',
  'qqqqqqqq',
])

export const STOREHOUSE = s([
  '....xxxx....',
  '..xxrrrrxx..',
  'xxrrrrrrrrxx',
  '.dWWWWWWWWd.',
  '.dWdwwwwdWd.',
  '.dWwdwwdwWd.',
  '.dWwwddwwWd.',
  '.dWwdwwdwWd.',
  '.dWdwwwwdWd.',
  '.dddddddddd.',
])

export const HOUSE = s([
  '.........qq.',
  '.....xx..qq.',
  '....xrrx.qq.',
  '...xrrrrxqq.',
  '..xrrrrrrx..',
  '.xrrrrrrrrx.',
  'xxxxxxxxxxxx',
  '.WwwwwwwwwW.',
  '.WiIwDDwiIW.',
  '.WIIwDDwIIW.',
  '.WwwwDDwwwW.',
  '.QRQRDDRQRQ.',
  '.RqRqDDqRqR.',
])

export const WORKSHOP = s([
  '.....YYYYYY.',
  '...YYyyyyyyY',
  '.YYyyyyyyyyY',
  'YYYYYYYYYYYY',
  '.dwwwwwwwwd.',
  '.dwiwwwwiwd.',
  '.dwwwDDwwwd.',
  '.dwwwDDwwwd.',
  '.dQRQDDQRQd.',
  '.qqqqDDqqqq.',
])

export const TOWER = s([
  '..x.x.x.',
  '..xxxxx.',
  '..xrrrx.',
  '.xrrrrrx',
  'xxxxxxxx',
  '.QRRRRq.',
  '.RRIIRq.',
  '.QRRRRq.',
  '.RRRRRq.',
  '.QRIIRq.',
  '.RRRRRq.',
  '.QRRRRq.',
  '.RRRRRq.',
  '.QRDDRq.',
  '.qqDDqq.',
])

export const FARM_SOIL = s([
  'gGgGgGgGgG',
  'GgGgGgGgGg',
])

/** Crops above the soil, by growth stage 1..3. */
export const CROPS: readonly Sprite[] = [
  s(['..........', '..........', '..........']),
  s(['..........', '..........', '.e..e..e..']),
  s(['..........', '.E..E..E..', '.eE.eE.eE.']),
  s(['.z..z..z..', '.Ez.Ez.Ez.', '.EE.EE.EE.']),
]

export const CLOUD = s([
  '...uuu.....',
  '.uuuuuuu.u.',
  'uuuuuuuuuuu',
])

/** Things set down beside a finished building, standing on the grass. */
export const BARREL = s(['dWd', 'wWw', 'dWd'])
export const CRATE = s(['WWW', 'wdw', 'ddd'])
export const WOODPILE = s(['.W.', 'WdW', 'dWd'])
export const FLOWER_POT = s(['z.u', 'eme', '.w.'])
/** A lamp on a post; its glass is lit after dark. */
export const LANTERN = s(['k', 'i', 'd', 'd', 'd'])
export const BENCH = s(['WWWW', 'd..d'])
/** A pennant in the roof's own colour. */
export const BANNER = s(['drr', 'dr.', 'd..', 'd..'])

/** What a villager holds up from the pond. */
export const CAUGHT_FISH = s(['.QQq.', 'QQQQq', '.QQq.'])
export const CAUGHT_BOOT = s(['dd.', 'dd.', 'ddd'])
export const CAUGHT_CHEST = s(['wWWw', 'dzzd', 'dddd'])

/** The village fountain: a stone basin with a spout; the water itself is drawn as it plays. */
export const FOUNTAIN = s([
  '....QR....',
  '....Rq....',
  '...QRRq...',
  '.QRRRRRRq.',
  'QaaaaaaaaQ',
  'RRQRRQRRQq',
  'qqqqqqqqqq',
])

/** The windmill's tower and cap; its sails are drawn turning about the hub. */
export const WINDMILL = s([
  '...xx...',
  '..xrrx..',
  '.xrrrrx.',
  '..QRRq..',
  '..RRRq..',
  '..QRRq..',
  '..RiRq..',
  '..QRRq..',
  '.QRRRRq.',
  '.RRDDRq.',
  '.QRDDRq.',
  'qqqqqqqq',
])
/** Where the windmill's sails turn, in the sprite. */
export const WINDMILL_HUB = [3, 3] as const

/** The library: a stone hall with white columns, its windows lit after dark. */
export const LIBRARY = s([
  '....xxxx....',
  '..xxrrrrxx..',
  'xxrrrrrrrrxx',
  '.qqqqqqqqqq.',
  '.uQiQuuQiQu.',
  '.uQIQuuQIQu.',
  '.uQQQDDQQQu.',
  '.uQQQDDQQQu.',
  'qqqqqDDqqqqq',
])

/** The clock tower; the hand on its face is drawn moving round. */
export const CLOCKTOWER = s([
  '...xx...',
  '..xrrx..',
  '.xrrrrx.',
  '.QRRRRq.',
  '.RuuuRq.',
  '.RukuRq.',
  '.RuuuRq.',
  '.QRRRRq.',
  '.RRIIRq.',
  '.QRRRRq.',
  '.RRRRRq.',
  '.QRIIRq.',
  '.RRRRRq.',
  '.QRDDRq.',
  '.qqDDqq.',
])
/** The centre of the clock face, in the sprite. */
export const CLOCK_CENTRE = [3, 5] as const

/** A street lamp on an iron post; its glass is lit after dark. */
export const STREET_LAMP = s(['.k.', 'kik', 'kik', '.k.', '.k.', '.k.', '.k.', 'kkk'])

/** The village rooster, facing right: walking, pecking, sitting and crowing at dawn. Red comb and wattle, yellow legs. */
export const ROOSTER: Readonly<Record<'walk1' | 'walk2' | 'stand' | 'peck' | 'sit' | 'crow', Sprite>> = {
  stand: s(['...j.', 'u..uF', 'uuuuj', '.uuu.', '.z.z.']),
  walk1: s(['...j.', 'u..uF', 'uuuuj', '.uuu.', 'z...z']),
  walk2: s(['...j.', 'u..uF', 'uuuuj', '.uuu.', '..z..']),
  peck: s(['.....', 'u....', 'uuuj.', '.uuuu', '.z.zF']),
  sit: s(['...j.', 'u..uF', 'uuuuj', '.uuu.']),
  crow: s(['....j', 'u..uF', 'u.uuj', 'uuuu.', '.uuu.', '.z.z.']),
}

/** Low shrubs on open ground; their leaves turn with the seasons like the trees'. One bears berries. */
export const BUSHES: readonly Sprite[] = [
  s(['.mlm.', 'mlllL', 'lLLLL']),
  s(['.ml.', 'lllL']),
  s(['.mjm.', 'mlllj', 'lLLLL']),
]

/** Short weeds and grass, a few pixels high. */
export const WEEDS: readonly Sprite[] = [
  s(['m.m', '.m.']),
  s(['e..', 'e.e', '.ee']),
  s(['.m', 'mm']),
]

/** Small flowers, drawn in yellow and given their own colour when drawn: one alone, or a pair. */
export const FLOWERS: readonly Sprite[] = [s(['z', 'e']), s(['z.z', 'e.e']), s(['.z', 'ze', 'e.'])]

/** A low café of one floor under a striped awning. */
export const CAFE = s([
  '..xxxxxxxx..',
  '.xrrrrrrrrx.',
  'xxxxxxxxxxxx',
  'jujujujujuju',
  '.WiiwDDwiiW.',
  '.WiIwDDwIiW.',
  '.WwwwDDwwwW.',
  '.ddddDDdddd.',
])

/** The restaurant: a stone-footed hall with a sign board, its kitchen chimney always smoking. */
export const RESTAURANT = s([
  '.........qq.',
  '...xxxxx.qq.',
  '..xrrrrrxqq.',
  '.xrrrrrrrrx.',
  'xxxxxxxxxxxx',
  '.QWWWzzWWWQ.',
  '.WiiwwwwiiW.',
  '.WiIwDDwiIW.',
  '.WwwwDDwwwW.',
  '.QRQRDDRQRQ.',
  '.RqRqDDqRqR.',
])
/** Where the restaurant's chimney smokes, in the sprite. */
export const RESTAURANT_CHIMNEY = [9, 0] as const

/** A residence of two floors, taller than a house, with windows on both. */
export const RESIDENCE = s([
  '.....xx.....',
  '...xxrrxx...',
  '.xxrrrrrrxx.',
  'xxxxxxxxxxxx',
  '.WwwwwwwwwW.',
  '.WiIwiIwiIW.',
  '.WIIwIIwIIW.',
  '.dddddddddd.',
  '.WwwwwwwwwW.',
  '.WiIwDDwiIW.',
  '.WIIwDDwIIW.',
  '.QRQRDDRQRQ.',
  '.RqRqDDqRqR.',
])

/** The adventurers' guild hall: a tall stone hall with a shield over the door and a pennant on its roof. */
export const GUILD = s([
  '.....djj....',
  '.....dj.....',
  '.....d......',
  '....xxxx....',
  '...xrrrrx...',
  '..xrrrrrrx..',
  '.xrrrrrrrrx.',
  'xxxxxxxxxxxx',
  '.QRRRRRRRRq.',
  '.RiIRMMRiIq.',
  '.QIIRMMRIIq.',
  '.RRRRRRRRRq.',
  '.QRRRDDRRRq.',
  '.RRRRDDRRRq.',
  '.qqqqDDqqqq.',
])

/** A pasture: a low rail fence round the whole plot; its livestock is drawn grazing inside. */
export const PASTURE = s([
  'd....d.....d',
  'wwwwwwwwwwww',
  'd....d.....d',
  'd....d.....d',
])

/** Livestock in a pasture, facing right: standing, and with its head down grazing. */
export const SHEEP: readonly Sprite[] = [
  s(['.uuu..', 'uuuukk', 'uuuuk.', '.k.k..']),
  s(['.uuu..', 'uuuu..', 'uuuukk', '.k.kk.']),
]
export const COW: readonly Sprite[] = [
  s(['....kk', 'ukkuuk', 'uukuuS', 'k.k.k.']),
  s(['......', 'ukkuu.', 'uukuuk', 'k.k.kS']),
]

/** A merchant's covered wagon drawn by a horse, facing right; two frames for the wheels and legs. */
export const WAGON: readonly Sprite[] = [
  s([
    '.vvvvvvv..........',
    'vvvvvvvvV.......t.',
    'vvvvvvvvV......ttt',
    'vVvVvVvVV.....tTt.',
    'wwwwwwwwwd..ttttT.',
    'wWwWwWwWwddtttttT.',
    'dddddddddd..tttTT.',
    '.kMk..kMk...t...t.',
    '..k....k....t...t.',
  ]),
  s([
    '.vvvvvvv..........',
    'vvvvvvvvV.......t.',
    'vvvvvvvvV......ttt',
    'vVvVvVvVV.....tTt.',
    'wwwwwwwwwd..ttttT.',
    'wWwWwWwWwddtttttT.',
    'dddddddddd..tttTT.',
    '.Mkk..Mkk....t.t..',
    '..k....k.....t.t..',
  ]),
]
