const DEVANAGARI_DIGITS: Record<string, string> = {
  '०': '0',
  '१': '1',
  '२': '2',
  '३': '3',
  '४': '4',
  '५': '5',
  '६': '6',
  '७': '7',
  '८': '8',
  '९': '9',
}

const COMPOUND_NUMBER_MAP: Array<[RegExp, string]> = [
  // Marathi & Hindi compound 100s (both Devanagari & Romanized)
  [/\b(?:ek\s*she|ekshe|ek\s*se|ekse|ek\s*sau|ek\s*hundred|one\s*hundred(?:\s*and)?)\s+(?:pannas|pachas|fifty)\b/gi, '150'],
  [/\b(?:dedh\s*sau|dedhsau|diid\s*she|didshe|deed\s*she)\b/gi, '150'],
  [/\b(?:ek\s*she|ekshe|ek\s*se|ekse|ek\s*sau|ek\s*hundred|one\s*hundred(?:\s*and)?)\s+(?:chalis|chalees|forty)\b/gi, '140'],
  [/\b(?:ek\s*she|ekshe|ek\s*se|ekse|ek\s*sau|ek\s*hundred|one\s*hundred(?:\s*and)?)\s+(?:tees|thirty)\b/gi, '130'],
  [/\b(?:ek\s*she|ekshe|ek\s*se|ekse|ek\s*sau|ek\s*hundred|one\s*hundred(?:\s*and)?)\s+(?:vees|vis|bees|twenty)\b/gi, '120'],
  [/\b(?:ek\s*she|ekshe|ek\s*se|ekse|ek\s*sau|ek\s*hundred|one\s*hundred(?:\s*and)?)\s+(?:daha|das|ten)\b/gi, '110'],
  [/\b(?:ek\s*she|ekshe|ek\s*se|ekse|ek\s*sau|ek\s*hundred|one\s*hundred(?:\s*and)?)\s+(?:saath|sixty)\b/gi, '160'],
  [/\b(?:ek\s*she|ekshe|ek\s*se|ekse|ek\s*sau|ek\s*hundred|one\s*hundred(?:\s*and)?)\s+(?:sattar|seventy)\b/gi, '170'],
  [/\b(?:ek\s*she|ekshe|ek\s*se|ekse|ek\s*sau|ek\s*hundred|one\s*hundred(?:\s*and)?)\s+(?:ainshi|assi|eighty)\b/gi, '180'],
  [/\b(?:ek\s*she|ekshe|ek\s*se|ekse|ek\s*sau|ek\s*hundred|one\s*hundred(?:\s*and)?)\s+(?:navvad|nabbe|ninety)\b/gi, '190'],

  // Devanagari compound 100s
  [/(?:एकशे|एक\s*सौ)\s*(?:पन्नास|पचास)/g, '150'],
  [/(?:दीडशे|डेढ़\s*सौ)/g, '150'],
  [/(?:एकशे|एक\s*सौ)\s*(?:चाळीस|चालीस)/g, '140'],
  [/(?:एकशे|एक\s*सौ)\s*तीस/g, '130'],
  [/(?:एकशे|एक\s*सौ)\s*(?:वीस|बीस)/g, '120'],
  [/(?:एकशे|एक\s*सौ)\s*(?:दहा|दस)/g, '110'],
  [/(?:एकशे|एक\s*सौ)\s*साठ/g, '160'],
  [/(?:एकशे|एक\s*सौ)\s*सत्तर/g, '170'],
  [/(?:एकशे|एक\s*सौ)\s*(?:ऐंशी|अस्सी)/g, '180'],
  [/(?:एकशे|एक\s*सौ)\s*(?:नव्वद|नब्बे)/g, '190'],

  // Colloquial English "one fifty", "one forty", "two hundred"
  [/\bone\s+ninety\b/gi, '190'],
  [/\bone\s+eighty\b/gi, '180'],
  [/\bone\s+seventy\b/gi, '170'],
  [/\bone\s+sixty\b/gi, '160'],
  [/\bone\s+fifty\b/gi, '150'],
  [/\bone\s+forty\b/gi, '140'],
  [/\bone\s+thirty\b/gi, '130'],
  [/\bone\s+twenty\b/gi, '120'],
  [/\bone\s+ten\b/gi, '110'],
  [/\btwo\s+hundred\b/gi, '200'],
  [/\b(?:one\s+hundred|ek\s*shambhar|shambhar|ek\s*sau|hundred)\b/gi, '100'],
  [/(?:एक\s*)?शंभर|एक\s*सौ|सौ/g, '100'],
]

const TENS_ONES_EN: Array<[RegExp, string]> = [
  [/\bninety[\s-]+nine\b/gi, '99'],
  [/\bninety[\s-]+eight\b/gi, '98'],
  [/\bninety[\s-]+seven\b/gi, '97'],
  [/\bninety[\s-]+six\b/gi, '96'],
  [/\bninety[\s-]+five\b/gi, '95'],
  [/\bninety[\s-]+four\b/gi, '94'],
  [/\bninety[\s-]+three\b/gi, '93'],
  [/\bninety[\s-]+two\b/gi, '92'],
  [/\bninety[\s-]+one\b/gi, '91'],
  [/\beighty[\s-]+nine\b/gi, '89'],
  [/\beighty[\s-]+eight\b/gi, '88'],
  [/\beighty[\s-]+seven\b/gi, '87'],
  [/\beighty[\s-]+six\b/gi, '86'],
  [/\beighty[\s-]+five\b/gi, '85'],
  [/\beighty[\s-]+four\b/gi, '84'],
  [/\beighty[\s-]+three\b/gi, '83'],
  [/\beighty[\s-]+two\b/gi, '82'],
  [/\beighty[\s-]+one\b/gi, '81'],
  [/\bseventy[\s-]+five\b/gi, '75'],
  [/\bseventy[\s-]+two\b/gi, '72'],
  [/\bsixty[\s-]+five\b/gi, '65'],
  [/\bfifty[\s-]+five\b/gi, '55'],
  [/\bforty[\s-]+five\b/gi, '45'],
  [/\bthirty[\s-]+five\b/gi, '35'],
  [/\btwenty[\s-]+nine\b/gi, '29'],
  [/\btwenty[\s-]+eight\b/gi, '28'],
  [/\btwenty[\s-]+seven\b/gi, '27'],
  [/\btwenty[\s-]+six\b/gi, '26'],
  [/\btwenty[\s-]+five\b/gi, '25'],
  [/\btwenty[\s-]+four\b/gi, '24'],
  [/\btwenty[\s-]+three\b/gi, '23'],
  [/\btwenty[\s-]+two\b/gi, '22'],
  [/\btwenty[\s-]+one\b/gi, '21'],
]

