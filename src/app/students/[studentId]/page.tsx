'use client';

import { useEffect, useState } from 'react';

type CheckinRecord = {
  id: string;
  studentId: string;
  studentCode: string;
  fullName: string;
  nickname?: string | null;
  capturedUrl?: string | null;
  referenceUrl?: string | null;
  timestamp: string; // ISO
};

type Student = {
  id: string;
  code: string;
  firstName: string;
  lastName: string;
  nickname?: string | null;
};

function fmtDate(d: Date) {
  return new Intl.DateTimeFormat('th-TH', {
    day: '2-digit', month: '2-digit', year: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit'
  }).format(d);
}

export default function StudentHistoryPage({ params }: { params: Promise<{ studentId: string }> }) {
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);
  const [student, setStudent] = useState<Student | null>(null);
  const [records, setRecords] = useState<CheckinRecord[]>([]);

  useEffect(() => {
    let on = true;
    (async () => {
      try {
        setLoading(true);
        const { studentId } = await params;
        const res = await fetch(`/api/students/${studentId}/history`, { cache: 'no-store' });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = await res.json();
        if (on) {
          setStudent(json.student);
          setRecords(json.records as CheckinRecord[]);
        }
      } catch (e:any) {
        if (on) setErr(e?.message || String(e));
      } finally {
        if (on) setLoading(false);
      }
    })();
    return () => { on = false; };
  }, [params]);

  return (
    <div className="container-page py-8 space-y-6">
      <div>
        <h1 className="text-3xl md:text-4xl font-bold">ประวัตินิสิต</h1>
        {student && (
          <div className="text-slate-300 mt-1">
            {student.firstName} {student.lastName} · {student.code}
            {student.nickname ? ` · (${student.nickname})` : ''}
          </div>
        )}
      </div>

      {err && <div className="rounded-lg bg-rose-500/15 text-rose-200 px-4 py-3">โหลดข้อมูลไม่สำเร็จ: {err}</div>}

      {loading ? (
        <div className="text-slate-400">กำลังโหลด…</div>
      ) : records.length === 0 ? (
        <div className="text-slate-400">ยังไม่มีประวัติ</div>
      ) : (
        <ul className="space-y-4">
          {records.map((r) => {
            const d = new Date(r.timestamp);
            return (
              <li key={r.id} className="rounded-2xl bg-white/8 border border-white/10 p-3">
                <div className="flex items-start gap-4">
                  {/* รูปคู่แต่ละครั้ง */}
                  <div className="flex gap-2">
                    <div className="shrink-0 w-24 h-28 rounded-lg bg-slate-700 overflow-hidden">
                      {r.capturedUrl ? (
                        <img src={r.capturedUrl} alt="captured" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full grid place-items-center text-slate-300 text-xs">NO CAP</div>
                      )}
                    </div>
                    <div className="shrink-0 w-24 h-28 rounded-lg bg-slate-700 overflow-hidden relative">
                      {r.referenceUrl ? (
                        <img src={r.referenceUrl} alt="reference" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full grid place-items-center text-slate-300 text-xs">NO REF</div>
                      )}
                      <div className="absolute -left-2 -top-2 bg-emerald-500 rounded-full w-6 h-6 grid place-items-center text-white text-xs shadow">✓</div>
                    </div>
                  </div>

                  {/* ข้อมูลเวลา/วันที่ */}
                  <div className="flex-1">
                    <div className="font-medium text-slate-100">{r.fullName} · {r.studentCode}</div>
                    <div className="text-slate-300">{fmtDate(d)}</div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
