import {
  EMPTY_APPLICATION_FIELDS,
  FIELD_ORDER,
  type ApplicationFields,
  type FieldKey,
} from '../types'

const COURSE_PATTERNS: Array<[RegExp, string]> = [
  [/\b(?:b\s*\.?\s*tech|btech)\b/i, 'B.Tech'],
  [/\b(?:b\s*\.?\s*e\s*\.?|be)\b/i, 'B.E.'],
  [/\b(?:m\s*\.?\s*tech|mtech)\b/i, 'M.Tech'],
  [/\b(?:m\s*\.?\s*e\s*\.?|me)\b/i, 'M.E.'],
  [/\bmbbs\b/i, 'MBBS'],
  [/\b(?:b\s*\.?\s*sc\s*\.?|bsc)\b/i, 'B.Sc.'],
  [/\b(?:m\s*\.?\s*sc\s*\.?|msc)\b/i, 'M.Sc.'],
  [/\b(?:b\s*\.?\s*com\s*\.?|bcom)\b/i, 'B.Com'],
  [/\b(?:m\s*\.?\s*com\s*\.?|mcom)\b/i, 'M.Com'],
  [/\b(?:b\s*\.?\s*a\s*\.?|ba)\b/i, 'B.A.'],
  [/\b(?:m\s*\.?\s*a\s*\.?|ma)\b/i, 'M.A.'],
  [/\bbca\b/i, 'BCA'],
  [/\bmca\b/i, 'MCA'],
  [/\bbba\b/i, 'BBA'],
  [/\bmba\b/i, 'MBA'],
  [/\bllb\b/i, 'LLB'],
  [/\bllm\b/i, 'LLM'],
  [/\bph\s*\.?\s*d\b/i, 'Ph.D.'],
]

const NUMBER_WORDS: Record<string, number> = {
  zero: 0,
  one: 1,
  a: 1,
  an: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
  eleven: 11,
  twelve: 12,
  thirteen: 13,
  fourteen: 14,
  fifteen: 15,
  sixteen: 16,
  seventeen: 17,
  eighteen: 18,
  nineteen: 19,
  twenty: 20,
  thirty: 30,
  forty: 40,
  fifty: 50,
  sixty: 60,
  seventy: 70,
  eighty: 80,
  ninety: 90,
}

const ORDINALS: Record<string, string> = {
  first: 'First Year',
  '1st': 'First Year',
  one: 'First Year',
  second: 'Second Year',
  '2nd': 'Second Year',
  two: 'Second Year',
  third: 'Third Year',
  '3rd': 'Third Year',
  three: 'Third Year',
  fourth: 'Fourth Year',
  '4th': 'Fourth Year',
  four: 'Fourth Year',
  fifth: 'Fifth Year',
  '5th': 'Fifth Year',
  final: 'Final Year',
  last: 'Final Year',
}

function cleanCapture(value: string): string {
  return value
    .replace(/^(?:is|called|named|from|in|at)\s+/i, '')
    .replace(/\s+(?:please|thanks|thank you)$/i, '')
    .replace(/[\s,;:]+$/, '')
    .trim()
}

function firstCapture(text: string, patterns: RegExp[]): string {
  for (const pattern of patterns) {
    const match = text.match(pattern)
    if (match?.[1]) return cleanCapture(match[1])
  }
  return ''
}

function extractName(text: string): string {
  const patterns = [
    /(?:my name is|name is|mera naam|मेरा नाम|myself)\s+(.+?)(?=\s+(?:hai\b|h(?:ai)?\b|hoon\b|hun\b|and\b|aur\b|from\b|live\b|stay\b|reside\b|study\b|studying\b|at\b|i live\b|i study\b|main\b)|[,.;!?]|$)/iu,
    /\bi am\s+(?!in\b|from\b|at\b|a\b|studying\b|doing\b|currently\b)(.+?)(?=\s+(?:hai\b|hoon\b|hun\b|and\b|aur\b|from\b|live\b|stay\b|reside\b|study\b|studying\b|at\b|i live\b|i study\b|main\b)|[,.;!?]|$)/i,
    /\bi'm\s+(?!in\b|from\b|at\b|a\b|studying\b|doing\b|currently\b)(.+?)(?=\s+(?:and\b|from\b|live\b|stay\b|reside\b|study\b|studying\b|at\b|in\b|i live\b|i study\b|main\b)|[,.;!?]|$)/i,
  ]
  return firstCapture(text, patterns)
}

