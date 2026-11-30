import { Check, FileText, Sparkles } from 'lucide-react'
import { FIELD_ORDER, type ApplicationFields, type FieldKey } from '../types'
import { getMissingFields } from '../lib/extract-fields'
import { FieldCard } from './FieldCard'

type ApplicationFormProps = {
  fields: ApplicationFields
  onFieldChange: (field: FieldKey, value: string) => void
}

export function ApplicationForm({ fields, onFieldChange }: ApplicationFormProps) {
  const missing = getMissingFields(fields)
  const completeCount = FIELD_ORDER.length - missing.length
  const progress = Math.round((completeCount / FIELD_ORDER.length) * 100)
  const activeField = missing[0] ?? null

  return (
    <section className="application-card" aria-labelledby="application-title">
      <div className="application-card__header">
        <div className="application-card__heading">
          <span className="application-card__icon" aria-hidden="true"><FileText size={19} /></span>
          <div>
            <p className="eyebrow">YOUR APPLICATION</p>
            <h2 id="application-title">Scholarship details</h2>
          </div>
        </div>
        <span className="application-card__required"><span aria-hidden="true">*</span> Required</span>
      </div>

      <div className="progress-block" aria-label={`${completeCount} of ${FIELD_ORDER.length} details completed`}>
        <div className="progress-block__labels">
          <span>{completeCount === FIELD_ORDER.length ? 'Everything is filled in' : `${completeCount} of ${FIELD_ORDER.length} details filled`}</span>
          <strong>{progress}%</strong>
        </div>
        <div className="progress-track" role="progressbar" aria-valuemin={0} aria-valuemax={FIELD_ORDER.length} aria-valuenow={completeCount} aria-label="Application details completed">
          <span style={{ width: `${progress}%` }} />
        </div>
      </div>

      <div className="form-intro">
        <span className="form-intro__spark" aria-hidden="true"><Sparkles size={15} /></span>
        <p>Speak naturally in any order. We&apos;ll put each detail where it belongs.</p>
      </div>

      <div className="field-grid">
        {FIELD_ORDER.map((field) => (
          <FieldCard
            key={field}
            field={field}
            value={fields[field]}
            active={field === activeField}
            onChange={onFieldChange}
          />
        ))}
      </div>

      <p className="form-privacy"><Check size={13} aria-hidden="true" /> Application answers stay in this session; speech is handled by your browser.</p>
    </section>
  )
}
