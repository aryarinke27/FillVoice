import { useMemo, useState, type CSSProperties } from 'react'
import { AudioLines, Check, ChevronRight, HeartHandshake, RotateCcw, ShieldCheck } from 'lucide-react'
import { ApplicationForm } from './components/ApplicationForm'
import { ConversationGuide } from './components/DemoMode'
import { ReviewSection } from './components/ReviewSection'
import { ScholarshipMatcher } from './components/ScholarshipMatcher'
import { VoiceAssistant } from './components/VoiceAssistant'
import {
  EMPTY_APPLICATION_FIELDS,
  FIELD_ORDER,
  type ApplicationFields,
  type AssistantStatus,
  type FieldKey,
} from './types'
import {
  extractAnswerForField,
  extractFieldsFromTranscript,
  getMissingFields,
  getNextMissingField,
  mergeExtractedFields,
  validateField,
} from './lib/extract-fields'

export default function App() {
  const [fields, setFields] = useState<ApplicationFields>({ ...EMPTY_APPLICATION_FIELDS })
  const [transcript, setTranscript] = useState('')
  const [status, setStatus] = useState<AssistantStatus>('ready')
  const [statusMessage, setStatusMessage] = useState('Start with anything you know. Details can come in any order.')
  const [confirmed, setConfirmed] = useState(false)
  const [reviewRequested, setReviewRequested] = useState(false)

  const missingFields = useMemo(() => getMissingFields(fields), [fields])
  const currentQuestion = getNextMissingField(fields)
  const progress = Math.round(((FIELD_ORDER.length - missingFields.length) / FIELD_ORDER.length) * 100)

  const updateStatus = (nextStatus: AssistantStatus, message = '') => {
    setStatus(nextStatus)
    setStatusMessage(message)
  }

  const applyTranscript = (rawTranscript: string) => {
    const spokenText = rawTranscript.trim()
    setTranscript(spokenText)
    if (!spokenText) {
      updateStatus('unclear', 'We didn’t hear any words. Try again or type your answer below.')
      return
    }

    updateStatus('processing', 'Finding the details you shared…')
    const extracted = extractFieldsFromTranscript(spokenText)
    let updates = { ...extracted }
    const foundStructuredValue = FIELD_ORDER.some((key) => Boolean(extracted[key]))

    if (currentQuestion && !updates[currentQuestion] && !foundStructuredValue) {
      const directAnswer = extractAnswerForField(spokenText, currentQuestion)
      if (directAnswer) updates[currentQuestion] = directAnswer
    }

    const hasUpdate = FIELD_ORDER.some((key) => Boolean(updates[key]))
    if (!hasUpdate) {
      updateStatus(
        'unclear',
        foundStructuredValue
          ? 'I found a detail, but it may not answer the next question. Try a short answer below.'
          : 'I couldn’t match a detail yet. Try sharing one clear detail, such as your city or course.',
      )
      return
    }

    const nextFields = mergeExtractedFields(fields, updates)
    setFields(nextFields)
    setConfirmed(false)

    const updatedLabels = FIELD_ORDER
      .filter((key) => Boolean(updates[key]))
      .map((key) => key === 'annualFamilyIncome' ? 'annual family income' : key === 'yearOfStudy' ? 'year of study' : key === 'fullName' ? 'full name' : key === 'phoneNumber' ? 'phone number' : key)
    const invalidPhone = updates.phoneNumber && !validateField('phoneNumber', updates.phoneNumber).valid
    const invalidIncome = updates.annualFamilyIncome && !validateField('annualFamilyIncome', updates.annualFamilyIncome).valid

    if (invalidPhone) {
      updateStatus('unclear', 'That phone number doesn’t look right. Please enter a valid 10-digit Indian mobile number.')
    } else if (invalidIncome) {
      updateStatus('unclear', 'Please share an income amount, such as four lakh or ₹4,00,000.')
    } else {
      updateStatus(
        'updated',
        `I added ${updatedLabels.length === 1 ? updatedLabels[0] : `${updatedLabels.length} details`}. You can correct anything by saying it again.`,
      )
    }
  }

  const handleFieldChange = (field: FieldKey, value: string) => {
    setFields((current) => ({ ...current, [field]: value }))
    setConfirmed(false)
    setReviewRequested(false)
  }

  const resetApplication = () => {
    setFields({ ...EMPTY_APPLICATION_FIELDS })
    setTranscript('')
    setConfirmed(false)
    setReviewRequested(false)
    updateStatus('ready', 'Start with anything you know. Details can come in any order.')
  }

  const editField = (field: FieldKey) => {
    setReviewRequested(false)
    document.getElementById(`application-${field}`)?.focus()
  }

  const confirmDetails = () => {
    setConfirmed(true)
    setReviewRequested(true)
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#top" aria-label="FillVoice home">
          <span className="brand__mark" aria-hidden="true"><AudioLines size={21} strokeWidth={2.1} /></span>
          <span className="brand__text">
            <span className="brand__name">FillVoice</span>
            <span className="brand__tagline">Speak it. We&apos;ll fill it.</span>
          </span>
        </a>
        <div className="topbar__right">
          <span className="topbar__privacy"><ShieldCheck size={14} aria-hidden="true" /> Session-only data</span>
          <span className="topbar__divider" aria-hidden="true" />
          <span className="topbar__badge"><AudioLines size={13} aria-hidden="true" /> Voice-first scholarship assistant</span>
        </div>
      </header>

      <div id="top" className="page-heading">
        <div className="page-heading__copy">
          <div className="breadcrumb"><span>APPLICATIONS</span><ChevronRight size={12} aria-hidden="true" /><span>STUDENT SCHOLARSHIP</span></div>
          <div className="page-heading__title-row">
            <div>
              <p className="page-kicker"><HeartHandshake size={14} aria-hidden="true" /> YOUR NEXT CHAPTER STARTS HERE</p>
              <h1>Scholarship application</h1>
              <p className="page-heading__subtitle">Tell us what you know. We&apos;ll fill it in and ask only what&apos;s missing.</p>
            </div>
            <button className="reset-button" type="button" onClick={resetApplication} aria-label="Start over and clear application">
              <RotateCcw size={14} aria-hidden="true" /><span>Start over</span>
            </button>
          </div>
        </div>
        <div className="overall-progress" aria-label={`${progress}% complete`}>
          <div className="overall-progress__ring" style={{ '--progress': `${progress * 3.6}deg` } as CSSProperties}>
            <span>{progress}<small>%</small></span>
          </div>
          <div>
            <strong>{missingFields.length === 0 ? 'Ready to review' : `${missingFields.length} ${missingFields.length === 1 ? 'detail' : 'details'} to go`}</strong>
            <span>We&apos;ll take it one at a time</span>
          </div>
        </div>
      </div>

      {missingFields.length > 0 && <ConversationGuide />}

      <div className="workspace-grid">
        <div className="application-column">
          <ApplicationForm fields={fields} onFieldChange={handleFieldChange} />
          {missingFields.length === 0 && (
            <ReviewSection
              fields={fields}
              confirmed={confirmed}
              onEdit={editField}
              onConfirm={confirmDetails}
            />
          )}
          {reviewRequested && confirmed && <p className="confirmation-note" role="status"><Check size={15} aria-hidden="true" /> Your review is saved for this session.</p>}
          {confirmed && (
            <ScholarshipMatcher
              fields={fields}
              onReview={() => document.getElementById('application-review')?.scrollIntoView({ behavior: 'smooth', block: 'center' })}
            />
          )}
        </div>

        <aside className="assistant-column" aria-label="FillVoice conversation">
          <VoiceAssistant
            field={currentQuestion}
            remainingCount={missingFields.length}
            transcript={transcript}
            status={status}
            statusMessage={statusMessage}
            onStatusChange={updateStatus}
            onSubmit={applyTranscript}
          />
          <div className="trust-note"><span className="trust-note__icon" aria-hidden="true"><ShieldCheck size={16} /></span><p><strong>Your voice, your choice.</strong> Type instead if you prefer. Answers stay in this session; your browser handles speech recognition.</p></div>
        </aside>
      </div>

      <footer className="page-footer">
        <span>Made for every student with a story to tell.</span>
        <span><ShieldCheck size={13} aria-hidden="true" /> No account or API key needed</span>
      </footer>
    </main>
  )
}
