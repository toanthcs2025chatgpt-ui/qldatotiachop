import { ExamScoreRecord } from '../types';

const EXAM_SCORES_KEY = 'teacher_notebook_exam_scores_v1';

export type ExamColumnKey =
  | 'gk1'
  | 'hk1'
  | 'gk2'
  | 'hk2'
  | 'kscl1'
  | 'kscl2'
  | 'kscl3'
  | 'kscl4'
  | 'kscl5'
  | 'kscl6'
  | 'kscl7';

export interface ExamColumnDefinition {
  key: ExamColumnKey;
  label: string;
  shortLabel: string;
  group: 'term' | 'kscl';
  color: string;
}

export const EXAM_COLUMNS: ExamColumnDefinition[] = [
  { key: 'gk1', label: 'Giữa Kỳ 1', shortLabel: 'GK1', group: 'term', color: 'bg-blue-50 text-blue-900 border-blue-200' },
  { key: 'hk1', label: 'Học Kỳ 1', shortLabel: 'HK1', group: 'term', color: 'bg-indigo-50 text-indigo-900 border-indigo-200' },
  { key: 'gk2', label: 'Giữa Kỳ 2', shortLabel: 'GK2', group: 'term', color: 'bg-purple-50 text-purple-900 border-purple-200' },
  { key: 'hk2', label: 'Học Kỳ 2', shortLabel: 'HK2', group: 'term', color: 'bg-violet-50 text-violet-900 border-violet-200' },
  { key: 'kscl1', label: 'KSCL Lần 1', shortLabel: 'KSCL 1', group: 'kscl', color: 'bg-amber-50 text-amber-900 border-amber-200' },
  { key: 'kscl2', label: 'KSCL Lần 2', shortLabel: 'KSCL 2', group: 'kscl', color: 'bg-amber-50 text-amber-900 border-amber-200' },
  { key: 'kscl3', label: 'KSCL Lần 3', shortLabel: 'KSCL 3', group: 'kscl', color: 'bg-amber-50 text-amber-900 border-amber-200' },
  { key: 'kscl4', label: 'KSCL Lần 4', shortLabel: 'KSCL 4', group: 'kscl', color: 'bg-amber-50 text-amber-900 border-amber-200' },
  { key: 'kscl5', label: 'KSCL Lần 5', shortLabel: 'KSCL 5', group: 'kscl', color: 'bg-amber-50 text-amber-900 border-amber-200' },
  { key: 'kscl6', label: 'KSCL Lần 6', shortLabel: 'KSCL 6', group: 'kscl', color: 'bg-amber-50 text-amber-900 border-amber-200' },
  { key: 'kscl7', label: 'KSCL Lần 7', shortLabel: 'KSCL 7', group: 'kscl', color: 'bg-amber-50 text-amber-900 border-amber-200' },
];

/**
 * Load all exam score records from localStorage
 */
export function getSavedExamScores(): ExamScoreRecord[] {
  try {
    const raw = localStorage.getItem(EXAM_SCORES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.error('Error loading exam scores:', err);
    return [];
  }
}

/**
 * Save exam score records to localStorage
 */
export function saveExamScores(records: ExamScoreRecord[]): void {
  try {
    localStorage.setItem(EXAM_SCORES_KEY, JSON.stringify(records));
  } catch (err) {
    console.error('Error saving exam scores:', err);
  }
}

/**
 * Get or initialize exam scores for students of a class
 */
export function getOrCreateClassExamRecords(
  className: string,
  studentNames: string[]
): ExamScoreRecord[] {
  const allRecords = getSavedExamScores();
  const classKey = className.toLowerCase().trim();

  let hasChanges = false;
  const result: ExamScoreRecord[] = [];

  for (const name of studentNames) {
    const existing = allRecords.find(
      (r) =>
        r.className.toLowerCase().trim() === classKey &&
        r.studentName.toLowerCase().trim() === name.toLowerCase().trim()
    );

    if (existing) {
      result.push(existing);
    } else {
      const newRec: ExamScoreRecord = {
        id: `exam-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
        studentName: name,
        className,
        gk1: null,
        hk1: null,
        gk2: null,
        hk2: null,
        kscl1: null,
        kscl2: null,
        kscl3: null,
        kscl4: null,
        kscl5: null,
        kscl6: null,
        kscl7: null,
        updatedAt: new Date().toISOString(),
      };
      allRecords.push(newRec);
      result.push(newRec);
      hasChanges = true;
    }
  }

  if (hasChanges) {
    saveExamScores(allRecords);
  }

  return result;
}

/**
 * Update a single score field for a student
 */
export function updateStudentScore(
  className: string,
  studentName: string,
  columnKey: ExamColumnKey,
  scoreValue: number | null
): ExamScoreRecord[] {
  const allRecords = getSavedExamScores();
  const classKey = className.toLowerCase().trim();
  const nameKey = studentName.toLowerCase().trim();

  let found = false;
  const updated = allRecords.map((rec) => {
    if (
      rec.className.toLowerCase().trim() === classKey &&
      rec.studentName.toLowerCase().trim() === nameKey
    ) {
      found = true;
      return {
        ...rec,
        [columnKey]: scoreValue,
        updatedAt: new Date().toISOString(),
      };
    }
    return rec;
  });

  if (!found) {
    const newRec: ExamScoreRecord = {
      id: `exam-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
      studentName,
      className,
      [columnKey]: scoreValue,
      updatedAt: new Date().toISOString(),
    };
    updated.push(newRec);
  }

  saveExamScores(updated);
  return updated.filter((r) => r.className.toLowerCase().trim() === classKey);
}

/**
 * Calculate average score across all filled exams for a student
 */
export function calculateStudentAverage(rec: ExamScoreRecord): {
  average: number | null;
  count: number;
  maxScore: number | null;
} {
  const allKeys: ExamColumnKey[] = [
    'gk1',
    'hk1',
    'gk2',
    'hk2',
    'kscl1',
    'kscl2',
    'kscl3',
    'kscl4',
    'kscl5',
    'kscl6',
    'kscl7',
  ];

  let sum = 0;
  let count = 0;
  let maxScore: number | null = null;

  for (const k of allKeys) {
    const val = rec[k];
    if (typeof val === 'number' && !isNaN(val)) {
      sum += val;
      count++;
      if (maxScore === null || val > maxScore) {
        maxScore = val;
      }
    }
  }

  return {
    average: count > 0 ? Number((sum / count).toFixed(2)) : null,
    count,
    maxScore,
  };
}

/**
 * Export exam scores of a class into a neat JSON/text string for Google Drive sync
 */
export function formatClassExamDataForDrive(
  className: string,
  records: ExamScoreRecord[]
): string {
  const payload = {
    appName: 'Sổ Nhận Xét Buổi Dạy',
    dataType: 'CLASS_EXAM_SCORES',
    className,
    exportedAt: new Date().toISOString(),
    recordsCount: records.length,
    columns: EXAM_COLUMNS.map((c) => ({ key: c.key, label: c.label })),
    records,
  };
  return JSON.stringify(payload, null, 2);
}
