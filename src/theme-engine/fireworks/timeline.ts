import type { MisfireEvent, ScheduledSalvo, ShellStyle } from './types';

export const SHOW_DURATION_SEC = 210; // 3 minutes 30 seconds

export const MISFIRES: MisfireEvent[] = [
    { id: 1, startSec: 15.5, durationSec: 8.5, victim: 'sal', type: 'crookedSpinner', nx: 0.22 },
    { id: 2, startSec: 45.5, durationSec: 8.5, victim: 'ricky', type: 'backfireCandle', nx: 0.78 },
    { id: 3, startSec: 79.0, durationSec: 9.5, victim: 'both', type: 'sharedCrate', nx: 0.34 },
    { id: 4, startSec: 113.0, durationSec: 9.0, victim: 'fiona', type: 'rollingWheel', nx: 0.62 },
    { id: 5, startSec: 149.0, durationSec: 9.0, victim: 'ricky', type: 'dudSeat', nx: 0.76 },
    { id: 6, startSec: 185.0, durationSec: 10.5, victim: 'all', type: 'finalePlunger', nx: 0.5 },
];

export function buildShowSchedule(): ScheduledSalvo[] {
    const events: ScheduledSalvo[] = [];
    const add = (
        timeSec: number,
        nx: number,
        targetNy: number,
        style: ShellStyle,
        hue?: number,
        secondaryHue?: number,
        scale = 1,
        vx = 0,
    ) => {
        events.push({ timeSec, nx, targetNy, style, hue, secondaryHue, scale, vx });
    };

    // Act 1 (0 - 28s): Opening Salvo & Crew Warmup
    add(0.8, 0.2, 0.32, 'peony', 195, 45, 0.95);
    add(2.4, 0.8, 0.28, 'chrysanthemum', 330, 50, 1.0);
    add(4.8, 0.5, 0.22, 'willow', 42, 42, 1.05);
    add(7.6, 0.22, 0.34, 'ring', 175, 280, 0.9);
    add(8.2, 0.78, 0.34, 'ring', 280, 175, 0.9);
    add(11.0, 0.36, 0.24, 'palm', 38, 15, 1.05, -18);
    add(12.2, 0.64, 0.24, 'palm', 160, 48, 1.05, 18);
    // (Misfire #1 at 15.5s on Sal!)
    add(22.0, 0.8, 0.25, 'peony', 210, 45, 1.0);
    add(24.5, 0.5, 0.2, 'doubleRing', 48, 330, 1.15);

    // Act 2 (28 - 60s): Chrysanthemum & Peony Waltz
    for (let t = 28; t < 58; t += 3.2) {
        const idx = Math.round((t - 28) / 3.2);
        const side = idx % 2 === 0 ? 0.24 : 0.76;
        const hue = (idx * 53 + 20) % 360;
        add(t, side, 0.22 + (idx % 3) * 0.06, idx % 3 === 0 ? 'chrysanthemum' : 'peony', hue, (hue + 140) % 360, 1.05);
        if (idx % 2 === 1) {
            add(t + 0.55, 0.5, 0.19, 'strobe', (hue + 90) % 360, 48, 1.0);
        }
    }

    // Act 3 (60 - 95s): Willow, Palm & Crossette Sky Painting
    for (let t = 60; t < 93; t += 3.0) {
        const idx = Math.round((t - 60) / 3.0);
        const styles: ShellStyle[] = ['willow', 'crossette', 'palm', 'kamuro'];
        const style = styles[idx % styles.length]!;
        const nx = 0.2 + ((idx * 0.23) % 0.62);
        add(t, nx, 0.2 + (idx % 3) * 0.05, style, (idx * 67) % 360, 45, 1.12);
        if (idx % 3 === 2) {
            add(t + 0.35, 1 - nx, 0.26, 'crossette', (idx * 67 + 160) % 360, 50, 0.95);
        }
    }

    // Act 4 (95 - 130s): Strobe, Ring & Heart Pattern Shells
    for (let t = 95; t < 128; t += 3.1) {
        const idx = Math.round((t - 95) / 3.1);
        const patternStyles: ShellStyle[] = ['heart', 'doubleRing', 'strobe', 'ring'];
        const style = patternStyles[idx % patternStyles.length]!;
        add(t, 0.28 + (idx % 3) * 0.22, 0.22 + (idx % 2) * 0.08, style, (idx * 47 + 300) % 360, 185, 1.1);
        if (idx % 2 === 0) {
            add(t + 0.4, 0.2, 0.3, 'peony', 195, 50, 0.9);
            add(t + 0.4, 0.8, 0.3, 'peony', 330, 50, 0.9);
        }
    }

    // Act 5 (130 - 165s): Rapid-Fire Fan Barrage & Kamuro
    for (let wave = 0; wave < 6; wave++) {
        const baseT = 131 + wave * 5.4;
        const fan = [-42, -20, 0, 20, 42];
        fan.forEach((vx, fIdx) => {
            add(
                baseT + fIdx * 0.28,
                0.5,
                0.24 + Math.abs(fIdx - 2) * 0.04,
                wave % 2 === 0 ? 'chrysanthemum' : 'kamuro',
                (wave * 70 + fIdx * 28) % 360,
                45,
                0.98,
                vx * 1.4,
            );
        });
    }

    // Act 6 (165 - 198s): Over-the-Top Grand Finale
    for (let t = 165; t < 196; t += 1.45) {
        const idx = Math.round((t - 165) / 1.45);
        const nx1 = 0.16 + ((idx * 0.19) % 0.68);
        const nx2 = 0.84 - ((idx * 0.17) % 0.68);
        const finaleStyles: ShellStyle[] = ['kamuro', 'chrysanthemum', 'crossette', 'strobe', 'doubleRing', 'willow'];
        const st1 = finaleStyles[idx % finaleStyles.length]!;
        const st2 = finaleStyles[(idx + 2) % finaleStyles.length]!;
        add(t, nx1, 0.18 + (idx % 3) * 0.06, st1, (idx * 41) % 360, 48, 1.18, (0.5 - nx1) * 30);
        add(t + 0.35, nx2, 0.22 + ((idx + 1) % 3) * 0.06, st2, (idx * 41 + 170) % 360, 320, 1.1, (0.5 - nx2) * 28);
    }

    // Final Triple Sky Crown at 196.5s
    add(196.2, 0.25, 0.22, 'kamuro', 46, 46, 1.35);
    add(196.4, 0.5, 0.16, 'kamuro', 46, 330, 1.45);
    add(196.6, 0.75, 0.22, 'kamuro', 46, 195, 1.35);

    return events.sort((a, b) => a.timeSec - b.timeSec);
}
