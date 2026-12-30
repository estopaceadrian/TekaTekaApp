import { REACTION_EMOJIS, type ReactionCount, type ReactionEmoji } from '../social'

type ReactionBarProps = {
  reactions: ReactionCount[]
  disabled?: boolean
  needsLogin?: boolean
  onNeedLogin?: () => void
  onReact: (emoji: ReactionEmoji) => void
}

const REACTION_LABELS: Record<ReactionEmoji, string> = {
  '❤️': 'Love',
  '👍': 'Like',
  '😂': 'Funny',
  '😮': 'Wow',
}

export function ReactionBar({
  reactions,
  disabled = false,
  needsLogin = false,
  onNeedLogin,
  onReact,
}: ReactionBarProps) {
  return (
    <div className="reaction-bar" aria-label="Reactions">
      {REACTION_EMOJIS.map((emoji) => {
        const count = reactions.find((item) => item.emoji === emoji)?.count ?? 0
        const mine = reactions.find((item) => item.emoji === emoji)?.mine ?? false
        const name = REACTION_LABELS[emoji]
        return (
          <button
            key={emoji}
            type="button"
            className={mine ? 'reaction-button is-active' : 'reaction-button'}
            disabled={disabled}
            aria-pressed={mine}
            aria-label={
              needsLogin
                ? `Log in to react, ${name}${count > 0 ? `, ${count}` : ''}`
                : `${name}${count > 0 ? `, ${count}` : ''}`
            }
            onClick={() => (needsLogin ? onNeedLogin?.() : onReact(emoji))}
          >
            <span aria-hidden="true">{emoji}</span>
            {count > 0 ? count : ''}
          </button>
        )
      })}
    </div>
  )
}