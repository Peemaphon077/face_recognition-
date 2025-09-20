import { NextResponse } from 'next/server';
import { students, records } from '../../../_data';

export async function GET(
  _req: Request,
  ctx: { params: Promise<{ studentId: string }> }
) {
  const { studentId } = await ctx.params;

  const student = students.find((s) => s.id === studentId);
  if (!student) return NextResponse.json({ error: 'not found' }, { status: 404 });

  const list = records.filter((r) => r.studentId === student.id);
  return NextResponse.json({ student, records: list });
}
