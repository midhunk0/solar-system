import "./NavBtn.css";

type NavBtnProps = {
	active: boolean;
	color: string;
	label: string;
	onClick: () => void;
	symbol: string;
};

export function NavBtn({
	active,
	color,
	label,
	onClick,
	symbol,
}: NavBtnProps) {
	return (
		<button
			onClick={onClick}
			title={label}
			className={`nav-btn ${active ? "active" : ""}`}
			style={
				active ? ({
					"--nav-btn-bg": `${color}25`,
					"--nav-btn-border": color,
					"--nav-btn-shadow": `0 0 20px ${color}55`,
					"--nav-btn-color": color,
				} as React.CSSProperties)
				: undefined
			}
		>
			{symbol}
		</button>
	);
}