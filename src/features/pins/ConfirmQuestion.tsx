type ConfirmQuestionProps = {
  onAnswer: (answer: 'yes' | 'no' | 'skip') => void
}

export function ConfirmQuestion({ onAnswer }: ConfirmQuestionProps) {
  return (
    <section className="confirm-question" aria-label="Confirm question">
      <p>Was this pin still accurate?</p>
      <div className="confirm-question-actions">
        <button type="button" className="primary-button primary-button-compact" onClick={() => onAnswer('yes')}>
          Yes
        </button>
        <button type="button" className="secondary-button" onClick={() => onAnswer('no')}>
          No
        </button>
        <button type="button" className="text-button" onClick={() => onAnswer('skip')}>
          Skip
        </button>
      </div>
    </section>
  )
}
