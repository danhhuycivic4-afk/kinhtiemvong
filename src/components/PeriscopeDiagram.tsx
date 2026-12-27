import React from 'react';
import {
  PERISCOPE_GEOMETRY,
  PeriscopeSimulationResult,
  Point2D,
} from '../utils/optics';

export type SceneObjectType = 'house' | 'arrow';

interface PeriscopeDiagramProps {
  sim: PeriscopeSimulationResult;
  objectType: SceneObjectType;
  showNormals: boolean;
  showAngles: boolean;
  showAnimation: boolean;
}

function buildPolylinePath(points: Point2D[]): string {
  if (points.length === 0) return '';
  return points
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');
}

/** Creates an SVG arc path between two unit vectors centered at vertex with given radius. */
function buildAngleArcPath(
  vertex: Point2D,
  v1: Point2D,
  v2: Point2D,
  radius: number
): { path: string; labelPos: Point2D } {
  const a1 = Math.atan2(v1.y, v1.x);
  const a2 = Math.atan2(v2.y, v2.x);

  // Shortest signed angular difference from a1 to a2 in [-PI, PI]
  let diff = a2 - a1;
  while (diff > Math.PI) diff -= 2 * Math.PI;
  while (diff < -Math.PI) diff += 2 * Math.PI;

  const sweepFlag = diff >= 0 ? 1 : 0;
  const startX = vertex.x + Math.cos(a1) * radius;
  const startY = vertex.y + Math.sin(a1) * radius;
  const endX = vertex.x + Math.cos(a2) * radius;
  const endY = vertex.y + Math.sin(a2) * radius;

  const midAngle = a1 + diff / 2;
  const labelRadius = radius + 16;

  return {
    path: `M ${startX.toFixed(1)} ${startY.toFixed(1)} A ${radius} ${radius} 0 0 ${sweepFlag} ${endX.toFixed(1)} ${endY.toFixed(1)}`,
    labelPos: {
      x: vertex.x + Math.cos(midAngle) * labelRadius,
      y: vertex.y + Math.sin(midAngle) * labelRadius,
    },
  };
}

/** Builds a small right-angle square indicator between mirror tangent and normal. */
function buildRightAngleSquare(
  vertex: Point2D,
  tangent: Point2D,
  normal: Point2D,
  size: number
): string {
  const pA = { x: vertex.x + tangent.x * size, y: vertex.y + tangent.y * size };
  const pB = {
    x: vertex.x + (tangent.x + normal.x) * size,
    y: vertex.y + (tangent.y + normal.y) * size,
  };
  const pC = { x: vertex.x + normal.x * size, y: vertex.y + normal.y * size };
  return `M ${pA.x.toFixed(1)} ${pA.y.toFixed(1)} L ${pB.x.toFixed(1)} ${pB.y.toFixed(1)} L ${pC.x.toFixed(1)} ${pC.y.toFixed(1)}`;
}

/** Midpoint arrow triangle along a ray segment. */
function SegmentArrow({ from, to, color }: { from: Point2D; to: Point2D; color: string }) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.hypot(dx, dy);
  if (len < 34) return null;

  const mx = from.x + dx * 0.52;
  const my = from.y + dy * 0.52;
  const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;

  return (
    <g transform={`translate(${mx.toFixed(1)}, ${my.toFixed(1)}) rotate(${angleDeg.toFixed(1)})`}>
      <polygon points="7,0 -5,-4.8 -2.8,0 -5,4.8" fill={color} />
    </g>
  );
}

