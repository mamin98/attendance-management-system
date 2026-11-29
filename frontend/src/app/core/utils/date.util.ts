const pad = (n: number) => n.toString().padStart(2, '0');

/** Local yyyy-MM-ddT00:00:00. Never use toISOString(): in UTC+2 (Cairo) it shifts the day back by one. */
export function toLocalIso(date: Date): string {
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T00:00:00`;
}

/** d-M-yyyy, the backend AttendanceSystemConsts.DateFormat */
export function toBackendDate(date: Date): string {
    return `${date.getDate()}-${date.getMonth() + 1}-${date.getFullYear()}`;
}

/** "2026-11-01" or "2026-11-01T00:00:00" -> "1-11-2026" (string math, no Date parsing, no timezone risk) */
export function isoToBackendDate(iso: string): string {
    const [y, m, d] = iso.substring(0, 10).split('-').map(Number);
    return `${d}-${m}-${y}`;
}

/** "09:00" -> "09:00:00" (TimeSpan) */
export function toTimeSpan(time: string | null | undefined): string | null {
    if (!time) return null;
    return time.length === 5 ? `${time}:00` : time;
}

/** "09:00:00" -> "09:00" */
export function toTimeInput(time: string | null | undefined): string {
    return time ? time.substring(0, 5) : '';
}