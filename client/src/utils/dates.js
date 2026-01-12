export const daysOfWeek = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function pad2(n) {
    return String(n).padStart(2, "0");
}

export function formatISODate(d) {
    const yyyy = d.getFullYear();
    const mm = pad2(d.getMonth() + 1);
    const dd = pad2(d.getDate());
    return `${yyyy}-${mm}-${dd}`;
}

export function startOfWeekISO(date) {
    // שבוע מתחיל ביום ראשון
    const d = new Date(date);
    const day = d.getDay(); // 0=Sun
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - day);
    return formatISODate(d);
}

export function addDaysISO(iso, days) {
    const d = new Date(iso);
    d.setDate(d.getDate() + days);
    return formatISODate(d);
}

export function endOfWeekISO(startISO) {
    return addDaysISO(startISO, 6);
}
