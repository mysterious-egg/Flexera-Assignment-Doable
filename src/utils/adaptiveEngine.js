import { getRandomUnusedQuestion } from './questionUtils';

const TOTAL_QUESTIONS = 10;
const MIN_LEVEL = 2;
const MAX_LEVEL = 8;
const STARTING_LEVEL = 4; // Start at grade 4 for both subjects

/**
 * Creates a fresh assessment session.
 * Reading and Arithmetic levels are tracked independently.
 *
 * @returns {object} Initial assessment state
 */
export function createAssessment() {
  return {
    currentQuestionIndex: 0,    // 0-based index (0–9)
    totalQuestions: TOTAL_QUESTIONS,
    readingLevel: STARTING_LEVEL,
    arithmeticLevel: STARTING_LEVEL,
    usedQuestionIds: [],
    answerHistory: [],           // { questionId, subject, gradeLevel, isCorrect }
    correctAnswers: 0,
    isComplete: false,
  };
}

/**
 * Determines the subject for a given question index.
 * Alternates: Reading (even index) → Arithmetic (odd index).
 *
 * @param {number} index - 0-based question index
 * @returns {string} 'reading' or 'arithmetic'
 */
export function getSubjectForIndex(index) {
  return index % 2 === 0 ? 'reading' : 'arithmetic';
}

/**
 * Fetches the next question for the current assessment state.
 *
 * @param {object} state - current assessment state
 * @returns {object|null} question object or null if exhausted
 */
export function getNextQuestion(state) {
  const subject = getSubjectForIndex(state.currentQuestionIndex);
  const level =
    subject === 'reading' ? state.readingLevel : state.arithmeticLevel;

  return getRandomUnusedQuestion(subject, level, state.usedQuestionIds);
}

/**
 * Processes a submitted answer and returns the updated assessment state.
 * Does NOT mutate the original state.
 *
 * Adaptive rule:
 *   Correct  → level +1 (capped at MAX_LEVEL) for that subject only
 *   Incorrect → level stays the same
 *
 * @param {object} state          - current assessment state
 * @param {object} question       - the question that was answered
 * @param {string} selectedAnswer - the answer the student chose
 * @returns {object} new assessment state
 */
export function submitAnswer(state, question, selectedAnswer) {
  const isCorrect = selectedAnswer === question.correctAnswer;
  const subject = question.subject;

  // Compute updated level for the relevant subject
  const newReadingLevel =
    subject === 'reading'
      ? isCorrect
        ? Math.min(state.readingLevel + 1, MAX_LEVEL)
        : state.readingLevel
      : state.readingLevel;

  const newArithmeticLevel =
    subject === 'arithmetic'
      ? isCorrect
        ? Math.min(state.arithmeticLevel + 1, MAX_LEVEL)
        : state.arithmeticLevel
      : state.arithmeticLevel;

  const newIndex = state.currentQuestionIndex + 1;
  const isComplete = newIndex >= TOTAL_QUESTIONS;

  return {
    ...state,
    currentQuestionIndex: newIndex,
    readingLevel: newReadingLevel,
    arithmeticLevel: newArithmeticLevel,
    usedQuestionIds: [...state.usedQuestionIds, question.id],
    correctAnswers: state.correctAnswers + (isCorrect ? 1 : 0),
    answerHistory: [
      ...state.answerHistory,
      {
        questionId: question.id,
        subject: question.subject,
        gradeLevel: question.gradeLevel,
        question: question.question,
        selectedAnswer,
        correctAnswer: question.correctAnswer,
        isCorrect,
      },
    ],
    isComplete,
  };
}

/**
 * Builds a result summary suitable for saving to localStorage and
 * displaying on the result page.
 *
 * @param {object} state - final assessment state
 * @returns {object}
 */
export function buildResult(state) {
  const accuracy = Math.round((state.correctAnswers / TOTAL_QUESTIONS) * 100);
  return {
    readingLevel: state.readingLevel,
    arithmeticLevel: state.arithmeticLevel,
    correctAnswers: state.correctAnswers,
    totalQuestions: TOTAL_QUESTIONS,
    accuracy,
    answerHistory: state.answerHistory,
    completedAt: new Date().toISOString(),
  };
}
