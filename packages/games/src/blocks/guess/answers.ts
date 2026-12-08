export interface GuessInput {
  choice: number | null
  choices?: number[]
}

export interface GuessAnswer {
  correct?: number
  correctChoices?: number[]
}

export function isMultipleGuess(content?: (GuessAnswer & { multiple?: boolean }) | null): boolean {
  return content?.multiple === true || (content?.correctChoices?.length ?? 0) > 1
}

export function correctOptions(answer?: GuessAnswer): number[] {
  return answer?.correctChoices?.length
    ? [...new Set(answer.correctChoices)]
    : answer?.correct != null && answer.correct >= 0 ? [answer.correct] : []
}

export function selectedOptions(input?: GuessInput | null): number[] {
  return input?.choices ?? (input?.choice != null ? [input.choice] : [])
}

export function matchesAnswer(input: GuessInput | null | undefined, correct: number[]): boolean {
  const selected = selectedOptions(input)
  return correct.length > 0 &&
    selected.length === correct.length &&
    correct.every((index) => selected.includes(index))
}
