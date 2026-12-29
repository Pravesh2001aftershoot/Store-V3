// Gallery search: find photos by what's in them, typed in (almost) any language.
//
// The index is `src/gallery/assets/photos/tags.json`, written by `npm run photos:tags` (scripts/tags.swift):
// Apple Vision's on-device labels for every local photo, each with a confidence (`{ bride: 0.82, bouquet: 0.4 }`).
// Without that file, or without local photos, the gallery has no search and the pane leaves the field out.
//
// Search is simulated in the prototype. A query is matched against CONCEPTS: each one names the Vision labels
// that show it and the words people use for it in English, Spanish, French, German, Italian, Portuguese, Dutch,
// Hindi (Devanagari and Latin), Chinese, Japanese, Korean, Arabic and Russian. Matching ignores case and
// accents, takes plurals and half-typed words ("bouq"), and forgives a typo. A production gallery would embed
// the query with a multilingual text-image model and rank photos by similarity, so any word in any language
// would work, not only the ones listed here.

import { localPhotos } from '../../data/gallery'
import { withFaces } from '../data/faces'
import { categories, products } from '../../data/catalog'
import { forGallery } from '../../data/galleries'
import { readJSON } from '../../lib/persisted'

const raw = Object.values(import.meta.glob('../assets/photos/tags.json', { eager: true, import: 'default' }))[0] || { photos: {} }
const byName = Object.fromEntries(localPhotos.map((p) => [p.name, p]))

/** Labels in each photo: `Map<photoId, { [label]: confidence }>`. */
export const tagsByPhoto = new Map(Object.entries(raw.photos).filter(([name]) => byName[name]).map(([name, tags]) => [byName[name].id, tags]))

/** True when the gallery's photos have been labelled, so search can run. */
export const hasSearch = tagsByPhoto.size > 0

const MIN_SCORE = 0.15 // a photo shows a concept when its best matching label (× weight) reaches this

