export function clamp01(value: number): number {
    if (value <= 0) return 0;
    if (value >= 1) return 1;
    return value;
}

export function lerp(a: number, b: number, t: number): number {
    return a + (b - a) * clamp01(t);
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
    if (edge1 === edge0) return x >= edge1 ? 1 : 0;
    const t = clamp01((x - edge0) / (edge1 - edge0));
    return t * t * (3 - 2 * t);
}

export function easeInOutCubic(t: number): number {
    const c = clamp01(t);
    return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

export function easeOutCubic(t: number): number {
    const c = clamp01(t);
    return 1 - Math.pow(1 - c, 3);
}

/**
 * Smooth trapezoid envelope helper across `[fadeInStart .. fadeOutEnd]`.
 * Rises cleanly across `[fadeInStart, fadeInEnd]`, holds `1` through `holdEnd`,
 * and dissolves across `[holdEnd, fadeOutEnd]`.
 */
export function envelope(
    sec: number,
    fadeInStart: number,
    fadeInEnd: number,
    holdEnd: number,
    fadeOutEnd: number,
): number {
    if (sec <= fadeInStart || sec >= fadeOutEnd) return 0;
    if (sec < fadeInEnd) {
        return easeInOutCubic((sec - fadeInStart) / Math.max(0.001, fadeInEnd - fadeInStart));
    }
    if (sec <= holdEnd) return 1;
    return 1 - easeInOutCubic((sec - holdEnd) / Math.max(0.001, fadeOutEnd - holdEnd));
}

/** Smoothly builds a persistent element from startSec -> fullSec and fades out before cycle loop. */
export function buildThenReset(
    sec: number,
    startSec: number,
    fullSec: number,
    resetFadeStart: number,
    resetFadeEnd: number,
): number {
    if (sec <= startSec || sec >= resetFadeEnd) return 0;
    const build = easeInOutCubic((sec - startSec) / Math.max(0.001, fullSec - startSec));
    if (sec < resetFadeStart) return build;
    const fadeOut = 1 - easeInOutCubic((sec - resetFadeStart) / Math.max(0.001, resetFadeEnd - resetFadeStart));
    return build * fadeOut;
}

/** Undulating rolling snowbank Y coordinate at viewport horizontal position px. */
export function getHillY(px: number, width: number, height: number): number {
    const nx = px / Math.max(1, width);
    const base = height - Math.min(76, Math.max(48, height * 0.072));
    return (
        base -
        Math.sin(nx * Math.PI * 2.1 + 0.35) * 16 -
        Math.cos(nx * Math.PI * 4.3) * 5.5 -
        Math.sin(nx * Math.PI * 1.15) * 6
    );
}

/** Deterministic PRNG for procedural stars, foliage branches, and skyline gables. */
export function seededRandom(seed: number): () => number {
    let s = seed | 0 || 1;
    return () => {
        s = (s * 1664525 + 1013904223) | 0;
        return (s >>> 0) / 4294967296;
    };
}
