import { buildThenReset, clamp01, easeInOutCubic, envelope } from './math';
import type { StoryFrameState } from './types';

/** Full 6.0-minute continuous multi-act story duration in seconds. */
export const CYCLE_SECONDS = 360;

/**
 * Start slightly into Act 1 so upon page arrival visitors immediately see:
 * - Twilight aurora ribbons being swept by the Snowman Artist
 * - Tall snow-dusted evergreens rising along both hillsides
 * - Scene I (Ice Cathedral) already shimmering faintly in the translucent sky dome above
 */
export const INITIAL_STORY_OFFSET_SEC = 11;

export function evaluateTimeline(continuousSec: number): StoryFrameState {
    const sec = ((continuousSec % CYCLE_SECONDS) + CYCLE_SECONDS) % CYCLE_SECONDS;

    // Identify active Act (1..10 across 360s)
    let act = 10;
    if (sec < 36) act = 1;
    else if (sec < 72) act = 2;
    else if (sec < 108) act = 3;
    else if (sec < 144) act = 4;
    else if (sec < 184) act = 5;
    else if (sec < 224) act = 6;
    else if (sec < 260) act = 7;
    else if (sec < 296) act = 8;
    else if (sec < 334) act = 9;

    // Gentle transition mist near end of Act 10 so loop boundary feels organic
    const cycleVisibility =
        sec < 3 ? easeInOutCubic(sec / 3) : sec > 353 ? 1 - easeInOutCubic((sec - 353) / 7) : 1;

    // Global Sky & Aurora
    const auroraBase = buildThenReset(sec, 0, 14, 348, 359);
    const auroraRunwayBoost = envelope(sec, 260, 272, 326, 338);
    const auroraIntensity = clamp01(auroraBase * 0.72 + auroraRunwayBoost * 0.45);
    const moonGlow = 0.55 + 0.45 * clamp01(buildThenReset(sec, 2, 16, 352, 360));
    const constellationAlpha = envelope(sec, 148, 168, 342, 356);

    // Lower World Construction Progression (Acts 1 -> 10)
    const forestGrow = buildThenReset(sec, 1, 18, 350, 359);
    const snowCapsProgress = buildThenReset(sec, 7, 26, 350, 359);
    const iciclesProgress = buildThenReset(sec, 22, 42, 350, 359);
    const pondIceProgress = buildThenReset(sec, 68, 92, 349, 359);
    const stoneBridgeProgress = buildThenReset(sec, 76, 102, 349, 359);

    const lanternPostsProgress = buildThenReset(sec, 36, 56, 349, 359);
    const lanternGlow = buildThenReset(sec, 42, 62, 351, 359);

    const cottageFrameProgress = buildThenReset(sec, 48, 118, 350, 359);
    const cottageWarmth = buildThenReset(sec, 108, 134, 351, 359);

    const bakeryProgress = buildThenReset(sec, 114, 140, 350, 359);
    const bakeryWarmth = buildThenReset(sec, 126, 146, 351, 359);

    const treeLightsProgress = buildThenReset(sec, 118, 142, 348, 358);
    const treeStarTopper = buildThenReset(sec, 190, 214, 349, 359);

    // Character Lifecycles
    const snowmanAlpha = buildThenReset(sec, 1, 5, 352, 359.5);
    const snowmanPaintingIntensity = clamp01(
        envelope(sec, 1, 6, 30, 42) +
            envelope(sec, 72, 78, 96, 106) * 0.85 +
            envelope(sec, 260, 268, 290, 298),
    );
    const apprenticeSnowmanProgress = buildThenReset(sec, 184, 204, 350, 359);

    const pipAlpha = buildThenReset(sec, 34, 40, 352, 359.5);
    const crumbAlpha = buildThenReset(sec, 36, 42, 352, 359.5);
    const gingerbreadBuilding = (sec >= 44 && sec <= 144) || (sec >= 224 && sec <= 246);

    const lanternFestivalActive = sec >= 224 && sec <= 262;
    const skyRunwaySignal = sec >= 262 && sec <= 298;

    // Act 5 -> 9 Crimson-Nosed Stag wandering & pausing on bridge / left ridge
    const stagAlpha = envelope(sec, 144, 152, 336, 348);
    const stagWalkProgress = sec >= 144 ? clamp01((sec - 144) / 58) : 0;

    // Act 6 -> 10 Arctic Fox sneaking across ridge & cozying beside cottage
    const foxAlpha = envelope(sec, 192, 200, 346, 356);
    const foxWalkProgress = sec >= 192 ? clamp01((sec - 192) / 36) : 0;

    // Cardinal fluttering softly across pine trees during middle & later acts
    const cardinalAlpha = clamp01(
        envelope(sec, 128, 136, 210, 224) + envelope(sec, 240, 248, 324, 338),
    );

    // Act 9 Grand Finale Sleigh Sweep (296s .. 334s = 38 seconds continuous panoramic flight)
    const sleighFlightProgress = sec >= 296 && sec <= 334 ? (sec - 296) / 38 : -1;
    const cheerReaction = envelope(sec, 298, 304, 330, 338);

    // 10 Overlapping Low-Contrast Translucent Sky Veil Scenes ("Scene Above a Scene")
    // Generous 8-second crossfades ensure there is ALWAYS a translucent upper dream-story playing above.
    const veils = {
        iceCathedral: envelope(sec, 0, 10, 32, 46),
        clockworkBelfry: envelope(sec, 34, 46, 68, 82),
        celestialShip: envelope(sec, 70, 82, 104, 118),
        nutcrackerParade: envelope(sec, 106, 118, 140, 154),
        astralStag: envelope(sec, 142, 154, 180, 194),
        whisperingWaterfall: envelope(sec, 182, 194, 220, 234),
        northPolePanorama: envelope(sec, 222, 234, 256, 270),
        flightBlueprint: envelope(sec, 258, 270, 292, 306),
        sleepingTowns: envelope(sec, 294, 306, 330, 344),
        frostMandala: clamp01(envelope(sec, 332, 344, 354, 360) + (sec < 8 ? 1 - easeInOutCubic(sec / 8) : 0)),
    };

    return {
        sec,
        continuousSec,
        act,
        cycleVisibility,
        auroraIntensity,
        auroraRunwayBoost,
        moonGlow,
        constellationAlpha,
        forestGrow,
        snowCapsProgress,
        iciclesProgress,
        treeLightsProgress,
        treeStarTopper,
        pondIceProgress,
        stoneBridgeProgress,
        lanternPostsProgress,
        lanternGlow,
        cottageFrameProgress,
        cottageWarmth,
        bakeryProgress,
        bakeryWarmth,
        snowmanAlpha,
        snowmanPaintingIntensity,
        apprenticeSnowmanProgress,
        pipAlpha,
        crumbAlpha,
        gingerbreadBuilding,
        lanternFestivalActive,
        skyRunwaySignal,
        stagAlpha,
        stagWalkProgress,
        foxAlpha,
        foxWalkProgress,
        cardinalAlpha,
        sleighFlightProgress,
        cheerReaction,
        veils,
    };
}