// `tags`: Vision label → weight (how strongly the label means the concept). `all`: concept ids that must all
// show (a couple is a bride and a groom). `terms`: the words for it; several words in one string are matched
// as a phrase.
const CONCEPTS = [
  {
    id: 'couple',
    label: 'Couple',
    all: ['bride', 'groom'],
    terms: [
      'couple', 'bride and groom', 'newlyweds', 'just married', 'kiss', 'kissing', 'love', 'romance', 'romantic',
      'pareja', 'novios', 'recien casados', 'beso', 'amor', 'les maries', 'jeunes maries', 'bisou', 'baiser', 'amour',
      'brautpaar', 'paar', 'kuss', 'liebe', 'coppia', 'sposi', 'bacio', 'casal', 'noivos', 'beijo', 'bruidspaar', 'kus', 'liefde',
      'jodi', 'jodee', 'pyaar', 'pyar', 'जोड़ी', 'प्यार', 'प्रेम',
      '新人', '夫妇', '情侣', '接吻', '爱', '新郎新娘', 'カップル', '新郎新婦', 'キス', '愛', '커플', '신랑신부', '키스', '사랑',
      'زوجين', 'عروسين', 'قبلة', 'حب', 'пара', 'молодожены', 'поцелуй', 'любовь',
    ],
  },
  {
    id: 'bride',
    label: 'Bride',
    tags: { bride: 1, wedding_dress: 0.8, gown: 0.6 },
    terms: ['bride', 'novia', 'mariee', 'braut', 'sposa', 'noiva', 'bruid', 'dulhan', 'dulhaniya', 'दुल्हन', '新娘', '花嫁', '신부', 'عروس', 'العروس', 'невеста'],
  },
  {
    id: 'groom',
    label: 'Groom',
    tags: { groom: 1, tuxedo: 0.8, suit: 0.6 },
    terms: ['groom', 'bridegroom', 'husband', 'novio', 'marido', 'marie', 'brautigam', 'sposo', 'noivo', 'bruidegom', 'dulha', 'doolha', 'दूल्हा', '新郎', '花婿', '신랑', 'عريس', 'العريس', 'жених'],
  },
  {
    id: 'dress',
    label: 'Dress',
    tags: { wedding_dress: 1, gown: 1, bride: 0.6 },
    terms: ['dress', 'gown', 'wedding dress', 'vestido', 'robe', 'robe de mariee', 'kleid', 'brautkleid', 'abito', 'vestito', 'jurk', 'trouwjurk', 'lehenga', 'saree', 'sari', 'लहंगा', 'साड़ी', '婚纱', '裙子', 'ドレス', 'ウェディングドレス', '드레스', '웨딩드레스', 'فستان', 'платье'],
  },
  {
    id: 'suit',
    label: 'Suit',
    tags: { suit: 1, tuxedo: 1, necktie: 0.7, bowtie: 0.7 },
    terms: ['suit', 'tux', 'tuxedo', 'tie', 'bow tie', 'traje', 'esmoquin', 'smoking', 'costume', 'anzug', 'krawatte', 'terno', 'gravata', 'pak', 'sherwani', 'शेरवानी', '西装', '礼服', 'スーツ', 'タキシード', '정장', '턱시도', 'بدلة', 'костюм', 'смокинг'],
  },
  {
    id: 'bridesmaids',
    label: 'Bridesmaids',
    tags: { bridesmaid: 1 },
    terms: ['bridesmaids', 'bridesmaid', 'maid of honor', 'damas de honor', 'dama de honor', 'demoiselles d honneur', 'demoiselle d honneur', 'brautjungfern', 'brautjungfer', 'damigelle', 'damigella', 'madrinhas', 'madrinha', 'bruidsmeisjes', 'saheli', 'सहेली', '伴娘', 'ブライズメイド', '들러리', 'وصيفات', 'وصيفة', 'подружки невесты', 'подружка'],
  },
  {
    id: 'flowers',
    label: 'Flowers',
    tags: { flower_arrangement: 1, bouquet: 1, flower: 1, rose: 1, daisy: 1, decorative_plant: 0.6 },
    terms: ['flowers', 'flower', 'bouquet', 'florals', 'floral', 'roses', 'rose', 'flores', 'flor', 'ramo', 'rosas', 'fleurs', 'fleur', 'blumen', 'blume', 'blumenstrauss', 'strauss', 'rosen', 'fiori', 'fiore', 'mazzo', 'bloemen', 'bloem', 'boeket', 'phool', 'phoolon', 'gulab', 'फूल', 'गुलाब', '花', '花束', '鲜花', '玫瑰', 'ブーケ', 'バラ', '꽃', '부케', '장미', 'زهور', 'ورد', 'باقة', 'цветы', 'букет', 'розы'],
  },
  {
    id: 'rings',
    label: 'Rings & jewellery',
    tags: { jewelry: 1, watch: 0.5 },
    terms: ['rings', 'ring', 'wedding ring', 'jewelry', 'jewellery', 'jewels', 'necklace', 'earrings', 'anillo', 'anillos', 'alianza', 'joyas', 'bague', 'bagues', 'alliance', 'bijoux', 'ringe', 'ehering', 'schmuck', 'anello', 'anelli', 'fede', 'gioielli', 'anel', 'alianca', 'joias', 'trouwring', 'sieraden', 'anguthi', 'gehne', 'अंगूठी', 'गहने', '戒指', '珠宝', '指輪', 'ジュエリー', '반지', '보석', 'خاتم', 'مجوهرات', 'кольцо', 'кольца', 'украшения'],
  },
  {
    id: 'cake',
    label: 'Cake',
    tags: { wedding_cake: 1, cake: 1, dessert: 0.8, baked_goods: 0.7 },
    terms: ['cake', 'wedding cake', 'dessert', 'sweets', 'tarta', 'pastel', 'torta', 'postre', 'gateau', 'piece montee', 'kuchen', 'torte', 'hochzeitstorte', 'dolce', 'bolo', 'taart', 'mithai', 'केक', 'मिठाई', '蛋糕', '甜点', 'ケーキ', 'デザート', '케이크', '디저트', 'كعكة', 'كيك', 'حلوى', 'торт', 'десерт'],
  },
  {
    id: 'dinner',
    label: 'Dinner & tables',
    tags: { tableware: 1, table: 1, plate: 1, food: 1, restaurant: 1, utensil: 0.8, candlestick: 0.5, drinking_glass: 0.5 },
    terms: ['dinner', 'reception', 'table', 'tables', 'food', 'meal', 'feast', 'banquet', 'cena', 'comida', 'banquete', 'mesa', 'recepcion', 'diner', 'repas', 'reception', 'abendessen', 'essen', 'tisch', 'pranzo', 'tavola', 'ricevimento', 'jantar', 'eten', 'tafel', 'khana', 'dawat', 'खाना', 'दावत', 'भोज', '晚宴', '宴会', '餐桌', '食物', '食事', '披露宴', '料理', '피로연', '음식', '만찬', 'عشاء', 'طعام', 'مأدبة', 'ужин', 'банкет', 'еда', 'стол'],
  },
  {
    id: 'drinks',
    label: 'Drinks & toasts',
    tags: { drinking_glass: 1, bottle: 1, liquid: 0.7, raw_glass: 0.5 },
    terms: ['drinks', 'drink', 'toast', 'toasts', 'cheers', 'champagne', 'wine', 'cocktail', 'bebida', 'bebidas', 'brindis', 'copa', 'champan', 'vino', 'boisson', 'boissons', 'verre', 'vin', 'getrank', 'getranke', 'prost', 'sekt', 'wein', 'glas', 'brindisi', 'bicchiere', 'brinde', 'vinho', 'taca', 'proost', 'drankje', 'drankjes', 'sharaab', 'jaam', 'जाम', 'पेय', '干杯', '香槟', '酒', '饮料', '乾杯', 'シャンパン', 'ワイン', '건배', '샴페인', '와인', 'نخب', 'مشروبات', 'тост', 'шампанское', 'вино', 'бокал'],
  },
  {
    id: 'dance',
    label: 'Dancing & party',
    tags: { nightclub: 1, performance: 0.8, music: 0.8, entertainer: 0.7, singer: 0.6, spotlight: 0.6, microphone: 0.6, speakers_music: 0.6, crowd: 0.35 },
    terms: ['dance', 'dancing', 'first dance', 'dance floor', 'party', 'dj', 'music', 'band', 'baile', 'bailar', 'fiesta', 'musica', 'danse', 'danser', 'fete', 'soiree', 'tanz', 'tanzen', 'feier', 'musik', 'ballo', 'ballare', 'festa', 'danca', 'dancar', 'dansen', 'feest', 'muziek', 'naach', 'nach', 'sangeet', 'नाच', 'नृत्य', 'संगीत', '跳舞', '舞会', '派对', '音乐', 'ダンス', 'パーティー', '音楽', '춤', '파티', '음악', 'رقص', 'حفلة', 'موسيقى', 'танец', 'танцы', 'вечеринка', 'музыка'],
  },
  {
    id: 'ceremony',
    label: 'Ceremony',
    tags: { ceremony: 1, wedding: 0.6 },
    terms: ['ceremony', 'vows', 'wedding', 'aisle', 'altar', 'ceremonia', 'boda', 'casamiento', 'votos', 'ceremonie', 'mariage', 'zeremonie', 'hochzeit', 'trauung', 'cerimonia', 'matrimonio', 'nozze', 'casamento', 'bruiloft', 'huwelijk', 'shaadi', 'vivah', 'pheras', 'phere', 'शादी', 'विवाह', 'फेरे', '婚礼', '仪式', '結婚式', '挙式', '결혼식', '예식', 'زفاف', 'عرس', 'свадьба', 'церемония', 'венчание'],
  },
  {
    id: 'guests',
    label: 'Guests & family',
    tags: { crowd: 1, child: 0.4 },
    terms: ['guests', 'guest', 'crowd', 'family', 'friends', 'group', 'invitados', 'familia', 'amigos', 'grupo', 'invites', 'famille', 'amis', 'groupe', 'gaste', 'familie', 'freunde', 'gruppe', 'ospiti', 'famiglia', 'amici', 'gruppo', 'convidados', 'gasten', 'vrienden', 'groep', 'mehmaan', 'mehman', 'parivaar', 'parivar', 'dost', 'मेहमान', 'परिवार', 'दोस्त', '客人', '家人', '朋友', '宾客', 'ゲスト', '家族', '友達', '하객', '가족', '친구', 'ضيوف', 'عائلة', 'أصدقاء', 'гости', 'семья', 'друзья'],
  },
  {
    id: 'kids',
    label: 'Kids',
    tags: { child: 1, baby: 1, teen: 0.5 },
    terms: ['kids', 'kid', 'children', 'child', 'baby', 'babies', 'flower girl', 'page boy', 'ninos', 'nino', 'nina', 'bebe', 'enfants', 'enfant', 'kinder', 'kind', 'baby', 'bambini', 'bambino', 'criancas', 'crianca', 'kinderen', 'bachche', 'bacche', 'baccha', 'बच्चे', 'बच्चा', '孩子', '儿童', '宝宝', '子供', '子ども', '赤ちゃん', '아이', '아이들', '아기', 'أطفال', 'طفل', 'дети', 'ребенок', 'малыш'],
  },
  {
    id: 'outdoors',
    label: 'Outdoors',
    tags: { outdoor: 1, grass: 0.8, hill: 0.8, vineyard: 0.8, plant: 0.6, foliage: 0.6, shrub: 0.6, land: 0.5, rocks: 0.5, agriculture: 0.5, sky: 0.5 },
    terms: ['outdoors', 'outdoor', 'outside', 'nature', 'garden', 'park', 'field', 'landscape', 'vineyard', 'trees', 'aire libre', 'afuera', 'naturaleza', 'jardin', 'campo', 'paisaje', 'vinedo', 'exterieur', 'plein air', 'paysage', 'vignoble', 'draussen', 'natur', 'garten', 'landschaft', 'weinberg', 'aperto', 'natura', 'giardino', 'paesaggio', 'vigneto', 'ao ar livre', 'natureza', 'jardim', 'buiten', 'natuur', 'tuin', 'bahar', 'prakriti', 'bagicha', 'बाहर', 'प्रकृति', 'बगीचा', '户外', '室外', '自然', '花园', '屋外', '庭', '야외', '자연', '정원', 'طبيعة', 'حديقة', 'خارج', 'природа', 'сад', 'на улице'],
  },
  {
    id: 'sky',
    label: 'Sky',
    tags: { sky: 1, blue_sky: 1, cloudy: 1 },
    terms: ['sky', 'clouds', 'cloud', 'sunset', 'golden hour', 'cielo', 'nubes', 'atardecer', 'ciel', 'nuages', 'coucher de soleil', 'himmel', 'wolken', 'sonnenuntergang', 'nuvole', 'tramonto', 'ceu', 'nuvens', 'por do sol', 'lucht', 'zonsondergang', 'aasmaan', 'asman', 'baadal', 'आसमान', 'आकाश', 'बादल', '天空', '云', '日落', '空', '雲', '夕日', '夕焼け', '하늘', '구름', '노을', 'سماء', 'غيوم', 'غروب', 'небо', 'облака', 'закат'],
  },
  {
    id: 'water',
    label: 'Water',
    tags: { water: 1, lake: 1, water_body: 1 },
    terms: ['water', 'lake', 'river', 'sea', 'beach', 'agua', 'lago', 'rio', 'playa', 'mar', 'eau', 'lac', 'riviere', 'plage', 'mer', 'wasser', 'fluss', 'strand', 'meer', 'acqua', 'fiume', 'spiaggia', 'mare', 'agua', 'praia', 'paani', 'jheel', 'पानी', 'झील', '水', '湖', '海', '海边', '海辺', '물', '호수', '바다', 'ماء', 'بحيرة', 'بحر', 'вода', 'озеро', 'море'],
  },
  {
    id: 'indoors',
    label: 'Indoors & venue',
    tags: { interior_room: 1, chandelier: 0.8, building: 0.7, furniture: 0.6, sofa: 0.6, stairs: 0.6, window: 0.5, door: 0.5 },
    terms: ['indoors', 'indoor', 'inside', 'venue', 'hall', 'ballroom', 'room', 'interior', 'building', 'stairs', 'chandelier', 'salon', 'sala', 'interieur', 'saal', 'drinnen', 'raum', 'gebaude', 'interno', 'dentro', 'edificio', 'binnen', 'zaal', 'andar', 'अंदर', 'हॉल', '室内', '大厅', '会場', '屋内', '실내', '홀', '예식장', 'داخل', 'قاعة', 'зал', 'внутри'],
  },
  {
    id: 'decor',
    label: 'Decor & details',
    tags: { decoration: 1, candle: 0.9, candlestick: 0.9, vase: 0.8, chandelier: 0.6, light: 0.5 },
    terms: ['decor', 'decoration', 'decorations', 'details', 'candles', 'candle', 'lights', 'fairy lights', 'decoracion', 'velas', 'luces', 'details', 'bougies', 'lumieres', 'deko', 'dekoration', 'kerzen', 'lichter', 'decorazioni', 'candele', 'luci', 'decoracao', 'luzes', 'versiering', 'kaarsen', 'lichtjes', 'sajavat', 'mombatti', 'सजावट', 'मोमबत्ती', '装饰', '蜡烛', '飾り', 'キャンドル', '装飾', '장식', '촛불', 'زينة', 'شموع', 'декор', 'свечи', 'украшение'],
  },
  {
    id: 'shoes',
    label: 'Shoes',
    tags: { footwear: 1, shoes: 1, high_heel: 1, sandal: 1 },
    terms: ['shoes', 'shoe', 'heels', 'zapatos', 'tacones', 'chaussures', 'talons', 'schuhe', 'scarpe', 'tacchi', 'sapatos', 'saltos', 'schoenen', 'joote', 'jutti', 'जूते', 'जूती', '鞋', '高跟鞋', '靴', 'ヒール', '신발', '구두', 'حذاء', 'туфли', 'обувь'],
  },
  {
    id: 'invitations',
    label: 'Invitations & letters',
    tags: { document: 1, printed_page: 1, handwriting: 1, envelope: 1 },
    terms: ['invitation', 'invitations', 'stationery', 'letter', 'card', 'note', 'invitacion', 'carta', 'tarjeta', 'faire part', 'lettre', 'einladung', 'brief', 'karte', 'invito', 'lettera', 'convite', 'uitnodiging', 'nimantran', 'निमंत्रण', 'पत्र', '请柬', '信', '招待状', '手紙', '청첩장', '편지', 'دعوة', 'رسالة', 'приглашение', 'письмо'],
  },
  {
    id: 'henna',
    label: 'Tattoos & henna',
    tags: { tattoo: 1, henna: 1 },
    terms: ['tattoo', 'tattoos', 'henna', 'mehndi', 'mehendi', 'tatuaje', 'tatouage', 'tatowierung', 'tatuaggio', 'tatuagem', 'मेहंदी', '纹身', '刺青', 'タトゥー', '문신', 'حناء', 'тату', 'хна'],
  },
  {
    id: 'car',
    label: 'Cars',
    tags: { conveyance: 1 },
    terms: ['car', 'cars', 'vehicle', 'getaway car', 'coche', 'carro', 'auto', 'voiture', 'wagen', 'macchina', 'gaadi', 'गाड़ी', '车', '汽车', '車', '자동차', 'سيارة', 'машина'],
  },
  {
    id: 'tent',
    label: 'Tent & marquee',
    tags: { tent: 1, gazebo: 1 },
    terms: ['tent', 'marquee', 'gazebo', 'carpa', 'tente', 'chapiteau', 'zelt', 'tenda', 'tent', 'shamiana', 'mandap', 'शामियाना', 'मंडप', '帐篷', 'テント', '텐트', 'خيمة', 'шатер'],
  },
]

