import './globals.css';
import Link from 'next/link';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="th">
      <body className="bg-slate-950 text-slate-100">
        <header className="border-b border-white/10">
          <nav className="container mx-auto px-4 py-3 flex gap-4">
            <Link href="/checkin" className="font-semibold">เช็คชื่อ</Link>
            <Link href="/history">ประวัติทั้งหมด</Link>
          </nav>
        </header>
        <main className="container mx-auto px-4 py-6">{children}</main>
      </body>
    </html>
  );
}
