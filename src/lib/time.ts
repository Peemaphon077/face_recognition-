export function formatDateTimeTH(iso: string) {
  try {
    const d = new Date(iso);
    return new Intl.DateTimeFormat('th-TH', {
      dateStyle: 'short',
      timeStyle: 'medium'
    }).format(d);
  } catch {
    return iso;
  }
}
