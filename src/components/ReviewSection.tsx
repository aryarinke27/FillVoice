import { Check, PencilLine, ShieldCheck } from 'lucide-react'
import { FIELD_DEFINITIONS, FIELD_ORDER, type ApplicationFields, type FieldKey } from '../types'

type ReviewSectionProps = {
  fields: ApplicationFields
  confirmed: boolean
  onEdit: (field: FieldKey) => void
  onConfirm: () => void
}

export function ReviewSection({ fields, confirmed, onEdit, onConfirm }: ReviewSectionProps) {
  return (
    <section id="application-review" className="review-card" aria-labelledby="review-title">
      <div className="review-card__header">
        <div>
          <p className="eyebrow">FINAL CHECK</p>
          <h2 id="review-title"><Check size={19} aria-hidden="true" /> Application Ready</h2>
          <p className="review-card__subtitle">Your details are complete. Review everything below and edit any detail before confirming.</p>
        </div>
        <span className="review-card__shield" aria-hidden="true"><ShieldCheck size={22} /></span>
      </div>
      <dl className="review-list">
        {FIELD_ORDER.map((field) => (
          <div className="review-list__row" key={field}>
            <dt>{FIELD_DEFINITIONS[field].label}</dt>
            <dd>{fields[field]}</dd>
            <button className="review-list__edit" type="button" onClick={() => onEdit(field)} aria-label={`Edit ${FIELD_DEFINITIONS[field].label}`}>
              <PencilLine size={14} aria-hidden="true" /> <span>Edit</span>
            </button>
          </div>
        ))}
      </dl>
      <div className={`review-confirm${confirmed ? ' review-confirm--done' : ''}`}>
        <div className="review-confirm__copy">
          <span className="review-confirm__check" aria-hidden="true"><Check size={16} /></span>
          <div>
            <strong>{confirmed ? 'Details confirmed' : 'Ready when you are'}</strong>
            <p>{confirmed ? 'Your details are marked as reviewed on this device.' : 'Please check your details before confirming.'}</p>
          </div>
        </div>
        <button className="button button--primary review-confirm__button" type="button" onClick={onConfirm} disabled={confirmed}>
          {confirmed ? 'Confirmed' : 'Confirm details'} <Check size={16} aria-hidden="true" />
        </button>
      </div>
    </section>
  )
}
