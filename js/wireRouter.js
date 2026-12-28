/**
 * Orthogonal Manhattan Wire Router (inspired by CADe-SIMU & switchlab channel routing)
 * - Leaves every pin vertically along its natural exit direction (top -> up, bottom -> down)
 * - Keeps aligned vertical connections 100% straight (zero bends!)
 * - Uses crisp 90-degree horizontal/vertical channels with obstacle AABB avoidance
 * - Adds clean 7px rounded corners for CAD-grade readability
 */

function segmentHitsBox(x1, y1, x2, y2, box, pad = 6) {
  const minX = Math.min(x1, x2);
  const maxX = Math.max(x1, x2);
  const minY = Math.min(y1, y2);
  const maxY = Math.max(y1, y2);
  const bx1 = box.left - pad;
  const bx2 = box.right + pad;
  const by1 = box.top - pad;
  const by2 = box.bottom + pad;
  return maxX > bx1 && minX < bx2 && maxY > by1 && minY < by2;
}

function pathHitsObstacles(pts, obstacles, ignoreIds) {
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    for (const obs of obstacles) {
      if (ignoreIds.has(obs.id)) continue;
      if (segmentHitsBox(a.x, a.y, b.x, b.y, obs, 5)) return true;
    }
  }
  return false;
}

function simplifyPoints(pts) {
  const out = [];
  for (const p of pts) {
    if (out.length > 0) {
      const prev = out[out.length - 1];
      if (Math.hypot(p.x - prev.x, p.y - prev.y) < 1) continue;
    }
    out.push({ x: Math.round(p.x * 10) / 10, y: Math.round(p.y * 10) / 10 });
  }
  // Remove redundant colinear middle points
  const clean = [];
  for (let i = 0; i < out.length; i++) {
    if (i > 0 && i < out.length - 1) {
      const a = clean[clean.length - 1];
      const b = out[i];
      const c = out[i + 1];
      const sameX = Math.abs(a.x - b.x) < 0.8 && Math.abs(b.x - c.x) < 0.8;
      const sameY = Math.abs(a.y - b.y) < 0.8 && Math.abs(b.y - c.y) < 0.8;
      if (sameX || sameY) continue;
    }
    clean.push(out[i]);
  }
  return clean;
}

