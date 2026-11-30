import { clamp01 } from './math';
import type { Flake, ShootingStar, Star, StoryFrameState, ViewportMetrics } from './types';

function drawSixPointFlake(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    r: number,
    rot: number,
    alpha: number,
) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.strokeStyle = `rgba(224, 242, 254, ${alpha})`;
    ctx.lineWidth = Math.max(0.75, r * 0.22);
    ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
        const angle = (i * Math.PI) / 3;
        const dx = Math.cos(angle) * r;
        const dy = Math.sin(angle) * r;
        ctx.beginPath();
        ctx.moveTo(-dx, -dy);
        ctx.lineTo(dx, dy);
        ctx.stroke();

        // Subtle branch ticks on larger flakes
        if (r >= 4.2) {
            const bx = dx * 0.58;
            const by = dy * 0.58;
            const perpX = -dy * 0.26;
            const perpY = dx * 0.26;
            ctx.beginPath();
            ctx.moveTo(bx - perpX, by - perpY);
            ctx.lineTo(dx * 0.78, dy * 0.78);
            ctx.lineTo(bx + perpX, by + perpY);
            ctx.moveTo(-bx - perpX, -by - perpY);
            ctx.lineTo(-dx * 0.78, -dy * 0.78);
            ctx.lineTo(-bx + perpX, -by + perpY);
            ctx.stroke();
        }
    }
    ctx.restore();
}

