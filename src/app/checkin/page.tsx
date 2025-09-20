'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

type CheckinRecord = {
  id: string;
  studentId: string;
  studentCode: string;
  fullName: string;
  nickname?: string | null;
  capturedUrl?: string | null;   // ใหม่
  referenceUrl?: string | null;  // ใหม่
  timestamp: string; // ISO
};

export default function CheckinPage() {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const [camReady, setCamReady] = useState(false);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [recent, setRecent] = useState<CheckinRecord[]>([]);

  // นาฬิกามุมขวาบน
  const [now, setNow] = useState<Date>(new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  // --- Camera ---
  const stopStream = useCallback(() => {
    const s = videoRef.current?.srcObject as MediaStream | null;
    s?.getTracks().forEach((t) => t.stop());
    if (videoRef.current) videoRef.current.srcObject = null;
  }, []);

  const startCamera = useCallback(async () => {
    setStarting(true);
    setError(null);
    setCamReady(false);
    try {
      stopStream();
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCamReady(true);
    } catch (e: any) {
      setError(`ไม่สามารถเข้าถึงกล้องได้: ${e?.message || e}`);
    } finally {
      setStarting(false);
    }
  }, [stopStream]);

  useEffect(() => {
    startCamera();
    return () => stopStream();
  }, [startCamera, stopStream]);

  // --- History (recent list) ---
  const loadHistory = useCallback(async () => {
    try {
      const res = await fetch('/api/history', { cache: 'no-store' });
      if (!res.ok) throw new Error(`history ${res.status}`);
      const rows = (await res.json()) as CheckinRecord[];
      setRecent(rows.slice(0, 5));
    } catch {
      /* ignore */
    }
  }, []);
  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  // --- Capture frame to DataURL ---
  const captureDataUrl = () => {
    const v = videoRef.current;
    if (!v) return null;
    const w = v.videoWidth || 1280;
    const h = v.videoHeight || 720;
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');
    if (!ctx) return null;
    ctx.drawImage(v, 0, 0, w, h);
    return c.toDataURL('test.jpeg', 0.9);
  };

  // --- Check-in (call API) ---
  const handleCheckin = async () => {
    setError(null);
    setSubmitting(true);
    try {
      const img = captureDataUrl();
      if (!img) throw new Error('แคปเจอร์ภาพไม่สำเร็จ');

      const res = await fetch('/api/checkin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: img }),
      });
      if (!res.ok) throw new Error(`เช็คชื่อไม่สำเร็จ (${res.status})`);

      await loadHistory();
    } catch (e: any) {
      setError(e?.message || String(e));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* หัวข้อ + เวลามุมขวาบน */}
      <div className="flex items-start justify-between">
        <h1 className="text-3xl md:text-4xl font-bold">หน้าเช็คชื่อ</h1>
        <div className="text-right text-sm md:text-base text-slate-300">
          <div>
            {new Intl.DateTimeFormat('th-TH', {
              day: '2-digit',
              month: '2-digit',
              year: '2-digit',
            }).format(now)}
          </div>
          <div>
            {new Intl.DateTimeFormat('th-TH', {
              hour: '2-digit',
              minute: '2-digit',
              second: '2-digit',
            }).format(now)}
          </div>
        </div>
      </div>

      {error && <div className="rounded-lg bg-rose-500/15 text-rose-200 px-4 py-3">{error}</div>}

      <div className="grid lg:grid-cols-[1fr_420px] gap-6 items-start">
        {/* ซ้าย: วิดีโอ + ปุ่ม */}
        <div className="space-y-4">
          <div className="rounded-2xl overflow-hidden shadow-lg bg-black/30">
            <video ref={videoRef} playsInline muted className="w-full h-auto block" />
          </div>

          <div className="flex items-center gap-3">
            <span className={`badge ${camReady ? 'badge-good' : 'badge-warn'}`}>
              {camReady ? 'กล้องพร้อมใช้งาน' : starting ? 'กำลังเปิดกล้อง…' : 'กล้องยังไม่พร้อม'}
            </span>

            <button onClick={startCamera} type="button" className="btn btn-secondary text-sm">
              รีเฟรชกล้อง
            </button>

            <button
              onClick={handleCheckin}
              disabled={!camReady || submitting}
              className="btn btn-primary disabled:opacity-50"
            >
              {submitting ? 'กำลังเช็คชื่อ…' : 'เช็คชื่อ'}
            </button>
          </div>
        </div>

        {/* ขวา: รายการล่าสุด (รูปคู่ เปรียบเทียบ) */}
        <aside className="space-y-4">
          {recent.length === 0 ? (
            <div className="rounded-2xl bg-white/5 border border-white/10 p-4 text-slate-300">
              ยังไม่มีประวัติ แสกนเพื่อบันทึกรายการแรก
            </div>
          ) : (
            recent.map((r) => (
              <div
                key={r.id}
                className="flex items-center gap-4 rounded-2xl bg-white/8 border border-white/10 p-3"
              >
                {/* รูปคู่: ซ้าย (จับปัจจุบัน) | ขวา (ฐานข้อมูล) */}
                <div className="flex gap-2">
                  <div className="shrink-0 w-20 h-24 rounded-lg bg-slate-700 overflow-hidden">
                    {r.capturedUrl ? (
                      <img src={r.capturedUrl} alt="captured" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-slate-300">–</div>
                    )}
                  </div>
                  <div className="shrink-0 w-20 h-24 rounded-lg bg-slate-700 overflow-hidden relative">
                    {r.referenceUrl ? (
                      <img src={r.referenceUrl} alt="reference" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center  justify-center text-slate-300">–</div>
                    )}
                    {/* ติ๊กถูกเล็ก ๆ มุมซ้ายบน */}
                    <div className="absolute -left-2 -top-2 bg-emerald-500 rounded-full w-6 h-6 grid place-items-center text-white text-xs shadow">
                      ✓
                    </div>
                  </div>
                </div>

                {/* ข้อมูล */}
                <div className="flex-1">
                  <div className="font-semibold text-2xl text-emerald-300">{r.studentCode}</div>
                  <div className="text-slate-300 text-sm">{r.fullName}</div>
                </div>

                <div className="text-slate-400 text-sm">
                  {new Intl.DateTimeFormat('th-TH', {
                    hour: '2-digit',
                    minute: '2-digit',
                  }).format(new Date(r.timestamp))}
                </div>
              </div>
            ))
          )}
        </aside>
      </div>
    </div>
  );
}
