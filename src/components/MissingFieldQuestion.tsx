import { Volume2 } from 'lucide-react'
import type { FieldKey } from '../types'
import { getQuestionForField } from '../lib/extract-fields'

type MissingFieldQuestionProps = {
  field: FieldKey | null
  remainingCount: number
  onReadAloud: () => void
}

export function MissingFieldQuestion({ field, remainingCount, onReadAloud }: MissingFieldQuestionProps) {
  return (
    <section className={`question-card${field ? '' : ' question-card--complete'}`} aria-live="polite" aria-atomic="true">
      {field ? (
        <>
          <div className="question-card__topline">
            <span className="question-card__label"><span className="question-card__spark" aria-hidden="true">✳</span> ONE QUICK QUESTION</span>
            <span className="question-card__count">{remainingCount} {remainingCount === 1 ? 'detail' : 'details'} left</span>
          </div>
          <div className="question-card__body">
            <h3>{getQuestionForField(field)}</h3>
            <button className="icon-button question-card__speak" type="button" onClick={onReadAloud} aria-label="Read question aloud" title="Read question aloud">
              <Volume2 size={17} aria-hidden="true" />
            </button>
          </div>
          <p className="question-card__hint">You can say it or type it below. We&apos;ll only ask one thing at a time.</p>
        </>
      ) : (
        <div className="question-card__done">
          <span className="question-card__done-mark" aria-hidden="true">✓</span>
          <div>
            <p className="question-card__label">ALL CAUGHT UP</p>
            <h3>Your application details are complete.</h3>
            <p className="question-card__hint">Take a moment to review everything before confirming.</p>
          </div>
        </div>
      )}
    </section>
  )
}
