import type { Answer, Answers } from '../../domain/types';

export interface StepProps<D> {
  def: D;
  answer?: Answer;
  answers: Answers;
  onAnswer: (a: Answer) => void;
  onDefer: () => void;
}
