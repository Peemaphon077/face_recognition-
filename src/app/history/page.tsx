'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';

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

type Row = {
  studentId: string;
  studentCode: string;
  fullName: string;
  capturedUrl?: string | null;   // รูปจากกล้องล่าสุดของวันนี้
  referenceUrl?: string | null;  // รูปจากฐานข้อมูล
  firstTime: Date;
  lastTime: Date;
  dateLabel: string;             // วันที่ (เช่น 20/09/68)
};

const fmtDateTH = (d: Date) =>
  new Intl.DateTimeFormat('th-TH', { day: '2-digit', month: '2-digit', year: '2-digit' }).format(d);

const fmtHM = (d: Date) =>
  `${String(d.getHours()).padStart(2,'0')}.${String(d.getMinutes()).padStart(2,'0')}`;

const sameDay = (a: Date, b: Date) =>
  a.getFullYear()===b.getFullYear() && a.getMonth()===b.getMonth() && a.getDate()===b.getDate();

export default function HistoryPage() {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  const today = useMemo(() => new Date(), []);
  const todayLabel = fmtDateTH(today);

  useEffect(() => {
    let on = true;
    (async () => {
      try {
        setLoading(true);
        setErr(null);
        const res = await fetch('/api/history', { cache: 'no-store' });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = (await res.json()) as CheckinRecord[];

        // เฉพาะรายการ "วันนี้"
        const list = data
          .map(r => ({ ...r, _d: new Date(r.timestamp) }))
          .filter(r => sameDay(r._d, today));

        // group by studentId
        const map = new Map<string, Row>();
        for (const r of list) {
          const key = r.studentId || r.studentCode;
          const ex = map.get(key);
          if (!ex) {
            map.set(key, {
              studentId: r.studentId,
              studentCode: r.studentCode,
              fullName: r.fullName,
              capturedUrl: r.capturedUrl ?? null,
              referenceUrl: r.referenceUrl ?? null,
              firstTime: r._d,
              lastTime: r._d,
              dateLabel: fmtDateTH(r._d),
            });
          } else {
            if (r._d < ex.firstTime) ex.firstTime = r._d;
            if (r._d > ex.lastTime) ex.lastTime = r._d;
            if (!ex.capturedUrl) ex.capturedUrl = r.capturedUrl ?? null;
            if (!ex.referenceUrl) ex.referenceUrl = r.referenceUrl ?? null;
          }
        }

        const grouped = Array.from(map.values()).sort(
          (a, b) => b.lastTime.getTime() - a.lastTime.getTime()
        );

        if (on) setRows(grouped);
      } catch (e:any) {
        if (on) setErr(e?.message || String(e));
      } finally {
        if (on) setLoading(false);
      }
    })();
    return () => { on = false; };
  }, [today]);

  return (
    <div className="container-page py-8 space-y-6">
      <div className="flex items-end justify-between">
        <h1 className="text-3xl md:text-4xl font-bold">ประวัติทั้งหมด</h1>
        <div className="text-right">
          <div className="text-slate-400">วันที่</div>
          <div className="text-slate-200">{todayLabel}</div>
        </div>
      </div>

      {err && <div className="rounded-lg bg-rose-500/15 text-rose-200 px-4 py-3">โหลดข้อมูลไม่สำเร็จ: {err}</div>}

      {loading ? (
        <div className="text-slate-400">กำลังโหลด…</div>
      ) : rows.length === 0 ? (
        <div className="text-slate-400">ยังไม่มีรายการเช็คชื่อวันนี้</div>
      ) : (
        <ul className="space-y-4">
          {rows.map(r => (
            <li key={r.studentId} className="flex items-center gap-4 rounded-2xl bg-white/8 border border-white/10 p-3">
              {/* รูปคู่: ซ้าย captured | ขวา reference */}
              <div className="flex gap-2">
                <div className="shrink-0 w-20 h-24 rounded-lg bg-slate-700 overflow-hidden">
                  {r.capturedUrl ? (
                    <img src={r.capturedUrl} alt="captured" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full grid place-items-center text-slate-300 text-xs">NO CAP</div>
                  )}
                </div>
                <div className="shrink-0 w-20 h-24 rounded-lg bg-slate-700 overflow-hidden relative">
                  {r.referenceUrl ? (
                    <img src={r.referenceUrl} alt="reference" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full grid place-items-center text-slate-300 text-xs">NO REF</div>
                  )}
                  <div className="absolute -left-2 -top-2 bg-emerald-500 rounded-full w-6 h-6 grid place-items-center text-white text-xs shadow">✓</div>
                </div>
              </div>

              {/* ข้อความ */}
              <div className="flex-1">
                <div className="font-semibold">{r.fullName}</div>
                <div className="text-slate-300">{r.studentCode}</div>
                <div className="text-slate-400">
                  {r.dateLabel} · {r.firstTime.getTime()===r.lastTime.getTime()
                    ? fmtHM(r.firstTime)
                    : `${fmtHM(r.firstTime)} - ${fmtHM(r.lastTime)}`}
                </div>
              </div>

              {/* ปุ่มไปหน้ารายคน */}
              <Link href={`/students/${r.studentId}`} className="btn btn-secondary text-sm">เพิ่มเติม</Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