// Words that only shape a sentence ("photos of the bride with flowers"): skipped without a "no match" note.
const FILLER = new Set(
  ('a an and the of with in on at for to my me our us show find all some any photo photos picture pictures pic pics image images shot shots ' +
    'de del la las el los y con en un una fotos foto le les et avec des du une der die das und mit ein eine im von bilder bild il lo gli i e di da ' +
    'o os as um uma com do da het een van en met ka ki ke aur wala wali wale tasveer tasveeren ' +
    'के की का और में तस्वीरें तस्वीर फोटो و صور مع фото и с на').split(' ')
)
// Fillers in scripts written without spaces, taken out wherever they sit.
const FILLER_SCRIPT = ['照片', '写真', '사진', '的', '和', 'の', 'と']

/** Lower case, accents off (é → e), apostrophes and punctuation to spaces. Other scripts are left as they are. */
export function normalise(s) {
  return s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/ß/g, 'ss')
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ')
    .trim()
}

const latin = (t) => /^[a-z0-9 ]+$/.test(t)

// Every term, normalised, longest first, so 花嫁 (bride) is taken before 花 (flower) and "first dance"
// before "dance".
const TERMS = CONCEPTS.flatMap((c) => c.terms.map((t) => ({ term: normalise(t), concept: c.id })))
  .filter((t) => t.term)
  .sort((a, b) => b.term.length - a.term.length)
