// 세계 지도 바탕 그림 (순수 계산 · 일꾼에서도 돈다) — 알비온 지역 지도식 하나로 이어진 대륙 (2026-11-29 6판)
//   구역 49개 = 빈틈없이 맞닿은 지역(불규칙한 경계 · 크기 제각각). 바깥은 바다
//   지형 = 낮은 다각형(삼각 면 평면 음영) 높이 지형 · 산맥·눈 봉우리·숲·호수·강 · 이웃 지역 중심을 주황 흙길로 잇는다
//   층은 바이옴으로: 하늘 층 = 고지대·설산 · 지상 = 지역마다(산·늪·숲·요새·들·사막·화산) · 땅속 = 어두운 협곡 황무지 · 맨 아래 = 화산 잿빛 땅
//   PALS: 칸 번호(0~48) → 구역 색 (없으면 거점 색)
const MW = 2400, MH = 1600;
const HUBPAL = { sky: [0x6aa0d8, 0xe8e0c8], top: 0x7aa048, topHi: 0xb8d878, soil: 0x7a5a3a, soilDark: 0x3a2a1a, rock: 0x8a8070, accent: 0xffd070 };
const KIND = ["peaks", "marsh", "forest", "hub", "meadow", "dunes", "volcano"];
const INK = 0x3a2414;
const H = (a, b, c = 0) => {
  let x = (a * 374761393 + b * 668265263 + c * 1274126177) | 0;
  x = Math.imul(x ^ (x >>> 13), 1274126177);
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
};
const VN = (x, y, s, seed) => {
  const fx = x / s, fy = y / s, ix = Math.floor(fx), iy = Math.floor(fy), tx = fx - ix, ty = fy - iy;
  const u = tx * tx * (3 - 2 * tx), v = ty * ty * (3 - 2 * ty);
  const a = H(ix, iy, seed), b = H(ix + 1, iy, seed), c = H(ix, iy + 1, seed), d = H(ix + 1, iy + 1, seed);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
};
const FB = (x, y, s, seed) => VN(x, y, s, seed) * 0.5 + VN(x, y, s / 2, seed + 7) * 0.3 + VN(x, y, s / 4, seed + 13) * 0.2;
const mix = (a, b, t) => {
  t = Math.max(0, Math.min(1, t));
  const g = (s) => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
  return (g(16) << 16) | (g(8) << 8) | g(0);
};
const sh = (c, f) => {
  const g = (s) => {
    const v = (c >> s) & 255;
    return Math.max(0, Math.min(255, Math.round(f >= 0 ? v + (255 - v) * f : v * (1 + f))));
  };
  return (g(16) << 16) | (g(8) << 8) | g(0);
};
// 바이옴: 낮은 땅 색 · 높은 땅 색 · 높이 치우침 · 기복 · 나무 빽빽함 · 나무 색
const BIOME = {
  snow: { lo: 0xc8d2dc, hi: 0xf2f6fa, base: 0.62, amp: 0.55, trees: 0.08, tree: 0x3e5a4a, snow: 0.55 },
  alpine: { lo: 0x8aa070, hi: 0xd8e0e4, base: 0.5, amp: 0.5, trees: 0.25, tree: 0x355a3a, snow: 0.72 },
  hills: { lo: 0x6e9a48, hi: 0x9ab860, base: 0.38, amp: 0.36, trees: 0.3, tree: 0x3a6a2e },
  peaks: { lo: 0x8c9690, hi: 0xeef2f6, base: 0.58, amp: 0.7, trees: 0.12, tree: 0x2e4a3e, snow: 0.6 },
  marsh: { lo: 0x4e6640, hi: 0x6a7c48, base: 0.2, amp: 0.12, trees: 0.25, tree: 0x4a5a32, lakes: 0.5 },
  forest: { lo: 0x3e6a30, hi: 0x5a8a3a, base: 0.32, amp: 0.25, trees: 0.85, tree: 0x2e5a26 },
  hub: { lo: 0x74a048, hi: 0x9cc060, base: 0.3, amp: 0.12, trees: 0.12, tree: 0x3a6a2e },
  meadow: { lo: 0x88b050, hi: 0xb0c868, base: 0.3, amp: 0.16, trees: 0.12, tree: 0x4a7a30, fields: 1 },
  dunes: { lo: 0xd2b070, hi: 0xecd498, base: 0.3, amp: 0.2, trees: 0.02, tree: 0x5a7a3a },
  volcano: { lo: 0x4a3a36, hi: 0x6a544c, base: 0.42, amp: 0.45, trees: 0, tree: 0x2a2a2a, lava: 1 },
  badlands: { lo: 0x6a5038, hi: 0x9a7448, base: 0.34, amp: 0.4, trees: 0.06, tree: 0x4a4a2a, canyon: 1 },
  deep: { lo: 0x4a3e38, hi: 0x6e5a4a, base: 0.3, amp: 0.38, trees: 0.04, tree: 0x3a3a2a, canyon: 1, crystal: 1 },
  ash: { lo: 0x3a2a26, hi: 0x5a3e34, base: 0.36, amp: 0.4, trees: 0, tree: 0x2a2020, lava: 1 },
};
const POOL = [
  ["snow", "snow", "peaks", "alpine"],
  ["alpine", "snow", "forest", "hills", "peaks"],
  ["hills", "alpine", "forest", "meadow", "hills"],
  null,
  ["badlands", "marsh", "forest", "deep", "hills"],
  ["deep", "badlands", "marsh", "ash"],
  ["ash", "volcano", "badlands", "ash"],
];
const biomeOf = (gx, gy) => (gy === 3 ? KIND[gx] : POOL[gy][Math.floor(H(gx, gy, 801) * POOL[gy].length)]);

