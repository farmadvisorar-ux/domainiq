import { clamp01 } from './math';
import type { PaintSpark, ShootingStar, SkyLantern, SmokePuff } from './types';

export function updateAndRenderSkyLanterns(
    ctx: CanvasRenderingContext2D,
    lanterns: SkyLantern[],
    dt: number,
    continuousSec: number,
) {
    for (let i = lanterns.length - 1; i >= 0; i--) {
        const l = lanterns[i]!;
        l.life -= dt;
        if (l.life <= 0) {
            lanterns.splice(i, 1);
            continue;
        }
        l.x += (l.vx + Math.sin(continuousSec * 1.1 + l.swayPhase) * 9) * dt;
        l.y += l.vy * dt;

        const lifeRatio = clamp01(l.life / l.maxLife);
        const fade = Math.min(clamp01((1 - lifeRatio) * 5), clamp01(lifeRatio * 4));

        ctx.save();
        ctx.translate(l.x, l.y);
        ctx.scale(l.scale, l.scale);
        ctx.globalAlpha = fade * 0.85;

        const halo = ctx.createRadialGradient(0, 0, 1, 0, 0, 18);
        halo.addColorStop(0, 'rgba(253, 224, 71, 0.65)');
        halo.addColorStop(0.5, 'rgba(249, 115, 22, 0.25)');
        halo.addColorStop(1, 'rgba(249, 115, 22, 0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(0, 0, 18, 0, Math.PI * 2);
        ctx.fill();

        // Translucent Paper Lantern Silhouette
        ctx.fillStyle = '#fb923c';
        ctx.beginPath();
        ctx.roundRect(-4, -6, 8, 10, 2);
        ctx.fill();
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(-2, -1, 4, 4);

        ctx.restore();
    }
}

export function updateAndRenderSmoke(ctx: CanvasRenderingContext2D, smoke: SmokePuff[], dt: number) {
    for (let i = smoke.length - 1; i >= 0; i--) {
        const s = smoke[i]!;
        s.life -= dt;
        if (s.life <= 0) {
            smoke.splice(i, 1);
            continue;
        }
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.r += 2.2 * dt;

        const a = clamp01(s.life / s.maxLife) * s.alpha;
        ctx.fillStyle = s.warm ? `rgba(226, 232, 240, ${a})` : `rgba(186, 230, 253, ${a})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
    }
}

export function updateAndRenderSparks(ctx: CanvasRenderingContext2D, sparks: PaintSpark[], dt: number) {
    for (let i = sparks.length - 1; i >= 0; i--) {
        const sk = sparks[i]!;
        sk.life -= dt;
        if (sk.life <= 0) {
            sparks.splice(i, 1);
            continue;
        }
        sk.x += sk.vx * dt;
        sk.y += sk.vy * dt;
        const a = clamp01(sk.life / sk.maxLife);

        ctx.save();
        ctx.globalAlpha = a * 0.92;
        ctx.fillStyle = sk.color;
        ctx.shadowColor = sk.color;
        ctx.shadowBlur = 9;
        ctx.beginPath();
        ctx.arc(sk.x, sk.y, sk.radius * (0.45 + 0.55 * a), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

export function updateShootingStars(shootingStars: ShootingStar[], dt: number) {
    for (let i = shootingStars.length - 1; i >= 0; i--) {
        const st = shootingStars[i]!;
        st.life -= dt;
        if (st.life <= 0) {
            shootingStars.splice(i, 1);
            continue;
        }
        st.x += st.vx * dt;
        st.y += st.vy * dt;
    }
}
