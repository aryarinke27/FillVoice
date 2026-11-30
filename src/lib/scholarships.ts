import type { ApplicationFields } from '../types'
import { parseIncomeAmount } from './extract-fields'

export const OFFICIAL_NSP_URL = 'https://scholarships.gov.in/'
export const SCHOLARSHIP_SOURCE_NOTICE = 'Scholarship information is sourced from official government scholarship information. Please verify the latest eligibility and deadlines on the official portal before applying.'

export type FactKey =
  | 'fullTimeStudy'
  | 'womanOrGirl'
  | 'aicteApproved'
  | 'entryRouteEligible'
  | 'twoGirlsInFamily'
  | 'disabilityAtLeast40'
  | 'swanathCircumstance'
  | 'class12Above80thPercentile'
  | 'noOtherScholarship'

export type FactAnswer = 'yes' | 'no' | 'skip'
export type ScholarshipAnswers = Partial<Record<FactKey, FactAnswer>>

export type ScholarshipClarification = {
  key: FactKey
  question: string
}

type ScholarshipRecord = {
  id: string
  name: string
  targetStudentGroup: string
  educationRequirements: string
  courseRequirements: string
  incomeLimit: number
  incomeRequirement: string
  categoryRequirement: string | null
  otherEligibilityConditions: string[]
  officialSourceName: string
  officialSourceUrl: string
  applicationUrl: string
  requiredFacts: FactKey[]
  courseTrack: 'technical' | 'degree'
}

export type ScholarshipMatch = ScholarshipRecord & {
  matchLevel: 'Strong Match' | 'Possible Match' | 'Not Enough Information'
  matchReason: string
  profileEvidence: string[]
  needsVerification: string[]
}

const FACT_QUESTIONS: Record<FactKey, ScholarshipClarification> = {
  fullTimeStudy: { key: 'fullTimeStudy', question: 'To check this more accurately, are you currently enrolled in a regular, full-time course?' },
  womanOrGirl: { key: 'womanOrGirl', question: 'To check the Pragati scheme, are you a girl or woman student? You can also choose not to answer.' },
  aicteApproved: { key: 'aicteApproved', question: 'Is your current college or institute approved by AICTE? You can choose not to answer if you are unsure.' },
  entryRouteEligible: { key: 'entryRouteEligible', question: 'For a fresh AICTE scheme application, are you in the first year, or in the second year after lateral entry?' },
  twoGirlsInFamily: { key: 'twoGirlsInFamily', question: 'Would you be among no more than two girl students from your family receiving Pragati support?' },
  disabilityAtLeast40: { key: 'disabilityAtLeast40', question: 'For Saksham, do you meet its stated disability threshold of at least 40 percent? You can choose not to answer.' },
  swanathCircumstance: { key: 'swanathCircumstance', question: 'Do you meet one of the special circumstances listed for Swanath, such as being an orphan, a child of a parent who died due to COVID-19, or a ward of a martyred armed or paramilitary forces member? You can choose not to answer.' },
  class12Above80thPercentile: { key: 'class12Above80thPercentile', question: 'Did your Class 12 result place you above the 80th percentile in your board and stream?' },
  noOtherScholarship: { key: 'noOtherScholarship', question: 'Are you currently receiving another government scholarship or a fee waiver?' },
}

export function getScholarshipClarification(key: FactKey): ScholarshipClarification {
  return FACT_QUESTIONS[key]
}

