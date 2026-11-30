import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { ArrowRight, AudioLines, BookOpenCheck, Check, CircleAlert, ExternalLink, GraduationCap, Mic, MicOff, ShieldAlert, ShieldCheck, Wallet, X } from 'lucide-react'
import type { ApplicationFields } from '../types'
import {
  answerScholarshipQuestion,
  getScholarshipClarification,
  matchScholarships,
  OFFICIAL_NSP_URL,
  parseFactAnswer,
  SCHOLARSHIP_SOURCE_NOTICE,
  type FactAnswer,
  type FactKey,
  type ScholarshipAnswers,
  type ScholarshipClarification,
  type ScholarshipMatch,
} from '../lib/scholarships'
import { createSpeechRecognition, speakQuestion, type SpeechRecognitionLike } from '../lib/speech'

type ScholarshipMatcherProps = {
  fields: ApplicationFields
  onReview: () => void
}

const formatIncome = (amount: number) => `₹${new Intl.NumberFormat('en-IN').format(amount)} per year`

export function ScholarshipMatcher({ fields, onReview }: ScholarshipMatcherProps) {
  const [analyzed, setAnalyzed] = useState(false)
  const [answers, setAnswers] = useState<ScholarshipAnswers>({})
  const [question, setQuestion] = useState('')
  const [answer, setAnswer] = useState('')
  const [listening, setListening] = useState(false)
  const [speechMessage, setSpeechMessage] = useState('')
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [pendingClarification, setPendingClarification] = useState<ScholarshipClarification | null>(null)
  const [recognitionLanguage, setRecognitionLanguage] = useState('en-IN')
  const questionRef = useRef<HTMLTextAreaElement>(null)
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null)
  const listeningRef = useRef(false)

  const matches = useMemo(() => analyzed ? matchScholarships(fields, answers) : [], [analyzed, fields, answers])

  useEffect(() => () => {
    listeningRef.current = false
    recognitionRef.current?.abort()
    if ('speechSynthesis' in window) window.speechSynthesis.cancel()
  }, [])

  const findMatches = () => {
    setAnalyzed(true)
    setPendingClarification(getScholarshipClarification('fullTimeStudy'))
    setQuestion('')
    setAnswer('')
    setSpeechMessage('')
  }

  const respondToQuestion = (spokenQuestion: string) => {
    const response = answerScholarshipQuestion(spokenQuestion, matches, expandedId ?? undefined, answers)
    setQuestion(spokenQuestion)
    setAnswer(response.text)
    if (response.clarification) setPendingClarification(response.clarification)
    const locale = /\b(?:kaunsi|kaun si|mere liye|kyun|kyu|kya|hai|haan|nahi|mahila|ladki)\b/i.test(spokenQuestion) ? 'hi-IN' : recognitionLanguage
    speakQuestion(response.text, locale)
  }

  const saveFactAnswer = (key: FactKey, value: FactAnswer) => {
    setAnswers((current) => ({ ...current, [key]: value }))
    setPendingClarification(null)
    const confirmation = value === 'skip'
      ? 'I will not assume that detail. Your match results remain preliminary and the detail will stay unconfirmed.'
      : 'Thanks. I updated your potential matches using the answer you provided.'
    setAnswer(confirmation)
    setSpeechMessage('')
    speakQuestion(confirmation, recognitionLanguage)
  }

  const startListening = (mode: 'question' | 'clarification' = 'question') => {
    const recognition = createSpeechRecognition()
    if (!recognition) {
      setSpeechMessage('Voice recognition is not supported in this browser. Choose an answer or type your question instead.')
      if (mode === 'question') questionRef.current?.focus()
      return
    }

    recognitionRef.current?.abort()
    recognitionRef.current = recognition
    recognition.lang = recognitionLanguage
    recognition.onresult = (event) => {
      let finalText = ''
      for (let index = event.resultIndex; index < event.results.length; index += 1) {
        if (event.results[index].isFinal) finalText += `${event.results[index][0]?.transcript ?? ''} `
      }
      if (!finalText.trim()) return
      listeningRef.current = false
      setListening(false)
      setSpeechMessage('')
      if (mode === 'clarification' && pendingClarification) {
        const factAnswer = parseFactAnswer(finalText)
        if (factAnswer) saveFactAnswer(pendingClarification.key, factAnswer)
        else setSpeechMessage('I did not catch a yes or no. Try again, choose an option, or select “Prefer not to answer”.')
        return
      }
      respondToQuestion(finalText.trim())
    }
    recognition.onerror = (event) => {
      listeningRef.current = false
      setListening(false)
      setSpeechMessage(event.error === 'not-allowed'
        ? 'Allow microphone access in your browser, or choose an answer or type your question.'
        : event.error === 'no-speech'
          ? 'We did not hear anything. Try again or choose an answer below.'
          : 'Voice input is unavailable right now. Choose an answer or type your question instead.')
    }
    recognition.onend = () => {
      if (listeningRef.current) {
        listeningRef.current = false
        setListening(false)
        setSpeechMessage('We did not catch that. Try again or choose an answer below.')
      }
    }
    listeningRef.current = true
    setListening(true)
    setSpeechMessage(mode === 'clarification'
      ? `Listening in ${recognitionLanguage === 'hi-IN' ? 'Hindi' : 'English (India)'}. Say yes, no, or prefer not to answer.`
      : `Listening in ${recognitionLanguage === 'hi-IN' ? 'Hindi' : 'English (India)'}. Ask naturally about a scheme.`)
    if ('speechSynthesis' in window) window.speechSynthesis.cancel()
    try {
      recognition.start()
    } catch {
      listeningRef.current = false
      setListening(false)
      setSpeechMessage('The microphone could not start. Choose an answer or type your question instead.')
    }
  }

  const handleQuestionSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!question.trim()) {
      setSpeechMessage('Ask about a match, an eligibility condition, or an income limit.')
      questionRef.current?.focus()
      return
    }
    respondToQuestion(question.trim())
    setSpeechMessage('')
  }

  const stopListening = () => {
    listeningRef.current = false
    recognitionRef.current?.stop()
    setListening(false)
    setSpeechMessage('Listening stopped.')
  }

  return (
    <section className="scholarship-flow" aria-labelledby="scholarship-flow-title">
      {!analyzed ? (
        <div className="scholarship-invite">
          <div className="scholarship-invite__art" aria-hidden="true">
            <span className="scholarship-invite__cap"><GraduationCap size={28} /></span>
            <span className="scholarship-invite__spark">+</span>
          </div>
          <div className="scholarship-invite__content">
            <div className="scholarship-invite__tag"><span className="scholarship-invite__dot" /> APPLICATION COMPLETE · NEXT STEP</div>
            <h2 id="scholarship-flow-title">Find Scholarships for Me</h2>
            <p>Use the information you just provided to discover scholarships that may match your profile.</p>
            <button className="button button--primary scholarship-find-button" type="button" onClick={findMatches}>
              <GraduationCap size={17} aria-hidden="true" /> Find Scholarships for Me <ArrowRight size={15} aria-hidden="true" />
            </button>
            <p className="scholarship-privacy"><ShieldCheck size={14} aria-hidden="true" /> Matches are calculated in this browser from the application details and optional answers you choose to share.</p>
          </div>
        </div>
      ) : (
        <div className="scholarship-results">
          <div className="scholarship-results__header">
            <div>
              <p className="eyebrow"><GraduationCap size={14} aria-hidden="true" /> APPLICATION COMPLETE · FIND OPPORTUNITIES</p>
              <h2 id="scholarship-flow-title">Scholarships that may match you</h2>
              <p className="scholarship-results__subtitle">Compared with your course and family income. We do not infer gender, disability, category, or family circumstances.</p>
            </div>
            <a className="scholarship-source-label" href={OFFICIAL_NSP_URL} target="_blank" rel="noopener noreferrer">OFFICIAL NSP <ExternalLink size={12} aria-hidden="true" /></a>
          </div>

          {pendingClarification && (
            <section className="scholarship-clarification" aria-labelledby="scholarship-clarification-title">
              <div className="scholarship-clarification__icon" aria-hidden="true"><AudioLines size={17} /></div>
              <div className="scholarship-clarification__body">
                <p className="eyebrow">ONE DETAIL AT A TIME</p>
                <h3 id="scholarship-clarification-title">{pendingClarification.question}</h3>
                <p>Your answer is optional and used only to recalculate these in-session matches.</p>
                <div className="scholarship-clarification__actions">
                  <button className="button button--secondary" type="button" onClick={() => saveFactAnswer(pendingClarification.key, 'yes')}>Yes</button>
                  <button className="button button--secondary" type="button" onClick={() => saveFactAnswer(pendingClarification.key, 'no')}>No</button>
                  <button className="button button--secondary" type="button" onClick={() => saveFactAnswer(pendingClarification.key, 'skip')}>Prefer not to answer</button>
                  <button className={`scholarship-mic${listening ? ' scholarship-mic--listening' : ''}`} type="button" onClick={listening ? stopListening : () => startListening('clarification')} aria-pressed={listening}>
                    {listening ? <MicOff size={15} aria-hidden="true" /> : <Mic size={15} aria-hidden="true" />}{listening ? 'Listening… Stop' : 'Answer by voice'}
                  </button>
                </div>
              </div>
            </section>
          )}

          <div className="scholarship-results__list-heading">
            <h3>{matches.length} {matches.length === 1 ? 'potential match' : 'potential matches'}</h3>
            <span>Preliminary · not an eligibility decision</span>
          </div>

          {matches.length ? (
            <div className="scholarship-list">
              {matches.map((match: ScholarshipMatch, index) => {
                const expanded = expandedId === match.id
                return (
                  <article className={`scholarship-card${expanded ? ' scholarship-card--expanded' : ''}`} key={match.id}>
                    <div className="scholarship-card__top">
                      <span className="scholarship-card__number">0{index + 1}</span>
                      <span className={`scholarship-match-badge scholarship-match-badge--${match.matchLevel.toLowerCase().replaceAll(' ', '-')}`}>{match.matchLevel}</span>
                    </div>
                    <h3>{match.name}</h3>
                    <p className="scholarship-card__description">{match.targetStudentGroup}</p>
                    <div className="scholarship-match-reason">
                      <span className="scholarship-match-reason__icon"><BookOpenCheck size={16} aria-hidden="true" /></span>
                      <div><strong>Why this may match</strong><p>{match.matchReason}</p></div>
                    </div>
                    <dl className="scholarship-facts">
                      <div><dt><Wallet size={13} aria-hidden="true" /> Income ceiling</dt><dd>{formatIncome(match.incomeLimit)}</dd></div>
                      <div><dt><GraduationCap size={13} aria-hidden="true" /> Course</dt><dd>{match.courseRequirements}</dd></div>
                    </dl>
                    {expanded && (
                      <div className="scholarship-eligibility" id={`eligibility-${match.id}`}>
                        <h4>Who it is for</h4>
                        <p>{match.targetStudentGroup}</p>
                        <h4>Key eligibility criteria</h4>
                        <ul>
                          <li>{match.educationRequirements}</li>
                          <li>{match.courseRequirements}</li>
                          <li>{match.incomeRequirement}</li>
                          {match.categoryRequirement && <li>{match.categoryRequirement}</li>}
                          {match.otherEligibilityConditions.map((condition) => <li key={condition}>{condition}</li>)}
                        </ul>
                        <h4>What in your profile appears to match</h4>
                        {match.profileEvidence.length ? <ul>{match.profileEvidence.map((evidence) => <li key={evidence}>{evidence}</li>)}</ul> : <p>There is not yet enough information to identify a profile detail that matches.</p>}
                        <h4>Still needs verification</h4>
                        {match.needsVerification.length ? <ul>{match.needsVerification.map((item) => <li key={item}>{item}</li>)}</ul> : <p>Verify current scheme rules, documents, and any conditions not collected by this form.</p>}
                        <div className="scholarship-preliminary-warning"><ShieldAlert size={15} aria-hidden="true" /><span>This is a preliminary match, not an official eligibility decision.</span></div>
                        <p className="scholarship-eligibility__source">Source: {match.officialSourceName}</p>
                        <a className="scholarship-view-button" href={match.applicationUrl} target="_blank" rel="noopener noreferrer">
                          Official Source <ExternalLink size={13} aria-hidden="true" />
                        </a>
                      </div>
                    )}
                    <button
                      className="scholarship-view-button"
                      type="button"
                      aria-expanded={expanded}
                      aria-controls={expanded ? `eligibility-${match.id}` : undefined}
                      onClick={() => setExpandedId(expanded ? null : match.id)}
                    >
                      <BookOpenCheck size={14} aria-hidden="true" /> {expanded ? 'Hide Eligibility' : 'View Eligibility'} <ArrowRight size={13} aria-hidden="true" />
                    </button>
                  </article>
                )
              })}
            </div>
          ) : (
            <div className="scholarship-empty" role="status">
              <CircleAlert size={18} aria-hidden="true" />
              <p>No schemes in this local list appear to match the course and income details provided. Check the official portal for current schemes and the complete criteria.</p>
            </div>
          )}

          <div className="scholarship-voice-panel">
            <div className="scholarship-voice-panel__heading">
              <span className="scholarship-voice-panel__icon"><AudioLines size={17} aria-hidden="true" /></span>
              <div><h3>Ask about these scholarships</h3><p>Ask why a scheme appeared, its income ceiling, or which opportunity may fit your profile.</p></div>
            </div>
            <div className="scholarship-voice-panel__controls">
              <button className={`scholarship-mic${listening ? ' scholarship-mic--listening' : ''}`} type="button" onClick={listening ? stopListening : () => startListening('question')} aria-pressed={listening}>
                {listening ? <MicOff size={16} aria-hidden="true" /> : <Mic size={16} aria-hidden="true" />}
                {listening ? 'Listening… Stop' : 'Ask about scholarships'}
              </button>
              <label className="scholarship-language">Voice language
                <select value={recognitionLanguage} onChange={(event) => setRecognitionLanguage(event.target.value)}>
                  <option value="en-IN">English</option>
                  <option value="hi-IN">Hindi</option>
                </select>
              </label>
            </div>
            {speechMessage && <p className="scholarship-speech-status" role="status">{speechMessage}</p>}
            <form className="scholarship-question-form" onSubmit={handleQuestionSubmit}>
              <label className="sr-only" htmlFor="scholarship-question">Ask a scholarship question</label>
              <textarea ref={questionRef} id="scholarship-question" value={question} onChange={(event) => setQuestion(event.target.value)} placeholder="Or type a question…" rows={2} />
              <button className="button button--primary" type="submit" disabled={!question.trim()}>Ask</button>
            </form>
            {answer && <div className="scholarship-answer" aria-live="polite"><span><AudioLines size={14} aria-hidden="true" /></span><p>{answer}</p><button type="button" onClick={() => { setAnswer(''); setQuestion('') }} aria-label="Clear answer"><X size={15} aria-hidden="true" /></button></div>}
          </div>

          <div className="scholarship-disclaimer"><ShieldCheck size={15} aria-hidden="true" /><p>{SCHOLARSHIP_SOURCE_NOTICE} No deadline or award amount is shown here. Matching is local to this browser; no API key or external matching service is used.</p></div>
          <div className="scholarship-final-cta">
            <div><strong>Check the official details before applying.</strong><span>Review your application or explore the government portal.</span></div>
            <div className="scholarship-actions">
              <button className="button button--secondary" type="button" onClick={onReview}><Check size={14} aria-hidden="true" /> Review application</button>
              <a className="button button--primary" href={OFFICIAL_NSP_URL} target="_blank" rel="noopener noreferrer">Open official NSP <ExternalLink size={14} aria-hidden="true" /></a>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
