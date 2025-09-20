import { CheckinRecord, Student } from './types';

export async function fetchHistory(): Promise<CheckinRecord[]> {
  const res = await fetch('/api/history', { cache: 'no-store' });
  if (!res.ok) throw new Error(`history failed (${res.status})`);
  return res.json();
}

export async function fetchStudentHistory(studentId: string): Promise<{
  student: Student;
  records: CheckinRecord[];
}> {
  const res = await fetch(`/api/students/${studentId}/history`, { cache: 'no-store' });
  if (!res.ok) throw new Error(`student history failed (${res.status})`);
  return res.json();
}
