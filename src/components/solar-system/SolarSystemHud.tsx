import { useState } from "react";
import {
	BODY_MAP,
	FOCUS_SEQUENCE,
	OVERVIEW_ID,
	PRIMARY_NAV_BODIES,
} from "../../solarSystem/data";

import { formatMissionTime } from "../../solarSystem/utils";

import type {
	CelestialBody,
	MotionMode,
	OrbitSnapshot,
} from "../../solarSystem/types";

import { ComparePanel } from "./ComparePanel";
import { MiniMap } from "./MiniMap";
import { NavBtn } from "./NavBtn";
import { ToggleChip } from "./ToggleChip";

import "./SolarSystemHud.css";

type SolarSystemHudProps = {
	activeBody: CelestialBody | null;
	activeId: string;
	compareIds: [string, string];
	compareOpen: boolean;
	hoveredId: string | null;
	loaded: boolean;
	motionMode: MotionMode;
	orbitSnapshot: Record<string, OrbitSnapshot>;
	selectedBody: CelestialBody | null;
	simDay: number;
	simulationSpeed: number;
	onCompareChange: (
		slot: 0 | 1,
		bodyId: string
	) => void;
	onNavigateTo: (id: string) => void;
	onSetMotionMode: (
		mode: MotionMode
	) => void;
	onSetSimulationSpeed: (
		speed: number
	) => void;
	onToggleCompare: () => void;
};

type PanelKey =
	| "minimap"
	| "compare"
	| "flight"
	| null;

