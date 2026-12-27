import test from 'node:test';
import assert from 'node:assert/strict';
import {
    CYCLE_SECONDS,
    INITIAL_STORY_OFFSET_SEC,
    evaluateTimeline,
    SHOW_DURATION_SEC,
    MISFIRES,
    buildShowSchedule,
} from '../src/theme-engine';

test('Winter Theme Engine covers at least 5 full minutes across 10 acts without dead frames', () => {
    assert(CYCLE_SECONDS >= 300, `Expected cycle >= 300s, got ${CYCLE_SECONDS}`);
    assert.equal(CYCLE_SECONDS, 360);
    assert(INITIAL_STORY_OFFSET_SEC > 0 && INITIAL_STORY_OFFSET_SEC < 36);

    const actsSeen = new Set<number>();
    let sleighSeen = false;
    let maxPond = 0;
    let maxBridge = 0;
    let maxCottage = 0;
    let maxStag = 0;
    let maxFox = 0;

    // Sample every 2 seconds across the entire 6-minute cycle
    for (let sec = 0; sec < CYCLE_SECONDS; sec += 2) {
        const st = evaluateTimeline(sec);
        actsSeen.add(st.act);

        // At every moment, at least one low-contrast translucent upper veil scene is active
        const maxVeil = Math.max(...Object.values(st.veils));
        assert(maxVeil > 0.05, `Expected active translucent sky veil at sec=${sec}, got ${maxVeil}`);

        // No NaN values allowed anywhere in timeline outputs
        assert(!Number.isNaN(st.auroraIntensity), `NaN aurora at sec=${sec}`);
        assert(!Number.isNaN(st.forestGrow), `NaN forestGrow at sec=${sec}`);
        assert(!Number.isNaN(st.sleighFlightProgress), `NaN sleigh at sec=${sec}`);

        if (st.sleighFlightProgress >= 0 && st.sleighFlightProgress <= 1) sleighSeen = true;
        maxPond = Math.max(maxPond, st.pondIceProgress);
        maxBridge = Math.max(maxBridge, st.stoneBridgeProgress);
        maxCottage = Math.max(maxCottage, st.cottageFrameProgress);
        maxStag = Math.max(maxStag, st.stagAlpha);
        maxFox = Math.max(maxFox, st.foxAlpha);
    }

    assert.equal(actsSeen.size, 10, `Expected all 10 acts visited, saw ${[...actsSeen].join(',')}`);
    assert.equal(sleighSeen, true, 'Expected Act 9 sleigh flight sequence to trigger');
    assert(maxPond > 0.9, 'Mirror pond must build cleanly');
    assert(maxBridge > 0.9, 'Stone bridge must build cleanly');
    assert(maxCottage > 0.9, 'Cottage must build cleanly');
    assert(maxStag > 0.9, 'Crimson-nosed stag must appear cleanly');
    assert(maxFox > 0.9, 'Arctic fox must appear cleanly');

    // Immediate opening state greets visitor inside Act 1 with visible aurora, pines, and Ice Cathedral veil
    const init = evaluateTimeline(INITIAL_STORY_OFFSET_SEC);
    assert.equal(init.act, 1);
    assert(init.auroraIntensity > 0.4);
    assert(init.forestGrow > 0.5);
    assert(init.veils.iceCathedral > 0.7);
});

test('Fireworks Show runs 3.5 minutes (210s) with dense shells and comedic ground misfires', () => {
    assert.equal(SHOW_DURATION_SEC, 210);
    const schedule = buildShowSchedule();
    assert(schedule.length >= 90, `Expected >= 90 scheduled shells, got ${schedule.length}`);
    assert(schedule.every((s) => s.timeSec >= 0 && s.timeSec < SHOW_DURATION_SEC), 'All shells within 210s');
    assert.equal(MISFIRES.length, 6, 'Expected 6 comedic ground misfires across the 3.5-minute show');
    assert(MISFIRES.every((m) => m.startSec >= 0 && m.startSec + m.durationSec < SHOW_DURATION_SEC));
});