const PHRASES = TERMS.filter((t) => !latin(t.term) || t.term.includes(' ')) // matched anywhere in the query
const WORDS = TERMS.filter((t) => latin(t.term) && !t.term.includes(' ')) // matched word by word

export const conceptById = Object.fromEntries(CONCEPTS.map((c) => [c.id, c]))

function distance(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return max + 1
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    const cur = [i]
    for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
    prev = cur
  }
  return prev[b.length]
}

// The concept a single Latin word means: exact, then a plural or longer form ("bouquets"), then half typed
// ("bouq", 4+ letters), then one typo (5+ letters) or two (7+).
function wordConcept(w) {
  const exact = WORDS.find((t) => t.term === w)
  if (exact) return exact.concept
  const grown = WORDS.find((t) => t.term.length >= 4 && w.startsWith(t.term) && w.length - t.term.length <= 3)
  if (grown) return grown.concept
  const partial = w.length >= 4 && WORDS.find((t) => t.term.startsWith(w))
  if (partial) return partial.concept
  if (w.length < 5) return null
  const max = w.length >= 7 ? 2 : 1
  const near = WORDS.find((t) => t.term.length >= 4 && distance(w, t.term, max) <= max)
  return near ? near.concept : null
}

/**
 * What a query asks for: `{ concepts: [{ id, label }], unknown: [word] }`. `unknown` lists the words it couldn't
 * place (fillers like "photos of the" are dropped quietly).
 */
