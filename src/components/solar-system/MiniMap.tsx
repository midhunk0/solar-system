import { ALL_BODIES, PRIMARY_NAV_BODIES, SUN } from "../../solarSystem/data";
import type { OrbitSnapshot } from "../../solarSystem/types";
import "./MiniMap.css";

type MiniMapProps = {
	activeId: string;
	onJump: (id: string) => void;
	positions: Record<string, OrbitSnapshot>;
};

export function MiniMap({
	activeId,
	onJump,
	positions,
}: MiniMapProps) {
	const size = 180;
	const center = size / 2;

	const maxOrbit = Math.max(
		...ALL_BODIES.map((body) => body.orbit),
		1
	);

	const mapOrbitRadius = (orbit: number) => {
		if (orbit <= 0) return 0;

		return (
			Math.sqrt(orbit / maxOrbit) *
			(size / 2 - 18)
		);
	};

	return (
		<div className="mini-map">
			<p className="mini-map-label">MINI MAP</p>

			<div
				className="mini-map-container"
				style={{ width: size, height: size }}
			>
				{[10, 21, 43, 86, 108, 136].map(
					(orbit) => {
						const radius = mapOrbitRadius(orbit);

						return (
							<div
								key={orbit}
								className="mini-map-orbit"
								style={{
									left: center - radius,
									top: center - radius,
									width: radius * 2,
									height: radius * 2,
								}}
							/>
						);
					}
				)}

				<button
					onClick={() => onJump(SUN.id)}
					title={SUN.name}
					className="mini-map-sun"
					style={{
						left: center - 8,
						top: center - 8,
						width: 16,
						height: 16,
						background: SUN.color,
						boxShadow: `0 0 18px ${SUN.color}`,
					}}
				/>

				{PRIMARY_NAV_BODIES
					.filter((body) => body.id !== SUN.id)
					.map((body) => {
						const snapshot = positions[body.id];
						const radius = mapOrbitRadius( snapshot?.orbit ?? body.orbit );
						const angle = snapshot ? Math.atan2( snapshot.z, snapshot.x ) : 0;
						const left = center + Math.cos(angle) * radius - 5;
						const top = center + Math.sin(angle) * radius - 5;
						const dotSize = activeId === body.id ? 11 : 10;

						return (
							<button
								key={body.id}
								onClick={() =>
									onJump(body.id)
								}
								title={body.name}
								className={`mini-map-planet ${
									activeId === body.id
										? "active"
										: ""
								}`}
								style={{
									left,
									top,
									width: dotSize,
									height: dotSize,
									background: body.color,
									boxShadow: activeId === body.id ? `0 0 18px ${body.color}` : "none",
								}}
							/>
						);
					})}
			</div>

			<p className="mini-map-footer"> Click any dot to jump focus across the core solar system. </p>
		</div>
	);
}