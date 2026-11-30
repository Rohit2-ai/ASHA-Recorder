import { APP_SETTINGS, type BpThreshold } from '../config/settings'
import type {
  ConversationStep,
  FieldMetaMap,
  Gender,
  IronAdherence,
  LanguageMode,
  ResolvedLanguage,
  VisitType,
} from '../types/asha'
import { normalizeSpokenNumbers } from './numberNormalizer'

export function createInitialFieldMeta(
  confidence: 'high' | 'low' = 'high'
): FieldMetaMap {
  return {
    beneficiaryName: { confidence, attempts: 0, confirmed: false },
    gender: { confidence, attempts: 0, confirmed: false },
    age: { confidence, attempts: 0, confirmed: false },
    isPregnant: { confidence, attempts: 0, confirmed: false },
    pregnancyMonths: { confidence, attempts: 0, confirmed: false },
    ironTablets: { confidence, attempts: 0, confirmed: false },
    systolic: { confidence, attempts: 0, confirmed: false },
    diastolic: { confidence, attempts: 0, confirmed: false },
    visitType: { confidence: 'high', attempts: 0, confirmed: false },
    followUpNeeded: { confidence: 'high', attempts: 0, confirmed: false },
    followUpDate: { confidence: 'high', attempts: 0, confirmed: false },
    notes: { confidence: 'high', attempts: 0, confirmed: false },
  }
}

export function detectLanguage(
  transcript: string,
  selectedMode: LanguageMode
): ResolvedLanguage {
  if (selectedMode !== 'auto') {
    return selectedMode
  }
  const lower = transcript.toLowerCase()

  const marathiHints = [
    'aahe',
    'ahe',
    'ghete',
    'ghet',
    'naav',
    'garodar',
    'mahinyanchi',
    'hoy',
    'punha',
    'nako',
    'stri',
    'purush',
    'आहे',
    'घेते',
    'गरोदर',
    'होय',
    'नाव',
    'गोळी',
    'महिने',
    'स्त्री',
    'नको',
  ]
  if (marathiHints.some((hint) => lower.includes(hint))) {
    return 'mr'
  }

  const hindiHints = [
    'hai',
    'hain',
    'leti',
    'khati',
    'naam',
    'garbhavati',
    'haan',
    'dawai',
    'dubara',
    'mahila',
    'है',
    'हैं',
    'लेती',
    'खाती',
    'गर्भवती',
    'हाँ',
    'नाम',
    'दवाई',
    'महिला',
  ]
  if (hindiHints.some((hint) => lower.includes(hint))) {
    return 'hi'
  }

  return 'en'
}