export function parseQuery(q) {
  let text = ` ${normalise(q ?? '')} `
  const found = []
  const add = (id) => !found.includes(id) && found.push(id)
  // Phrases and other scripts first, longest first, each taken out of the text once matched.
  for (const { term, concept } of PHRASES) {
    const needle = latin(term) ? ` ${term} ` : term
    if (text.includes(needle)) {
      add(concept)
      text = text.split(needle).join(' ')
    }
  }
  for (const f of FILLER_SCRIPT) text = text.split(f).join(' ')
  const unknown = []
  for (const w of text.split(/\s+/).filter(Boolean)) {
    if (FILLER.has(w)) continue
    const c = latin(w) ? wordConcept(w) : null
    if (c) add(c)
    else unknown.push(w)
  }
  return { concepts: found.map((id) => ({ id, label: conceptById[id].label })), unknown }
}

// How strongly a photo shows a concept, 0–1.
function conceptScore(tags, c) {
  if (c.all) return Math.min(...c.all.map((id) => conceptScore(tags, conceptById[id])))
  let best = 0
  for (const [label, weight] of Object.entries(c.tags)) best = Math.max(best, (tags[label] ?? 0) * weight)
  return best
}

/**
 * Photos (from `photos`) that show everything the query asks for, best match first. Empty when the query
 * means nothing the search knows.
 */
