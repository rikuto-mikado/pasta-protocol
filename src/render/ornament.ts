/**
 * Decorative, generative line work for the landing page — engraved radial rays behind the
 * title and slow contour waves along the lower canvas. Pure inline SVG, no assets.
 * Deterministic (seeded) so every visit and every build draws the same plate.
 */

/** Small seeded PRNG (mulberry32) — stable output, no Math.random. */
function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const f = (n: number) => n.toFixed(1);

/**
 * Sun-dial rays: hairlines from an inner ring outward, lengths varying in a quiet rhythm
 * (every 12th ray long, every 4th medium), plus one fine ring and a minute-tick band.
 */
export function rays(): string {
  const R = 500;
  const N = 180;
  const r0 = 150;
  const rand = rng(58);
  let d = '';
  for (let k = 0; k < N; k++) {
    const a = (k / N) * Math.PI * 2;
    const tier = k % 12 === 0 ? 1 : k % 4 === 0 ? 0.82 : 0.6 + rand() * 0.14;
    const r1 = r0 + (R - r0) * tier;
    const c = Math.cos(a);
    const s = Math.sin(a);
    d += `M${f(c * r0)} ${f(s * r0)}L${f(c * r1)} ${f(s * r1)}`;
  }
  let ticks = '';
  for (let k = 0; k < 360; k += 2) {
    const a = (k / 360) * Math.PI * 2;
    const ra = k % 10 === 0 ? 118 : 124;
    ticks += `M${f(Math.cos(a) * ra)} ${f(Math.sin(a) * ra)}L${f(Math.cos(a) * 130)} ${f(Math.sin(a) * 130)}`;
  }
  return `
    <svg class="orn-rays" viewBox="-500 -500 1000 1000" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">
      <g class="orn-rays-spin">
        <path class="orn-line" d="${d}"/>
        <path class="orn-line orn-faint" d="${ticks}"/>
        <circle class="orn-line orn-faint" r="${r0 - 6}"/>
        <circle class="orn-line orn-faint" r="${R * 0.9}" stroke-dasharray="1 7"/>
      </g>
    </svg>`;
}

/**
 * Contour waves: each line is a sum of sines whose periods divide W exactly, drawn over 2W,
 * so translating by −W (−50%) loops seamlessly.
 */
export function waves(): string {
  const W = 1600;
  const H = 420;
  const rand = rng(1958);
  const line = (base: number, amp: number) => {
    const k1 = 1 + Math.floor(rand() * 2);
    const k2 = 3 + Math.floor(rand() * 3);
    const p1 = rand() * Math.PI * 2;
    const p2 = rand() * Math.PI * 2;
    let d = '';
    for (let x = 0; x <= W * 2; x += 10) {
      const t = (x / W) * Math.PI * 2;
      const y = base + amp * Math.sin(k1 * t + p1) + amp * 0.32 * Math.sin(k2 * t + p2);
      d += `${x === 0 ? 'M' : 'L'}${x} ${f(y)}`;
    }
    return d;
  };
  // Two drifting layers at different speeds give a quiet parallax.
  const layer = (cls: string, n: number, from: number, step: number, amp: number) =>
    `<g class="orn-wave ${cls}"><path class="orn-line" d="${Array.from({ length: n }, (_, i) => line(from + i * step, amp + i * 1.6)).join('')}"/></g>`;
  return `
    <svg class="orn-waves" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      ${layer('orn-wave-a', 6, 150, 34, 22)}
      ${layer('orn-wave-b', 4, 175, 48, 30)}
    </svg>`;
}