function extractPhone(text: string): string {
  const labeled = text.match(
    /(?:phone(?:\s+number)?|mobile(?:\s+number)?|contact(?:\s+number)?|number is)\s*(?:is|:|at)?\s*(\+?\s*91[\s-]?)?([6-9]\d{9})\b/i,
  )
  const standalone = text.match(/(?:^|\D)(\+?\s*91[\s-]?)?([6-9]\d{9})(?:\D|$)/)
  const match = labeled ?? standalone
  if (!match) return ''
  const digits = `${match[1] ?? ''}${match[2]}`.replace(/\D/g, '')
  return digits.length === 12 && digits.startsWith('91')
    ? `+${digits}`
    : digits.slice(-10)
}

function extractCity(text: string): string {
  return firstCapture(text, [
    /\b(?:i\s+)?(?:live|stay|reside)\s+(?:in|at)\s+([^,.!?;]+?)(?=\s+(?:and\b|where\b|while\b|my\b|i\b)|[,.;!?]|$)/i,
    /\b(?:city is|i am from|i'm from|from)\s+([^,.!?;]+?)(?=\s+(?:and\b|where\b|while\b|my\b|i\b)|[,.;!?]|$)/i,
    /\b(?:main|मैं)\s+([\p{L}][\p{L}'’-]+(?:\s+[\p{L}][\p{L}'’-]+){0,2})\s+(?:se\s+(?:hoon|hu|hun)|mein\s+(?:rehti|rahti|rahta|rehta)|me\s+(?:rehti|rahti|rahta|rehta))\b/iu,
  ])
}

