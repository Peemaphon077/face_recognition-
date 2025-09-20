export type CheckinRecord = {
  id: string;
  studentId: string;
  studentCode: string;
  fullName: string;
  nickname?: string | null;
  capturedUrl?: string | null;   // ภาพที่กล้องจับล่าสุด
  referenceUrl?: string | null;  // ภาพจากฐานข้อมูล (public)
  timestamp: string;             // ISO
};

export type Student = {
  id: string;
  code: string;       // รหัสนิสิต (ตรงกับชื่อไฟล์รูปใน public/students/*.jpg)
  firstName: string;
  lastName: string;
  nickname?: string | null;
  // ไม่จำเป็นต้องเก็บ avatarUrl แล้ว เพราะจะคำนวณจาก code
};

// ตัวอย่างรายการนิสิต (เพิ่มได้เรื่อย ๆ)
export const students: Student[] = [
  { id: 's-65000001', code: '65000001', firstName: 'สมชาย', lastName: 'ใจดี', nickname: 'ชาย' },
  // { id: 's-65000002', code: '65000002', firstName: '...', lastName: '...' },
];

// เก็บประวัติในหน่วยความจำ (หายเมื่อรีสตาร์ท)
export const records: CheckinRecord[] = [];