export function SolarSystemHud({
	activeBody,
	activeId,
	compareIds,
	compareOpen,
	hoveredId,
	loaded,
	motionMode,
	orbitSnapshot,
	selectedBody,
	simDay,
	simulationSpeed,
	onCompareChange,
	onNavigateTo,
	onSetMotionMode,
	onSetSimulationSpeed,
	onToggleCompare,
}: SolarSystemHudProps) {
	const [openPanel, setOpenPanel] =
		useState<PanelKey>(null);

	const displayBody =
		selectedBody ?? activeBody;

	const displayOrbiters = displayBody
		? [
				...(displayBody.moons ?? []),
				...(displayBody.artifacts ?? []),
		  ]
		: [];

	const togglePanel = (
		panel: Exclude<PanelKey, null>
	) => {
		if (panel === "compare") {
			const nextOpen =
				openPanel !== "compare";

			if (compareOpen !== nextOpen) {
				onToggleCompare();
			}

			setOpenPanel(
				nextOpen ? "compare" : null
			);

			return;
		}

		if (compareOpen) {
			onToggleCompare();
		}

		setOpenPanel((current) =>
			current === panel ? null : panel
		);
	};

	return (
		<>
			{!loaded && (
				<div className="solar-loading-overlay">
					<div className="solar-loading-text">
						INITIALIZING ORRERY...
					</div>
				</div>
			)}

			{displayBody && (
				<div className="solar-left-panel">
					<div className="solar-title">
						SOLAR SYSTEM
					</div>

					<div className="solar-toolbar">
						<div className="solar-toolbar-buttons">
							<button
								onClick={() =>
									togglePanel(
										"minimap"
									)
								}
								title="Mini map"
								aria-label="Toggle mini map"
								className={`solar-toolbar-btn ${
									openPanel ===
									"minimap"
										? "active"
										: ""
								}`}
							>
								⊙
							</button>

							<button
								onClick={() =>
									togglePanel(
										"compare"
									)
								}
								title="Planet comparison"
								aria-label="Toggle planet comparison"
								className={`solar-toolbar-btn ${
									openPanel ===
									"compare"
										? "active"
										: ""
								}`}
							>
								◫
							</button>

							<button
								onClick={() =>
									togglePanel(
										"flight"
									)
								}
								title="Flight controls"
								aria-label="Toggle flight controls"
								className={`solar-toolbar-btn ${
									openPanel ===
									"flight"
										? "active"
										: ""
								}`}
							>
								✦
							</button>
						</div>

						{openPanel ===
							"minimap" && (
							<div
								className="solar-popup-panel"
								style={{
									width: "min(360px, calc(100vw - 44px))",
								}}
							>
								<MiniMap
									activeId={
										activeId
									}
									onJump={
										onNavigateTo
									}
									positions={
										orbitSnapshot
									}
								/>
							</div>
						)}

						{openPanel ===
							"compare" &&
							compareOpen && (
								<div
									className="solar-popup-panel"
									style={{
										width: "min(460px, calc(100vw - 44px))",
									}}
								>
									<ComparePanel
										compareIds={
											compareIds
										}
										embedded
										onChange={
											onCompareChange
										}
									/>
								</div>
							)}

						{openPanel ===
							"flight" && (
							<div className="solar-popup-panel">
								<div className="solar-flight-panel">
									<div className="solar-section-label">
										FLIGHT
										CONTROLS
									</div>

									<div className="solar-speed-buttons">
										{[
											{
												label:
													"Pause",
												value: 0,
											},
											{
												label:
													"0.5x",
												value: 0.5,
											},
											{
												label:
													"1x",
												value: 1,
											},
											{
												label:
													"3x",
												value: 3,
											},
										].map(
											(speed) => (
												<button
													key={
														speed.label
													}
													onClick={() =>
														onSetSimulationSpeed(
															speed.value
														)
													}
													className={`solar-speed-btn ${
														simulationSpeed ===
														speed.value
															? "active"
															: ""
													}`}
												>
													{
														speed.label
													}
												</button>
											)
										)}
									</div>

									<div className="solar-toggle-group">
										<ToggleChip
											active={
												motionMode ===
												"cinematic"
											}
											label="Cinematic"
											onClick={() =>
												onSetMotionMode(
													"cinematic"
												)
											}
										/>

										<ToggleChip
											active={
												motionMode ===
												"realistic"
											}
											label="Realistic"
											onClick={() =>
												onSetMotionMode(
													"realistic"
												)
											}
										/>
									</div>

									<div className="solar-flight-time">
										{formatMissionTime(
											simDay
										)}
									</div>
								</div>
							</div>
						)}
					</div>
				</div>
			)}

			<div className="solar-right-panel">
				{displayBody && (
					<div
						className="solar-info-card"
						style={{
							border: `1px solid ${displayBody.color}33`,
							boxShadow: `0 18px 45px rgba(0,0,0,0.28), inset 0 1px 0 ${displayBody.color}14`,
						}}
					>
						<div
							className="solar-body-type"
							style={{
								color: displayBody.color,
							}}
						>
							{displayBody.info.type.toUpperCase()}
						</div>

						<div
							className="solar-body-title"
							style={{
								textShadow: `0 0 28px ${displayBody.color}44`,
							}}
						>
							{displayBody.symbol}{" "}
							{displayBody.name}
						</div>

						<div className="solar-body-tagline">
							{
								displayBody.tagline
							}
						</div>

						<div className="solar-chip-group">
							{displayBody.info.highlights.map(
								(item) => (
									<span
										key={item}
										className="solar-chip"
										style={{
											border: `1px solid ${displayBody.color}26`,
										}}
									>
										{item}
									</span>
								)
							)}
						</div>

						{displayOrbiters.length >
							0 && (
							<div className="solar-orbiters-section">
								<div className="solar-orbiters-title">
									ORBITERS
								</div>

								<div className="solar-orbiters-list">
									{displayOrbiters.map(
										(item) => (
											<span
												key={
													item.id
												}
												title={
													"fact" in
													item
														? item.fact
														: item.role
												}
												className="solar-orbiter-chip"
											>
												{"symbol" in
												item
													? `${item.symbol} ${item.name}`
													: `✦ ${item.name}`}
											</span>
										)
									)}
								</div>
							</div>
						)}
					</div>
				)}
			</div>

			{activeId === OVERVIEW_ID &&
				loaded && (
					<div className="solar-overview-title">
						<div className="solar-overview-text">
							SOLAR SYSTEM
						</div>
					</div>
				)}

			{hoveredId &&
				hoveredId !== activeId &&
				!selectedBody && (
					<div
						className="solar-hover-tooltip"
						style={{
							border: `1px solid ${
								(
									BODY_MAP[
										hoveredId
									] ??
									PRIMARY_NAV_BODIES[0]
								).color
							}44`,
							color:
								(
									BODY_MAP[
										hoveredId
									] ??
									PRIMARY_NAV_BODIES[0]
								).color,
						}}
					>
						{
							(
								BODY_MAP[
									hoveredId
								] ??
								PRIMARY_NAV_BODIES[0]
							).symbol
						}{" "}
						{(
							BODY_MAP[
								hoveredId
							] ??
							PRIMARY_NAV_BODIES[0]
						).name.toUpperCase()}
					</div>
				)}

			<nav className="solar-bottom-nav">
				<NavBtn
					active={
						activeId ===
						OVERVIEW_ID
					}
					color="#8fbfff"
					label="Overview"
					onClick={() =>
						onNavigateTo(
							OVERVIEW_ID
						)
					}
					symbol="◎"
				/>

				{PRIMARY_NAV_BODIES.map(
					(body) => (
						<NavBtn
							key={body.id}
							active={
								activeId ===
								body.id
							}
							color={body.color}
							label={body.name}
							onClick={() =>
								onNavigateTo(
									body.id
								)
							}
							symbol={
								body.symbol
							}
						/>
					)
				)}
			</nav>

			{!selectedBody &&
				activeId !==
					FOCUS_SEQUENCE[
						FOCUS_SEQUENCE.length -
							1
					] && (
					<div className="solar-scroll-indicator">
						<span>SCROLL</span>

						<span className="solar-scroll-arrow">
							↓
						</span>
					</div>
				)}
		</>
	);
}