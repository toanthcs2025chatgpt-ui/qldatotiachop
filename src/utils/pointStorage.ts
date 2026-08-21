import { StudentPointRecord } from '../types';

const STORAGE_KEY_POINTS = 'teacher_log_points_records_v1';

export function getSavedPointRecords(): StudentPointRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_POINTS);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch (err) {
    console.error('Failed to load point records', err);
    return [];
  }
}

export function savePointRecords(records: StudentPointRecord[]): void {
  try {
    localStorage.setItem(STORAGE_KEY_POINTS, JSON.stringify(records));
  } catch (err) {
    console.error('Failed to save point records', err);
  }
}

export function addPointEvent(
  studentName: string,
  className: string,
  criteriaId: string,
  criteriaName: string,
  points: number,
  type: 'positive' | 'negative'
): StudentPointRecord[] {
  const records = getSavedPointRecords();
  let studentRecord = records.find(
    (r) => r.studentName.toLowerCase() === studentName.toLowerCase() && r.className.toLowerCase() === className.toLowerCase()
  );

  const historyItem = {
    id: `pt-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    criteriaId,
    criteriaName,
    points,
    timestamp: new Date().toISOString(),
    type,
  };

  if (!studentRecord) {
    studentRecord = {
      id: `record-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      studentName,
      className,
      totalPoints: points,
      positivePoints: points > 0 ? points : 0,
      negativePoints: points < 0 ? Math.abs(points) : 0,
      positiveDetails: points > 0 ? { [criteriaId]: 1 } : {},
      negativeDetails: points < 0 ? { [criteriaId]: 1 } : {},
      history: [historyItem],
    };
    records.push(studentRecord);
  } else {
    studentRecord.totalPoints += points;
    if (points > 0) {
      studentRecord.positivePoints = (studentRecord.positivePoints || 0) + points;
      studentRecord.positiveDetails = studentRecord.positiveDetails || {};
      studentRecord.positiveDetails[criteriaId] = (studentRecord.positiveDetails[criteriaId] || 0) + 1;
    } else {
      studentRecord.negativePoints = (studentRecord.negativePoints || 0) + Math.abs(points);
      studentRecord.negativeDetails = studentRecord.negativeDetails || {};
      studentRecord.negativeDetails[criteriaId] = (studentRecord.negativeDetails[criteriaId] || 0) + 1;
    }
    studentRecord.history = [historyItem, ...(studentRecord.history || [])];
  }

  savePointRecords(records);
  return records;
}

export function resetPointsForClass(className: string): StudentPointRecord[] {
  const records = getSavedPointRecords();
  const filtered = records.filter((r) => r.className.toLowerCase() !== className.toLowerCase());
  savePointRecords(filtered);
  return filtered;
}

export function resetPointsForStudent(studentName: string, className: string): StudentPointRecord[] {
  const records = getSavedPointRecords();
  const filtered = records.filter(
    (r) => !(r.studentName.toLowerCase() === studentName.toLowerCase() && r.className.toLowerCase() === className.toLowerCase())
  );
  savePointRecords(filtered);
  return filtered;
}

/**
 * Revoke (delete) a specific point event from history and recalculate points
 */
export function revokePointEvent(
  studentName: string,
  className: string,
  historyEventId: string
): StudentPointRecord[] {
  const records = getSavedPointRecords();
  const studentRecord = records.find(
    (r) =>
      r.studentName.toLowerCase() === studentName.toLowerCase() &&
      r.className.toLowerCase() === className.toLowerCase()
  );

  if (!studentRecord || !studentRecord.history) {
    return records;
  }

  const targetEvent = studentRecord.history.find((h) => h.id === historyEventId);
  if (!targetEvent) {
    return records;
  }

  // Remove the event from history
  studentRecord.history = studentRecord.history.filter((h) => h.id !== historyEventId);

  // Recalculate totals and breakdown from remaining history
  let totalPoints = 0;
  let positivePoints = 0;
  let negativePoints = 0;
  const positiveDetails: Record<string, number> = {};
  const negativeDetails: Record<string, number> = {};

  for (const h of studentRecord.history) {
    totalPoints += h.points;
    if (h.points > 0) {
      positivePoints += h.points;
      positiveDetails[h.criteriaId] = (positiveDetails[h.criteriaId] || 0) + 1;
    } else {
      negativePoints += Math.abs(h.points);
      negativeDetails[h.criteriaId] = (negativeDetails[h.criteriaId] || 0) + 1;
    }
  }

  studentRecord.totalPoints = totalPoints;
  studentRecord.positivePoints = positivePoints;
  studentRecord.negativePoints = negativePoints;
  studentRecord.positiveDetails = positiveDetails;
  studentRecord.negativeDetails = negativeDetails;

  savePointRecords(records);
  return records;
}

