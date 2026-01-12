export default function Badge({ variant = "gray", children }) {
    const cls =
        variant === "green"
            ? "badge badgeGreen"
            : variant === "red"
                ? "badge badgeRed"
                : variant === "blue"
                    ? "badge badgeBlue"
                    : variant === "yellow"
                        ? "badge badgeYellow"
                        : "badge";

    return <span className={cls}>{children}</span>;
}
