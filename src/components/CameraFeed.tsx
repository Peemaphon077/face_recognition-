'use client';

import { useEffect, useRef, useState, useCallback } from 'react';

type Props = {
  onReadyChange?: (ready: boolean) => void;
  onError?: (msg: string) => void;
  className?: string;
};

export default function CameraFeed({ onReadyChange, onError, className }: Props) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [ready, setReady] = useState(false);
  const [starting, setStarting] = useState(false);

  const stopStream = useCallback(() => {
    streamRef.current?.getTracks().forEach(t => t.stop());
    streamRef.current = null;
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  const start = useCallback(async () => {
    setStarting(true);
    setReady(false);
    onReadyChange?.(false);

    try {
      // เคลียร์สตรีมเก่าก่อน (ช่วยแก้ error "The operation was aborted" บางเคส)
      stopStream();

      const constraints: MediaStreamConstraints = {
        video: {
          facingMode: 'user', // กล้องหน้า
          width: { ideal: 1280 },
          height: { ideal: 720 }
        },
        audio: false
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }

      setReady(true);
      onReadyChange?.(true);
    } catch (err: any) {
      const msg = `ไม่สามารถเข้าถึงกล้องได้: ${err?.message || err}`;
      onError?.(msg);
      setReady(false);
      onReadyChange?.(false);
    } finally {
      setStarting(false);
    }
  }, [onReadyChange, onError, stopStream]);

  useEffect(() => {
    start();
    return () => stopStream();
  }, [start, stopStream]);

  // คืนค่า DataURL ของภาพจาก frame ปัจจุบัน
  const capture = useCallback((): string | null => {
    if (!videoRef.current) return null;
    const video = videoRef.current;
    const w = video.videoWidth || 1280;
    const h = video.videoHeight || 720;

    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.drawImage(video, 0, 0, w, h);
    return canvas.toDataURL('image/jpeg', 0.9);
  }, []);

  

  (videoRef as any).capture = capture;
  // TIP: parent สามารถเรียก (videoRef.current as any)?.capture()

  return (
    <div className={className}>
      <div className="rounded-2xl overflow-hidden shadow-lg bg-black/30">
        <video
          ref={videoRef}
          playsInline
          muted
          className="w-full h-auto block"
        />
      </div>

      <div className="flex items-center gap-3 mt-3">
        <span className={`inline-flex items-center rounded-full px-3 py-1 text-sm font-medium
          ${ready ? 'bg-emerald-600/20 text-emerald-300' : 'bg-rose-600/20 text-rose-300'}`}>
          {ready ? 'กล้องพร้อมใช้งาน' : starting ? 'กำลังเปิดกล้อง…' : 'กล้องยังไม่พร้อม'}
        </span>
        <button
          type="button"
          onClick={start}
          className="px-3 py-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-100 text-sm"
        >
          รีเฟรชกล้อง
        </button>
      </div>
    </div>
  );
}