export function buildStatic(PALS) {
  const N = MW * MH, buf = new Int32Array(N), L = new Int16Array(N).fill(-1);
  const inB = (x, y) => x >= 0 && y >= 0 && x < MW && y < MH;
  const put = (x, y, c) => inB(x | 0, y | 0) && (buf[(y | 0) * MW + (x | 0)] = c);
  const get = (x, y) => buf[Math.max(0, Math.min(MH - 1, y | 0)) * MW + Math.max(0, Math.min(MW - 1, x | 0))];
  const blend = (x, y, c, a) => inB(x | 0, y | 0) && put(x, y, mix(get(x, y), c, a));
  // ── 지역 자리: 격자 순서는 지키되 크게 흔들고 크기(무게)를 제각각 ──
  const MX0 = 150, MY0 = 120, CWd = (MW - MX0 * 2) / 7, CHd = (MH - MY0 * 2) / 7;
  const SEED = [];
  for (let gy = 0; gy < 7; gy++)
    for (let gx = 0; gx < 7; gx++) {
      const k = gy * 7 + gx;
      SEED.push({
        k, gx, gy,
        x: MX0 + (gx + 0.5) * CWd + (k === 24 ? 0 : (H(gx, gy, 41) - 0.5) * CWd * 0.85),
        y: MY0 + (gy + 0.5) * CHd + (k === 24 ? 0 : (H(gx, gy, 42) - 0.5) * CHd * 0.85),
        w: k === 24 ? 1.35 : 0.65 + H(gx, gy, 43) * 0.75,
        biome: biomeOf(gx, gy),
        pal: PALS[k] ?? HUBPAL,
      });
    }
  // 대륙 모양 (바깥 바다 · 들쭉날쭉 해안 · 만)
  const landAt = (x, y) => {
    const dx = Math.min(x - MX0 * 0.55, MW - MX0 * 0.55 - x) / 260, dy = Math.min(y - MY0 * 0.55, MH - MY0 * 0.55 - y) / 220;
    return Math.min(dx, dy) + (FB(x, y, 160, 601) - 0.5) * 1.1 + (FB(x, y, 50, 602) - 0.5) * 0.3 > 0.12;
  };
  // 지역 번호: 흔든 거리(경계가 구불구불) · 무게(크기 차이) · 가까운 3×3 칸만 본다
  const regionAt = (x, y) => {
    const wx = x + (FB(x, y, 90, 611) - 0.5) * 120 + (VN(x, y, 24, 612) - 0.5) * 20, wy = y + (FB(x, y, 90, 613) - 0.5) * 120 + (VN(x, y, 24, 614) - 0.5) * 20;
    const cgx = Math.floor((wx - MX0) / CWd), cgy = Math.floor((wy - MY0) / CHd);
    let best = -1, bd = 1e18;
    for (let j = -1; j <= 1; j++)
      for (let i = -1; i <= 1; i++) {
        const gx = cgx + i, gy = cgy + j;
        if (gx < 0 || gy < 0 || gx > 6 || gy > 6) continue;
        const s = SEED[gy * 7 + gx], d = ((wx - s.x) ** 2 + (wy - s.y) ** 2) / (s.w * s.w);
        d < bd && ((bd = d), (best = s.k));
      }
    if (best < 0) {
      for (const s of SEED) {
        const d = ((wx - s.x) ** 2 + (wy - s.y) ** 2) / (s.w * s.w);
        d < bd && ((bd = d), (best = s.k));
      }
    }
    return best;
  };
  // ── 높이 격자 (삼각 면) ──
  const S = 15, GW = Math.ceil(MW / S) + 2, GH = Math.ceil(MH / S) + 2;
  const VX = new Float32Array(GW * GH), VY = new Float32Array(GW * GH), VH = new Float32Array(GW * GH), VR = new Int16Array(GW * GH);
  for (let j = 0; j < GH; j++)
    for (let i = 0; i < GW; i++) {
      const id = j * GW + i, x = (i - 0.5) * S + (H(i, j, 621) - 0.5) * S * 0.7, y = (j - 0.5) * S + (H(i, j, 622) - 0.5) * S * 0.7;
      VX[id] = x, VY[id] = y;
      if (!landAt(x, y)) {
        VR[id] = -1, VH[id] = 0.05 + FB(x, y, 80, 623) * 0.08;
        continue;
      }
      const r = regionAt(x, y), B = BIOME[SEED[r].biome];
      VR[id] = r;
      // 산맥 줄기 (능선 잡음) + 지역 기복
      const ridge = 1 - Math.abs(FB(x, y, 140, 624) * 2 - 1);
      let h = B.base + (FB(x, y, 70, 625) - 0.5) * B.amp + Math.pow(ridge, 3) * B.amp * 0.9;
      B.canyon && (h -= Math.pow(1 - Math.abs(VN(x, y, 90, 626) * 2 - 1), 8) * 0.35);
      VH[id] = h;
    }
  // 해안 가까이는 낮게 (해변)
  const vid = (i, j) => Math.max(0, Math.min(GH - 1, j)) * GW + Math.max(0, Math.min(GW - 1, i));
  for (let pass = 0; pass < 2; pass++)
    for (let j = 0; j < GH; j++)
      for (let i = 0; i < GW; i++) {
        const id = vid(i, j);
        if (VR[id] < 0) continue;
        const nearSea = [vid(i - 1, j), vid(i + 1, j), vid(i, j - 1), vid(i, j + 1)].some((n) => VR[n] < 0);
        nearSea && (VH[id] = Math.min(VH[id], 0.18 + pass * 0.06));
      }
  // ── 삼각 면 래스터: 픽셀마다 면 음영 단계 · 높이 ──
  const TONE = new Uint8Array(N), HT = new Float32Array(N);
  const LIGHT = [-0.55, -0.7, 0.75];
  const tri = (a, b, c) => {
    const ax = VX[a], ay = VY[a], bx = VX[b], by = VY[b], cx = VX[c], cy = VY[c];
    const za = VH[a] * 150, zb = VH[b] * 150, zc = VH[c] * 150;
    let nx = (by - ay) * (zc - za) - (zb - za) * (cy - ay), ny = (zb - za) * (cx - ax) - (bx - ax) * (zc - za), nz = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
    nz < 0 && ((nx = -nx), (ny = -ny), (nz = -nz));
    const nl = Math.hypot(nx, ny, nz) || 1, I = (nx * LIGHT[0] + ny * LIGHT[1] + nz * LIGHT[2]) / nl;
    const tone = I < 0.62 ? 0 : I < 0.74 ? 1 : I < 0.84 ? 2 : I < 0.92 ? 3 : 4;
    const x0 = Math.max(0, Math.floor(Math.min(ax, bx, cx))), x1 = Math.min(MW - 1, Math.ceil(Math.max(ax, bx, cx))), y0 = Math.max(0, Math.floor(Math.min(ay, by, cy))), y1 = Math.min(MH - 1, Math.ceil(Math.max(ay, by, cy)));
    const den = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy);
    if (Math.abs(den) < 1e-6) return;
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) {
        const px = x + 0.5, py = y + 0.5;
        const w1 = ((by - cy) * (px - cx) + (cx - bx) * (py - cy)) / den, w2 = ((cy - ay) * (px - cx) + (ax - cx) * (py - cy)) / den, w3 = 1 - w1 - w2;
        if (w1 < -0.001 || w2 < -0.001 || w3 < -0.001) continue;
        const i = y * MW + x;
        TONE[i] = tone;
        HT[i] = w1 * VH[a] + w2 * VH[b] + w3 * VH[c];
      }
  };
  for (let j = 0; j < GH - 1; j++)
    for (let i = 0; i < GW - 1; i++) {
      const a = j * GW + i, b = a + 1, c = a + GW, d = c + 1;
      (i + j) % 2 ? (tri(a, b, c), tri(b, d, c)) : (tri(a, b, d), tri(a, d, c));
    }
  // ── 픽셀: 지역 · 땅 색 ──
  const sums = new Float64Array(49 * 3), box = Array.from({ length: 49 }, () => [1e9, 1e9, -1, -1]);
  const SEA = 0.16;
  const water = new Uint8Array(N);
  for (let y = 0; y < MH; y++)
    for (let x = 0; x < MW; x++) {
      const i = y * MW + x, h = HT[i], t = TONE[i];
      const land = landAt(x, y) && h > SEA;
      if (!land) {
        // 바다: 깊을수록 짙게 · 얕은 물 띠
        water[i] = 1;
        const dep = Math.max(0, Math.min(1, (SEA - h) / 0.14));
        buf[i] = sh(mix(0x4a8a96, 0x1e4a5e, dep), (t - 2) * 0.04);
        continue;
      }
      const k = regionAt(x, y);
      L[i] = k;
      sums[k * 3] += x, sums[k * 3 + 1] += y, sums[k * 3 + 2]++;
      const b = box[k];
      x < b[0] && (b[0] = x), y < b[1] && (b[1] = y), x > b[2] && (b[2] = x), y > b[3] && (b[3] = y);
      const s = SEED[k], B = BIOME[s.biome];
      // 높이 따라 낮은 색 → 높은 색 · 지역 색 조금 섞기
      let c = mix(B.lo, B.hi, Math.max(0, Math.min(1, (h - B.base + B.amp * 0.5) / (B.amp * 1.2))));
      c = sh(c, (H(k, 3, 802) - 0.5) * 0.14);
      (s.biome === "hills" || s.biome === "alpine" || s.biome === "meadow" || s.biome === "forest") && (c = mix(c, s.pal.top ?? c, 0.22));
      // 가파른 곳 바위 · 높은 곳 눈
      const steep = t <= 1 && h > 0.5;
      steep && !B.snow && (c = mix(c, 0x8a8478, 0.45));
      B.snow && h > B.snow && (c = t >= 3 ? 0xf6f8fc : t === 2 ? 0xdce4ee : 0xb8c4d4);
      // 바닷가 모래
      h < SEA + 0.03 && s.biome !== "ash" && (c = mix(c, 0xd8c08a, 0.7));
      buf[i] = sh(c, [-0.3, -0.15, 0, 0.1, 0.2][t]);
    }
  const anchor = Array.from({ length: 49 }, (_, k) => (sums[k * 3 + 2] ? { x: Math.round(sums[k * 3] / sums[k * 3 + 2]), y: Math.round(sums[k * 3 + 1] / sums[k * 3 + 2]) } : { x: SEED[k].x, y: SEED[k].y }));
  // ── 호수 (늪·고지대 낮은 곳) ──
  for (let y = 0; y < MH; y++)
    for (let x = 0; x < MW; x++) {
      const i = y * MW + x, k = L[i];
      if (k < 0) continue;
      const B = BIOME[SEED[k].biome], lk = B.lakes ?? (SEED[k].biome === "hills" || SEED[k].biome === "alpine" ? 0.12 : 0);
      if (!lk) continue;
      const v = FB(x, y, 60, 631 + k);
      if (v > 0.74 - lk * 0.12) (water[i] = 1), (buf[i] = v > 0.78 - lk * 0.12 ? sh(0x3a7286, (TONE[i] - 2) * 0.05) : 0x6aa0aa);
    }
  // ── 강: 높은 곳에서 내리막을 따라 바다까지 ──
  const vertDown = (id) => {
    const i = id % GW, j = (id / GW) | 0;
    let best = id, bh = VH[id];
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) {
      const n = vid(i + di, j + dj);
      VH[n] < bh && ((bh = VH[n]), (best = n));
    }
    return best;
  };
  for (let r = 0; r < 9; r++) {
    let id = vid(Math.floor(H(r, 1, 641) * GW), Math.floor(H(r, 2, 641) * GH));
    for (let t = 0; t < 40; t++) {
      const i = id % GW, j = (id / GW) | 0;
      const n = vid(i + Math.round((H(r, t, 642) - 0.5) * 6), j + Math.round((H(r, t, 643) - 0.5) * 6));
      VH[n] > VH[id] && VR[n] >= 0 && (id = n);
    }
    const pts = [[VX[id], VY[id]]];
    for (let step = 0; step < 300; step++) {
      const nx = vertDown(id);
      if (nx === id) {
        const i = id % GW, j = (id / GW) | 0, alt = vid(i + (H(r, step, 644) < 0.5 ? 1 : -1), j + 1);
        if (alt === id) break;
        VH[alt] = Math.min(VH[alt], VH[id] - 0.002);
        id = alt;
      } else id = nx;
      pts.push([VX[id], VY[id]]);
      if (VR[id] < 0) break;
    }
    // 모서리 깎기 3번 (Chaikin) → 매끈한 굽이
    let P2 = pts;
    for (let it = 0; it < 3; it++) {
      const q = [P2[0]];
      for (let i = 0; i < P2.length - 1; i++) {
        const [x0, y0] = P2[i], [x1, y1] = P2[i + 1];
        q.push([x0 * 0.75 + x1 * 0.25, y0 * 0.75 + y1 * 0.25], [x0 * 0.25 + x1 * 0.75, y0 * 0.25 + y1 * 0.75]);
      }
      q.push(P2[P2.length - 1]);
      P2 = q;
    }
    for (let i = 0; i < P2.length - 1; i++) {
      const [x0, y0] = P2[i], [x1, y1] = P2[i + 1], n = Math.ceil(Math.hypot(x1 - x0, y1 - y0)) + 1, w = 1 + (i / P2.length) * 1.6;
      for (let s2 = 0; s2 <= n; s2++) {
        const x = x0 + ((x1 - x0) * s2) / n, y = y0 + ((y1 - y0) * s2) / n;
        for (let oy = -2; oy <= 2; oy++)
          for (let ox = -2; ox <= 2; ox++) {
            const d = ox * ox + oy * oy;
            if (d > w * w + 0.3 || !inB(x + ox, y + oy)) continue;
            water[((y + oy) | 0) * MW + ((x + ox) | 0)] = 1;
            put(x + ox, y + oy, d > (w - 1) * (w - 1) + 0.3 && oy < 0 ? 0x6aa8b8 : 0x3a7a90);
          }
      }
    }
  }
  // ── 지역 경계 (짙은 선, 바닷가는 빼고) ──
  for (let y = 1; y < MH - 1; y++)
    for (let x = 1; x < MW - 1; x++) {
      const i = y * MW + x, k = L[i];
      if (k < 0) continue;
      if ((L[i + 1] >= 0 && L[i + 1] !== k) || (L[i + MW] >= 0 && L[i + MW] !== k)) (buf[i] = mix(buf[i], 0x2a2018, 0.55)), (buf[i - 1] = mix(buf[i - 1], 0xfff4dc, 0.14)), (buf[i - MW] = mix(buf[i - MW], 0xfff4dc, 0.1));
    }
  // ── 나무 (낮은 다각형 원뿔·덩이 · 빛 쪽 밝게) ──
  const occ = new Uint8Array(N);
  const tree = (x, y, col, pine) => {
    for (let i = -1; i < 4; i++) blend(x + i + 1, y + 1, 0x000000, 0.25);
    if (pine) {
      for (let j = 0; j < 8; j++) for (let i = -Math.floor((8 - j) / 2.2); i <= Math.floor((8 - j) / 2.2); i++) put(x + i, y - j, i <= 0 ? sh(col, 0.18) : sh(col, -0.22));
    } else {
      put(x, y, 0x4a3020), put(x, y - 1, 0x4a3020);
      for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) i * i + j * j <= 10 && put(x + i, y - 5 + j, i + j < 0 ? sh(col, 0.2) : i + j > 2 ? sh(col, -0.28) : col);
    }
  };
  for (let y = 10; y < MH - 4; y += 5)
    for (let x = 6; x < MW - 6; x += 5) {
      const jx = x + Math.floor(H(x, y, 651) * 4), jy = y + Math.floor(H(x, y, 652) * 4), i = jy * MW + jx, k = L[i];
      if (k < 0 || water[i] || occ[i]) continue;
      const s = SEED[k], B = BIOME[s.biome];
      const dens = B.trees * (FB(jx, jy, 70, 653 + (k % 5)) > 0.45 ? 1.4 : 0.35);
      if (H(jx, jy, 654) > dens) continue;
      if ([[0, -6], [3, 0], [-3, 0]].some(([dx, dy]) => water[(jy + dy) * MW + jx + dx] || L[(jy + dy) * MW + jx + dx] !== k)) continue;
      const pine = s.biome === "snow" || s.biome === "alpine" || s.biome === "peaks" || HT[i] > 0.55;
      const autumn = s.biome === "hills" && H(k, 1, 655) < 0.4;
      tree(jx, jy, autumn ? (H(jx, jy, 656) < 0.5 ? 0xc8902a : 0xa8a03a) : s.biome === "deep" || s.biome === "badlands" ? 0x5a5a30 : B.tree, pine);
      for (let j = -8; j <= 1; j++) for (let ii = -3; ii <= 3; ii++) inB(jx + ii, jy + j) && (occ[(jy + j) * MW + jx + ii] = 1);
    }
  // ── 지역별 특징 ──
  for (const s of SEED) {
    const a = anchor[s.k], B = BIOME[s.biome], k = s.k;
    const inK = (x, y) => inB(x, y) && L[(y | 0) * MW + (x | 0)] === k && !water[(y | 0) * MW + (x | 0)];
    if (B.fields)
      for (let f = 0; f < 6; f++) {
        const fx = a.x + (H(k, f, 661) - 0.5) * 160, fy = a.y + (H(k, f, 662) - 0.5) * 110, fw = 18 + H(k, f, 663) * 22, fh = 10 + H(k, f, 664) * 10, col = H(k, f, 665) < 0.6 ? [0xd8b858, 0xbc9c44] : [0x9ab84c, 0x7a9a3a];
        for (let y = Math.floor(fy - fh); y <= fy + fh; y++) for (let x = Math.floor(fx - fw); x <= fx + fw; x++) inK(x, y) && Math.abs(x - (y - fy) * 0.5 - fx) < fw && put(x, y, (x + Math.floor(y * 0.5)) % 3 ? col[0] : col[1]);
      }
    if (B.lava) {
      const [bx0, by0, bx1, by1] = box[k];
      for (let y = by0; y <= by1; y++)
        for (let x = bx0; x <= bx1; x++) {
          if (!inK(x, y)) continue;
          const v = FB(x, y, 46, 671 + k);
          v > 0.72 && put(x, y, v > 0.76 ? (TONE[y * MW + x] >= 2 ? 0xffc050 : 0xff8a2a) : 0x8a2a14);
        }
    }
    if (s.biome === "volcano") {
      // 큰 화산 원뿔 (낮은 다각형 · 분화구 · 용암 줄기 · 연기)
      const vx = Math.round(a.x), vy = Math.round(a.y + 10), w = 90, h = 60;
      for (let j = 0; j < h; j++) {
        const hw = Math.round((w / 2) * (1 - j / h) + 6);
        for (let i = -hw; i <= hw; i++) put(vx + i, vy - j, i < -hw * 0.15 ? 0x6a5650 : i < hw * 0.3 ? 0x54443e : 0x3a2e2a);
      }
      for (let i = -9; i <= 9; i++) (put(vx + i, vy - h, 0xffb040), Math.abs(i) < 6 && put(vx + i, vy - h - 1, 0xffe080));
      for (const [sd, len] of [[-1, 48], [1, 54], [-1, 30]]) for (let t = 0; t < len; t++) put(vx + sd * Math.round(t * 0.75 + 3), vy - h + 1 + t, t % 4 ? 0xff7a20 : 0xffc050);
      for (let p = 0; p < 9; p++) {
        const px = vx + p * 6, py = vy - h - 12 - p * 12, pr = 7 + p * 2;
        for (let j = -pr; j <= pr; j++) for (let i = -pr; i <= pr; i++) i * i + j * j <= pr * pr && blend(px + i, py + j, i + j < -pr * 0.3 ? 0x9a9298 : 0x6a6468, 0.75 - p * 0.07);
      }
    }
    if (B.crystal)
      for (let c = 0; c < 7; c++) {
        const x = Math.round(a.x + (H(k, c, 681) - 0.5) * 180), y = Math.round(a.y + (H(k, c, 682) - 0.5) * 120), col = s.pal.accent ?? 0x9ad8ff;
        if (!inK(x, y)) continue;
        for (let r = 9; r > 0; r--) for (let an = 0; an < 6.28; an += 0.4) blend(x + Math.cos(an) * r, y - 4 + Math.sin(an) * r * 0.6, col, 0.05);
        for (const [ox, hh] of [[-2, 5], [0, 9], [2, 6]]) for (let j = 0; j < hh; j++) (put(x + ox, y - j, sh(col, 0.3)), put(x + ox + 1, y - j, sh(col, -0.2)));
      }
  }
  // ── 길: 이웃 지역 중심끼리 (주황 흙길) ──
  const road = (x0, y0, x1, y1, seed, wide = 2) => {
    const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1, px = -dy / len, py = dx / len, bend = (H(seed, 1, 691) - 0.5) * len * 0.3;
    const n = Math.ceil(len * 1.2);
    let lx = -1, ly = -1;
    for (let s = 0; s <= n; s++) {
      const t = s / n, wig = Math.sin(t * Math.PI) * bend + Math.sin(t * Math.PI * 2 + seed) * 4;
      const x = Math.round(x0 + dx * t + px * wig), y = Math.round(y0 + dy * t + py * wig);
      if (x === lx && y === ly) continue;
      lx = x, ly = y;
      const i = y * MW + x;
      if (!inB(x, y)) continue;
      const bridge = water[i];
      for (let oy = -wide; oy <= wide; oy++) for (let ox = -wide; ox <= wide; ox++) Math.abs(ox) + Math.abs(oy) <= wide && inB(x + ox, y + oy) && put(x + ox, y + oy, bridge ? 0x5a3a22 : 0x7a4a26);
    }
    lx = ly = -1;
    for (let s = 0; s <= n; s++) {
      const t = s / n, wig = Math.sin(t * Math.PI) * bend + Math.sin(t * Math.PI * 2 + seed) * 4;
      const x = Math.round(x0 + dx * t + px * wig), y = Math.round(y0 + dy * t + py * wig);
      if (!inB(x, y)) continue;
      const bridge = water[y * MW + x];
      if (wide < 2) put(x, y, bridge ? 0xa88050 : 0xc89058);
      else for (let oy = -1; oy <= 0; oy++) for (let ox = -1; ox <= 1; ox++) Math.abs(ox) + Math.abs(oy) <= 1 && put(x + ox, y + oy, bridge ? 0xa88050 : oy < 0 ? 0xe8b878 : 0xd8a060);
    }
  };
  // 맞닿은 이웃 + 경계 위 지나갈 점 (맞닿은 픽셀들의 가운데)
  const adj = new Map();
  for (let y = 1; y < MH - 1; y += 2)
    for (let x = 1; x < MW - 1; x += 2) {
      const i = y * MW + x, k = L[i];
      if (k < 0 || water[i]) continue;
      for (const n of [L[i + 2], L[i + 2 * MW]]) {
        if (n < 0 || n === k) continue;
        const key = k < n ? k * 64 + n : n * 64 + k, e = adj.get(key) ?? [0, 0, 0];
        e[0] += x, e[1] += y, e[2]++;
        adj.set(key, e);
      }
    }
  const EDGES = [];
  const isExit = (a, b) => (Math.abs(a - b) === 1 && Math.floor(a / 7) === Math.floor(b / 7)) || Math.abs(a - b) === 7;
  for (const [key, e] of adj) {
    const a = Math.floor(key / 64), b = key % 64;
    if (e[2] < 12) continue;
    const exit = isExit(a, b);
    if (!exit && H(a, b, 805) < 0.55) continue;
    EDGES.push([a, b]);
    const mx = e[0] / e[2], my = e[1] / e[2];
    // 경계 점이 맞닿은 선 위에 없으면 가장 가까운 경계 픽셀로
    road(anchor[a].x, anchor[a].y, mx, my, a * 7 + b, exit ? 2 : 1);
    road(mx, my, anchor[b].x, anchor[b].y, b * 7 + a, exit ? 2 : 1);
  }
  // ── 마을 (지역 가운데 · 거점은 성벽 도시) ──
  const house = (x, y, roof) => {
    for (let i = -2; i < 6; i++) blend(x + i, y + 1, 0x000000, 0.25);
    for (let j = 0; j < 3; j++) for (let i = -3; i <= 3; i++) put(x + i, y - j, i < 0 ? 0xd8c8a8 : 0xb0a080);
    for (let j = 0; j < 3; j++) for (let i = -4 + j; i <= 4 - j; i++) put(x + i, y - 3 - j, i <= 0 ? sh(roof, 0.12) : sh(roof, -0.15));
  };
  for (const s of SEED) {
    const a = anchor[s.k], k = s.k;
    if (k === 24) {
      // 성벽 고리 + 성
      for (let an = 0; an < 6.283; an += 0.01) {
        const x = Math.round(a.x + Math.cos(an) * 54), y = Math.round(a.y + Math.sin(an) * 32);
        put(x, y, Math.sin(an) < 0 ? 0x9a8e7a : 0xc8bca6), put(x, y - 1, 0xb8ac96), Math.floor(an * 60) % 3 === 0 && put(x, y - 2, 0xb8ac96);
      }
      for (let i = 0; i < 26; i++) {
        const an = H(k, i, 701) * 6.283, r = 0.3 + H(k, i, 702) * 0.6;
        house(Math.round(a.x + Math.cos(an) * 46 * r), Math.round(a.y + Math.sin(an) * 26 * r + 4), H(k, i, 703) < 0.5 ? 0xa84a30 : 0x8a5a30);
      }
      for (let j = 0; j < 22; j++) for (let i = -6; i <= 6; i++) put(a.x + i, a.y - 4 - j, i < 0 ? 0xcfc4ae : 0x9a8e7a);
      for (let j = 0; j < 8; j++) for (let i = -8 + j; i <= 8 - j; i++) put(a.x + i, a.y - 26 - j, i <= 0 ? 0x5a6a8a : 0x3a4a6a);
      for (let j = 0; j < 8; j++) put(a.x, a.y - 34 - j, 0x3a2a1a);
      for (let j = 0; j < 3; j++) for (let i = 1; i < 6 - j; i++) put(a.x + i, a.y - 41 + j, 0xc83a2a);
      continue;
    }
    const biome = s.biome, n = biome === "ash" || biome === "deep" ? 2 : 3 + Math.floor(H(k, 1, 711) * 5);
    const roof = biome === "snow" || biome === "alpine" ? 0x6a5a5a : biome === "dunes" ? 0xc8945a : biome === "badlands" || biome === "deep" ? 0x6a4a3a : 0xa84a30;
    for (let i = 0; i < n; i++) {
      const x = Math.round(a.x + 28 + (H(k, i, 712) - 0.5) * 44), y = Math.round(a.y - 14 + (H(k, i, 713) - 0.5) * 26);
      !water[y * MW + x] && L[y * MW + x] === k && house(x, y, roof);
    }
  }
  return { buf, L, box, anchor, edges: EDGES, W: MW, H: MH };
}
export { MW, MH, mix, sh, INK, HUBPAL };
