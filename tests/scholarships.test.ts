import { describe, expect, it } from 'vitest'
import { answerScholarshipQuestion, matchScholarships, OFFICIAL_NSP_URL } from '../src/lib/scholarships'
import type { ApplicationFields } from '../src/types'

const profile: ApplicationFields = {
  fullName: 'Riya Sharma',
  phoneNumber: '9876543210',
  city: 'Pune',
  college: 'Example Institute',
  course: 'B.Tech Computer Science',
  yearOfStudy: 'Third Year',
  annualFamilyIncome: '₹4,00,000',
  category: 'OBC',
}

describe('official scholarship matching', () => {
  it('uses the real scheme names and official NSP source', () => {
    const matches = matchScholarships(profile)
    expect(matches.map(({ name }) => name)).toEqual(expect.arrayContaining([
      'AICTE Pragati Scholarship Scheme for Girl Students',
      'AICTE Saksham Scholarship Scheme',
      'AICTE Swanath Scholarship Scheme',
      'PM-USP Central Sector Scheme of Scholarship for College and University Students',
    ]))
    expect(matches.every((match) => match.officialSourceUrl === OFFICIAL_NSP_URL)).toBe(true)
    expect(matches.every((match) => match.matchLevel === 'Possible Match')).toBe(true)
  })

  it('does not infer gender, disability, or special family circumstances', () => {
    const matches = matchScholarships(profile)
    expect(matches.find((match) => match.id === 'aicte-pragati')?.needsVerification.join(' ')).toContain('girl or woman')
    expect(matches.find((match) => match.id === 'aicte-saksham')?.needsVerification.join(' ')).toContain('40 percent')
    expect(matches.find((match) => match.id === 'aicte-swanath')?.needsVerification.join(' ')).toContain('special circumstances')
  })

  it('recalculates to a strong match only after the known criteria are confirmed', () => {
    const matches = matchScholarships(profile, {
      womanOrGirl: 'yes',
      aicteApproved: 'yes',
      entryRouteEligible: 'yes',
      twoGirlsInFamily: 'yes',
      noOtherScholarship: 'yes',
      disabilityAtLeast40: 'no',
      swanathCircumstance: 'no',
    })
    expect(matches.find((match) => match.id === 'aicte-pragati')?.matchLevel).toBe('Strong Match')
    expect(matches.some((match) => match.id === 'aicte-saksham')).toBe(false)
    expect(matches.some((match) => match.id === 'aicte-swanath')).toBe(false)
  })

  it('does not show schemes whose published income ceiling is exceeded', () => {
    const highIncome = { ...profile, annualFamilyIncome: '₹20,00,000' }
    expect(matchScholarships(highIncome)).toHaveLength(0)
  })

  it('marks unknown course information as not enough information', () => {
    const unknownCourse = { ...profile, course: 'My course' }
    expect(matchScholarships(unknownCourse).every((match) => match.matchLevel === 'Not Enough Information')).toBe(true)
  })

  it('answers voice and typed questions with the displayed scheme rules', () => {
    const matches = matchScholarships(profile)
    expect(answerScholarshipQuestion('Mere liye kaunsi scholarship best hai?', matches).text).toContain(matches[0].name)
    expect(answerScholarshipQuestion('Income limit kya hai?', matches).text).toContain('₹8,00,000')
    expect(answerScholarshipQuestion('Is scholarship ke liye main eligible hoon kya?', matches).clarification?.key).toBe('womanOrGirl')
    expect(answerScholarshipQuestion('Why did you show me this scholarship?', matches).text).toContain('preliminary match')
  })
})
