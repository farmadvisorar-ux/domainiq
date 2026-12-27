export function clamp01(v: number): number {
    return v < 0 ? 0 : v > 1 ? 1 : v;
}

export function lerp(a: number, b: number, t: number): number {
    return a + (b - a) * t;
}

export function easeOutCubic(t: number): number {
    const u = clamp01(t);
    return 1 - Math.pow(1 - u, 3);
}

export function easeInOutSine(t: number): number {
    const u = clamp01(t);
    return -(Math.cos(Math.PI * u) - 1) / 2;
}

export function randRange(min: number, max: number): number {
    return min + Math.random() * (max - min);
}
