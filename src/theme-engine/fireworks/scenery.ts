import type { BuildingSpec, FireworkSpark, RisingShell, SkyFlash, SkyStar, ViewportMetrics } from './types';

export function getPierY(height: number): number {
    return height - Math.min(72, Math.max(46, height * 0.082));
}

export function getWaterY(height: number): number {
    return getPierY(height) - 10;
}

export function seedSkyline(): BuildingSpec[] {
    const specs: BuildingSpec[] = [];
    let nx = 0.01;
    let seed = 17;
    while (nx < 0.98) {
        seed = (seed * 16807) % 2147483647;
        const nw = 0.024 + ((seed % 100) / 100) * 0.028;
        seed = (seed * 16807) % 2147483647;
        const nh = 34 + ((seed % 100) / 100) * 95;
        specs.push({
            nx,
            nw,
            nh,
            windowsSeed: seed,
            hasSpire: seed % 5 === 0 && nh > 85,
        });
        nx += nw + 0.004;
    }
    return specs;
}

export function renderNightBackdrop(
    ctx: CanvasRenderingContext2D,
    vp: ViewportMetrics,
    stars: SkyStar[],
    buildings: BuildingSpec[],
    flashes: SkyFlash[],
    elapsedSec: number,
) {
    const { width, height } = vp;
    const waterY = getWaterY(height);
    const pierY = getPierY(height);

    // Subtle transparent-friendly deep night veil at top fading toward bottom
    const skyGrad = ctx.createLinearGradient(0, 0, 0, waterY);
    skyGrad.addColorStop(0, 'rgba(3, 6, 18, 0.34)');
    skyGrad.addColorStop(0.6, 'rgba(8, 14, 34, 0.22)');
    skyGrad.addColorStop(1, 'rgba(14, 24, 52, 0.38)');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, width, waterY);

    // Ambient sky illumination from nearby shell flashes
    if (flashes.length > 0) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (const f of flashes) {
            const p = f.age / f.life;
            const a = f.alpha * Math.pow(1 - p, 1.8);
            if (a <= 0.004) continue;
            const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.radius);
            g.addColorStop(0, `hsla(${f.hue}, 95%, 70%, ${a * 0.42})`);
            g.addColorStop(0.45, `hsla(${f.hue}, 90%, 55%, ${a * 0.14})`);
            g.addColorStop(1, `hsla(${f.hue}, 90%, 40%, 0)`);
            ctx.fillStyle = g;
            ctx.fillRect(0, 0, width, waterY + 20);
        }
        ctx.restore();
    }

    // Crisp twinkling stars
    for (const s of stars) {
        const twinkle = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(elapsedSec * 1.9 + s.phase));
        ctx.fillStyle = s.tint;
        ctx.globalAlpha = twinkle * 0.55;
        ctx.beginPath();
        ctx.arc(s.nx * width, s.ny * waterY * 0.85, s.r, 0, Math.PI * 2);
        ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Distant harbor mountain ridge
    ctx.fillStyle = 'rgba(10, 16, 36, 0.52)';
    ctx.beginPath();
    ctx.moveTo(0, waterY);
    for (let i = 0; i <= 16; i++) {
        const x = (i / 16) * width;
        const ridge = Math.sin(i * 0.85) * 18 + Math.cos(i * 1.7) * 11;
        ctx.lineTo(x, waterY - 26 - Math.abs(ridge));
    }
    ctx.lineTo(width, waterY);
    ctx.closePath();
    ctx.fill();

    // City skyline silhouettes + warm lit windows
    for (const b of buildings) {
        const bx = b.nx * width;
        const bw = b.nw * width;
        const by = waterY - b.nh * (vp.isCompact ? 0.65 : 0.9);
        const bh = waterY - by;

        ctx.fillStyle = 'rgba(9, 14, 29, 0.68)';
        ctx.fillRect(bx, by, bw, bh);

        if (b.hasSpire) {
            ctx.fillRect(bx + bw * 0.47, by - 14, Math.max(1.5, bw * 0.06), 14);
            // Blinking aviation beacon
            if (Math.sin(elapsedSec * 2.8 + b.windowsSeed) > 0.2) {
                ctx.fillStyle = 'rgba(248, 113, 113, 0.72)';
                ctx.beginPath();
                ctx.arc(bx + bw * 0.5, by - 15, 1.6, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        // Tiny warm windows
        const cols = Math.max(2, Math.floor(bw / 7));
        const rows = Math.max(3, Math.floor(bh / 11));
        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
                const hash = (b.windowsSeed + r * 31 + c * 17) % 11;
                if (hash < 4) {
                    ctx.fillStyle = hash === 0 ? 'rgba(253, 224, 71, 0.34)' : 'rgba(148, 163, 184, 0.22)';
                    ctx.fillRect(bx + 3 + c * 6.5, by + 5 + r * 9.5, 3, 4.5);
                }
            }
        }
    }

    // Harbor water surface
    const waterGrad = ctx.createLinearGradient(0, waterY, 0, height);
    waterGrad.addColorStop(0, 'rgba(12, 22, 48, 0.74)');
    waterGrad.addColorStop(1, 'rgba(4, 9, 22, 0.88)');
    ctx.fillStyle = waterGrad;
    ctx.fillRect(0, waterY, width, height - waterY);

    // Subtle water horizon shimmer line
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.16)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, waterY);
    ctx.lineTo(width, waterY);
    ctx.stroke();

    // Wooden / steel launch pier along the bottom
    ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
    ctx.fillRect(0, pierY, width, height - pierY);
    ctx.fillStyle = 'rgba(51, 65, 85, 0.5)';
    ctx.fillRect(0, pierY, width, 2);

    // Pier posts & subtle caution reflectors
    const postSpacing = vp.isCompact ? 76 : 112;
    for (let x = 24; x < width; x += postSpacing) {
        ctx.fillStyle = 'rgba(30, 41, 59, 0.85)';
        ctx.fillRect(x - 3, pierY - 6, 6, 12);
        ctx.fillStyle = 'rgba(251, 191, 36, 0.42)';
        ctx.fillRect(x - 1.5, pierY - 4, 3, 3);
    }

    // Mortar racks at Left (0.20), Center Console (0.50), Right (0.80)
    drawMortarRack(ctx, width * 0.2, pierY, 5);
    drawControlConsole(ctx, width * 0.5, pierY, elapsedSec);
    drawMortarRack(ctx, width * 0.8, pierY, 5);
}