/** Hatch lines behind the reflective glass surface to denote the opaque silver backing. */
function MirrorBacking({
  start,
  end,
  normal,
}: {
  start: Point2D;
  end: Point2D;
  normal: Point2D;
}) {
  const ticks: React.ReactElement[] = [];
  const steps = 11;
  // Back direction is opposite to reflective normal
  const bx = -normal.x;
  const by = -normal.y;
  const tx = (end.x - start.x) / steps;
  const ty = (end.y - start.y) / steps;

  for (let i = 0; i <= steps; i++) {
    const x1 = start.x + tx * i;
    const y1 = start.y + ty * i;
    const x2 = x1 + bx * 9 - tx * 0.35;
    const y2 = y1 + by * 9 - ty * 0.35;
    ticks.push(
      <line
        key={i}
        x1={x1}
        y1={y1}
        x2={x2}
        y2={y2}
        stroke="#94A3B8"
        strokeWidth="1.4"
        strokeLinecap="round"
        opacity="0.85"
      />
    );
  }
  return <g>{ticks}</g>;
}

export const PeriscopeDiagram: React.FC<PeriscopeDiagramProps> = ({
  sim,
  objectType,
  showNormals,
  showAngles,
  showAnimation,
}) => {
  const g = PERISCOPE_GEOMETRY;
  const { mirror1, mirror2, rays, centerRay } = sim;
  const centerPath = buildPolylinePath(centerRay.points);

  // Angle arcs at Mirror 1
  const m1IncidentDir = { x: -1, y: 0 }; // pointing back toward object
  const m1ArcI =
    centerRay.hitMirror1 && centerRay.p1
      ? buildAngleArcPath(centerRay.p1, m1IncidentDir, mirror1.normal, 32)
      : null;
  const m1ArcR =
    centerRay.hitMirror1 && centerRay.p1 && centerRay.d1
      ? buildAngleArcPath(centerRay.p1, mirror1.normal, centerRay.d1, 38)
      : null;

  // Angle arcs at Mirror 2
  const m2IncidentDir =
    centerRay.d1 !== null ? { x: -centerRay.d1.x, y: -centerRay.d1.y } : null;
  const m2ArcI =
    centerRay.hitMirror2 && centerRay.p2 && m2IncidentDir
      ? buildAngleArcPath(centerRay.p2, m2IncidentDir, mirror2.normal, 32)
      : null;
  const m2ArcR =
    centerRay.hitMirror2 && centerRay.p2 && centerRay.d2
      ? buildAngleArcPath(centerRay.p2, mirror2.normal, centerRay.d2, 38)
      : null;

  // Outer tube shell polygon (14px casing thickness)
  const wallT = 14;
  const outerTubePath = [
    `M ${g.upperHoodLeft} ${g.upperTop - wallT}`,
    `L ${g.shaftRight + wallT} ${g.upperTop - wallT}`,
    `L ${g.shaftRight + wallT} ${g.lowerTop - wallT}`,
    `L ${g.lowerHoodRight} ${g.lowerTop - wallT}`,
    `L ${g.lowerHoodRight} ${g.lowerTop}`,
    `L ${g.shaftRight} ${g.lowerTop}`,
    `L ${g.shaftRight} ${g.upperTop}`,
    `L ${g.upperHoodLeft} ${g.upperTop}`,
    'Z',
  ].join(' ');

  const outerTubeLeftBottomPath = [
    `M ${g.upperHoodLeft} ${g.upperBottom}`,
    `L ${g.shaftLeft} ${g.upperBottom}`,
    `L ${g.shaftLeft} ${g.lowerBottom}`,
    `L ${g.lowerHoodRight} ${g.lowerBottom}`,
    `L ${g.lowerHoodRight} ${g.lowerBottom + wallT}`,
    `L ${g.shaftLeft - wallT} ${g.lowerBottom + wallT}`,
    `L ${g.shaftLeft - wallT} ${g.upperBottom + wallT}`,
    `L ${g.upperHoodLeft} ${g.upperBottom + wallT}`,
    'Z',
  ].join(' ');

  const interiorHollowPath = [
    `M ${g.upperHoodLeft} ${g.upperTop}`,
    `L ${g.shaftRight} ${g.upperTop}`,
    `L ${g.shaftRight} ${g.lowerTop}`,
    `L ${g.lowerHoodRight} ${g.lowerTop}`,
    `L ${g.lowerHoodRight} ${g.lowerBottom}`,
    `L ${g.shaftLeft} ${g.lowerBottom}`,
    `L ${g.shaftLeft} ${g.upperBottom}`,
    `L ${g.upperHoodLeft} ${g.upperBottom}`,
    'Z',
  ].join(' ');

  // Brick wall pattern dimensions
  const brickRows = 14;
  const brickH = (g.groundY - g.wallTop) / brickRows;

  return (
    <div
      className="relative w-full overflow-hidden rounded-xl bg-[#0A1628] border border-slate-800/80"
      data-testid="periscope-svg-stage"
      data-optical-status={sim.status}
    >
      <svg
        viewBox={`0 0 ${g.viewWidth} ${g.viewHeight}`}
        className="w-full h-auto block select-none"
        role="img"
        aria-label={`Mặt cắt dọc kính tiềm vọng với Gương 1 nghiêng ${mirror1.angleDeg} độ và Gương 2 nghiêng ${mirror2.angleDeg} độ. ${sim.statusTitle}`}
      >
        <defs>
          {/* Subtle engineering blueprint grid */}
          <pattern id="opticalGrid" width="32" height="32" patternUnits="userSpaceOnUse">
            <path
              d="M 32 0 L 0 0 0 32"
              fill="none"
              stroke="#1E3A5F"
              strokeWidth="0.6"
              opacity="0.32"
            />
          </pattern>

          {/* Subtle outdoor sky zone above the wall on the left */}
          <linearGradient id="skyBackdrop" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#162E4D" stopOpacity="0.72" />
            <stop offset="100%" stopColor="#0A1628" stopOpacity="0.1" />
          </linearGradient>

          {/* Metallic tube casing gradient */}
          <linearGradient id="tubeShell" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#334155" />
            <stop offset="50%" stopColor="#475569" />
            <stop offset="100%" stopColor="#1E293B" />
          </linearGradient>

          {/* Subtle glow for the primary light ray */}
          <filter id="rayGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="2.4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Stage background & subtle technical grid */}
        <rect x="0" y="0" width={g.viewWidth} height={g.viewHeight} fill="#0A1628" />
        <rect x="0" y="0" width={g.viewWidth} height={g.viewHeight} fill="url(#opticalGrid)" />

        {/* Left outdoor elevated zone above wall */}
        <rect x="16" y="20" width="252" height="190" rx="8" fill="url(#skyBackdrop)" />

        {/* Ground line */}
        <line
          x1="16"
          y1={g.groundY}
          x2={g.viewWidth - 16}
          y2={g.groundY}
          stroke="#334155"
          strokeWidth="2"
        />
        <rect
          x="16"
          y={g.groundY}
          width={g.viewWidth - 32}
          height={g.viewHeight - g.groundY - 8}
          fill="#0F1D32"
          opacity="0.7"
        />

        {/* Elevated ledge holding the object above the wall */}
        <rect x="34" y="202" width="160" height="8" rx="2" fill="#334155" />
        <rect x="46" y="210" width="136" height={g.groundY - 210} fill="#112138" opacity="0.65" />

        {/* Blocked direct sightline from Eye to Object (shows why wall blocks direct view) */}
        <line
          x1={g.eyeCenter.x - 24}
          y1={g.eyeCenter.y}
          x2={g.wallRight + 2}
          y2={250}
          stroke="#64748B"
          strokeWidth="1.25"
          strokeDasharray="5 5"
          opacity="0.55"
        />
        <g transform={`translate(${g.wallRight + 6}, 248)`} opacity="0.75">
          <circle cx="0" cy="0" r="8" fill="#1E293B" stroke="#94A3B8" strokeWidth="1" />
          <path d="M -3 -3 L 3 3 M 3 -3 L -3 3" stroke="#F87171" strokeWidth="1.5" />
        </g>

        {/* Obstacle: Brick Wall (Vật cản) */}
        <g aria-label="Vật cản bức tường">
          <rect
            x={g.wallLeft}
            y={g.wallTop}
            width={g.wallRight - g.wallLeft}
            height={g.groundY - g.wallTop}
            fill="#475569"
            stroke="#64748B"
            strokeWidth="1.5"
            rx="2"
          />
          {Array.from({ length: brickRows }).map((_, row) => {
            const y = g.wallTop + row * brickH;
            const midX =
              row % 2 === 0
                ? g.wallLeft + (g.wallRight - g.wallLeft) * 0.5
                : g.wallLeft + (g.wallRight - g.wallLeft) * 0.33;
            const secondX =
              row % 2 === 1 ? g.wallLeft + (g.wallRight - g.wallLeft) * 0.68 : null;
            return (
              <g key={row} stroke="#1E293B" strokeWidth="1.2" opacity="0.75">
                {row > 0 && (
                  <line x1={g.wallLeft} y1={y} x2={g.wallRight} y2={y} />
                )}
                <line x1={midX} y1={y} x2={midX} y2={y + brickH} />
                {secondX !== null && (
                  <line x1={secondX} y1={y} x2={secondX} y2={y + brickH} />
                )}
              </g>
            );
          })}
          {/* Wall cap */}
          <rect
            x={g.wallLeft - 4}
            y={g.wallTop - 6}
            width={g.wallRight - g.wallLeft + 8}
            height="8"
            rx="2"
            fill="#64748B"
          />
          <text
            x={(g.wallLeft + g.wallRight) / 2}
            y={g.groundY + 24}
            textAnchor="middle"
            fill="#CBD5E1"
            fontSize="13"
            fontWeight="600"
          >
            Vật cản (Tường)
          </text>
        </g>

        {/* Luminous Object (Vật sáng) */}
        <g aria-label={objectType === 'house' ? 'Vật sáng ngôi nhà và cây' : 'Vật sáng mũi tên AB'}>
          {objectType === 'house' ? (
            <g transform="translate(50, 96)">
              {/* Tree on left */}
              <rect x="16" y="72" width="10" height="32" rx="2" fill="#92400E" />
              <circle cx="21" cy="58" r="19" fill="#10B981" />
              <circle cx="13" cy="65" r="13" fill="#059669" />
              <circle cx="30" cy="66" r="13" fill="#34D399" />

              {/* House on right */}
              <rect x="48" y="48" width="54" height="56" rx="2" fill="#F8FAFC" />
              <polygon points="41,50 75,18 109,50" fill="#EF4444" />
              {/* Chimney */}
              <rect x="86" y="23" width="10" height="18" fill="#B91C1C" />
              {/* Door & glowing window */}
              <rect x="67" y="75" width="16" height="29" rx="2" fill="#78350F" />
              <rect
                x="54"
                y="56"
                width="14"
                height="13"
                rx="1.5"
                fill="#FDE047"
                stroke="#475569"
                strokeWidth="1.2"
              />
              <rect
                x="82"
                y="56"
                width="14"
                height="13"
                rx="1.5"
                fill="#FDE047"
                stroke="#475569"
                strokeWidth="1.2"
              />
              {/* Small bright sun accent above */}
              <circle cx="18" cy="18" r="9" fill="#FACC15" />
            </g>
          ) : (
            <g transform={`translate(${g.objectX - 18}, 98)`}>
              {/* Luminous vertical arrow AB pointing UP */}
              <line
                x1="0"
                y1="96"
                x2="0"
                y2="16"
                stroke="#F97316"
                strokeWidth="6"
                strokeLinecap="round"
              />
              <polygon points="0,0 -12,22 12,22" fill="#EF4444" />
              <circle cx="0" cy="96" r="4.5" fill="#38BDF8" />
              <text x="-20" y="16" fill="#FCA5A5" fontSize="14" fontWeight="700">
                B
              </text>
              <text x="-20" y="100" fill="#7DD3FC" fontSize="14" fontWeight="700">
                A
              </text>
            </g>
          )}
          <text
            x="114"
            y="68"
            textAnchor="middle"
            fill="#F8FAFC"
            fontSize="13.5"
            fontWeight="600"
          >
            Vật sáng
          </text>
        </g>

        {/* Periscope Tube Cutaway Body (Thân ống kính tiềm vọng) */}
        <g aria-label="Thân ống kính tiềm vọng">
          {/* Dark matte interior */}
          <path d={interiorHollowPath} fill="#060E1C" />
          {/* Outer metallic shell */}
          <path d={outerTubePath} fill="url(#tubeShell)" stroke="#64748B" strokeWidth="1.2" />
          <path
            d={outerTubeLeftBottomPath}
            fill="url(#tubeShell)"
            stroke="#64748B"
            strokeWidth="1.2"
          />

          {/* Window opening indicators (dashed light-blue apertures) */}
          <line
            x1={g.upperHoodLeft}
            y1={g.upperTop}
            x2={g.upperHoodLeft}
            y2={g.upperBottom}
            stroke="#38BDF8"
            strokeWidth="2"
            strokeDasharray="4 4"
            opacity="0.7"
          />
          <line
            x1={g.lowerHoodRight}
            y1={g.lowerTop}
            x2={g.lowerHoodRight}
            y2={g.lowerBottom}
            stroke="#38BDF8"
            strokeWidth="2"
            strokeDasharray="4 4"
            opacity="0.7"
          />

          {/* Component labels */}
          <text
            x={g.upperHoodLeft}
            y={g.upperTop - 22}
            textAnchor="middle"
            fill="#7DD3FC"
            fontSize="12.5"
            fontWeight="600"
          >
            Cửa sổ trên
          </text>
          <text
            x={g.shaftRight + 24}
            y={284}
            fill="#94A3B8"
            fontSize="12.5"
            fontWeight="600"
          >
            Thân ống
          </text>
          <text
            x={g.lowerHoodRight + 6}
            y={g.lowerTop - 16}
            textAnchor="start"
            fill="#7DD3FC"
            fontSize="12.5"
            fontWeight="600"
          >
            Cửa sổ dưới
          </text>
        </g>

        {/* Horizontal reference lines at mirrors (subtle) */}
        <line
          x1={mirror1.center.x - 42}
          y1={mirror1.center.y}
          x2={mirror1.center.x + 42}
          y2={mirror1.center.y}
          stroke="#475569"
          strokeWidth="1"
          strokeDasharray="3 3"
          opacity="0.45"
        />
        <line
          x1={mirror2.center.x - 42}
          y1={mirror2.center.y}
          x2={mirror2.center.x + 42}
          y2={mirror2.center.y}
          stroke="#475569"
          strokeWidth="1"
          strokeDasharray="3 3"
          opacity="0.45"
        />

        {/* Mirror 1 (Top) */}
        <g aria-label={`Gương phẳng 1 nghiêng ${mirror1.angleDeg} độ`}>
          <MirrorBacking
            start={mirror1.start}
            end={mirror1.end}
            normal={mirror1.normal}
          />
          <line
            x1={mirror1.start.x}
            y1={mirror1.start.y}
            x2={mirror1.end.x}
            y2={mirror1.end.y}
            stroke="#E2E8F0"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <line
            x1={mirror1.start.x + mirror1.normal.x * 1.5}
            y1={mirror1.start.y + mirror1.normal.y * 1.5}
            x2={mirror1.end.x + mirror1.normal.x * 1.5}
            y2={mirror1.end.y + mirror1.normal.y * 1.5}
            stroke="#38BDF8"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <circle
            cx={mirror1.center.x}
            cy={mirror1.center.y}
            r="3.2"
            fill="#0F172A"
            stroke="#E2E8F0"
            strokeWidth="1.5"
          />
          <text
            x={g.shaftRight + 24}
            y={mirror1.center.y - 14}
            fill="#F8FAFC"
            fontSize="13.5"
            fontWeight="700"
          >
            Gương 1
          </text>
          <text
            x={g.shaftRight + 24}
            y={mirror1.center.y + 6}
            fill="#38BDF8"
            fontSize="13"
            fontWeight="600"
            className="font-mono"
          >
            θ₁ = {mirror1.angleDeg}°
          </text>
        </g>

        {/* Mirror 2 (Bottom) */}
        <g aria-label={`Gương phẳng 2 nghiêng ${mirror2.angleDeg} độ`}>
          <MirrorBacking
            start={mirror2.start}
            end={mirror2.end}
            normal={mirror2.normal}
          />
          <line
            x1={mirror2.start.x}
            y1={mirror2.start.y}
            x2={mirror2.end.x}
            y2={mirror2.end.y}
            stroke="#E2E8F0"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <line
            x1={mirror2.start.x + mirror2.normal.x * 1.5}
            y1={mirror2.start.y + mirror2.normal.y * 1.5}
            x2={mirror2.end.x + mirror2.normal.x * 1.5}
            y2={mirror2.end.y + mirror2.normal.y * 1.5}
            stroke="#38BDF8"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <circle
            cx={mirror2.center.x}
            cy={mirror2.center.y}
            r="3.2"
            fill="#0F172A"
            stroke="#E2E8F0"
            strokeWidth="1.5"
          />
          <text
            x={476}
            y={g.lowerBottom + 36}
            textAnchor="middle"
            fill="#F8FAFC"
            fontSize="13.5"
            fontWeight="700"
          >
            Gương 2{' '}
            <tspan fill="#38BDF8" fontSize="13" fontWeight="600" className="font-mono">
              (θ₂ = {mirror2.angleDeg}°)
            </tspan>
          </text>
        </g>

        {/* Normal Lines (Đường pháp tuyến N1, N2) */}
        {showNormals && (
          <g aria-label="Đường pháp tuyến" data-testid="normal-lines">
            {centerRay.hitMirror1 && centerRay.p1 && (
              <g>
                <line
                  x1={centerRay.p1.x}
                  y1={centerRay.p1.y}
                  x2={centerRay.p1.x + mirror1.normal.x * 74}
                  y2={centerRay.p1.y + mirror1.normal.y * 74}
                  stroke="#38BDF8"
                  strokeWidth="1.75"
                  strokeDasharray="6 4"
                />
                <path
                  d={buildRightAngleSquare(
                    centerRay.p1,
                    mirror1.tangent,
                    mirror1.normal,
                    10
                  )}
                  fill="none"
                  stroke="#38BDF8"
                  strokeWidth="1.2"
                  opacity="0.85"
                />
                <text
                  x={centerRay.p1.x + mirror1.normal.x * 98}
                  y={centerRay.p1.y + mirror1.normal.y * 98 + 4}
                  textAnchor="middle"
                  fill="#38BDF8"
                  fontSize="13"
                  fontWeight="700"
                  className="font-mono"
                >
                  N₁
                </text>
              </g>
            )}

            {centerRay.hitMirror2 && centerRay.p2 && (
              <g>
                <line
                  x1={centerRay.p2.x}
                  y1={centerRay.p2.y}
                  x2={centerRay.p2.x + mirror2.normal.x * 66}
                  y2={centerRay.p2.y + mirror2.normal.y * 66}
                  stroke="#38BDF8"
                  strokeWidth="1.75"
                  strokeDasharray="6 4"
                />
                <path
                  d={buildRightAngleSquare(
                    centerRay.p2,
                    mirror2.tangent,
                    mirror2.normal,
                    10
                  )}
                  fill="none"
                  stroke="#38BDF8"
                  strokeWidth="1.2"
                  opacity="0.85"
                />
                <text
                  x={centerRay.p2.x + mirror2.normal.x * 78}
                  y={centerRay.p2.y + mirror2.normal.y * 78 + 4}
                  textAnchor="middle"
                  fill="#38BDF8"
                  fontSize="13"
                  fontWeight="700"
                  className="font-mono"
                >
                  N₂
                </text>
              </g>
            )}
          </g>
        )}

        {/* Incidence & Reflection Angle Arcs (i, i') */}
        {showAngles && (
          <g aria-label="Góc tới và góc phản xạ" data-testid="angle-annotations">
            {m1ArcI && centerRay.i1Deg !== null && (
              <g>
                <path
                  d={m1ArcI.path}
                  fill="none"
                  stroke="#34D399"
                  strokeWidth="2"
                />
                <text
                  x={m1ArcI.labelPos.x - 10}
                  y={m1ArcI.labelPos.y + 4}
                  textAnchor="end"
                  fill="#34D399"
                  fontSize="12"
                  fontWeight="600"
                  className="font-mono"
                >
                  i₁={centerRay.i1Deg.toFixed(0)}°
                </text>
              </g>
            )}
            {m1ArcR && centerRay.i1Deg !== null && (
              <g>
                <path
                  d={m1ArcR.path}
                  fill="none"
                  stroke="#FB923C"
                  strokeWidth="2"
                />
                <text
                  x={m1ArcR.labelPos.x - 6}
                  y={m1ArcR.labelPos.y + 12}
                  textAnchor="middle"
                  fill="#FB923C"
                  fontSize="12"
                  fontWeight="600"
                  className="font-mono"
                >
                  i&apos;₁={centerRay.i1Deg.toFixed(0)}°
                </text>
              </g>
            )}

            {m2ArcI && centerRay.i2Deg !== null && (
              <g>
                <path
                  d={m2ArcI.path}
                  fill="none"
                  stroke="#34D399"
                  strokeWidth="2"
                />
                <text
                  x={m2ArcI.labelPos.x - 6}
                  y={m2ArcI.labelPos.y - 10}
                  textAnchor="middle"
                  fill="#34D399"
                  fontSize="12"
                  fontWeight="600"
                  className="font-mono"
                >
                  i₂={centerRay.i2Deg.toFixed(0)}°
                </text>
              </g>
            )}
            {m2ArcR && centerRay.i2Deg !== null && (
              <g>
                <path
                  d={m2ArcR.path}
                  fill="none"
                  stroke="#FB923C"
                  strokeWidth="2"
                />
                <text
                  x={m2ArcR.labelPos.x + 12}
                  y={m2ArcR.labelPos.y + 4}
                  textAnchor="start"
                  fill="#FB923C"
                  fontSize="12"
                  fontWeight="600"
                  className="font-mono"
                >
                  i&apos;₂={centerRay.i2Deg.toFixed(0)}°
                </text>
              </g>
            )}
          </g>
        )}

        {/* Secondary Light Rays (top & bottom boundary rays of light bundle) */}
        {rays
          .filter((r) => r.id !== 'center')
          .map((ray) => (
            <path
              key={ray.id}
              d={buildPolylinePath(ray.points)}
              fill="none"
              stroke="#F59E0B"
              strokeWidth="1.4"
              opacity="0.42"
              strokeLinejoin="round"
            />
          ))}

        {/* Principal Central Light Ray */}
        <g filter="url(#rayGlow)" data-testid="central-light-ray">
          <path
            d={centerPath}
            fill="none"
            stroke="#FACC15"
            strokeWidth="3.2"
            strokeLinejoin="round"
            strokeLinecap="round"
          />

          {/* Directional arrowheads along every segment */}
          {centerRay.points.slice(0, -1).map((pt, idx) => (
            <SegmentArrow
              key={idx}
              from={pt}
              to={centerRay.points[idx + 1]}
              color="#FEF08A"
            />
          ))}

          {/* Animated flowing light pulses when animation is ON */}
          {showAnimation && centerPath && (
            <g data-testid="ray-animation-layer">
              <path
                d={centerPath}
                fill="none"
                stroke="#FFFBEB"
                strokeWidth="2.4"
                strokeDasharray="10 26"
                strokeLinecap="round"
                className="animate-ray-flow"
                opacity="0.92"
              />
              {[0, 0.9, 1.8].map((delaySec, idx) => (
                <g key={`${centerPath}-${idx}`}>
                  <polygon points="8,0 -5,-4.5 -2.5,0 -5,4.5" fill="#FFFBEB">
                    <animateMotion
                      dur="2.7s"
                      begin={`${delaySec}s`}
                      repeatCount="indefinite"
                      rotate="auto"
                      path={centerPath}
                    />
                  </polygon>
                </g>
              ))}
            </g>
          )}
        </g>

        {/* Wall absorption impact indicator if central ray stops inside the tube wall */}
        {centerRay.stopReason === 'blocked_tube_wall' && centerRay.points.length >= 2 && (
          <g
            transform={`translate(${centerRay.points[centerRay.points.length - 1].x.toFixed(1)}, ${centerRay.points[centerRay.points.length - 1].y.toFixed(1)})`}
          >
            <circle cx="0" cy="0" r="7" fill="#EF4444" opacity="0.28" />
            <circle cx="0" cy="0" r="3.5" fill="#F87171" />
          </g>
        )}

        {/* Observer's Eye (Mắt người quan sát) */}
        <g
          transform={`translate(${g.eyeCenter.x}, ${g.eyeCenter.y})`}
          aria-label="Mắt người quan sát"
        >
          {/* Subtle golden halo when ray enters pupil */}
          {centerRay.reachesEye && (
            <circle cx="0" cy="0" r="34" fill="#FACC15" opacity="0.14" />
          )}

          {/* Eye sclera (almond shape facing left) */}
          <path
            d="M -26 0 C -10 -22, 22 -22, 40 -10 C 44 -4, 44 4, 40 10 C 22 22, -10 22, -26 0 Z"
            fill="#F8FAFC"
            stroke="#94A3B8"
            strokeWidth="2"
          />
          {/* Cornea / Iris */}
          <ellipse
            cx="-14"
            cy="0"
            rx="7"
            ry="13"
            fill={centerRay.reachesEye ? '#0284C7' : '#334155'}
          />
          {/* Pupil */}
          <ellipse cx="-16" cy="0" rx="3.5" ry="7.5" fill="#0F172A" />
          {/* Specular catchlight */}
          <circle cx="-17" cy="-4" r="2" fill="#FFFFFF" opacity="0.9" />
          {/* Eyelid lines */}
          <path
            d="M -28 -2 C -12 -24, 24 -24, 44 -11"
            fill="none"
            stroke="#CBD5E1"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <path
            d="M -28 2 C -12 24, 24 24, 44 11"
            fill="none"
            stroke="#94A3B8"
            strokeWidth="2"
            strokeLinecap="round"
          />

          <text
            x="10"
            y="48"
            textAnchor="middle"
            fill="#F8FAFC"
            fontSize="13.5"
            fontWeight="600"
          >
            Mắt người quan sát
          </text>
        </g>

        {/* Clean legend in top-right open space of dark stage */}
        <g transform="translate(454, 34)" fontSize="11.5" fill="#CBD5E1">
          <rect
            x="-12"
            y="-14"
            width="454"
            height="28"
            rx="6"
            fill="#0F1D32"
            stroke="#1E3A5F"
            strokeWidth="1"
          />
          <line x1="0" y1="0" x2="20" y2="0" stroke="#FACC15" strokeWidth="2.5" />
          <text x="26" y="4">
            Tia sáng
          </text>
          <line
            x1="92"
            y1="0"
            x2="114"
            y2="0"
            stroke="#38BDF8"
            strokeWidth="1.8"
            strokeDasharray="4 3"
          />
          <text x="120" y="4">
            Pháp tuyến (N)
          </text>
          <line x1="224" y1="0" x2="242" y2="0" stroke="#34D399" strokeWidth="2.2" />
          <text x="248" y="4">
            Góc tới (i)
          </text>
          <line x1="322" y1="0" x2="340" y2="0" stroke="#FB923C" strokeWidth="2.2" />
          <text x="346" y="4">
            Góc phản xạ (i&apos;)
          </text>
        </g>
      </svg>
    </div>
  );
};
