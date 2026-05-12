import { BODY_MAP, COMPAREABLE_IDS } from "../../solarSystem/data";
import "./ComparePanel.css";

type ComparePanelProps = {
	compareIds: [string, string];
	embedded?: boolean;
	onChange: (slot: 0 | 1, bodyId: string) => void;
};

export function ComparePanel({
	compareIds,
	embedded = false,
	onChange,
}: ComparePanelProps) {
	const leftBody = BODY_MAP[compareIds[0]];
	const rightBody = BODY_MAP[compareIds[1]];

	const rows = [
		["Type", leftBody.info.type, rightBody.info.type],
		["Diameter", leftBody.info.diameter, rightBody.info.diameter],
		["Mass", leftBody.info.mass, rightBody.info.mass],
		["Distance", leftBody.info.distSun, rightBody.info.distSun],
		["Day", leftBody.info.day, rightBody.info.day],
		["Year", leftBody.info.year, rightBody.info.year],
		["Temperature", leftBody.info.temp, rightBody.info.temp],
		["Moons", String(leftBody.info.moons), String(rightBody.info.moons)],
	];

	return (
		<div className={`compare-panel ${embedded ? "embedded" : ""}`}>
			<div className="compare-header">
				<p className="compare-label">COMPARE MODE</p>
				<p className="compare-title">World vs World</p>
			</div>

			<div className="compare-select-grid">
				{[0, 1].map((slot) => (
					<div key={slot} className="compare-select-card">
						<p className="compare-select-label">
							{slot === 0 ? "LEFT BODY" : "RIGHT BODY"}
						</p>

						<select
							value={compareIds[slot]}
							onChange={(event) =>
								onChange(slot as 0 | 1, event.target.value)
							}
							className="compare-select"
						>
							{COMPAREABLE_IDS.map((id) => (
								<option
									key={id}
									value={id}
									className="compare-option"
								>
									{BODY_MAP[id].name}
								</option>
							))}
						</select>

						<div className="compare-arrow">▾</div>
					</div>
				))}
			</div>

			<div className="compare-body-grid">
				{[leftBody, rightBody].map((body) => (
					<div
						key={body.id}
						className="compare-body-card"
						style={{
							border: `1px solid ${body.color}33`,
						}}
					>
						<p
							className="compare-body-type"
							style={{ color: body.color }}
						>
							{body.info.type.toUpperCase()}
						</p>

						<p className="compare-body-name">
							{body.symbol} {body.name}
						</p>

						<p className="compare-body-tagline">
							{body.tagline}
						</p>
					</div>
				))}
			</div>

			<div className="compare-rows">
				{rows.map(([label, left, right]) => (
					<div key={label} className="compare-row">
						<p className="compare-row-label">{label}</p>
						<p className="compare-row-value">{left}</p>
						<p className="compare-row-value">{right}</p>
					</div>
				))}
			</div>
		</div>
	);
}