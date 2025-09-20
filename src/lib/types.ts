export type Student = {
  id: string;
  code: string;
  firstName: string;
  lastName: string;
  nickname?: string | null;
  avatarUrl?: string | null;
};

export type CheckinRecord = {
  id: string;
  studentId: string;
  studentCode: string;
  fullName: string;     // "ชื่อ นามสกุล"
  nickname?: string | null;
  imageUrl?: string | null; // ภาพตอนเช็คชื่อ (ถ้าจะเก็บ)
  timestamp: string;    // ISO string
};
