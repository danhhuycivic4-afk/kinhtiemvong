import test from 'node:test';
import assert from 'node:assert/strict';
import { PERISCOPE_QUIZ_QUESTIONS, gradeQuiz } from './quiz';

test('quiz contains exactly 5 well-formed questions', () => {
  assert.equal(PERISCOPE_QUIZ_QUESTIONS.length, 5);
  for (const q of PERISCOPE_QUIZ_QUESTIONS) {
    assert.equal(q.options.length, 4);
    assert.ok(q.correctIndex >= 0 && q.correctIndex < 4);
    assert.ok(q.explanation.length > 20);
  }
});

test('gradeQuiz computes perfect 5/5 score when all answers are correct', () => {
  const answers: Record<number, number> = {};
  for (const q of PERISCOPE_QUIZ_QUESTIONS) {
    answers[q.id] = q.correctIndex;
  }
  const graded = gradeQuiz(PERISCOPE_QUIZ_QUESTIONS, answers);
  assert.equal(graded.score, 5);
  assert.equal(graded.total, 5);
  assert.equal(graded.answeredCount, 5);
  assert.equal(graded.percentage, 100);
});

test('gradeQuiz handles partial and incorrect answers accurately', () => {
  const graded = gradeQuiz(PERISCOPE_QUIZ_QUESTIONS, {
    1: 1, // correct
    2: 0, // wrong
    3: 2, // correct
  });
  assert.equal(graded.score, 2);
  assert.equal(graded.answeredCount, 3);
  assert.equal(graded.percentage, 40);
  assert.equal(graded.results[0].isCorrect, true);
  assert.equal(graded.results[1].isCorrect, false);
  assert.equal(graded.results[3].selectedIndex, null);
});
