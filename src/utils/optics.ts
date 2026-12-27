export interface Point2D {
  x: number;
  y: number;
}

export interface Segment2D {
  a: Point2D;
  b: Point2D;
  id: string;
  label: string;
}

export interface MirrorGeometry {
  center: Point2D;
  angleDeg: number;
  halfLength: number;
  start: Point2D;
  end: Point2D;
  /** Unit normal pointing from the reflective surface toward incoming light */
  normal: Point2D;
  /** Unit tangent along mirror plane from top-left to bottom-right */
  tangent: Point2D;
}

export interface SingleRayTrace {
  id: 'top' | 'center' | 'bottom';
  /** Ordered polyline points along the traced ray */
  points: Point2D[];
  hitMirror1: boolean;
  p1: Point2D | null;
  /** Incidence angle at Mirror 1 (degrees) */
  i1Deg: number | null;
  /** Direction vector after Mirror 1 reflection */
  d1: Point2D | null;
  hitMirror2: boolean;
  p2: Point2D | null;
  /** Incidence angle at Mirror 2 (degrees) */
  i2Deg: number | null;
  /** Direction vector after Mirror 2 reflection */
  d2: Point2D | null;
  /** Whether this ray reaches the observer's eye aperture */
  reachesEye: boolean;
  /** Y position where ray crosses the observer's eye vertical plane, if it exits the lower window */
  eyePlaneY: number | null;
  /** Vertical offset relative to eye center (px); positive = below eye center */
  eyeOffsetY: number | null;
  /** Reason ray terminated */
  stopReason:
    | 'eye_hit'
    | 'missed_eye_above'
    | 'missed_eye_below'
    | 'blocked_tube_wall'
    | 'missed_mirror1'
    | 'missed_mirror2';
  /** Wall label if absorbed by tube interior */
  wallHitLabel: string | null;
}

export type OpticalStatus = 'aligned' | 'partial' | 'blocked';

export interface PeriscopeSimulationResult {
  mirror1: MirrorGeometry;
  mirror2: MirrorGeometry;
  rays: SingleRayTrace[];
  centerRay: SingleRayTrace;
  status: OpticalStatus;
  /** 0 (invisible/dark) to 1 (crisp centered image) */
  visibility: number;
  /** Vertical image shift in eyepiece normalized (-1 to +1, 0 = centered) */
  eyepieceShiftY: number;
  /** Perceived exit ray angle deviation in degrees (0 = horizontal into eye) */
  exitDeviationDeg: number;
  /** Concise Vietnamese physical status summary */
  statusTitle: string;
  /** Educational explanation of current ray path */
  statusDetail: string;
}

export const PERISCOPE_GEOMETRY = {
  viewWidth: 920,
  viewHeight: 560,
  objectX: 122,
  wallLeft: 268,
  wallRight: 336,
  wallTop: 208,
  groundY: 516,
  shaftLeft: 396,
  shaftRight: 504,
  upperHoodLeft: 344,
  upperTop: 94,
  upperBottom: 202,
  lowerHoodRight: 562,
  lowerTop: 358,
  lowerBottom: 466,
  mirror1Center: { x: 450, y: 148 } as Point2D,
  mirror2Center: { x: 450, y: 412 } as Point2D,
  mirrorHalfLength: 52,
  eyeCenter: { x: 716, y: 412 } as Point2D,
  eyePupilRadius: 20,
  eyeSoftRadius: 46,
  rayOffsets: [-20, 0, 20] as const,
} as const;

const DEG_TO_RAD = Math.PI / 180;
const RAD_TO_DEG = 180 / Math.PI;
const EPS = 1e-6;

export function clampMirrorAngle(angleDeg: number): number {
  return Math.max(25, Math.min(65, Math.round(angleDeg)));
}

export function dot(a: Point2D, b: Point2D): number {
  return a.x * b.x + a.y * b.y;
}

export function normalize(v: Point2D): Point2D {
  const len = Math.hypot(v.x, v.y);
  if (len < EPS) return { x: 0, y: 0 };
  return { x: v.x / len, y: v.y / len };
}

/**
 * Exact Law of Reflection: r = d - 2*(d·n)*n
 * Assumes d and n are unit vectors and d·n < 0 (ray hitting reflective front).
 */
