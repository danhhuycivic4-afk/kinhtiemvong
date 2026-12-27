import test from 'node:test';
import assert from 'node:assert/strict';
import {
  tracePeriscopeRays,
  clampMirrorAngle,
  reflectDirection,
  incidenceAngleDeg,
} from './optics';

test('clampMirrorAngle restricts mirror angles to [25, 65]', () => {
  assert.equal(clampMirrorAngle(10), 25);
  assert.equal(clampMirrorAngle(45), 45);
  assert.equal(clampMirrorAngle(80), 65);
});

test('Law of reflection reflects horizontal ray straight down at 45° mirror', () => {
  const n = { x: -Math.SQRT1_2, y: Math.SQRT1_2 };
  const d0 = { x: 1, y: 0 };
  const iDeg = incidenceAngleDeg(d0, n);
  const r = reflectDirection(d0, n);

  assert.ok(Math.abs(iDeg - 45) < 1e-6);
  assert.ok(Math.abs(r.x - 0) < 1e-6);
  assert.ok(Math.abs(r.y - 1) < 1e-6);
});

test('Standard 45°/45° setup produces exact 45° angles and centered eye image', () => {
  const result = tracePeriscopeRays(45, 45);

  assert.equal(result.status, 'aligned');
  assert.equal(result.visibility, 1);
  assert.equal(result.eyepieceShiftY, 0);
  assert.ok(Math.abs(result.exitDeviationDeg) < 1e-6);

  const c = result.centerRay;
  assert.equal(c.hitMirror1, true);
  assert.equal(c.hitMirror2, true);
  assert.equal(c.reachesEye, true);
  assert.equal(c.stopReason, 'eye_hit');
  assert.ok(c.i1Deg !== null && Math.abs(c.i1Deg - 45) < 1e-6);
  assert.ok(c.i2Deg !== null && Math.abs(c.i2Deg - 45) < 1e-6);
  assert.ok(c.eyeOffsetY !== null && Math.abs(c.eyeOffsetY) < 1e-6);
});

test('Rotating Mirror 1 to 30° deflects ray into the right tube wall before Mirror 2', () => {
  const result = tracePeriscopeRays(30, 45);
  const c = result.centerRay;

  assert.equal(c.hitMirror1, true);
  // i1 = 90° - 30° = 60°
  assert.ok(c.i1Deg !== null && Math.abs(c.i1Deg - 60) < 1e-6);
  // Reflected ray goes down-right (d1.x > 0, d1.y > 0)
  assert.ok(c.d1 !== null && c.d1.x > 0.4 && c.d1.y > 0.8);
  assert.equal(c.hitMirror2, false);
  assert.equal(c.reachesEye, false);
  assert.equal(result.status, 'blocked');
  assert.equal(result.visibility, 0);
});

test('Rotating Mirror 1 to 60° deflects ray into the left tube wall before Mirror 2', () => {
  const result = tracePeriscopeRays(60, 45);
  const c = result.centerRay;

  assert.equal(c.hitMirror1, true);
  // i1 = 90° - 60° = 30°
  assert.ok(c.i1Deg !== null && Math.abs(c.i1Deg - 30) < 1e-6);
  // Reflected ray goes down-left (d1.x < 0, d1.y > 0)
  assert.ok(c.d1 !== null && c.d1.x < -0.4 && c.d1.y > 0.8);
  assert.equal(c.hitMirror2, false);
  assert.equal(result.status, 'blocked');
  assert.equal(result.visibility, 0);
});

test('Rotating Mirror 2 to 55° reflects ray downward and misses observer eye', () => {
  const result = tracePeriscopeRays(45, 55);
  const c = result.centerRay;

  assert.equal(c.hitMirror1, true);
  assert.equal(c.hitMirror2, true);
  // Vertical ray hitting 55° mirror has incidence angle 55°
  assert.ok(c.i2Deg !== null && Math.abs(c.i2Deg - 55) < 1e-6);
  // Reflected ray goes down-right (d2.y > 0)
  assert.ok(c.d2 !== null && c.d2.x > 0.8 && c.d2.y > 0.3);
  assert.equal(c.reachesEye, false);
  assert.equal(result.status, 'blocked');
  assert.equal(result.visibility, 0);
});

test('Slight misalignment (45° / 47°) causes partial shifted image in eyepiece', () => {
  const result = tracePeriscopeRays(45, 47);
  const c = result.centerRay;

  assert.equal(c.hitMirror2, true);
  assert.equal(result.status, 'partial');
  assert.ok(result.visibility > 0 && result.visibility < 1);
  assert.ok(result.eyepieceShiftY > 0);
  // Ray deflected downward by 2*(47-45) = 4 degrees
  assert.ok(Math.abs(result.exitDeviationDeg - 4) < 1e-4);
});
