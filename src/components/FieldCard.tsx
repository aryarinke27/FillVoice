import {
  BookOpen,
  Check,
  CircleHelp,
  GraduationCap,
  IndianRupee,
  MapPin,
  Phone,
  UserRound,
  UsersRound,
  type LucideIcon,
} from 'lucide-react'
import { FIELD_DEFINITIONS, type FieldKey } from '../types'
import { validateField } from '../lib/extract-fields'

type FieldCardProps = {
  field: FieldKey
  value: string
  active: boolean
  onChange: (field: FieldKey, value: string) => void
}

const FIELD_ICONS: Record<FieldKey, LucideIcon> = {
  fullName: UserRound,
  phoneNumber: Phone,
  city: MapPin,
  college: GraduationCap,
  course: BookOpen,
  yearOfStudy: CircleHelp,
  annualFamilyIncome: IndianRupee,
  category: UsersRound,
}

export function FieldCard({ field, value, active, onChange }: FieldCardProps) {
  const definition = FIELD_DEFINITIONS[field]
  const Icon = FIELD_ICONS[field]
  const validation = value ? validateField(field, value) : null
  const inputId = `application-${field}`
  const errorId = `${inputId}-error`

  return (
    <div className={`field-card${active ? ' field-card--active' : ''}${validation?.valid ? ' field-card--complete' : ''}`}>
      <div className="field-card__heading">
        <span className="field-card__icon" aria-hidden="true"><Icon size={17} strokeWidth={1.8} /></span>
        <label className="field-card__label" htmlFor={inputId}>{definition.label}<span aria-hidden="true" className="required-mark">*</span></label>
        {validation?.valid && <span className="field-card__complete"><Check size={12} aria-hidden="true" /> Done</span>}
        {active && !validation?.valid && <span className="field-card__needed">Needed</span>}
      </div>
      <input
        id={inputId}
        className="field-card__input"
        value={value}
        placeholder={definition.placeholder}
        onChange={(event) => onChange(field, event.target.value)}
        aria-required="true"
        aria-invalid={Boolean(validation && !validation.valid)}
        aria-describedby={validation && !validation.valid ? errorId : undefined}
        autoComplete={field === 'fullName' ? 'name' : field === 'phoneNumber' ? 'tel' : 'off'}
      />
      <p className={`field-card__helper${validation && !validation.valid ? ' field-card__helper--error' : ''}`} id={validation && !validation.valid ? errorId : undefined}>
        {validation && !validation.valid ? validation.message : definition.helper}
      </p>
    </div>
  )
}