export function reflectDirection(d: Point2D, n: Point2D): Point2D {
  const dn = dot(d, n);
  return normalize({
    x: d.x - 2 * dn * n.x,
    y: d.y - 2 * dn * n.y,
  });
}

/**
 * Angle of incidence i (degrees) between incoming ray reversed (-d) and normal n.
 */
export function incidenceAngleDeg(d: Point2D, n: Point2D): number {
  const cosTheta = Math.max(-1, Math.min(1, dot({ x: -d.x, y: -d.y }, n)));
  return Math.acos(cosTheta) * RAD_TO_DEG;
}

/**
 * Builds Mirror 1 (top, reflective side facing down-left) or Mirror 2 (bottom, reflective side facing up-right).
 * angleDeg is the tilt angle of the mirror plane relative to the horizontal axis (25° to 65°).
 */
export function buildMirrorGeometry(
  which: 'mirror1' | 'mirror2',
  angleDeg: number
): MirrorGeometry {
  const rad = angleDeg * DEG_TO_RAD;
  const center =
    which === 'mirror1'
      ? PERISCOPE_GEOMETRY.mirror1Center
      : PERISCOPE_GEOMETRY.mirror2Center;
  const halfLength = PERISCOPE_GEOMETRY.mirrorHalfLength;

  // Tangent runs from top-left to bottom-right
  const tangent: Point2D = {
    x: Math.cos(rad),
    y: Math.sin(rad),
  };

  // Mirror 1 faces down-left; Mirror 2 faces up-right
  const normal: Point2D =
    which === 'mirror1'
      ? { x: -Math.sin(rad), y: Math.cos(rad) }
      : { x: Math.sin(rad), y: -Math.cos(rad) };

  return {
    center,
    angleDeg,
    halfLength,
    start: {
      x: center.x - tangent.x * halfLength,
      y: center.y - tangent.y * halfLength,
    },
    end: {
      x: center.x + tangent.x * halfLength,
      y: center.y + tangent.y * halfLength,
    },
    normal,
    tangent,
  };
}

/**
 * Intersects a ray P(t) = origin + t*dir (t > minT) with line segment [a, b].
 * Returns { t, point } or null if no intersection.
 */
export function intersectRaySegment(
  origin: Point2D,
  dir: Point2D,
  a: Point2D,
  b: Point2D,
  minT = 1e-3
): { t: number; point: Point2D } | null {
  const sx = b.x - a.x;
  const sy = b.y - a.y;
  const denom = dir.x * sy - dir.y * sx;
  if (Math.abs(denom) < EPS) return null;

  const qpx = a.x - origin.x;
  const qpy = a.y - origin.y;
  const t = (qpx * sy - qpy * sx) / denom;
  const u = (qpx * dir.y - qpy * dir.x) / denom;

  if (t > minT && u >= -1e-4 && u <= 1 + 1e-4) {
    return {
      t,
      point: {
        x: origin.x + dir.x * t,
        y: origin.y + dir.y * t,
      },
    };
  }
  return null;
}

/** Inner solid walls of the periscope tube (leaving upper-left & lower-right windows open). */
export function getTubeInnerWalls(): Segment2D[] {
  const g = PERISCOPE_GEOMETRY;
  return [
    {
      id: 'upper_ceiling',
      label: 'thành trên của ống',
      a: { x: g.upperHoodLeft, y: g.upperTop },
      b: { x: g.shaftRight, y: g.upperTop },
    },
    {
      id: 'upper_floor',
      label: 'thành dưới cửa sổ trên',
      a: { x: g.upperHoodLeft, y: g.upperBottom },
      b: { x: g.shaftLeft, y: g.upperBottom },
    },
    {
      id: 'left_wall',
      label: 'thành ống bên trái',
      a: { x: g.shaftLeft, y: g.upperBottom },
      b: { x: g.shaftLeft, y: g.lowerBottom },
    },
    {
      id: 'right_wall',
      label: 'thành ống bên phải',
      a: { x: g.shaftRight, y: g.upperTop },
      b: { x: g.shaftRight, y: g.lowerTop },
    },
    {
      id: 'lower_ceiling',
      label: 'thành trên cửa sổ dưới',
      a: { x: g.shaftRight, y: g.lowerTop },
      b: { x: g.lowerHoodRight, y: g.lowerTop },
    },
    {
      id: 'lower_floor',
      label: 'đáy ống kính',
      a: { x: g.shaftLeft, y: g.lowerBottom },
      b: { x: g.lowerHoodRight, y: g.lowerBottom },
    },
  ];
}

