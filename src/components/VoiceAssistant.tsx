import { useEffect, useRef, useState, type FormEvent } from 'react'
import { AudioLines, Check, CircleAlert, Mic, MicOff, Send, Volume2 } from 'lucide-react'
import type { AssistantStatus, FieldKey } from '../types'
import { createSpeechRecognition, speakQuestion, type SpeechRecognitionLike } from '../lib/speech'
import { getQuestionForField } from '../lib/extract-fields'
import { MissingFieldQuestion } from './MissingFieldQuestion'

type VoiceAssistantProps = {
  field: FieldKey | null
  remainingCount: number
  transcript: string
  status: AssistantStatus
  statusMessage: string
  onStatusChange: (status: AssistantStatus, message?: string) => void
  onSubmit: (text: string) => void
}

const STATUS_LABELS: Record<AssistantStatus, string> = {
  ready: 'Ready when you are',
  listening: 'Listening...',
  processing: 'Understanding...',
  asking: 'Asking...',
  updated: 'Updated',
  unclear: 'Let’s try that again',
  permission: 'Microphone permission needed',
  unsupported: 'Voice input isn’t available here',
  error: 'Something interrupted the microphone',
}

export function VoiceAssistant({
  field,
  remainingCount,
  transcript,
  status,
  statusMessage,
  onStatusChange,
  onSubmit,
}: VoiceAssistantProps) {
  const [draft, setDraft] = useState('')
  const [interim, setInterim] = useState('')
  const [speechSupported, setSpeechSupported] = useState<boolean | null>(null)
  const [conversationActive, setConversationActive] = useState(false)
  const [hasStartedConversation, setHasStartedConversation] = useState(false)
  const [responseSequence, setResponseSequence] = useState(0)
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null)
  const listeningRef = useRef(false)
  const conversationActiveRef = useRef(false)
  const finalTranscriptRef = useRef('')
  const retryCountRef = useRef(0)
  const failureHandledRef = useRef(false)
  const autoHandledSequenceRef = useRef(0)
  const speechSequenceRef = useRef(0)
  const finalizeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const retryTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const questionTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const startListeningRef = useRef<() => void>(() => {})
  const onSubmitRef = useRef(onSubmit)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  onSubmitRef.current = onSubmit

  useEffect(() => {
    setSpeechSupported(Boolean(createSpeechRecognition()))
    return () => {
      conversationActiveRef.current = false
      listeningRef.current = false
      if (finalizeTimerRef.current) clearTimeout(finalizeTimerRef.current)
      if (retryTimerRef.current) clearTimeout(retryTimerRef.current)
      if (questionTimerRef.current) clearTimeout(questionTimerRef.current)
      recognitionRef.current?.abort()
      if ('speechSynthesis' in window) window.speechSynthesis.cancel()
    }
  }, [])

  useEffect(() => {
    setDraft('')
    setInterim('')
  }, [field])

  const clearConversationTimers = () => {
    if (finalizeTimerRef.current) clearTimeout(finalizeTimerRef.current)
    if (retryTimerRef.current) clearTimeout(retryTimerRef.current)
    if (questionTimerRef.current) clearTimeout(questionTimerRef.current)
    finalizeTimerRef.current = null
    retryTimerRef.current = null
    questionTimerRef.current = null
  }

  const submitAnswer = (text: string) => {
    if (conversationActiveRef.current) {
      listeningRef.current = false
      finalTranscriptRef.current = ''
      if (finalizeTimerRef.current) clearTimeout(finalizeTimerRef.current)
      finalizeTimerRef.current = null
      const recognition = recognitionRef.current
      recognitionRef.current = null
      recognition?.abort()
    }
    setResponseSequence((sequence) => sequence + 1)
    onSubmitRef.current(text)
  }

  const retryListeningAfterSilence = () => {
    if (!conversationActiveRef.current || failureHandledRef.current) return
    failureHandledRef.current = true
    listeningRef.current = false
    finalTranscriptRef.current = ''
    setInterim('')
    if (finalizeTimerRef.current) clearTimeout(finalizeTimerRef.current)
    finalizeTimerRef.current = null

    if (retryCountRef.current === 0) {
      retryCountRef.current = 1
      onStatusChange('listening', 'I didn’t catch that. I’m listening again.')
      retryTimerRef.current = setTimeout(() => startListeningRef.current(), 450)
      return
    }

    retryCountRef.current = 0
    onStatusChange('unclear', "I'm listening. Please tell me your answer.")
    retryTimerRef.current = setTimeout(() => startListeningRef.current(), 2200)
  }

  const finishTranscript = () => {
    const finalText = finalTranscriptRef.current.trim()
    if (!finalText || !conversationActiveRef.current) return

    finalTranscriptRef.current = ''
    if (finalizeTimerRef.current) clearTimeout(finalizeTimerRef.current)
    finalizeTimerRef.current = null
    listeningRef.current = false
    const recognition = recognitionRef.current
    recognitionRef.current = null
    recognition?.abort()
    retryCountRef.current = 0
    setInterim('')
    onStatusChange('processing', 'Understanding your answer…')
    submitAnswer(finalText)
  }

  const startListening = () => {
    if (!conversationActiveRef.current) return
    const recognition = createSpeechRecognition()
    if (!recognition) {
      setSpeechSupported(false)
      conversationActiveRef.current = false
      setConversationActive(false)
      onStatusChange('unsupported', 'Speech recognition is not supported in this browser. Type your answer below instead.')
      textareaRef.current?.focus()
      return
    }

    const previousRecognition = recognitionRef.current
    recognitionRef.current = null
    previousRecognition?.abort()
    recognitionRef.current = recognition
    finalTranscriptRef.current = ''
    failureHandledRef.current = false
    setInterim('')
    recognition.lang = 'en-IN'
    recognition.interimResults = true
    recognition.continuous = false

    recognition.onresult = (event) => {
      let finalText = ''
      let interimText = ''
      for (let index = event.resultIndex; index < event.results.length; index += 1) {
        const result = event.results[index]
        const text = result[0]?.transcript ?? ''
        if (result.isFinal) finalText += `${text} `
        else interimText += `${text} `
      }

      if (interimText.trim() && finalizeTimerRef.current) {
        clearTimeout(finalizeTimerRef.current)
        finalizeTimerRef.current = null
      }
      finalTranscriptRef.current += finalText
      setInterim(interimText.trim() || finalTranscriptRef.current.trim())

      if (finalTranscriptRef.current.trim() && !interimText.trim()) {
        if (finalizeTimerRef.current) clearTimeout(finalizeTimerRef.current)
        finalizeTimerRef.current = setTimeout(finishTranscript, 750)
      }
    }

    recognition.onerror = (event) => {
      if (recognitionRef.current !== recognition) return
      listeningRef.current = false
      if (event.error === 'not-allowed') {
        conversationActiveRef.current = false
        setConversationActive(false)
        setInterim('')
        onStatusChange('permission', 'Allow microphone access in your browser, or type your answer below.')
      } else if (event.error === 'service-not-allowed') {
        conversationActiveRef.current = false
        setConversationActive(false)
        setInterim('')
        onStatusChange('unsupported', 'Your browser could not start speech recognition. Type your answer below instead.')
      } else if (event.error === 'audio-capture') {
        conversationActiveRef.current = false
        setConversationActive(false)
        setInterim('')
        onStatusChange('error', 'No microphone was found. You can still type your answer below.')
      } else {
        retryListeningAfterSilence()
      }
    }

    recognition.onend = () => {
      if (recognitionRef.current !== recognition) return
      if (finalTranscriptRef.current.trim()) {
        if (!finalizeTimerRef.current) finalizeTimerRef.current = setTimeout(finishTranscript, 500)
        return
      }
      if (listeningRef.current) retryListeningAfterSilence()
    }

    listeningRef.current = true
    onStatusChange('listening', 'Listening in English (India). Speak naturally and include any details you know.')
    try {
      recognition.start()
    } catch {
      listeningRef.current = false
      conversationActiveRef.current = false
      setConversationActive(false)
      onStatusChange('error', 'The microphone could not start. Please type your answer instead.')
    }
  }
  startListeningRef.current = startListening

  const askNextQuestion = (nextField: FieldKey) => {
    if (!conversationActiveRef.current) return
    listeningRef.current = false
    const activeRecognition = recognitionRef.current
    recognitionRef.current = null
    activeRecognition?.abort()
    setInterim('')
    const question = getQuestionForField(nextField)
    const speechSequence = ++speechSequenceRef.current
    onStatusChange('asking', question)
    const startAfterSpeech = () => {
      if (conversationActiveRef.current && speechSequenceRef.current === speechSequence) startListeningRef.current()
    }
    if (!speakQuestion(question, 'en-IN', startAfterSpeech)) startAfterSpeech()
  }

  const startConversation = () => {
    clearConversationTimers()
    conversationActiveRef.current = true
    setConversationActive(true)
    setHasStartedConversation(true)
    retryCountRef.current = 0
    startListeningRef.current()
  }

  const pauseConversation = () => {
    speechSequenceRef.current += 1
    conversationActiveRef.current = false
    setConversationActive(false)
    listeningRef.current = false
    finalTranscriptRef.current = ''
    clearConversationTimers()
    const recognition = recognitionRef.current
    recognitionRef.current = null
    recognition?.abort()
    setInterim('')
    if ('speechSynthesis' in window) window.speechSynthesis.cancel()
    onStatusChange('ready', 'Conversation paused. Resume whenever you’re ready.')
  }

  const resumeConversation = () => {
    clearConversationTimers()
    conversationActiveRef.current = true
    setConversationActive(true)
    retryCountRef.current = 0
    if (field) askNextQuestion(field)
    else startListeningRef.current()
  }

  useEffect(() => {
    if (!conversationActive || responseSequence === 0 || responseSequence === autoHandledSequenceRef.current) return
    if (status !== 'updated' && status !== 'unclear') return
    autoHandledSequenceRef.current = responseSequence

    if (!field) {
      conversationActiveRef.current = false
      setConversationActive(false)
      onStatusChange('updated', 'Your application details are complete. Review everything before confirming.')
      return
    }

    const delay = status === 'unclear' ? 1200 : 650
    questionTimerRef.current = setTimeout(() => askNextQuestion(field), delay)
    return () => {
      if (questionTimerRef.current) clearTimeout(questionTimerRef.current)
      questionTimerRef.current = null
    }
  }, [conversationActive, responseSequence, status, field])

  const readQuestion = () => {
    if (!field) return
    if (conversationActiveRef.current) {
      askNextQuestion(field)
      return
    }
    if (!speakQuestion(getQuestionForField(field))) {
      onStatusChange('unsupported', 'Spoken questions are not supported here. You can read and type the question below.')
    }
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!draft.trim()) {
      onStatusChange('unclear', 'Type a short answer, or try saying it out loud.')
      textareaRef.current?.focus()
      return
    }
    submitAnswer(draft.trim())
    setDraft('')
  }

  const statusIcon = status === 'updated' ? <Check size={14} aria-hidden="true" />
    : status === 'permission' || status === 'error' || status === 'unclear' || status === 'unsupported'
      ? <CircleAlert size={14} aria-hidden="true" />
      : status === 'listening' || status === 'asking' ? <AudioLines size={14} aria-hidden="true" />
        : <span className="status-dot" aria-hidden="true" />

  return (
    <section className="assistant-card" aria-labelledby="assistant-title">
      <div className="assistant-card__header">
        <div className="assistant-orb" aria-hidden="true"><AudioLines size={23} strokeWidth={1.8} /></div>
        <div className="assistant-card__title-group">
          <div className="assistant-card__title-row">
            <h2 id="assistant-title">FillVoice assistant</h2>
            <span className="assistant-online"><span /> HERE TO HELP</span>
          </div>
          <p>Tell me what you know. I&apos;ll take it from here.</p>
        </div>
      </div>

      <div className={`assistant-status assistant-status--${status}`} role="status" aria-live="polite">
        <span className="assistant-status__icon">{statusIcon}</span>
        <span><strong>{STATUS_LABELS[status]}</strong>{statusMessage && <small>{statusMessage}</small>}</span>
      </div>

      <div className="transcript-card" aria-live="polite" aria-atomic="true">
        <div className="transcript-card__label"><span>YOUR LAST RESPONSE</span>{transcript && <span className="transcript-card__tag">{status === 'updated' ? 'JUST ADDED' : 'HEARD'}</span>}</div>
        <p className={transcript ? 'transcript-card__text' : 'transcript-card__placeholder'}>
          {interim || transcript || 'Your words will appear here as we listen.'}
        </p>
      </div>

      <MissingFieldQuestion field={field} remainingCount={remainingCount} onReadAloud={readQuestion} />

      <>
        {conversationActive ? (
          <div className={`conversation-controls conversation-controls--${status}`}>
            <span className="conversation-controls__indicator" aria-hidden="true"><AudioLines size={17} /></span>
            <span className="conversation-controls__state">
              {status === 'asking' ? 'Asking your next question' : status === 'processing' ? 'Understanding your answer' : status === 'updated' ? 'Details updated' : 'Listening for your answer'}
            </span>
            <button className="conversation-pause" type="button" onClick={pauseConversation}>
              <MicOff size={13} aria-hidden="true" /> Pause Conversation
            </button>
          </div>
        ) : (
          <button className="record-button" type="button" onClick={hasStartedConversation ? resumeConversation : startConversation}>
            <span className="record-button__icon"><Mic size={18} aria-hidden="true" /></span>
            <span>{hasStartedConversation ? 'Resume Conversation' : 'Start Conversation'}</span>
          </button>
        )}
        {speechSupported === false && <p className="voice-fallback"><MicOff size={14} aria-hidden="true" /> Speech recognition isn&apos;t supported in this browser. Typing works just as well.</p>}

        <div className="input-divider"><span>{field ? 'OR TYPE YOUR ANSWER' : 'TYPE A CORRECTION OR UPDATE'}</span></div>
        <form className="answer-form" onSubmit={handleSubmit}>
          <label className="sr-only" htmlFor="voice-answer">Your answer</label>
          <textarea
            ref={textareaRef}
            id="voice-answer"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder={field ? 'Type your answer here…' : 'Type a correction or updated detail…'}
            rows={2}
            aria-describedby="answer-help"
          />
          <div className="answer-form__footer">
            <span id="answer-help">A few words are enough.</span>
            <button className="button button--primary answer-form__submit" type="submit" disabled={!draft.trim()}>
              Send <Send size={14} aria-hidden="true" />
            </button>
          </div>
        </form>
      </>

      {!field && <div className="assistant-complete-note"><Check size={16} aria-hidden="true" /> You can edit any detail before confirming.</div>}
      {speechSupported && <p className="voice-capability"><Volume2 size={12} aria-hidden="true" /> Recognition runs through your browser. No FillVoice API key is needed.</p>}
    </section>
  )
}
