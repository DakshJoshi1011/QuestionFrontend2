/**
 * Shared utility helper to determine the type of a question.
 * Returns 'mcq' | 'true/false' | 'short answer'.
 */
export const getQuestionType = (question: any): 'mcq' | 'true/false' | 'short answer' => {
  if (!question) return 'short answer';

  const options = question.options;
  let optionsArray = [];
  if (options) {
    try {
      optionsArray = typeof options === 'string' ? JSON.parse(options) : options;
    } catch (e) {
      optionsArray = [];
    }
  }

  const hasOptions = Array.isArray(optionsArray) && optionsArray.length > 0;
  const optionsLength = optionsArray.length;

  const currentAnswerText = question.correct_answer || question.answer || '';

  // Check if True/False:
  // 1. exactly 2 options that are "true" / "false" (case-insensitive) OR
  // 2. options array is empty/null and correct_answer is "true" or "false" (case-insensitive)
  const isTF = (hasOptions && optionsLength === 2 &&
    optionsArray.every((opt: any) => {
      const optStr = String(opt).toLowerCase().trim();
      return optStr === 'true' || optStr === 'false';
    })) ||
    ((!hasOptions || optionsLength === 0) &&
     (currentAnswerText.toLowerCase().trim() === 'true' || currentAnswerText.toLowerCase().trim() === 'false'));

  // Check if Non-MCQ: empty, null, or fewer than 2 entries (and not T/F)
  const isNonMCQ = (!hasOptions || optionsLength < 2) && !isTF;

  if (isTF) return 'true/false';
  if (isNonMCQ) return 'short answer';
  return 'mcq';
};