function findClosestWallHit(
  origin: Point2D,
  dir: Point2D,
  walls: Segment2D[]
): { t: number; point: Point2D; wall: Segment2D } | null {
  let best: { t: number; point: Point2D; wall: Segment2D } | null = null;
  for (const wall of walls) {
    const hit = intersectRaySegment(origin, dir, wall.a, wall.b, 0.5);
    if (hit && (!best || hit.t < best.t)) {
      best = { t: hit.t, point: hit.point, wall };
    }
  }
  return best;
}

function traceSingleRay(
  id: 'top' | 'center' | 'bottom',
  startY: number,
  mirror1: MirrorGeometry,
  mirror2: MirrorGeometry,
  walls: Segment2D[]
): SingleRayTrace {
  const g = PERISCOPE_GEOMETRY;
  const startPoint: Point2D = { x: g.objectX, y: startY };
  const d0: Point2D = { x: 1, y: 0 };

  // 1. Ray 0 -> Mirror 1 (check against inner walls too)
  const hitM1 = intersectRaySegment(startPoint, d0, mirror1.start, mirror1.end);
  const wallHit0 = findClosestWallHit(startPoint, d0, walls);

  if (!hitM1 || (wallHit0 && wallHit0.t < hitM1.t)) {
    const stopPoint = wallHit0 ? wallHit0.point : { x: g.shaftRight, y: startY };
    return {
      id,
      points: [startPoint, stopPoint],
      hitMirror1: false,
      p1: null,
      i1Deg: null,
      d1: null,
      hitMirror2: false,
      p2: null,
      i2Deg: null,
      d2: null,
      reachesEye: false,
      eyePlaneY: null,
      eyeOffsetY: null,
      stopReason: 'missed_mirror1',
      wallHitLabel: wallHit0?.wall.label ?? 'thành ống bên phải',
    };
  }

  const p1 = hitM1.point;
  const i1Deg = incidenceAngleDeg(d0, mirror1.normal);
  const d1 = reflectDirection(d0, mirror1.normal);

  // 2. Ray 1 -> Mirror 2 or Tube Wall
  const hitM2 = intersectRaySegment(p1, d1, mirror2.start, mirror2.end, 1);
  const wallHit1 = findClosestWallHit(p1, d1, walls);

  // Check if it hits Mirror 2 on its reflective front side before any tube wall
  const hitsMirror2Front =
    hitM2 !== null &&
    dot(d1, mirror2.normal) < -1e-4 &&
    (!wallHit1 || hitM2.t < wallHit1.t);

  if (!hitsMirror2Front) {
    // Either hits a tube wall or exits the upper window
    let stopPoint: Point2D;
    let wallLabel: string | null = null;
    if (wallHit1) {
      stopPoint = wallHit1.point;
      wallLabel = wallHit1.wall.label;
    } else {
      // Escapes through upper-left or lower-right opening
      const tEscape = 260;
      stopPoint = { x: p1.x + d1.x * tEscape, y: p1.y + d1.y * tEscape };
      wallLabel = 'không chạm Gương 2';
    }

    return {
      id,
      points: [startPoint, p1, stopPoint],
      hitMirror1: true,
      p1,
      i1Deg,
      d1,
      hitMirror2: false,
      p2: null,
      i2Deg: null,
      d2: null,
      reachesEye: false,
      eyePlaneY: null,
      eyeOffsetY: null,
      stopReason: wallHit1 ? 'blocked_tube_wall' : 'missed_mirror2',
      wallHitLabel: wallLabel,
    };
  }

  const p2 = hitM2.point;
  const i2Deg = incidenceAngleDeg(d1, mirror2.normal);
  const d2 = reflectDirection(d1, mirror2.normal);

  // 3. Ray 2 -> Check tube walls first, then eye vertical plane (x = eyeCenter.x)
  const wallHit2 = findClosestWallHit(p2, d2, walls);

  if (d2.x <= 1e-4) {
    // Reflected backward into the tube
    const stopPoint = wallHit2
      ? wallHit2.point
      : { x: p2.x + d2.x * 160, y: p2.y + d2.y * 160 };
    return {
      id,
      points: [startPoint, p1, p2, stopPoint],
      hitMirror1: true,
      p1,
      i1Deg,
      d1,
      hitMirror2: true,
      p2,
      i2Deg,
      d2,
      reachesEye: false,
      eyePlaneY: null,
      eyeOffsetY: null,
      stopReason: 'blocked_tube_wall',
      wallHitLabel: wallHit2?.wall.label ?? 'thành ống bên trái',
    };
  }

  const tEye = (g.eyeCenter.x - p2.x) / d2.x;

  if (wallHit2 && wallHit2.t < tEye) {
    return {
      id,
      points: [startPoint, p1, p2, wallHit2.point],
      hitMirror1: true,
      p1,
      i1Deg,
      d1,
      hitMirror2: true,
      p2,
      i2Deg,
      d2,
      reachesEye: false,
      eyePlaneY: null,
      eyeOffsetY: null,
      stopReason: 'blocked_tube_wall',
      wallHitLabel: wallHit2.wall.label,
    };
  }

  // Ray exits the lower window toward the observer plane
  const eyePlaneY = p2.y + d2.y * tEye;
  const clampedEndPoint: Point2D = {
    x: g.eyeCenter.x,
    y: Math.max(24, Math.min(g.viewHeight - 24, eyePlaneY)),
  };

  // Recompute exact point if clamped vertically at viewport border
  let finalPoint = clampedEndPoint;
  if (eyePlaneY < 24 && Math.abs(d2.y) > EPS) {
    const tTop = (24 - p2.y) / d2.y;
    finalPoint = { x: p2.x + d2.x * tTop, y: 24 };
  } else if (eyePlaneY > g.viewHeight - 24 && Math.abs(d2.y) > EPS) {
    const tBot = (g.viewHeight - 24 - p2.y) / d2.y;
    finalPoint = { x: p2.x + d2.x * tBot, y: g.viewHeight - 24 };
  }

  const eyeOffsetY = eyePlaneY - g.eyeCenter.y;
  const reachesEye = Math.abs(eyeOffsetY) <= g.eyePupilRadius;

  let stopReason: SingleRayTrace['stopReason'] = 'eye_hit';
  if (!reachesEye) {
    stopReason = eyeOffsetY < 0 ? 'missed_eye_above' : 'missed_eye_below';
  }

  return {
    id,
    points: [startPoint, p1, p2, finalPoint],
    hitMirror1: true,
    p1,
    i1Deg,
    d1,
    hitMirror2: true,
    p2,
    i2Deg,
    d2,
    reachesEye,
    eyePlaneY,
    eyeOffsetY,
    stopReason,
    wallHitLabel: null,
  };
}