const SINGLE_WORD_NUMBERS: Record<string, string> = {
  zero: '0',
  shunya: '0',
  one: '1',
  two: '2',
  three: '3',
  four: '4',
  five: '5',
  six: '6',
  seven: '7',
  eight: '8',
  nine: '9',
  ten: '10',
  eleven: '11',
  twelve: '12',
  thirteen: '13',
  fourteen: '14',
  fifteen: '15',
  sixteen: '16',
  seventeen: '17',
  eighteen: '18',
  nineteen: '19',
  twenty: '20',
  thirty: '30',
  forty: '40',
  fifty: '50',
  sixty: '60',
  seventy: '70',
  eighty: '80',
  ninety: '90',

  // Romanized Marathi & Hindi
  ek: '1',
  don: '2',
  do: '2',
  teen: '3',
  char: '4',
  paach: '5',
  pach: '5',
  saha: '6',
  chhe: '6',
  saat: '7',
  sat: '7',
  aath: '8',
  ath: '8',
  nau: '9',
  nav: '9',
  daha: '10',
  das: '10',
  akara: '11',
  gyarah: '11',
  bara: '12',
  barah: '12',
  tera: '13',
  terah: '13',
  chauda: '14',
  pandhra: '15',
  pandrah: '15',
  sola: '16',
  solah: '16',
  satra: '17',
  athra: '18',
  ekonis: '19',
  unnis: '19',
  vees: '20',
  vis: '20',
  bees: '20',
  ekvees: '21',
  ikkees: '21',
  bavis: '22',
  baais: '22',
  tevis: '23',
  chovis: '24',
  chaubis: '24',
  panchvis: '25',
  pachchis: '25',
  savvis: '26',
  chhabbis: '26',
  satavis: '27',
  atthavis: '28',
  tees: '30',
  chalis: '40',
  chalees: '40',
  pannas: '50',
  pachas: '50',
  saath: '60',
  sattar: '70',
  ainshi: '80',
  assi: '80',
  navvad: '90',
  nabbe: '90',
  shambhar: '100',
  sau: '100',
}

const DEVANAGARI_WORD_NUMBERS: Array<[RegExp, string]> = [
  [/नव्वद|नब्बे/g, '90'],
  [/ऐंशी|अस्सी/g, '80'],
  [/सत्तर/g, '70'],
  [/साठ/g, '60'],
  [/पन्नास|पचास/g, '50'],
  [/चाळीस|चालीस/g, '40'],
  [/तीस/g, '30'],
  [/अठ्ठावीस|अट्ठाईस/g, '28'],
  [/सत्तावीस|सत्ताईस/g, '27'],
  [/सव्वीस|छब्बीस/g, '26'],
  [/पंचवीस|पच्चीस/g, '25'],
  [/चोवीस|चौबीस/g, '24'],
  [/वीस|बीस/g, '20'],
  [/दहा|दस/g, '10'],
  [/नऊ|नौ/g, '9'],
  [/आठ/g, '8'],
  [/सात/g, '7'],
  [/सहा|छह/g, '6'],
  [/पाच|पाँच/g, '5'],
  [/चार/g, '4'],
  [/तीन/g, '3'],
  [/दोन|दो/g, '2'],
  [/एक/g, '1'],
  [/शून्य/g, '0'],
]

export function convertDevanagariDigits(input: string): string {
  return input.replace(/[०-९]/g, (ch) => DEVANAGARI_DIGITS[ch] ?? ch)
}

/**
 * Normalizes spoken English, Marathi, and Hindi number words (Romanized & Devanagari)
 * into Arabic digits so downstream extraction treats "one fifty by hundred",
 * "ekse pannas var shambhar", and "150 over 100" identically.
 */
export function normalizeSpokenNumbers(input: string): string {
  let text = convertDevanagariDigits(input)

  for (const [pattern, replacement] of COMPOUND_NUMBER_MAP) {
    text = text.replace(pattern, replacement)
  }

  for (const [pattern, replacement] of TENS_ONES_EN) {
    text = text.replace(pattern, replacement)
  }

  for (const [pattern, replacement] of DEVANAGARI_WORD_NUMBERS) {
    text = text.replace(pattern, replacement)
  }

  text = text.replace(/\b[a-zA-Z]+\b/g, (word) => {
    const lower = word.toLowerCase()
    return SINGLE_WORD_NUMBERS[lower] ?? word
  })

  text = text.replace(/\b100\s+(?:and\s+)?([1-9][0-9]?)\b/gi, (_, tail: string) => {
    return String(100 + Number(tail))
  })

  return text
}
