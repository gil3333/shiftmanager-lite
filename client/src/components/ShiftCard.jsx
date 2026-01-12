
export default function ShiftCard({ shift, onEdit, draggable }) {
    return (
        <div
            draggable={draggable}
            className={`border rounded-xl p-3 shadow-sm cursor-pointer transition
      hover:shadow-md ${STATUS_STYLES[shift.status]}`}
        >
            <div className="font-semibold">
                {shift.date} · {shift.startTime}-{shift.endTime}
            </div>

            <div className="text-sm mt-1">
                Role: <b>{shift.roleLabel}</b>
            </div>

            <div className="text-xs mt-1">
                Assigned: {shift.assignedTo?.name || "—"}
            </div>

            <button
                onClick={() => onEdit(shift)}
                className="mt-2 text-xs underline"
            >
                Edit
            </button>
        </div>
    );
}