const SCHOLARSHIPS: ScholarshipRecord[] = [
  {
    id: 'aicte-pragati',
    name: 'AICTE Pragati Scholarship Scheme for Girl Students',
    targetStudentGroup: 'Girl students pursuing an AICTE-approved technical diploma or degree.',
    educationRequirements: 'Fresh applicants are admitted to the first year, or to the second year through lateral entry, at an AICTE-approved institution. Renewal rules are separate.',
    courseRequirements: 'An AICTE-approved technical degree or diploma.',
    incomeLimit: 800_000,
    incomeRequirement: 'Annual family income must not exceed ₹8,00,000.',
    categoryRequirement: null,
    otherEligibilityConditions: [
      'The scheme provides for up to two girl students from a family.',
      'Applicants must not be receiving another central, state, or AICTE scholarship.',
    ],
    officialSourceName: 'National Scholarship Portal (NSP)',
    officialSourceUrl: OFFICIAL_NSP_URL,
    applicationUrl: OFFICIAL_NSP_URL,
    requiredFacts: ['womanOrGirl', 'aicteApproved', 'entryRouteEligible', 'twoGirlsInFamily', 'noOtherScholarship'],
    courseTrack: 'technical',
  },
  {
    id: 'aicte-saksham',
    name: 'AICTE Saksham Scholarship Scheme',
    targetStudentGroup: 'Students with a disability of at least 40 percent pursuing an AICTE-approved technical diploma or degree.',
    educationRequirements: 'Fresh applicants are admitted to the first year, or to the second year through lateral entry, at an AICTE-approved institution. Renewal rules are separate.',
    courseRequirements: 'An AICTE-approved technical degree or diploma.',
    incomeLimit: 800_000,
    incomeRequirement: 'Annual family income must not exceed ₹8,00,000.',
    categoryRequirement: null,
    otherEligibilityConditions: [
      'The stated disability threshold is at least 40 percent.',
      'Applicants must not be receiving another central or state government scholarship.',
    ],
    officialSourceName: 'National Scholarship Portal (NSP)',
    officialSourceUrl: OFFICIAL_NSP_URL,
    applicationUrl: OFFICIAL_NSP_URL,
    requiredFacts: ['disabilityAtLeast40', 'aicteApproved', 'entryRouteEligible', 'noOtherScholarship'],
    courseTrack: 'technical',
  },
  {
    id: 'aicte-swanath',
    name: 'AICTE Swanath Scholarship Scheme',
    targetStudentGroup: 'Eligible technical diploma or degree students in the special circumstances defined by the scheme, including orphans, children of parents who died due to COVID-19, and wards of armed or paramilitary forces personnel martyred in action.',
    educationRequirements: 'Fresh applicants are admitted to the first year, or to the second year through lateral entry, at an AICTE-approved institution. Renewal rules are separate.',
    courseRequirements: 'An AICTE-approved technical degree or diploma.',
    incomeLimit: 800_000,
    incomeRequirement: 'Annual family income must not exceed ₹8,00,000.',
    categoryRequirement: null,
    otherEligibilityConditions: [
      'The scheme defines additional qualifying family circumstances; check its current official criteria.',
      'Applicants must not be receiving another government scholarship.',
    ],
    officialSourceName: 'National Scholarship Portal (NSP)',
    officialSourceUrl: OFFICIAL_NSP_URL,
    applicationUrl: OFFICIAL_NSP_URL,
    requiredFacts: ['swanathCircumstance', 'aicteApproved', 'entryRouteEligible', 'noOtherScholarship'],
    courseTrack: 'technical',
  },
  {
    id: 'pm-usp-csss',
    name: 'PM-USP Central Sector Scheme of Scholarship for College and University Students',
    targetStudentGroup: 'Meritorious students pursuing higher education after Class 12.',
    educationRequirements: 'Students must be pursuing a regular degree course; the scheme uses Class 12 board and stream merit criteria.',
    courseRequirements: 'A regular college or university degree course.',
    incomeLimit: 450_000,
    incomeRequirement: 'Gross annual family income must not exceed ₹4,50,000.',
    categoryRequirement: null,
    otherEligibilityConditions: [
      'Applicants must be above the 80th percentile of successful candidates in their Class 12 board and stream.',
      'Applicants must not receive another scholarship or fee-waiver benefit covered by the scheme rules.',
    ],
    officialSourceName: 'National Scholarship Portal (NSP)',
    officialSourceUrl: OFFICIAL_NSP_URL,
    applicationUrl: OFFICIAL_NSP_URL,
    requiredFacts: ['fullTimeStudy', 'class12Above80thPercentile', 'noOtherScholarship'],
    courseTrack: 'degree',
  },
]

function isTechnicalCourse(course: string): boolean | null {
  const normalized = course.trim()
  if (!normalized) return null
  if (/\b(?:engineering|b\s*\.?\s*tech|btech|b\s*\.?\s*e\b|m\s*\.?\s*tech|mtech|diploma|polytechnic|computer science|information technology|electronics|mechanical|civil|electrical|architecture|pharmacy|bca|mca)\b/i.test(normalized)) return true
  if (/\b(?:b\s*\.?\s*a\b|b\s*\.?\s*com|b\s*\.?\s*sc|bba|mbbs|law|history|literature|psychology|sociology|commerce|arts)\b/i.test(normalized)) return false
  return null
}

