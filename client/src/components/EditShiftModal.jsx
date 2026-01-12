import Modal from "./Modal";
import { useState } from "react";

export default function EditShiftModal({ open, shift, onClose, onSave }) {
    const [form, setForm] = useState(shift || {});

    if (!shift) return null;

    function onChange(e) {
        setForm({ ...form, [e.target.name]: e.target.value });
    }

    return (
        <Modal open={open} title="Edit Shift" onClose={onClose}>
            <div className="grid gap-3">
                <input name="date" value={form.date} onChange={onChange} className="border p-2 rounded" />
                <input name="startTime" value={form.startTime} onChange={onChange} className="border p-2 rounded" />
                <input name="endTime" value={form.endTime} onChange={onChange} className="border p-2 rounded" />
                <select name="status" value={form.status} onChange={onChange} className="border p-2 rounded">
                    <option value="open">Open</option>
                    <option value="assigned">Assigned</option>
                    <option value="swapped">Swapped</option>
                    <option value="completed">Completed</option>
                </select>

                <button
                    onClick={() => onSave(form)}
                    className="bg-black text-white py-2 rounded-xl"
                >
                    Save
                </button>
            </div>
        </Modal>
    );
}
