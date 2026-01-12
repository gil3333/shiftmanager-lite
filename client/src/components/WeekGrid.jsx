import { addDaysISO, daysOfWeek } from "../utils/dates";

export default function WeekGrid({ weekStartISO, shifts, onSelectDay }) {
    const byDate = new Map();
    for (const s of shifts) {
        const arr = byDate.get(s.date) || [];
        arr.push(s);
        byDate.set(s.date, arr);
    }

    return (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 10 }}>
            {daysOfWeek.map((label, i) => {
                const iso = addDaysISO(weekStartISO, i);
                const dayShifts = byDate.get(iso) || [];

                return (
                    <div
                        key={iso}
                        style={{
                            border: "1px solid #e5e5e5",
                            borderRadius: 12,
                            padding: 10,
                            minHeight: 110,
                            cursor: "pointer"
                        }}
                        onClick={() => onSelectDay?.(iso)}
                    >
                        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                            <b>{label}</b>
                            <span style={{ fontSize: 12, opacity: 0.75 }}>{iso}</span>
                        </div>

                        {dayShifts.length === 0 ? (
                            <div style={{ fontSize: 12, opacity: 0.65 }}>No shifts</div>
                        ) : (
                            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                                {dayShifts.slice(0, 4).map((s) => (
                                    <div key={s._id} style={{ fontSize: 12 }}>
                                        <b>{s.startTime}-{s.endTime}</b> · {s.roleLabel}
                                    </div>
                                ))}
                                {dayShifts.length > 4 && (
                                    <div style={{ fontSize: 12, opacity: 0.7 }}>+{dayShifts.length - 4} more</div>
                                )}
                            </div>
                        )}
                    </div>
                );
            })}
        </div>
    );
}
