import { describe, it, expect } from 'vitest';
import {
  buildConfusionMatrix,
  evaluateAnswer,
  removeStudyNote,
  summarizeAttempts,
  upsertStudyNote,
} from '../learningStore';
import { evaluatePuzzleCombination } from '../../data/puzzleRules';
import { BOOK_FIGURES, FIGURE_BY_ID } from '../../data/figures';
import {
  APPENDIX_2_CARDS,
  FLASH_LIST_1,
  FLASH_LIST_2,
  FLASH_LIST_3,
} from '../../data/exercises';
import { CHAPTER_MODULES } from '../../data/chapters';
import { BLENDED_EMOTIONS } from '../../data/blendedMatrix';
import type {
  FlashAttemptRecord,
  LearningProgressState,
  StudyNote,
} from '../../types/microexpression';

describe('learningStore & analytics', () => {
  it('evaluates primary and accepted blended emotion guesses accurately', () => {
    expect(evaluateAnswer('fear', 'fear')).toBe(true);
    expect(evaluateAnswer('surprise', 'fear', ['fear', 'surprise'])).toBe(true);
    expect(evaluateAnswer('anger', 'fear', ['fear', 'surprise'])).toBe(false);
  });

  it('summarizes first/second judgment accuracy and builds confusion matrix', () => {
    const attempts: FlashAttemptRecord[] = [
      {
        id: '1',
        timestamp: 1,
        itemId: 'app2-04',
        sourceList: 'appendix2',
        exposureMs: 200,
        firstGuess: 'fear',
        secondGuess: 'surprise',
        expected: 'surprise',
        isFirstCorrect: false,
        isSecondCorrect: true,
      },
      {
        id: '2',
        timestamp: 2,
        itemId: 'app2-09',
        sourceList: 'appendix2',
        exposureMs: 200,
        firstGuess: 'fear',
        secondGuess: 'fear',
        expected: 'fear',
        isFirstCorrect: true,
        isSecondCorrect: true,
      },
      {
        id: '3',
        timestamp: 3,
        itemId: 'app2-29',
        sourceList: 'appendix2',
        exposureMs: 200,
        firstGuess: 'fear',
        secondGuess: 'fear',
        expected: 'anger',
        isFirstCorrect: false,
        isSecondCorrect: false,
      },
    ];

    const summary = summarizeAttempts(attempts);
    expect(summary.total).toBe(3);
    expect(summary.firstCorrect).toBe(1);
    expect(summary.secondCorrect).toBe(2);
    expect(summary.wrongItemIds).toEqual(['app2-29']);

    const matrix = buildConfusionMatrix(attempts);
    expect(matrix.surprise.fear).toBe(1);
    expect(matrix.fear.fear).toBe(1);
    expect(matrix.anger.fear).toBe(1);
  });

  it('upserts and removes StudyNote records cleanly', () => {
    const initial: LearningProgressState = {
      completedChapters: [],
      completedExercises: [],
      attempts: [],
      selfChecks: [],
      notes: [],
    };
    const noteA: StudyNote = {
      id: 'n-1',
      title: '愤怒辨识要点',
      content: '双眉下压聚拢，双唇紧闭或方形张嘴',
      tags: ['愤怒', '第6章'],
      chapterId: 'ch6',
      createdAt: 1000,
      updatedAt: 1000,
    };
    const noteB: StudyNote = {
      id: 'n-2',
      title: '厌恶特征',
      content: '鼻梁皱起与上唇上抬',
      tags: ['厌恶'],
      chapterId: 'ch5',
      createdAt: 2000,
      updatedAt: 2000,
    };

    const s1 = upsertStudyNote(initial, noteA);
    expect(s1.notes).toHaveLength(1);
    expect(s1.notes[0].title).toBe('愤怒辨识要点');

    const s2 = upsertStudyNote(s1, noteB);
    expect(s2.notes).toHaveLength(2);
    expect(s2.notes[0].id).toBe('n-2');

    const s3 = upsertStudyNote(s2, { ...noteA, content: '补充微表情：一闪而逝的嘴唇紧抿', updatedAt: 3000 });
    expect(s3.notes).toHaveLength(2);
    expect(s3.notes.find((n) => n.id === 'n-1')?.content).toContain('嘴唇紧抿');

    const s4 = removeStudyNote(s3, 'n-2');
    expect(s4.notes.map((n) => n.id)).toEqual(['n-1']);
  });
});

describe('puzzleRules anatomical and semantic engine', () => {
  it('flags disgust lower face with neutral eyes as anatomically invalid (Ch5)', () => {
    const res = evaluatePuzzleCombination('disgust', 'neutral', 'disgust');
    expect(res.valid).toBe(false);
    expect(res.referenceFigureId).toBe('29B');
  });

  it('flags partial anger as ambiguous per Ch6 rule', () => {
    const res = evaluatePuzzleCombination('anger', 'anger', 'neutral');
    expect(res.valid).toBe(true);
    expect(res.label).toContain('含糊');
    expect(res.referenceFigureId).toBe('32A');
  });

  it('recognizes single surprise brows as doubt symbol (Ch3 Fig 4B)', () => {
    const res = evaluatePuzzleCombination('surprise', 'neutral', 'neutral');
    expect(res.valid).toBe(true);
    expect(res.referenceFigureId).toBe('4B');
  });
});

describe('book dataset integrity', () => {
  it('contains exact counts for checklists 1, 2, 3 and all 54 Appendix 2 cards', () => {
    expect(FLASH_LIST_1).toHaveLength(22);
    expect(FLASH_LIST_2).toHaveLength(18);
    expect(FLASH_LIST_3).toHaveLength(19);
    expect(APPENDIX_2_CARDS).toHaveLength(54);
    expect(BOOK_FIGURES.length).toBeGreaterThanOrEqual(155);
  });

  it('has valid figure references across all chapters, checklists, and blended matrix', () => {
    for (const ch of CHAPTER_MODULES) {
      for (const fid of ch.figureIds) {
        expect(FIGURE_BY_ID[fid], `Missing figure ${fid} in ${ch.id}`).toBeDefined();
      }
    }
    for (const item of [...FLASH_LIST_1, ...FLASH_LIST_2, ...FLASH_LIST_3]) {
      expect(FIGURE_BY_ID[item.figureId], `Missing figure ${item.figureId} in ${item.id}`).toBeDefined();
    }
    for (const blend of BLENDED_EMOTIONS) {
      for (const fid of blend.figureIds) {
        expect(FIGURE_BY_ID[fid], `Missing figure ${fid} in blend ${blend.id}`).toBeDefined();
      }
    }
  });
});
