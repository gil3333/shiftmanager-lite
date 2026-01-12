import { createContext, useCallback, useContext, useMemo, useState } from "react";

const ToastCtx = createContext(null);

export function useToast() {
    const ctx = useContext(ToastCtx);
    if (!ctx) throw new Error("useToast must be used within ToastProvider");
    return ctx;
}

export default function ToastProvider({ children }) {
    const [toasts, setToasts] = useState([]);

    const push = useCallback((msg, type = "info") => {
        const id = crypto.randomUUID ? crypto.randomUUID() : String(Date.now());
        setToasts((p) => [...p, { id, msg, type }]);
        setTimeout(() => setToasts((p) => p.filter((t) => t.id !== id)), 3200);
    }, []);

    const value = useMemo(() => ({ push }), [push]);

    return (
        <ToastCtx.Provider value={value}>
            {children}

            <div className="fixed top-4 right-4 z-50 flex flex-col gap-2">
                {toasts.map((t) => (
                    <div
                        key={t.id}
                        className={[
                            "min-w-[240px] max-w-[360px] px-4 py-3 rounded-2xl shadow-lg border text-sm",
                            t.type === "success" && "bg-green-50 border-green-200 text-green-900",
                            t.type === "error" && "bg-red-50 border-red-200 text-red-900",
                            t.type === "info" && "bg-white border-gray-200 text-gray-900"
                        ].filter(Boolean).join(" ")}
                    >
                        {t.msg}
                    </div>
                ))}
            </div>
        </ToastCtx.Provider>
    );
}
