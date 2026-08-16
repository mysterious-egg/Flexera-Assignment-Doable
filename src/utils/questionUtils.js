import questionBankData from '../data/questionBank.json';

// Support both a bare array and a { questions: [...] } wrapper
const questionBank = Array.isArray(questionBankData)
  ? questionBankData
  : questionBankData.questions ?? [];

/**
 * Returns all questions that match the given subject and gradeLevel.
 *
 * @param {string} subject     - 'reading' or 'arithmetic'
 * @param {number} gradeLevel  - grade level (2–8)
 * @returns {object[]}
 */
export function getQuestionsBySubjectAndLevel(subject, gradeLevel) {
  return questionBank.filter(
    (q) => q.subject === subject && q.gradeLevel === gradeLevel
  );
}

/**
 * Returns one random unused question for the given subject and gradeLevel.
 *
 * If all questions at the exact grade level have already been used, the
 * function falls back to the closest available grade level within the same
 * subject rather than crashing or returning null prematurely.
 *
 * Returns null only when every single question in the subject has been used.
 *
 * @param {string}   subject          - 'reading' or 'arithmetic'
 * @param {number}   gradeLevel       - preferred grade level (2–8)
 * @param {string[]} usedQuestionIds  - IDs of questions already shown
 * @returns {object|null}
 */
export function getRandomUnusedQuestion(subject, gradeLevel, usedQuestionIds = []) {
  const usedSet = new Set(usedQuestionIds);

  // 1. Try exact grade level first
  const exactPool = getQuestionsBySubjectAndLevel(subject, gradeLevel);
  const unusedExact = exactPool.filter((q) => !usedSet.has(q.id));

  if (unusedExact.length > 0) {
    return unusedExact[Math.floor(Math.random() * unusedExact.length)];
  }

  // 2. Fallback: find unused questions from the same subject at other grade
  //    levels, preferring those closest to the requested level.
  const allSubjectQuestions = questionBank.filter((q) => q.subject === subject);

  // Collect every distinct grade level available for this subject
  const allGrades = [...new Set(allSubjectQuestions.map((q) => q.gradeLevel))];

  // Sort by distance from the requested grade level (nearest first)
  const fallbackGrades = allGrades
    .filter((g) => g !== gradeLevel)
    .sort((a, b) => Math.abs(a - gradeLevel) - Math.abs(b - gradeLevel));

  for (const fallbackGrade of fallbackGrades) {
    const fallbackPool = allSubjectQuestions.filter(
      (q) => q.gradeLevel === fallbackGrade && !usedSet.has(q.id)
    );
    if (fallbackPool.length > 0) {
      return fallbackPool[Math.floor(Math.random() * fallbackPool.length)];
    }
  }

  // 3. Every question in the subject has been used
  return null;
}
