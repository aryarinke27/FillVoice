export type SpeechErrorCode =
  | 'not-allowed'
  | 'service-not-allowed'
  | 'no-speech'
  | 'audio-capture'
  | 'network'
  | 'unknown'

export type SpeechRecognitionEventLike = {
  resultIndex: number
  results: ArrayLike<{
    isFinal: boolean
    0: { transcript: string }
  }>
}

export type SpeechRecognitionErrorLike = { error: SpeechErrorCode | string }

export type SpeechRecognitionLike = {
  lang: string
  interimResults: boolean
  continuous: boolean
  onresult: ((event: SpeechRecognitionEventLike) => void) | null
  onerror: ((event: SpeechRecognitionErrorLike) => void) | null
  onend: (() => void) | null
  start: () => void
  stop: () => void
  abort: () => void
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionLike

type SpeechWindow = Window & {
  SpeechRecognition?: SpeechRecognitionConstructor
  webkitSpeechRecognition?: SpeechRecognitionConstructor
}

function getSpeechRecognitionConstructor(): SpeechRecognitionConstructor | undefined {
  if (typeof window === 'undefined') return undefined
  const speechWindow = window as SpeechWindow
  return speechWindow.SpeechRecognition ?? speechWindow.webkitSpeechRecognition
}

export function createSpeechRecognition(): SpeechRecognitionLike | null {
  const Recognition = getSpeechRecognitionConstructor()
  if (!Recognition) return null

  try {
    const recognition = new Recognition()
    recognition.lang = 'en-IN'
    recognition.interimResults = true
    recognition.continuous = false
    return recognition
  } catch {
    return null
  }
}

export function speakQuestion(question: string, language = 'en-IN', onComplete?: () => void): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false
  window.speechSynthesis.cancel()
  const utterance = new SpeechSynthesisUtterance(question)
  utterance.lang = language
  utterance.rate = 0.96
  if (onComplete) {
    let completed = false
    const finish = () => {
      if (completed) return
      completed = true
      onComplete()
    }
    utterance.onend = finish
    utterance.onerror = finish
  }
  window.speechSynthesis.speak(utterance)
  return true
}