export function searchPhotos(photos, q) {
  const { concepts } = parseQuery(q)
  if (!concepts.length) return []
  const scored = []
  photos.forEach((p, i) => {
    const tags = tagsByPhoto.get(p.id)
    if (!tags) return
    let total = 0
    for (const { id } of concepts) {
      const s = conceptScore(tags, conceptById[id])
      if (s < MIN_SCORE) return
      total += s
    }
    scored.push({ p, total, i })
  })
  return scored.sort((a, b) => b.total - a.total || a.i - b.i).map((x) => x.p)
}

/**
 * The gallery's search filter, `{ q, ids, mode }`: the chosen people (`withFaces`), then the query
 * (`searchPhotos`). With neither, nothing.
 */
export function findPhotos(photos, { q = '', ids = [], mode = 'any' }) {
  const query = q.trim()
  const pool = ids.length ? withFaces(photos, ids, mode) : photos
  if (!query) return ids.length ? pool : []
  return searchPhotos(pool, query)
}

// Specific things first: "Bride" or "Ceremony" would match most of a wedding.
const SPECIFIC = ['flowers', 'dance', 'rings', 'cake', 'kids', 'sky', 'drinks', 'couple', 'outdoors', 'decor', 'shoes', 'water']

/**
 * Every thing this gallery has (3+ photos each), the specific ones first, then the rest in list order:
 * `[{ id, label, query, count }]`. `query` is the thing's first word ("flowers"). The search pop-over's tags.
 */
