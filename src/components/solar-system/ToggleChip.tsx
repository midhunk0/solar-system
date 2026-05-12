import "./ToggleChip.css";

type ToggleChipProps = {
	active: boolean;
	label: string;
	onClick: () => void;
};

export function ToggleChip({
	active,
	label,
	onClick,
}: ToggleChipProps) {
	return (
		<button
			onClick={onClick}
			className={`toggle-chip ${ active ? "active" : "" }`}
		>
			{label}
		</button>
	);
}