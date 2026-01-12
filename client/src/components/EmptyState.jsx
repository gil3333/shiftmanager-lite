export default function EmptyState({ title = "Nothing here yet", subtitle }) {
    return (
        <div className="empty">
            <div style={{ fontWeight: 900 }}>{title}</div>
            {subtitle && <div style={{ marginTop: 6, fontSize: 14 }}>{subtitle}</div>}
        </div>
    );
}