function extractCollege(text: string): string {
  const correctedText = text.replace(/,\s*not\b[^.!?]*/gi, '')
  const studyLocation = correctedText.match(/\b(?:study|studying|pursuing|doing|enrolled|attend)\s+(?:[^,.!?;]*?\s+)?at\s+([^,.!?;]+?)(?=\s+(?:and\s+(?:i|we|my|in|year)\b|while\b|where\b)|[,.;!?]|$)/i)
  if (studyLocation?.[1]) return cleanCapture(studyLocation[1])

  const labelled = correctedText.match(/(?:my\s+)?college\s+(?:is|:)\s+([^,.!?;]+?)(?=\s+(?:and\s+i\b|while\b)|[,.;!?]|$)/i)
  if (labelled?.[1]) {
    const namedInstitution = labelled[1].match(/((?:[\p{L}\p{N}&'’()-]+\s+){0,5}(?:college|university|institute|school))\b/iu)
    if (namedInstitution?.[1]) return cleanCapture(namedInstitution[1])
    return cleanCapture(labelled[1])
  }

  const matches = correctedText.matchAll(
    /((?:[\p{L}\p{N}&'’()-]+\s+){0,5}(?:college|university|institute|school))\b/giu,
  )
  for (const match of matches) {
    let candidate = match[1].trim()
    const afterPreposition = candidate.match(/\b(?:at|in|from)\s+([^,.;!?]+)$/i)
    if (afterPreposition?.[1]) candidate = afterPreposition[1]
    candidate = candidate.replace(/^.*\b(?:main|mein|me|hoon|hu|hai|aur|and|study|studying|pursuing|doing|kar|rahi|raha|padh|i|my|the|your|our)\s+/i, '')
    if (/^(?:my|the|your|our|a|an)\b/i.test(candidate)) continue
    return cleanCapture(candidate)
  }
  return ''
}

function extractCourse(text: string): string {
  const fullSpecialization = /\belectronics\s+(?:and|&)\s+telecommunication(?:\s+engineering)?\b/i.test(text)
  const etcSpecialization = /\be\s*&\s*t\s*c\s*(?:engineering)?\b/i.test(text)
  if (fullSpecialization || etcSpecialization) {
    const degree = COURSE_PATTERNS.find(([pattern]) => pattern.test(text))?.[1]
    if (fullSpecialization) return `${degree ? `${degree} ` : ''}Electronics and Telecommunication Engineering`
    return degree ? `${degree} Electronics and Telecommunication Engineering` : 'E&TC Engineering'
  }

  for (const [pattern, label] of COURSE_PATTERNS) {
    if (pattern.test(text)) return label
  }

  const contextual = text.match(
    /(?:course\s+(?:is|of)|studying|pursuing|study|doing)\s+(?!at\b)([\p{L}][\p{L} .&-]{1,28}?)(?=\s+(?:at|in|from|this|and|for)\b|[,.;!?]|$)/iu,
  )
  return contextual?.[1] ? cleanCapture(contextual[1]) : ''
}

function extractYear(text: string): string {
  const match = text.match(
    /\b(first|1st|one|second|2nd|two|third|3rd|three|fourth|4th|four|fifth|5th|final|last)\s+year\b/i,
  )
  if (match?.[1]) return ORDINALS[match[1].toLowerCase()] ?? ''

  const reversed = text.match(
    /\byear\s+(?:of\s+study\s+)?(?:is\s+)?(first|1st|one|second|2nd|two|third|3rd|three|fourth|4th|four|fifth|5th|final|last)\b/i,
  )
  return reversed?.[1] ? ORDINALS[reversed[1].toLowerCase()] ?? '' : ''
}

function amountInWordsToNumber(value: string): number {
  const normalized = value
    .toLowerCase()
    .replace(/\b(?:rupees?|rs\.?|inr|₹|only|annual|yearly|per year)\b/g, ' ')
    .replace(/[,]/g, '')
    .replace(/\band\b/g, ' ')
    .trim()

  const numeric = normalized.match(/\d+(?:\.\d+)?/)
  if (numeric) {
    const base = Number(numeric[0])
    if (!Number.isFinite(base)) return 0
    if (/\b(?:crore|crores|cr)\b/.test(normalized)) return Math.round(base * 10_000_000)
    if (/\b(?:lakh|lakhs|lac|lacs)\b/.test(normalized)) return Math.round(base * 100_000)
    if (/\b(?:thousand|thousands|k)\b/.test(normalized)) return Math.round(base * 1_000)
    return Math.round(base)
  }

  let total = 0
  let group = 0
  for (const token of normalized.split(/\s+/)) {
    if (token in NUMBER_WORDS) {
      group += NUMBER_WORDS[token]
    } else if (token === 'hundred') {
      group = Math.max(group, 1) * 100
    } else if (['thousand', 'thousands'].includes(token)) {
      total += Math.max(group, 1) * 1_000
      group = 0
    } else if (['lakh', 'lakhs', 'lac', 'lacs'].includes(token)) {
      total += Math.max(group, 1) * 100_000
      group = 0
    } else if (['crore', 'crores'].includes(token)) {
      total += Math.max(group, 1) * 10_000_000
      group = 0
    }
  }
  return Math.round(total + group)
}

export function normalizeIncomeValue(value: string): string {
  const amount = amountInWordsToNumber(value)
  return amount > 0
    ? `₹${new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(amount)}`
    : ''
}

export function parseIncomeAmount(value: string): number {
  return amountInWordsToNumber(value)
}

function extractIncome(text: string): string {
  const match = text.match(
    /(?:annual\s+)?(?:family\s+)?income\s*(?:(?:is|of|around|about)\s*)?(?:₹|rs\.?|inr)?\s*([\w₹,.-]+(?:\s+[\w₹,.-]+){0,5}?)(?=\s+(?:not|but|and|per\s+year)\b|[,.;!?]|$)/i,
  )
  const amount = match?.[1]?.replace(/[.,;!?]+$/, '').trim()
  return amount ? normalizeIncomeValue(amount) : ''
}

function extractCategory(text: string): string {
  const labeled = text.match(
    /(?:category|caste category|reservation category)\s*(?:is|:|of)?\s*(general|obc|sc|st|ews|open|other|other backward classes|scheduled caste|scheduled tribe|economically weaker section)\b/i,
  )
  const candidate = labeled?.[1] ?? text.match(/\b(general|obc|sc|st|ews)\b/i)?.[1]
  if (!candidate) return ''
  const normalized = candidate.toLowerCase()
  const labels: Record<string, string> = {
    general: 'General',
    open: 'General',
    obc: 'OBC',
    'other backward classes': 'OBC',
    sc: 'SC',
    'scheduled caste': 'SC',
    st: 'ST',
    'scheduled tribe': 'ST',
    ews: 'EWS',
    'economically weaker section': 'EWS',
    other: 'Other',
  }
  return labels[normalized] ?? candidate.toUpperCase()
}

export function extractFieldsFromTranscript(transcript: string): ApplicationFields {
  const fields = { ...EMPTY_APPLICATION_FIELDS }
  const text = transcript.trim()
  if (!text) return fields

  fields.fullName = extractName(text)
  fields.phoneNumber = extractPhone(text)
  fields.city = extractCity(text)
  fields.college = extractCollege(text)
  fields.course = extractCourse(text)
  fields.yearOfStudy = extractYear(text)
  fields.annualFamilyIncome = extractIncome(text)
  fields.category = extractCategory(text)

  return fields
}

export function getMissingFields(fields: ApplicationFields): FieldKey[] {
  return FIELD_ORDER.filter((key) => !fields[key].trim() || !validateField(key, fields[key]).valid)
}

export function getNextMissingField(fields: ApplicationFields): FieldKey | null {
  return getMissingFields(fields)[0] ?? null
}

export function getQuestionForField(field: FieldKey): string {
  const questions: Record<FieldKey, string> = {
    fullName: 'What is your full name? Aapka poora naam kya hai?',
    phoneNumber: 'What is your phone number? Aapka phone number kya hai?',
    city: 'Which city do you live in? Aap kis shehar mein rehte hain?',
    college: 'What is your college name? Aapke college ka naam kya hai?',
    course: 'What course are you studying? Aap kaunsa course kar rahe hain?',
    yearOfStudy: 'Which year are you in? Aap kaunse year mein hain?',
    annualFamilyIncome: 'What is your annual family income? Aapki family income kitni hai?',
    category: 'What is your category? Aapki category kya hai?',
  }
  return questions[field]
}

export function validateField(
  field: FieldKey,
  value: string,
): { valid: boolean; message: string } {
  const trimmed = value.trim()
  if (!trimmed) return { valid: false, message: 'This detail is still needed.' }

  if (field === 'phoneNumber') {
    const digits = trimmed.replace(/\D/g, '')
    const valid = /^(?:\+?91)?[6-9]\d{9}$/.test(digits)
    return {
      valid,
      message: valid ? '' : 'Enter a valid 10-digit Indian mobile number.',
    }
  }

  if (field === 'annualFamilyIncome') {
    const amount = amountInWordsToNumber(trimmed)
    return {
      valid: amount > 0,
      message: amount > 0 ? '' : 'Add an amount such as ₹4,00,000 or four lakh.',
    }
  }

  return { valid: true, message: '' }
}

export function extractAnswerForField(
  transcript: string,
  field: FieldKey,
): string {
  const extracted = extractFieldsFromTranscript(transcript)[field]
  if (extracted) return extracted

  const answer = transcript.trim().replace(/^[,\s]+|[,\s]+$/g, '')
  if (!answer) return ''

  if (field === 'phoneNumber' && /^[+\d\s()-]{5,20}$/.test(answer)) {
    const digits = answer.replace(/\D/g, '')
    return digits.length === 12 && digits.startsWith('91') ? `+${digits}` : digits
  }

  if (field === 'annualFamilyIncome') return normalizeIncomeValue(answer)
  if (field === 'category') return extractCategory(answer) || answer
  if (field === 'yearOfStudy') return extractYear(answer) || answer
  if (field === 'fullName' && answer.length <= 70 && !/[.!?]/.test(answer)) return answer
  if (field === 'city' && answer.length <= 60 && !/[.!?]/.test(answer)) return answer
  if (field === 'college' && answer.length <= 90 && !/[.!?]/.test(answer)) return answer
  if (field === 'course' && answer.length <= 50 && !/[.!?]/.test(answer)) return answer
  return ''
}

export function mergeExtractedFields(
  current: ApplicationFields,
  incoming: ApplicationFields,
): ApplicationFields {
  return FIELD_ORDER.reduce((result, key) => {
    const value = incoming[key].trim()
    if (value) result[key] = value
    return result
  }, { ...current })
}
