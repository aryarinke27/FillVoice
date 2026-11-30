import { describe, expect, it } from 'vitest'
import {
  extractFieldsFromTranscript,
  getMissingFields,
  getNextMissingField,
  mergeExtractedFields,
  normalizeIncomeValue,
} from '../src/lib/extract-fields'
import { EMPTY_APPLICATION_FIELDS } from '../src/types'

const sample = 'My name is Arya Rinke. I live in Nagpur. I study B.Tech at Cummins College and I am in fourth year.'

describe('extractFieldsFromTranscript', () => {
  it('maps the demo sentence into separate structured fields', () => {
    const fields = extractFieldsFromTranscript(sample)
    expect(fields).toMatchObject({
      fullName: 'Arya Rinke',
      city: 'Nagpur',
      college: 'Cummins College',
      course: 'B.Tech',
      yearOfStudy: 'Fourth Year',
    })
    expect(fields.fullName).not.toContain('live in')
    expect(fields.fullName).not.toContain('Cummins')
  })

  it('handles details in Hinglish and a different order', () => {
    const fields = extractFieldsFromTranscript(
      'Main fourth year mein hoon, Cummins College mein B.Tech kar rahi hoon, mera naam Arya hai aur main Nagpur se hoon.',
    )
    expect(fields.fullName).toBe('Arya')
    expect(fields.city).toBe('Nagpur')
    expect(fields.college).toBe('Cummins College')
    expect(fields.course).toBe('B.Tech')
    expect(fields.yearOfStudy).toBe('Fourth Year')
  })

  it('extracts the corrected value rather than the value being replaced', () => {
    const correction = extractFieldsFromTranscript(
      'Actually, my family income is four lakh, not three lakh. My college is Cummins College, not ABC College.',
    )
    expect(correction.annualFamilyIncome).toBe('₹4,00,000')
    expect(correction.college).toBe('Cummins College')

    const campusCorrection = extractFieldsFromTranscript('Actually I study at VNIT, not Cummins.')
    expect(campusCorrection.college).toBe('VNIT')
    expect(campusCorrection.course).toBe('')

    const genericCorrection = extractFieldsFromTranscript(
      'Actually I study at IIT Bombay, not VJTI. My income is 5 lakh, not 3 lakh.',
    )
    expect(genericCorrection.college).toBe('IIT Bombay')
    expect(genericCorrection.annualFamilyIncome).toBe('₹5,00,000')
  })

  it('extracts the full engineering specialization from the demo transcript', () => {
    const fields = extractFieldsFromTranscript(
      'My name is Arya Rinke. I live in Nagpur. I study BTech Electronics and Telecommunication Engineering at Cummins College and I am in final year.',
    )
    expect(fields).toMatchObject({
      fullName: 'Arya Rinke',
      city: 'Nagpur',
      college: 'Cummins College',
      course: 'B.Tech Electronics and Telecommunication Engineering',
      yearOfStudy: 'Final Year',
    })
  })

  it('recognizes E&TC engineering in a Hinglish sentence', () => {
    const fields = extractFieldsFromTranscript(
      'Mera naam Arya Rinke hai, main Nagpur mein rehti hoon, Cummins College mein E&TC engineering ke final year mein hoon.',
    )
    expect(fields).toMatchObject({
      fullName: 'Arya Rinke',
      city: 'Nagpur',
      college: 'Cummins College',
      course: 'E&TC Engineering',
      yearOfStudy: 'Final Year',
    })
  })

  it('extracts a phone number, income, and category from labelled details', () => {
    const fields = extractFieldsFromTranscript(
      'My phone number is +91 9876543210. Annual family income is ₹3,50,000 and my category is OBC.',
    )
    expect(fields.phoneNumber).toBe('+919876543210')
    expect(fields.annualFamilyIncome).toBe('₹3,50,000')
    expect(fields.category).toBe('OBC')
    expect(extractFieldsFromTranscript('My category is Other.').category).toBe('Other')
  })

  it('extracts arbitrary user details without including city text in a name', () => {
    const fields = extractFieldsFromTranscript(
      "Hi, I'm Rahul Sharma from Pune. I study Computer Science at COEP.",
    )

    expect(fields).toMatchObject({
      fullName: 'Rahul Sharma',
      city: 'Pune',
      course: 'Computer Science',
      college: 'COEP',
    })
    expect(fields.phoneNumber).toBe('')
    expect(fields.yearOfStudy).toBe('')
    expect(fields.annualFamilyIncome).toBe('')
    expect(fields.category).toBe('')
    expect(getMissingFields(fields)).toEqual([
      'phoneNumber',
      'yearOfStudy',
      'annualFamilyIncome',
      'category',
    ])
    expect(getNextMissingField(fields)).toBe('phoneNumber')
  })

  it('extracts only explicitly provided fields in any order', () => {
    const details = extractFieldsFromTranscript('My family income is 4 lakh. I am in third year.')
    expect(details.annualFamilyIncome).toBe('₹4,00,000')
    expect(extractFieldsFromTranscript('My annual family income is four lakh.').annualFamilyIncome).toBe('₹4,00,000')
    expect(extractFieldsFromTranscript('Actually, my family income is 3 lakh, not 4 lakh.').annualFamilyIncome).toBe('₹3,00,000')
    expect(details.yearOfStudy).toBe('Third Year')
    expect(details.fullName).toBe('')
    expect(details.city).toBe('')
    expect(details.college).toBe('')
    expect(details.course).toBe('')
    expect(details.phoneNumber).toBe('')
    expect(details.category).toBe('')
  })

  it('returns empty structured values for an empty transcript', () => {
    expect(extractFieldsFromTranscript('')).toEqual(EMPTY_APPLICATION_FIELDS)
  })
})