export function routeOrthogonalWire(pinA, pinB, obstacles, wireIndex = 0) {
  const dirA = pinA.isTop ? -1 : 1;
  const dirB = pinB.isTop ? -1 : 1;
  const ignore = new Set([pinA.nodeId, pinB.nodeId]);
  const lane = (wireIndex % 5) - 2; // -2..+2 subtle spacing to prevent stacked lines

  // Case 1: Straight vertical drop (Bottom -> Top, nearly aligned X)
  if (dirA === 1 && dirB === -1 && pinB.y > pinA.y + 8 && Math.abs(pinA.x - pinB.x) <= 6) {
    const straight = [
      { x: pinA.x, y: pinA.y },
      { x: pinA.x, y: pinB.y }
    ];
    if (!pathHitsObstacles(straight, obstacles, ignore)) {
      return simplifyPoints([
        { x: pinA.x, y: pinA.y },
        { x: pinB.x, y: pinB.y }
      ]);
    }
  }

  // Case 2: Standard Bottom -> Top Z-route (or Top -> Bottom)
  if (dirA === 1 && dirB === -1 && pinB.y > pinA.y + 18) {
    const baseMidY = (pinA.y + pinB.y) / 2;
    const candidateYs = [
      baseMidY + lane * 4,
      pinA.y + 18 + Math.abs(lane) * 4,
      pinB.y - 18 - Math.abs(lane) * 4,
      baseMidY - 24,
      baseMidY + 24
    ];
    for (const midY of candidateYs) {
      if (midY <= pinA.y + 6 || midY >= pinB.y - 6) continue;
      const cand = [
        { x: pinA.x, y: pinA.y },
        { x: pinA.x, y: midY },
        { x: pinB.x, y: midY },
        { x: pinB.x, y: pinB.y }
      ];
      if (!pathHitsObstacles(cand, obstacles, ignore)) {
        return simplifyPoints(cand);
      }
    }
  }

  // Case 3: Reverse or same-side route (e.g. Bottom -> Top where B is ABOVE A, or Bottom -> Bottom)
  // Exit vertically into clean stub, find a clear vertical corridor chanX between columns
  const stubA = 18 + (wireIndex % 3) * 6;
  const stubB = 18 + ((wireIndex + 1) % 3) * 6;
  const p1 = { x: pinA.x, y: pinA.y + dirA * stubA };
  const p2 = { x: pinB.x, y: pinB.y + dirB * stubB };

  // Check simple 4-point route if same exit direction (U-shape)
  if (dirA === dirB) {
    const railY = dirA === 1 ? Math.max(p1.y, p2.y) : Math.min(p1.y, p2.y);
    const uCand = [
      { x: pinA.x, y: pinA.y },
      { x: pinA.x, y: railY },
      { x: pinB.x, y: railY },
      { x: pinB.x, y: pinB.y }
    ];
    if (!pathHitsObstacles(uCand, obstacles, ignore)) {
      return simplifyPoints(uCand);
    }
  }

  // Try candidate vertical channels (midpoint, beside A, beside B, outer right/left)
  const midX = (pinA.x + pinB.x) / 2;
  const obsA = obstacles.find((o) => o.id === pinA.nodeId);
  const obsB = obstacles.find((o) => o.id === pinB.nodeId);
  const candidateXs = [
    midX + lane * 6,
    obsA ? obsA.right + 16 + Math.abs(lane) * 5 : midX + 30,
    obsB ? obsB.left - 16 - Math.abs(lane) * 5 : midX - 30,
    obsA ? obsA.left - 16 - Math.abs(lane) * 5 : midX - 40,
    obsB ? obsB.right + 16 + Math.abs(lane) * 5 : midX + 40,
    Math.max(pinA.x, pinB.x) + 95,
    Math.min(pinA.x, pinB.x) - 95
  ];

  for (const cx of candidateXs) {
    const cand = [
      { x: pinA.x, y: pinA.y },
      p1,
      { x: cx, y: p1.y },
      { x: cx, y: p2.y },
      p2,
      { x: pinB.x, y: pinB.y }
    ];
    if (!pathHitsObstacles(cand, obstacles, ignore)) {
      return simplifyPoints(cand);
    }
  }

  // Fallback clean orthogonal route
  return simplifyPoints([
    { x: pinA.x, y: pinA.y },
    p1,
    { x: midX, y: p1.y },
    { x: midX, y: p2.y },
    p2,
    { x: pinB.x, y: pinB.y }
  ]);
}

export function pointsToRoundedSvgPath(points, radius = 7) {
  if (!points || points.length < 2) return '';
  if (points.length === 2) {
    return `M ${points[0].x} ${points[0].y} L ${points[1].x} ${points[1].y}`;
  }

  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 1; i < points.length - 1; i++) {
    const prev = points[i - 1];
    const curr = points[i];
    const next = points[i + 1];

    const v1x = curr.x - prev.x;
    const v1y = curr.y - prev.y;
    const len1 = Math.hypot(v1x, v1y);

    const v2x = next.x - curr.x;
    const v2y = next.y - curr.y;
    const len2 = Math.hypot(v2x, v2y);

    if (len1 < 0.5 || len2 < 0.5) continue;
    const r = Math.min(radius, len1 / 2, len2 / 2);

    const startX = curr.x - (v1x / len1) * r;
    const startY = curr.y - (v1y / len1) * r;
    const endX = curr.x + (v2x / len2) * r;
    const endY = curr.y + (v2y / len2) * r;

    d += ` L ${startX.toFixed(1)} ${startY.toFixed(1)} Q ${curr.x.toFixed(1)} ${curr.y.toFixed(1)} ${endX.toFixed(1)} ${endY.toFixed(1)}`;
  }

  const last = points[points.length - 1];
  d += ` L ${last.x} ${last.y}`;
  return d;
}

export function getPolylineMidpoint(points) {
  if (!points || points.length < 2) return { x: 0, y: 0 };
  let total = 0;
  const lens = [];
  for (let i = 0; i < points.length - 1; i++) {
    const l = Math.hypot(points[i + 1].x - points[i].x, points[i + 1].y - points[i].y);
    lens.push(l);
    total += l;
  }
  let target = total / 2;
  for (let i = 0; i < lens.length; i++) {
    if (target <= lens[i] && lens[i] > 0) {
      const t = target / lens[i];
      return {
        x: points[i].x + (points[i + 1].x - points[i].x) * t,
        y: points[i].y + (points[i + 1].y - points[i].y) * t
      };
    }
    target -= lens[i];
  }
  return points[Math.floor(points.length / 2)];
}
