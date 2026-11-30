import { AudioLines, Sparkles } from 'lucide-react'

export function ConversationGuide() {
  return (
    <section className="demo-card" aria-labelledby="conversation-guide-title">
      <div className="demo-card__icon" aria-hidden="true"><Sparkles size={17} /></div>
      <div className="demo-card__copy">
        <p className="eyebrow">VOICE-FIRST APPLICATION</p>
        <h3 id="conversation-guide-title">Share your details in one go</h3>
        <p className="demo-card__sample">Start Conversation once. Tell me whatever you know, in any order. I&apos;ll fill what I can and ask only for what&apos;s still missing.</p>
      </div>
      <AudioLines className="conversation-guide__mark" size={20} aria-hidden="true" />
    </section>
  )
}