export function galleryTags(photos) {
  const ids = [...SPECIFIC, ...CONCEPTS.map((c) => c.id).filter((id) => !SPECIFIC.includes(id))]
  return ids.map((id) => conceptById[id])
    .map((c) => ({ id: c.id, label: c.label, query: c.terms[0], count: searchPhotos(photos, c.terms[0]).length }))
    .filter((c) => c.count >= 3)
}

/** Ideas to try that this gallery has, specific things only (3+ photos each), at most `max`. The field's placeholder. */
export function suggestions(photos, max = 6) {
  return galleryTags(photos).filter((t) => SPECIFIC.includes(t.id)).slice(0, max)
}

// The search field holds keywords as chips and, after them, the words being typed. Both live in one string, `q`,
// each keyword followed by a comma ("Flowers, novia, dan"): matching reads commas as spaces, so the whole string
// still searches, and the last part (after the last comma) is the one being typed.

/** `q` as `{ chips: [keyword], draft }`: the keywords made into chips, and the words still being typed. */
export function splitQuery(q) {
  const parts = (q ?? '').split(',')
  const draft = parts.pop().replace(/^\s+/, '')
  return { chips: parts.map((s) => s.trim()).filter(Boolean), draft }
}

/** Chips and the words being typed back into one `q`. */
export function joinQuery(chips, draft = '') {
  return chips.map((c) => `${c}, `).join('') + draft
}

/** `q` to show in words: "Flowers, novia". */
export function queryText(q) {
  const { chips, draft } = splitQuery(q)
  return [...chips, draft.trim()].filter(Boolean).join(', ')
}

/**
 * A tag tapped in the search pop-over. When the search doesn't ask for the thing yet, adds its label as a chip
 * (the words being typed become a chip first, unless they mean nothing yet). When it does, takes out the words
 * that mean it: a chip that only meant it goes ("novia con flores" − Flowers → "novia con").
 */
export function toggleTag(q, id) {
  const means = (text) => parseQuery(text).concepts.some((c) => c.id === id)
  const { chips, draft } = splitQuery(q)
  if (!chips.some(means) && !means(draft)) {
    const typed = draft.trim() && parseQuery(draft).concepts.length ? [draft.trim()] : []
    return joinQuery([...chips, ...typed, conceptById[id].label])
  }
  const left = chips.flatMap((c) => {
    if (!means(c)) return [c]
    const rest = c.split(/\s+/).filter((w) => !means(w)).join(' ')
    return parseQuery(rest).concepts.length ? [rest] : []
  })
  return joinQuery(left, means(draft) ? '' : draft)
}

// ── Shortcuts: gallery actions and store products named in the search ──────────────────────────────────────
// Typing "fav", "hidden" or "download" offers that action; typing a product word ("canvas", "album", "frame")
// offers the product. English only: they're the app's own words, not what's in the photos.

