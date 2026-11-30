export type FieldKey =
  | 'fullName'
  | 'phoneNumber'
  | 'city'
  | 'college'
  | 'course'
  | 'yearOfStudy'
  | 'annualFamilyIncome'
  | 'category'

export type ApplicationFields = Record<FieldKey, string>

export type AssistantStatus =
  | 'ready'
  | 'listening'
  | 'processing'
  | 'asking'
  | 'updated'
  | 'unclear'
  | 'permission'
  | 'unsupported'
  | 'error'

export const FIELD_ORDER: FieldKey[] = [
  'fullName',
  'phoneNumber',
  'city',
  'college',
  'course',
  'yearOfStudy',
  'annualFamilyIncome',
  'category',
]

export const FIELD_DEFINITIONS: Record<
  FieldKey,
  { label: string; placeholder: string; helper: string }
> = {
  fullName: {
    label: 'Full name',
    placeholder: 'Enter your full name',
    helper: 'Enter your name as it appears on official documents.',
  },
  phoneNumber: {
    label: 'Phone number',
    placeholder: 'Enter your mobile number',
    helper: 'An Indian mobile number beginning with 6, 7, 8 or 9.',
  },
  city: {
    label: 'City',
    placeholder: 'Enter your city',
    helper: 'The city where you currently live.',
  },
  college: {
    label: 'College',
    placeholder: 'Enter your college or institute',
    helper: 'Your current college, university or institute.',
  },
  course: {
    label: 'Course',
    placeholder: 'Enter your course',
    helper: 'The course or degree you are pursuing.',
  },
  yearOfStudy: {
    label: 'Year of study',
    placeholder: 'Enter your current year',
    helper: 'Your current year of study.',
  },
  annualFamilyIncome: {
    label: 'Annual family income',
    placeholder: 'Enter the annual amount',
    helper: 'Approximate total family income for one year.',
  },
  category: {
    label: 'Category',
    placeholder: 'Enter your category',
    helper: 'Your application category, if applicable.',
  },
}

export const EMPTY_APPLICATION_FIELDS: ApplicationFields = {
  fullName: '',
  phoneNumber: '',
  city: '',
  college: '',
  course: '',
  yearOfStudy: '',
  annualFamilyIncome: '',
  category: '',
}