function drawMortarRack(ctx: CanvasRenderingContext2D, cx: number, pierY: number, tubes: number) {
    const rackW = tubes * 9 + 10;
    ctx.fillStyle = 'rgba(51, 65, 85, 0.9)';
    ctx.fillRect(cx - rackW / 2, pierY - 6, rackW, 6);
    for (let i = 0; i < tubes; i++) {
        const tx = cx - rackW / 2 + 7 + i * 9;
        const tilt = (i - (tubes - 1) / 2) * 0.08;
        ctx.save();
        ctx.translate(tx, pierY - 5);
        ctx.rotate(tilt);
        ctx.fillStyle = '#334155';
        ctx.fillRect(-3, -18, 6, 18);
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(-3.5, -19, 7, 3);
        ctx.restore();
    }
}

function drawControlConsole(ctx: CanvasRenderingContext2D, cx: number, pierY: number, elapsedSec: number) {
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(cx - 18, pierY - 22, 36, 22);
    ctx.fillStyle = '#475569';
    ctx.fillRect(cx - 21, pierY - 24, 42, 4);
    // Blinking LED indicators
    const colors = ['#22c55e', '#f59e0b', '#38bdf8', '#ef4444'];
    for (let i = 0; i < 4; i++) {
        const on = Math.sin(elapsedSec * (4 + i * 1.7) + i) > -0.2;
        ctx.fillStyle = on ? colors[i]! : '#0f172a';
        ctx.fillRect(cx - 13 + i * 8, pierY - 17, 4, 4);
    }
}

export function renderWaterReflections(
    ctx: CanvasRenderingContext2D,
    vp: ViewportMetrics,
    sparks: FireworkSpark[],
    shells: RisingShell[],
    elapsedSec: number,
) {
    const waterY = getWaterY(vp.height);
    const pierY = getPierY(vp.height);
    const waterH = pierY - waterY;
    if (waterH <= 2) return;

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, waterY, vp.width, waterH);
    ctx.clip();
    ctx.globalCompositeOperation = 'lighter';

    // Reflect brightest sparks as shimmering horizontal ripples
    const step = sparks.length > 500 ? 3 : 2;
    for (let i = 0; i < sparks.length; i += step) {
        const sp = sparks[i]!;
        if (sp.y >= waterY) continue;
        const lifeFrac = 1 - sp.age / sp.life;
        if (lifeFrac <= 0.12) continue;
        const distRatio = (waterY - sp.y) / waterY;
        const ry = waterY + distRatio * waterH * 1.65;
        if (ry > pierY) continue;
        const wave = Math.sin(elapsedSec * 7 + sp.y * 0.1 + i) * (4 + distRatio * 10);
        ctx.fillStyle = `hsla(${sp.hue}, ${sp.saturation}%, ${sp.lightness}%, ${lifeFrac * 0.22})`;
        ctx.fillRect(sp.x + wave - 5, ry, 10 + distRatio * 8, 1.5);
    }

    for (const sh of shells) {
        if (sh.y >= waterY) continue;
        const distRatio = (waterY - sh.y) / waterY;
        const ry = waterY + distRatio * waterH * 1.5;
        const wave = Math.sin(elapsedSec * 9 + sh.y * 0.08) * 5;
        ctx.fillStyle = `hsla(${sh.hue}, 100%, 75%, 0.32)`;
        ctx.fillRect(sh.x + wave - 4, ry, 8, 2);
    }

    ctx.restore();
}