export function renderSkyAndStars(
    ctx: CanvasRenderingContext2D,
    vp: ViewportMetrics,
    state: StoryFrameState,
    stars: Star[],
    shootingStars: ShootingStar[],
) {
    const { width, height, pointerX } = vp;
    const parallaxOffsetX = ((pointerX / Math.max(1, width)) - 0.5) * 14;

    // 1. Subtle Top Twilight Gradient & Horizon Mist
    const skyWash = ctx.createLinearGradient(0, 0, 0, height * 0.75);
    skyWash.addColorStop(0, 'rgba(6, 12, 28, 0.24)');
    skyWash.addColorStop(0.55, 'rgba(8, 22, 46, 0.14)');
    skyWash.addColorStop(1, 'rgba(15, 23, 42, 0.0)');
    ctx.fillStyle = skyWash;
    ctx.fillRect(0, 0, width, height * 0.75);

    // 2. Crescent Moon on Upper-Right Sky with Soft Nimbus
    const moonX = width * (vp.isCompact ? 0.84 : 0.88) - parallaxOffsetX * 0.25;
    const moonY = height * 0.14;
    const moonRadius = vp.isCompact ? 18 : 25;
    if (state.moonGlow > 0.02) {
        ctx.save();
        ctx.globalAlpha = state.moonGlow * state.cycleVisibility;

        const moonHalo = ctx.createRadialGradient(moonX, moonY, moonRadius * 0.4, moonX, moonY, moonRadius * 5.2);
        moonHalo.addColorStop(0, 'rgba(224, 242, 254, 0.24)');
        moonHalo.addColorStop(0.45, 'rgba(125, 211, 252, 0.08)');
        moonHalo.addColorStop(1, 'rgba(15, 23, 42, 0)');
        ctx.fillStyle = moonHalo;
        ctx.beginPath();
        ctx.arc(moonX, moonY, moonRadius * 5.2, 0, Math.PI * 2);
        ctx.fill();

        // Crisp Moon Body Carved into Crescent via Off-Axis Masking Circle
        ctx.fillStyle = 'rgba(241, 245, 249, 0.85)';
        ctx.beginPath();
        ctx.arc(moonX, moonY, moonRadius, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = 'rgba(2, 6, 23, 0.94)';
        ctx.beginPath();
        ctx.arc(moonX - moonRadius * 0.36, moonY - moonRadius * 0.18, moonRadius * 0.88, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }

    // 3. Multi-Depth Parallax Starfield
    for (const s of stars) {
        const twinkle = 0.22 + 0.55 * (0.5 + 0.5 * Math.sin(state.continuousSec * 1.45 + s.phase));
        const sx = s.nx * width - parallaxOffsetX * 0.18;
        const sy = s.ny * height;
        let col = `rgba(224, 242, 254, ${twinkle})`;
        if (s.tint === 'gold') col = `rgba(253, 230, 138, ${twinkle * 0.95})`;
        else if (s.tint === 'mint') col = `rgba(167, 243, 208, ${twinkle * 0.9})`;
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
        ctx.fill();
    }

    // 4. Painterly Northern Lights Ribbons (Aurora Borealis)
    if (state.auroraIntensity > 0.01) {
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        ctx.globalAlpha = clamp01(state.auroraIntensity) * state.cycleVisibility;

        const runwayBoost = state.auroraRunwayBoost;
        const bands = [
            {
                yBase: height * 0.15,
                amp: 24 + runwayBoost * 10,
                freq: 0.0038,
                speed: 0.36,
                core: `rgba(45, 212, 191, ${0.22 + runwayBoost * 0.12})`,
                edge: 'rgba(45, 212, 191, 0)',
            },
            {
                yBase: height * 0.22,
                amp: 30,
                freq: 0.0044,
                speed: 0.45,
                core: `rgba(56, 189, 248, ${0.18 + runwayBoost * 0.14})`,
                edge: 'rgba(56, 189, 248, 0)',
            },
            {
                yBase: height * 0.28,
                amp: 20,
                freq: 0.0031,
                speed: 0.28,
                core: `rgba(168, 85, 247, ${0.09 + runwayBoost * 0.09})`,
                edge: 'rgba(168, 85, 247, 0)',
            },
        ];

        for (let b = 0; b < bands.length; b++) {
            const band = bands[b]!;
            const grad = ctx.createLinearGradient(0, band.yBase - 75, 0, band.yBase + 75);
            grad.addColorStop(0, band.edge);
            grad.addColorStop(0.5, band.core);
            grad.addColorStop(1, band.edge);
            ctx.fillStyle = grad;

            const sweepProgress = clamp01(state.auroraIntensity * 1.25);
            const spanW = width * sweepProgress;

            ctx.beginPath();
            ctx.moveTo(0, band.yBase + 72);
            for (let x = 0; x <= spanW; x += 28) {
                const wave =
                    Math.sin(x * band.freq + state.continuousSec * band.speed + b * 1.7) * band.amp +
                    Math.cos(x * band.freq * 0.55 - state.continuousSec * 0.22) * 11;
                ctx.lineTo(x, band.yBase + wave - 40);
            }
            ctx.lineTo(spanW, band.yBase + 72);
            ctx.closePath();
            ctx.fill();
        }
        ctx.restore();
    }

    // 5. Shooting Stars
    for (const st of shootingStars) {
        const lifeRatio = clamp01(st.life / st.maxLife);
        ctx.save();
        ctx.globalAlpha = lifeRatio * 0.85;
        const tailX = st.x - (st.vx / Math.hypot(st.vx, st.vy)) * st.length * lifeRatio;
        const tailY = st.y - (st.vy / Math.hypot(st.vx, st.vy)) * st.length * lifeRatio;
        const grad = ctx.createLinearGradient(tailX, tailY, st.x, st.y);
        grad.addColorStop(0, 'rgba(56, 189, 248, 0)');
        grad.addColorStop(0.65, 'rgba(224, 242, 254, 0.5)');
        grad.addColorStop(1, 'rgba(255, 255, 255, 0.95)');
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(tailX, tailY);
        ctx.lineTo(st.x, st.y);
        ctx.stroke();
        ctx.restore();
    }
}

export function updateAndRenderSnowfall(
    ctx: CanvasRenderingContext2D,
    vp: ViewportMetrics,
    flakes: Flake[],
    dt: number,
    continuousSec: number,
) {
    const { width, height, pointerX } = vp;
    const pointerWind = ((pointerX / Math.max(1, width)) - 0.5) * 18;

    for (const f of flakes) {
        f.y += f.speedY * dt;
        const swirl = Math.sin(continuousSec * 0.85 + f.phase) * 9;
        f.x += (f.speedX + pointerWind * (f.depth + 1) * 0.25 + swirl) * dt;
        f.rot += f.rotSpeed * dt;

        if (f.y > height + 14) {
            f.y = -12;
            f.x = Math.random() * width;
        }
        if (f.x < -14) f.x = width + 12;
        if (f.x > width + 14) f.x = -12;

        if (f.isCrystal) {
            drawSixPointFlake(ctx, f.x, f.y, f.r, f.rot, f.opacity);
        } else {
            ctx.fillStyle = `rgba(224, 242, 254, ${f.opacity})`;
            ctx.beginPath();
            ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
            ctx.fill();
        }
    }
}