export function toLocalIsoDate(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function isAboveBpThreshold(
  systolic: number | null,
  diastolic: number | null,
  threshold: BpThreshold = APP_SETTINGS.bpWarningThreshold
): boolean {
  if (systolic === null || diastolic === null) return false
  return systolic >= threshold.systolic || diastolic >= threshold.diastolic
}

export function parseYesNo(utterance: string): boolean | null {
  const cleaned = utterance
    .trim()
    .toLowerCase()
    .replace(/[.,!?।]/g, '')

  const yesWords = [
    'yes',
    'yeah',
    'yep',
    'correct',
    'right',
    'ok',
    'okay',
    'confirm',
    'save',
    'haan',
    'han',
    'ha',
    'hoy',
    'ho',
    'barobar',
    'theek hai',
    'thik hai',
    'sahi hai',
    'होय',
    'हो',
    'बरोबर',
    'हाँ',
    'हां',
    'सही है',
    'ठीक है',
  ]
  const noWords = [
    'no',
    'nope',
    'nah',
    'nahi',
    'naahi',
    'nako',
    'na',
    'mat',
    'नाही',
    'नको',
    'नहीं',
    'ना',
  ]

  if (yesWords.some((w) => cleaned === w || cleaned.startsWith(`${w} `))) {
    return true
  }
  if (noWords.some((w) => cleaned === w || cleaned.startsWith(`${w} `))) {
    return false
  }
  return null
}

export type VoiceCommand =
  | { type: 'repeat' }
  | { type: 'skip' }
  | { type: 'back' }
  | { type: 'cancel' }
  | { type: 'correct'; targetStep: ConversationStep | null }

const FIELD_ALIAS_MAP: Array<[RegExp, ConversationStep]> = [
  [/\b(?:name|naav|nav|naam)\b|नाव|नाम/i, 'name'],
  [/\b(?:gender|sex|ling)\b|लिंग/i, 'gender'],
  [/\b(?:age|vay|umar)\b|वय|उम्र/i, 'age'],
  [/\b(?:pregnant|pregnancy|garodar|garbhavati)\b|गरोदर|गर्भवती/i, 'pregnant'],
  [/\b(?:months?|mahine)\b|महिने|महीने/i, 'pregnancyMonths'],
  [/\b(?:iron|tablets?|goli|golya|dawai)\b|गोळी|गोली/i, 'ironTablets'],
  [/\b(?:bp|blood\s*pressure|pressure|raktadaab)\b|रक्तदाब|बीपी/i, 'bloodPressure'],
  [/\b(?:visit\s*type|type)\b|प्रकार/i, 'visitType'],
  [/\b(?:follow[\s-]?up\s*date|next\s*visit|date|tarikh)\b|तारीख/i, 'followUpDate'],
  [/\b(?:follow[\s-]?up)\b/i, 'followUpNeeded'],
  [/\b(?:notes?|note|nond)\b|नोंद|नोट/i, 'notes'],
]

export function parseVoiceCommand(utterance: string): VoiceCommand | null {
  const cleaned = utterance
    .trim()
    .toLowerCase()
    .replace(/[.,!?।]/g, '')

  if (
    /^(?:repeat|say\s+again|pardon|punha\s+(?:bola|sanga)|phir\s+se\s+bolo|dobara\s+bolo)$/i.test(
      cleaned
    ) ||
    /^(?:पुन्हा\s*(?:बोला|सांगा)|फिर\s*से\s*बोलो|दोबारा\s*बोलो|दोहराएँ)$/i.test(cleaned)
  ) {
    return { type: 'repeat' }
  }

  if (
    /^(?:skip|next|pude|pudhe|chhodo|chodo|aage)$/i.test(cleaned) ||
    /^(?:पुढे|सोडा|छोड़ो|आगे)$/i.test(cleaned)
  ) {
    return { type: 'skip' }
  }

  if (
    /^(?:back|go\s+back|previous|mage|maghe|piche)$/i.test(cleaned) ||
    /^(?:मागे|मागे\s*जा|पीछे)$/i.test(cleaned)
  ) {
    return { type: 'back' }
  }

  if (
    /^(?:cancel|stop|exit|quit|band\s+kara|radd)$/i.test(cleaned) ||
    /^(?:रद्द|रद्द\s*करा|बंद\s*करा|रोको)$/i.test(cleaned)
  ) {
    return { type: 'cancel' }
  }

  // "correct <field>" / "edit <field>" / "change <field>"
  if (
    /\b(?:correct|edit|change|fix|update|durust|badal|sudhar)\b|दुरुस्त|बदला|सुधार/i.test(
      cleaned
    )
  ) {
    for (const [pattern, step] of FIELD_ALIAS_MAP) {
      if (pattern.test(utterance)) {
        return { type: 'correct', targetStep: step }
      }
    }
    return { type: 'correct', targetStep: null }
  }

  return null
}

const STOPWORDS_FOR_NAME = new Set([
  'the',
  'a',
  'an',
  'she',
  'her',
  'he',
  'his',
  'patient',
  'beneficiary',
  'blood',
  'pressure',
  'bp',
  'iron',
  'tablets',
  'tablet',
  'goli',
  'golya',
  'dawai',
  'pregnant',
  'months',
  'month',
  'mahine',
  'garodar',
  'garbhavati',
  'regular',
  'irregular',
  'regularly',
  'not',
  'taking',
  'yes',
  'no',
  'haan',
  'hoy',
  'nahi',
  'today',
  'visit',
  'follow',
  'followup',
  'age',
  'years',
  'vay',
  'umar',
  'is',
  'was',
  'are',
  'aahe',
  'ahe',
  'hai',
  'ki',
  'ka',
  'ke',
  'and',
  'over',
  'by',
  'reading',
  'next',
  'date',
  'name',
  'naav',
  'naam',
  'male',
  'female',
  'other',
  'woman',
  'man',
  'mahila',
  'stri',
  'purush',
  'skip',
  'back',
  'cancel',
  'repeat',
])

function toTitleCase(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .map((part) =>
      part.length > 0
        ? part.charAt(0).toUpperCase() + part.slice(1).toLowerCase()
        : ''
    )
    .join(' ')
}

export function extractName(
  rawText: string,
  allowSinglePhrase = false
): string | null {
  const explicitPatterns = [
    /(?:name\s+is|beneficiary\s+is|patient\s+is|patient\s+name|naav|nav|naam|नाव|नाम)\s*[:-]?\s*([A-Za-z\p{Script=Devanagari}]{2,20}(?:\s+[A-Za-z\p{Script=Devanagari}]{2,20})?)/iu,
    /^([A-Za-z\p{Script=Devanagari}]{2,20}(?:\s+[A-Za-z\p{Script=Devanagari}]{2,20})?)\s*[,:]?\s+(?:is|female|male|other|stri|purush|mahila|age|vay|umar|aahe|ahe|hai|ko|ji|tai|bai|\d+\s*(?:months?|mahine|years?|varsha))/iu,
  ]

  for (const pattern of explicitPatterns) {
    const match = rawText.match(pattern)
    if (match?.[1]) {
      const words = match[1]
        .trim()
        .split(/\s+/)
        .filter((w) => !STOPWORDS_FOR_NAME.has(w.toLowerCase()))
      if (words.length > 0) {
        const cleaned = words.slice(0, 2).join(' ')
        return /\p{Script=Devanagari}/u.test(cleaned) ? cleaned : toTitleCase(cleaned)
      }
    }
  }

  if (allowSinglePhrase) {
    const cleaned = rawText.replace(/[.,!?।]/g, '').trim()
    const words = cleaned
      .split(/\s+/)
      .filter((w) => w.length >= 2 && !STOPWORDS_FOR_NAME.has(w.toLowerCase()))
    if (words.length >= 1 && words.length <= 3 && !/\d/.test(cleaned)) {
      const joined = words.join(' ')
      return /\p{Script=Devanagari}/u.test(joined) ? joined : toTitleCase(joined)
    }
  }

  // Fallback: first capitalized word in sentence that isn't a stopword
  const tokens = rawText.replace(/[.,!?]/g, ' ').split(/\s+/)
  for (const token of tokens) {
    if (
      token.length >= 3 &&
      /^[A-Z][a-z]+$/.test(token) &&
      !STOPWORDS_FOR_NAME.has(token.toLowerCase())
    ) {
      return token
    }
  }

  return null
}

export function extractGender(text: string): Gender | null {
  const lower = text.toLowerCase()
  if (
    /\b(?:female|woman|girl|she|her|mahila|stri|stree|bai|ladki|aurat)\b|महिला|स्त्री|मुलगी|औरत/i.test(
      lower
    )
  ) {
    return 'female'
  }
  if (
    /\b(?:male|man|boy|he|his|purush|aadmi|mulga|ladka)\b|पुरुष|आदमी|मुलगा|लड़का/i.test(
      lower
    )
  ) {
    return 'male'
  }
  if (/\b(?:other|itar|anya|third\s+gender|transgender)\b|इतर|अन्य/i.test(lower)) {
    return 'other'
  }
  return null
}

export function extractAge(
  normalizedText: string,
  allowBareNumber = false
): { value: number | null; outOfRange: boolean } {
  const patterns = [
    /(?:age|aged|vay|umar|वय|उम्र)\s*(?:is|aahe|hai|:)?\s*(-?\d{1,3})\b/i,
    /\b(-?\d{1,3})\s*(?:years?\s*old|yrs?|years?|varsha|saal|वर्ष|साल)\b/i,
    /,\s*(-?\d{1,3})\b/,
  ]
  for (const pattern of patterns) {
    const match = normalizedText.match(pattern)
    if (match?.[1]) {
      const val = Number(match[1])
      if (
        val >= APP_SETTINGS.validationRanges.age.min &&
        val <= APP_SETTINGS.validationRanges.age.max
      ) {
        return { value: val, outOfRange: false }
      }
      return { value: null, outOfRange: true }
    }
  }

  if (allowBareNumber) {
    const bare = normalizedText.match(/\b(-?\d{1,3})\b/)
    if (bare?.[1]) {
      const val = Number(bare[1])
      if (
        val >= APP_SETTINGS.validationRanges.age.min &&
        val <= APP_SETTINGS.validationRanges.age.max
      ) {
        return { value: val, outOfRange: false }
      }
      return { value: null, outOfRange: true }
    }
  }

  return { value: null, outOfRange: false }
}

export function extractPregnancyStatus(
  rawText: string,
  normalizedText: string
): boolean | null {
  const lower = rawText.toLowerCase()
  if (
    /\bnot\s+pregnant\b|\bgarodar\s+nahi\b|\bgarbhavati\s+nahi\b|गरोदर\s+नाही|गर्भवती\s+नहीं/i.test(
      lower
    )
  ) {
    return false
  }
  if (
    /\b(?:pregnant|garodar|garbhavati|anc)\b|गरोदर|गर्भवती/i.test(lower) ||
    extractPregnancyMonths(normalizedText).value !== null
  ) {
    return true
  }
  return null
}

export function extractPregnancyMonths(
  normalizedText: string,
  allowBareNumber = false
): { value: number | null; outOfRange: boolean } {
  const patterns = [
    /\b(-?\d{1,2})(?:st|nd|rd|th)?\s*(?:months?|mahine|mahina|mahinyanchi|महिने|महीने)\s*(?:pregnant|garodar|garbhavati|गरोदर|गर्भवती|ki\s+garbhavati)?/i,
    /(?:pregnant|garodar|garbhavati|गरोदर|गर्भवती)\s*(?:for|since|aahe|hai)?\s*(-?\d{1,2})\s*(?:months?|mahine|महिने|महीने)/i,
  ]
  for (const pattern of patterns) {
    const match = normalizedText.match(pattern)
    if (match?.[1]) {
      const val = Number(match[1])
      if (
        val >= APP_SETTINGS.validationRanges.pregnancyMonths.min &&
        val <= APP_SETTINGS.validationRanges.pregnancyMonths.max
      ) {
        return { value: val, outOfRange: false }
      }
      return { value: null, outOfRange: true }
    }
  }

  if (allowBareNumber) {
    const bare = normalizedText.match(/\b(-?\d{1,2})\b/)
    if (bare?.[1]) {
      const val = Number(bare[1])
      if (
        val >= APP_SETTINGS.validationRanges.pregnancyMonths.min &&
        val <= APP_SETTINGS.validationRanges.pregnancyMonths.max
      ) {
        return { value: val, outOfRange: false }
      }
      return { value: null, outOfRange: true }
    }
  }

  return { value: null, outOfRange: false }
}

export function extractBloodPressure(
  normalizedText: string
): { systolic: number | null; diastolic: number | null; outOfRange: boolean } {
  const bpPatterns = [
    /\b(\d{2,3})\s*(?:over|by|upon|var|\/|te|aur|आणि|और)\s*(\d{2,3})\b/i,
    /(?:bp|blood\s*pressure|raktadaab|रक्तदाब|बीपी)\s*(?:is|aahe|hai|:)?\s*(\d{2,3})\s+(\d{2,3})\b/i,
    /^\s*(\d{2,3})\s+(\d{2,3})\s*$/,
  ]
  const { systolic: sysRange, diastolic: diaRange } =
    APP_SETTINGS.validationRanges

  for (const pattern of bpPatterns) {
    const match = normalizedText.match(pattern)
    if (match?.[1] && match?.[2]) {
      const sys = Number(match[1])
      const dia = Number(match[2])
      if (
        sys >= sysRange.min &&
        sys <= sysRange.max &&
        dia >= diaRange.min &&
        dia <= diaRange.max &&
        sys > dia
      ) {
        return { systolic: sys, diastolic: dia, outOfRange: false }
      }
      return { systolic: null, diastolic: null, outOfRange: true }
    }
  }
  return { systolic: null, diastolic: null, outOfRange: false }
}

export function extractIronAdherence(text: string): IronAdherence | null {
  const lower = text.toLowerCase()

  const nonePatterns = [
    /\bno\s+iron\s+tablets?\b/i,
    /\bnot\s+taking\s+any\s+(?:iron|tablet|tablets|goli)\b/i,
    /\bnever\s+takes?\s+(?:iron|tablet|tablets|goli)\b/i,
    /\b(?:bilkul|ekdum)\s+nahi\b/i,
    /\bnone\b/i,
    /गोळी\s+नाहीच|घेत\s+नाही|बिलकुल\s+नहीं|नहीं\s+ले\s+रहीं/,
  ]
  if (nonePatterns.some((p) => p.test(lower) || p.test(text))) {
    return 'none'
  }

  const irregularPatterns = [
    /\bnot\s+taking\b.*\bregular(?:ly)?\b/i,
    /\birregular(?:ly)?\b/i,
    /\bsometimes\b|\bskipping\b|\bskips\b/i,
    /\b(?:goli|golya|tablet|tablets|dawai|iron)\s+(?:niyamit\s+)?nahi\s+(?:ghete|ghet|khete|khati|leti|let)\b/i,
    /\bniyamit\s+nahi\b/i,
    /\bkabhi\s+kabhi\b/i,
    /गोळी\s+नाही\s+घेत|नियमित\s+नाही|दवाई\s+नहीं\s+लेती|अनियमित/,
  ]
  if (irregularPatterns.some((p) => p.test(lower) || p.test(text))) {
    return 'irregular'
  }

  const regularPatterns = [
    /\btaking\b.*\bregular(?:ly)?\b/i,
    /\biron\s+tablets?\s+(?:is\s+|are\s+)?regular\b/i,
    /\b(?:daily|regular|regularly)\b/i,
    /\b(?:roz|roj|niyamit)\s+(?:ghete|ghet|khati|leti)\b/i,
    /\b(?:goli|golya|dawai|iron)\s+(?:roz|roj|niyamit)\b/i,
    /नियमित\s+घेते|रोज़\s+लेती|नियमित/,
  ]
  if (regularPatterns.some((p) => p.test(lower) || p.test(text))) {
    return 'regular'
  }

  return null
}

export function extractVisitType(text: string): VisitType | null {
  const lower = text.toLowerCase()
  if (/\banc\b|antenatal/i.test(lower)) return 'ANC'
  if (/\bpnc\b|postnatal|delivery|balantpan|prasuti|बाळंतपण|प्रसूती/i.test(lower)) {
    return 'PNC'
  }
  if (/\bfollow[\s-]?up\b|punha\s+bhet|dubara|फॉलो|पुन्हा/i.test(lower)) {
    return 'Follow-up'
  }
  if (/\bgeneral\b|routine|samanya|सामान्य/i.test(lower)) {
    return 'General'
  }
  return null
}

const MONTH_INDEX: Record<string, number> = {
  january: 0,
  jan: 0,
  february: 1,
  feb: 1,
  march: 2,
  mar: 2,
  april: 3,
  apr: 3,
  may: 4,
  june: 5,
  jun: 5,
  july: 6,
  jul: 6,
  august: 7,
  aug: 7,
  september: 8,
  sep: 8,
  sept: 8,
  october: 9,
  oct: 9,
  november: 10,
  nov: 10,
  december: 11,
  dec: 11,
  डिसेंबर: 11,
  दिसंबर: 11,
  जानेवारी: 0,
  जनवरी: 0,
}

export function extractFollowUpDate(
  normalizedText: string,
  referenceDate: Date = new Date()
): string | null {
  const lower = normalizedText.toLowerCase()

  if (/\b(?:today|aaj)\b|आज/i.test(lower)) {
    return toLocalIsoDate(referenceDate)
  }
  if (/\b(?:tomorrow|udya|kal)\b|उद्या|कल/i.test(lower)) {
    const d = new Date(referenceDate)
    d.setDate(d.getDate() + 1)
    return toLocalIsoDate(d)
  }
  if (
    /\b(?:next\s+week|pudhil\s+aathavada|agle\s+hafte)\b|पुढील\s+आठवडा|अगले\s+हफ्ते/i.test(
      lower
    )
  ) {
    const d = new Date(referenceDate)
    d.setDate(d.getDate() + 7)
    return toLocalIsoDate(d)
  }

  const inDaysMatch = lower.match(
    /\bin\s+(\d{1,2})\s+days?\b|\b(\d{1,2})\s+(?:days?|divas|din)\s*(?:later|nantar|baad)?\b/i
  )
  if (inDaysMatch) {
    const days = Number(inDaysMatch[1] ?? inDaysMatch[2])
    if (days >= 1 && days <= 90) {
      const d = new Date(referenceDate)
      d.setDate(d.getDate() + days)
      return toLocalIsoDate(d)
    }
  }

  const dayMonth = lower.match(
    /\b(\d{1,2})(?:st|nd|rd|th)?\s+(january|jan|february|feb|march|mar|april|apr|may|june|jun|july|jul|august|aug|september|sep|sept|october|oct|november|nov|december|dec|डिसेंबर|दिसंबर|जानेवारी|जनवरी)\b/i
  )
  if (dayMonth) {
    const day = Number(dayMonth[1])
    const month = MONTH_INDEX[dayMonth[2].toLowerCase()]
    if (month !== undefined && day >= 1 && day <= 31) {
      const candidate = new Date(referenceDate.getFullYear(), month, day)
      if (
        candidate <
        new Date(
          referenceDate.getFullYear(),
          referenceDate.getMonth(),
          referenceDate.getDate()
        )
      ) {
        candidate.setFullYear(candidate.getFullYear() + 1)
      }
      return toLocalIsoDate(candidate)
    }
  }

  const monthDay = lower.match(
    /\b(january|jan|february|feb|march|mar|april|apr|may|june|jun|july|jul|august|aug|september|sep|sept|october|oct|november|nov|december|dec)\s+(\d{1,2})(?:st|nd|rd|th)?\b/i
  )
  if (monthDay) {
    const month = MONTH_INDEX[monthDay[1].toLowerCase()]
    const day = Number(monthDay[2])
    if (month !== undefined && day >= 1 && day <= 31) {
      const candidate = new Date(referenceDate.getFullYear(), month, day)
      if (
        candidate <
        new Date(
          referenceDate.getFullYear(),
          referenceDate.getMonth(),
          referenceDate.getDate()
        )
      ) {
        candidate.setFullYear(candidate.getFullYear() + 1)
      }
      return toLocalIsoDate(candidate)
    }
  }

  const isoMatch = lower.match(/\b(\d{4})-(\d{2})-(\d{2})\b/)
  if (isoMatch) {
    return `${isoMatch[1]}-${isoMatch[2]}-${isoMatch[3]}`
  }

  const dmyMatch = lower.match(/\b(\d{1,2})[/-](\d{1,2})(?:[/-](\d{2,4}))?\b/)
  if (dmyMatch) {
    const day = Number(dmyMatch[1])
    const month = Number(dmyMatch[2]) - 1
    const yearRaw = dmyMatch[3]
      ? Number(dmyMatch[3])
      : referenceDate.getFullYear()
    const year = yearRaw < 100 ? 2000 + yearRaw : yearRaw
    if (month >= 0 && month <= 11 && day >= 1 && day <= 31) {
      return toLocalIsoDate(new Date(year, month, day))
    }
  }

  return null
}

export function formatNormalizedText(rawText: string): string {
  return normalizeSpokenNumbers(rawText)
}