function isDegreeCourse(course: string): boolean | null {
  const normalized = course.trim()
  if (!normalized) return null
  if (/\b(?:master|m\s*\.?\s*(?:tech|e|sc|a|com)|mba|mca|ph\s*\.?\s*d|postgraduate)\b/i.test(normalized)) return false
  if (/\b(?:bachelor|undergraduate|degree|b\s*\.?\s*(?:tech|e|sc|a|com|pharm)|bca|bba|mbbs|llb|engineering|diploma)\b/i.test(normalized)) return true
  return null
}

function answerIsTrue(answers: ScholarshipAnswers, key: FactKey): boolean | null {
  const answer = answers[key]
  if (answer === 'yes') return true
  if (answer === 'no') return false
  return null
}

function getCoreChecks(scholarship: ScholarshipRecord, fields: ApplicationFields) {
  const courseMatch = scholarship.courseTrack === 'technical'
    ? isTechnicalCourse(fields.course)
    : isDegreeCourse(fields.course)
  const income = parseIncomeAmount(fields.annualFamilyIncome)
  const incomeMatch = income > 0 ? income <= scholarship.incomeLimit : null
  return { courseMatch, incomeMatch }
}

export function matchScholarships(fields: ApplicationFields, answers: ScholarshipAnswers = {}): ScholarshipMatch[] {
  return SCHOLARSHIPS.flatMap((scholarship) => {
    const { courseMatch, incomeMatch } = getCoreChecks(scholarship, fields)
    const factValues = scholarship.requiredFacts.map((key) => answerIsTrue(answers, key))

    if (courseMatch === false || incomeMatch === false || factValues.some((value) => value === false)) return []

    const profileEvidence: string[] = []
    if (courseMatch === true) profileEvidence.push(`The course you entered (${fields.course}) aligns with the scheme’s listed course type.`)
    if (incomeMatch === true) profileEvidence.push('The annual family income you entered is within the published income ceiling.')
    if (fields.yearOfStudy.trim()) profileEvidence.push(`You shared that you are in ${fields.yearOfStudy}; the fresh-entry or renewal route still needs checking.`)

    const needsVerification = scholarship.requiredFacts
      .filter((key) => answerIsTrue(answers, key) !== true)
      .map((key) => FACT_QUESTIONS[key].question)
    if (courseMatch === null) needsVerification.unshift('Confirm that your course meets the scheme’s education and course requirements.')
    if (incomeMatch === null) needsVerification.unshift('Confirm that your annual family income is within the scheme’s stated limit.')

    const allKnownCriteriaSatisfied = courseMatch === true && incomeMatch === true && factValues.every((value) => value === true)
    const hasUsefulEvidence = courseMatch === true && incomeMatch === true
    const matchLevel: ScholarshipMatch['matchLevel'] = allKnownCriteriaSatisfied
      ? 'Strong Match'
      : hasUsefulEvidence
        ? 'Possible Match'
        : 'Not Enough Information'

    const matchReason = matchLevel === 'Strong Match'
      ? 'The information you chose to share appears to satisfy the basic criteria checked here. Other official conditions and documents still need verification.'
      : hasUsefulEvidence
        ? 'Some details in your profile align with the scheme. One or more important conditions are not in your application yet and need your confirmation.'
        : 'There is not enough information in your profile to make a meaningful match yet. Review the criteria and confirm the missing details if you wish.'

    return [{
      ...scholarship,
      matchLevel,
      matchReason,
      profileEvidence,
      needsVerification,
    }]
  }).sort((left, right) => {
    const rank = { 'Strong Match': 0, 'Possible Match': 1, 'Not Enough Information': 2 }
    return rank[left.matchLevel] - rank[right.matchLevel]
  })
}

export function parseFactAnswer(transcript: string): FactAnswer | null {
  const answer = transcript.trim().toLowerCase()
  if (/\b(?:yes|yeah|yep|correct|right|haan|han|ha|ji|bilkul)\b/.test(answer) || /हाँ|हां|जी/.test(answer)) return 'yes'
  if (/\b(?:no|nope|nah|nahi|nahin|not really)\b/.test(answer) || /नहीं|नही/.test(answer)) return 'no'
  if (/\b(?:skip|pass|prefer not|not say|rather not)\b/.test(answer)) return 'skip'
  return null
}

export type ScholarshipResponse = {
  text: string
  clarification?: ScholarshipClarification
}