/**
 * Full optical simulation for the periscope at mirror angles angle1Deg and angle2Deg (25°–65°).
 */
export function tracePeriscopeRays(
  angle1Deg: number,
  angle2Deg: number
): PeriscopeSimulationResult {
  const a1 = clampMirrorAngle(angle1Deg);
  const a2 = clampMirrorAngle(angle2Deg);

  const mirror1 = buildMirrorGeometry('mirror1', a1);
  const mirror2 = buildMirrorGeometry('mirror2', a2);
  const walls = getTubeInnerWalls();

  const ids: Array<'top' | 'center' | 'bottom'> = ['top', 'center', 'bottom'];
  const rays = PERISCOPE_GEOMETRY.rayOffsets.map((offset, idx) =>
    traceSingleRay(
      ids[idx],
      PERISCOPE_GEOMETRY.mirror1Center.y + offset,
      mirror1,
      mirror2,
      walls
    )
  );

  const centerRay = rays[1];
  const g = PERISCOPE_GEOMETRY;

  // Calculate exit angle deviation relative to horizontal (+x)
  const exitDeviationDeg =
    centerRay.d2 !== null
      ? Math.atan2(centerRay.d2.y, centerRay.d2.x) * RAD_TO_DEG
      : 0;

  // Determine image visibility & eyepiece shift from the central ray
  let status: OpticalStatus = 'blocked';
  let visibility = 0;
  let eyepieceShiftY = 0;
  let statusTitle = 'Mất hình — Tia sáng bị cản';
  let statusDetail =
    'Tia sáng không đến được mắt người quan sát. Hãy điều chỉnh hai gương về 45°.';

  if (a1 === 45 && a2 === 45) {
    status = 'aligned';
    visibility = 1;
    eyepieceShiftY = 0;
    statusTitle = 'Đạt chuẩn 45° — Nhìn rõ vật';
    statusDetail =
      'Hai gương đặt song song và nghiêng 45°: tia sáng phản xạ vuông góc 2 lần rồi đi thẳng vào mắt.';
  } else if (centerRay.hitMirror2 && centerRay.eyeOffsetY !== null) {
    const absOffset = Math.abs(centerRay.eyeOffsetY);
    if (absOffset <= 8 && Math.abs(exitDeviationDeg) <= 2) {
      status = 'aligned';
      visibility = Math.max(0.85, 1 - absOffset / 50);
      eyepieceShiftY = centerRay.eyeOffsetY / g.eyeSoftRadius;
      statusTitle = 'Gần đạt chuẩn — Nhìn thấy vật';
      statusDetail =
        'Tia sáng đi vào mắt nhưng hơi lệch tâm. Đặt đúng 45° cho cả hai gương để ảnh sắc nét ở chính giữa.';
    } else if (absOffset <= g.eyeSoftRadius) {
      status = 'partial';
      visibility = Math.max(0.18, 1 - absOffset / (g.eyeSoftRadius + 8));
      eyepieceShiftY = Math.max(
        -1,
        Math.min(1, centerRay.eyeOffsetY / g.eyeSoftRadius)
      );
      statusTitle = 'Lệch góc — Ảnh bị lệch khung nhìn';
      statusDetail =
        centerRay.eyeOffsetY < 0
          ? 'Tia phản xạ từ Gương 2 bị hắt lên cao, khiến ảnh quan sát bị lệch và mờ dần ở mép ống.'
          : 'Tia phản xạ từ Gương 2 bị chúi xuống thấp, khiến ảnh quan sát bị lệch và mờ dần ở mép ống.';
    } else {
      status = 'blocked';
      visibility = 0;
      eyepieceShiftY = centerRay.eyeOffsetY < 0 ? -1.2 : 1.2;
      statusTitle = 'Mất hình — Tia sáng đi lệch khỏi mắt';
      statusDetail =
        centerRay.eyeOffsetY < 0
          ? 'Tia phản xạ ló ra khỏi cửa sổ dưới nhưng bay vọt lên phía trên mắt người quan sát.'
          : 'Tia phản xạ ló ra khỏi cửa sổ dưới nhưng chúi xuống phía dưới mắt người quan sát.';
    }
  } else if (!centerRay.hitMirror2) {
    status = 'blocked';
    visibility = 0;
    eyepieceShiftY = 0;
    statusTitle = 'Mất hình — Tia sáng không tới Gương 2';
    statusDetail = centerRay.wallHitLabel
      ? `Gương 1 nghiêng ${a1}° (góc tới i₁ = ${centerRay.i1Deg?.toFixed(0)}°) làm tia phản xạ đập vào ${centerRay.wallHitLabel} trước khi tới Gương 2.`
      : `Gương 1 nghiêng ${a1}° làm tia phản xạ đi chệch khỏi Gương 2.`;
  } else {
    status = 'blocked';
    visibility = 0;
    eyepieceShiftY = 0;
    statusTitle = 'Mất hình — Tia sáng chạm thành ống';
    statusDetail = centerRay.wallHitLabel
      ? `Sau khi phản xạ tại Gương 2 (${a2}°), tia sáng đập vào ${centerRay.wallHitLabel} và không ló ra tới mắt.`
      : `Gương 2 nghiêng ${a2}° làm tia phản xạ bị chắn bên trong ống kính.`;
  }

  return {
    mirror1,
    mirror2,
    rays,
    centerRay,
    status,
    visibility,
    eyepieceShiftY,
    exitDeviationDeg,
    statusTitle,
    statusDetail,
  };
}