describe('missing-field and correction helpers', () => {
  it('asks only the first required missing field and advances after an answer', () => {
    expect(getMissingFields(EMPTY_APPLICATION_FIELDS)).toEqual([
      'fullName',
      'phoneNumber',
      'city',
      'college',
      'course',
      'yearOfStudy',
      'annualFamilyIncome',
      'category',
    ])
    expect(getNextMissingField(EMPTY_APPLICATION_FIELDS)).toBe('fullName')

    const demoFields = extractFieldsFromTranscript(sample)
    expect(getMissingFields(demoFields)).toEqual(['phoneNumber', 'annualFamilyIncome', 'category'])

    const afterPhone = mergeExtractedFields(demoFields, {
      ...EMPTY_APPLICATION_FIELDS,
      phoneNumber: '9876543210',
    })
    expect(getMissingFields(afterPhone)).toEqual(['annualFamilyIncome', 'category'])
  })

  it('recalculates missing fields as arbitrary details arrive in separate turns', () => {
    const named = extractFieldsFromTranscript('My name is Rahul Sharma.')
    expect(getMissingFields(named)).toEqual([
      'phoneNumber',
      'city',
      'college',
      'course',
      'yearOfStudy',
      'annualFamilyIncome',
      'category',
    ])

    const locationAndCollege = extractFieldsFromTranscript('I live in Pune and study at COEP.')
    const updated = mergeExtractedFields(named, locationAndCollege)
    expect(updated).toMatchObject({ fullName: 'Rahul Sharma', city: 'Pune', college: 'COEP' })
    expect(getMissingFields(updated)).toEqual([
      'phoneNumber',
      'course',
      'yearOfStudy',
      'annualFamilyIncome',
      'category',
    ])
  })

  it('normalizes English number words into Indian rupees', () => {
    expect(normalizeIncomeValue('four lakh')).toBe('₹4,00,000')
    expect(normalizeIncomeValue('one lakh fifty thousand')).toBe('₹1,50,000')
  })
})