const SHORTCUT_TERMS = {
  favs: ['favourite', 'favourites', 'favorite', 'favorites', 'fav', 'favs', 'faves', 'heart', 'hearted', 'liked'],
  hidden: ['hidden', 'hide', 'hid', 'unhide'],
  download: ['download', 'downloads', 'downloading', 'zip'],
}
export const SHORTCUT_IDS = Object.keys(SHORTCUT_TERMS)

// Words a product is known by: its name, style and category ("Gallery Canvas" → canvas, wall, art), without
// words that would match every search ("photo", "gallery").
const PRODUCT_SKIP = new Set(['photo', 'photos', 'gallery', 'whole', 'and'])
const PRODUCT_TERMS = products.map((p) => {
  const category = categories.find((c) => c.id === p.category)
  const words = normalise(`${p.name} ${p.style ?? ''} ${category?.name ?? ''}`).split(/\s+/).filter((w) => w && !PRODUCT_SKIP.has(w))
  return { product: p, category, terms: [...new Set(words)] }
})

// A typed word hits a term when it's the term, its start (3+ letters: "fav", "can") or a longer form ("prints").
const termHit = (w, t) => w === t || (w.length >= 3 && t.startsWith(w)) || (t.length >= 4 && w.startsWith(t) && w.length - t.length <= 3)
const queryWords = (q) => normalise(queryText(q ?? '')).split(/\s+/).filter((w) => w && !FILLER.has(w))
const hitsAction = (w, id) => SHORTCUT_TERMS[id].some((t) => termHit(w, t))

/** The actions (of `ids`: `favs`, `hidden`, `download`) the words name, in the order given. */
export function matchShortcuts(q, ids = SHORTCUT_IDS) {
  const words = queryWords(q)
  return ids.filter((id) => SHORTCUT_TERMS[id] && words.some((w) => hitsAction(w, id)))
}

/** Store products the words name, most words matched first: `[{ id, name, category }]`, at most `max`. */
export function matchProducts(q, max = 3) {
  const words = queryWords(q)
  if (!words.length) return []
  return PRODUCT_TERMS.map((e) => ({ ...e, score: words.filter((w) => e.terms.some((t) => termHit(w, t))).length }))
    .filter((e) => e.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, max)
    .map(({ product, category }) => ({ id: product.id, name: product.name, category: category?.name }))
}

/** True when a word names an action or a product, so the status doesn't call it skipped. */
export function isShortcutWord(word) {
  const w = normalise(word)
  return SHORTCUT_IDS.some((id) => hitsAction(w, id)) || PRODUCT_TERMS.some((e) => e.terms.some((t) => termHit(w, t)))
}

/** `q` without the words that named action `id` ("flowers, fav" − favs → "flowers"). */
export function withoutShortcut(q, id) {
  const strip = (s) => s.split(/\s+/).filter((w) => w && !hitsAction(normalise(w), id)).join(' ')
  const { chips, draft } = splitQuery(q)
  return joinQuery(chips.map(strip).filter(Boolean), strip(draft))
}

// ── Recent searches ──────────────────────────────────────────────────────────────────────────────────────────
// The visitor's last searches in this gallery, newest first, saved under `galleryKey(id, 'recent-searches')`.
// One is kept when the pop-over closes on words that found photos.

export const RECENT_MAX = 5
const loadRecent = (key) => {
  const v = readJSON(key, [])
  return Array.isArray(v) ? v.filter((x) => typeof x === 'string' && x.trim()).slice(0, RECENT_MAX) : []
}
/** `recentSearches(galleryId).use()` → `[["Flowers, novia", …], set]`. */
export const recentSearches = forGallery('recent-searches', loadRecent)

/** `list` with `text` at the front (moved up if it was already there, matched without case), at most RECENT_MAX. */
export function addRecent(list, text) {
  const t = text.trim()
  if (!t) return list
  return [t, ...list.filter((x) => x.toLowerCase() !== t.toLowerCase())].slice(0, RECENT_MAX)
}