function relevantScholarship(question: string, matches: ScholarshipMatch[], selectedId?: string): ScholarshipMatch | undefined {
  const query = question.toLowerCase()
  const targetedId = /pragati|girl|girls|women|woman|mahila/.test(query)
    ? 'aicte-pragati'
    : /saksham|disab|disabled|अपंग/.test(query)
      ? 'aicte-saksham'
      : /swanath|orphan|covid|martyr|shaheed/.test(query)
        ? 'aicte-swanath'
        : /pm\s*[- ]?usp|central sector|80th|percentile|class 12|class xii/.test(query)
          ? 'pm-usp-csss'
          : /engineer|engineering|technical|technical course/.test(query)
            ? 'aicte-pragati'
            : undefined
  return matches.find((match) => match.id === targetedId)
    ?? matches.find((match) => match.id === selectedId)
    ?? matches[0]
}

export function answerScholarshipQuestion(
  question: string,
  matches: ScholarshipMatch[],
  selectedScholarshipId?: string,
  answers: ScholarshipAnswers = {},
): ScholarshipResponse {
  const query = question.toLowerCase()
  const selected = relevantScholarship(question, matches, selectedScholarshipId)
  if (!question.trim()) return { text: 'Ask which scholarship looks like the closest match, why it appeared, or about a specific eligibility condition.' }

  if (/\b(?:income|limit|aay|aaya|kitni|kitna|rupee|₹|lakh|crore)\b/.test(query)) {
    const target = selected ?? matches[0]
    if (!target) return { text: 'I could not find a current match to compare. Please check the official National Scholarship Portal for the latest scheme information.' }
    return { text: `${target.name}: the published annual family income ceiling listed here is ${target.incomeRequirement} Please verify the latest rules on the official portal.` }
  }

  if (/\b(?:best|kaunsi|kaun si|mere liye|recommend|suggest)\b/.test(query)) {
    if (!selected) return { text: 'I could not find a clear potential match from the details provided. You can still browse official schemes on the National Scholarship Portal.' }
    return { text: `Based on what you shared, ${selected.name} is currently the closest potential match because ${selected.matchReason.toLowerCase()} You may be eligible based on the information provided, but please verify the complete criteria on the official National Scholarship Portal before applying.` }
  }

  if (/\b(?:why|match|show|kyun|kyu|dikha|dikhaya)\b/.test(query)) {
    if (!selected) return { text: 'There is no current potential match to explain. You can still review schemes and their latest criteria on the official National Scholarship Portal.' }
    const evidence = selected.profileEvidence[0] ?? 'Your current application does not contain enough detail to confirm a profile match.'
    return { text: `${selected.name} appeared because ${evidence.toLowerCase()} ${selected.matchReason} This is a preliminary match, not an official eligibility decision.` }
  }

  if (/\b(?:eligible|eligibility|qualify|apply|main apply|main eligible)\b/.test(query)) {
    if (!selected) return { text: 'I cannot confirm a match from the information available. Please compare your details with the current official criteria on the National Scholarship Portal.' }
    const missingFact = selected.requiredFacts.find((key) => answerIsTrue(answers, key) === null)
    if (missingFact) {
      const clarification = FACT_QUESTIONS[missingFact]
      return {
        text: `You may be a potential match for ${selected.name}, but I cannot confirm eligibility. ${clarification.question}`,
        clarification,
      }
    }
    return { text: `Your profile shows a ${selected.matchLevel.toLowerCase()} for ${selected.name}. This is only a preliminary match, not an official eligibility decision. Please verify every condition on the official portal.` }
  }

  if (/\b(?:engineering|engineer|technical|girl|women|woman|mahila|disab|swanath|orphan|covid|pm\s*[- ]?usp)\b/.test(query) && selected) {
    const missingFact = selected.requiredFacts.find((key) => answerIsTrue(answers, key) === null)
    if (missingFact) {
      const clarification = FACT_QUESTIONS[missingFact]
      return { text: `${selected.name} may be relevant to that student group. ${clarification.question}`, clarification }
    }
  }

  if (!selected) return { text: 'I could not find a clear potential match in the current local list. Check the official National Scholarship Portal for current schemes and criteria.' }
  return { text: `${selected.name} is a ${selected.matchLevel.toLowerCase()} based on the details provided. ${selected.matchReason} Please verify complete eligibility on the official portal.` }
}
