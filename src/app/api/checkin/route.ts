import { NextResponse } from 'next/server';
import { records, students } from '../_data';
import fs from 'node:fs';
import path from 'node:path';

export const runtime = 'nodejs'; // ต้องใช้ Node runtime เพื่ออ่านไฟล์ระบบ

// จะลองตามลำดับนี้
const CANDIDATE_EXTS = ['.jpg', '.jpeg', '.png', '.webp'];

// คืนพาธ public (ฝั่ง client) ถ้าไฟล์มีจริง มิฉะนั้นคืน null
function findStudentImagePublicPath(studentCode: string): string | null {
  const publicDir = path.join(process.cwd(), 'public', 'students');
  for (const ext of CANDIDATE_EXTS) {
    const abs = path.join(publicDir, `${studentCode}${ext}`);
    if (fs.existsSync(abs)) {
      return `/students/${studentCode}${ext}`; // พาธที่ฝั่งเบราว์เซอร์เรียกได้
    }
  }
  return null;
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const image: string | undefined = body?.image; // dataURL จากกล้อง

  // mock: สมมติอัลกอริทึมรู้จำได้เป็นนิสิตคนแรก
  const stu = students[0];

  const referenceUrl = findStudentImagePublicPath(stu.code) ?? ''; // หาไฟล์จริงใน public

  const rec = {
    id: 'r-' + (records.length + 1),
    studentId: stu.id,
    studentCode: stu.code,
    fullName: `${stu.firstName} ${stu.lastName}`,
    nickname: stu.nickname ?? null,

    capturedUrl: image ?? '',
    referenceUrl, // ใช้พาธที่หาเจอ

    timestamp: new Date().toISOString(),
  };

  records.unshift(rec);
  return NextResponse.json({ ok: true, record: rec });
}
