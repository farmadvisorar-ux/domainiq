'use client';

import React, { useEffect, useState, useRef } from 'react';

interface FallingSnow {
    id: number;
    char: string;
    left: number;
    topOffset: number;
    size: number;
    duration: number;
    delay: number;
    swayDuration: number;
    opacity: number;
    animationType: 'fallFromLeftTree' | 'fallFromRightTree' | 'centerFall';
}

interface CursorSpark {
    id: number;
    x: number;
    y: number;
    char: string;
    size: number;
}

const HOLIDAY_MESSAGES = [
    'HO HO HO! MERRY VALUATIONS! 🎅',
    'FROSTY APPROVED LIQUIDITY! ⛄',
    'RUDOLPH GUIDES 7-FIGURE EXITS! 🦌',
    'GINGERBREAD-SWEET MULTIPLES! 🍪',
    'NORTH POLE MARKET COMPS! 🎄',
    'CRISP WINTER EQUITY! ❄️',
    'SLEIGH BELLS & ZERO PAYWALLS! 🔔',
    'UNWRAPPING PREMIUM .COM DEALS! 🎁',
];

const TREE_SHAKE_MESSAGES = [
    '❄️ BRRR! Snow showers shaken off the Pine Tree! 🎄',
    '⭐ JINGLE! Twinkling Pine branches drop fresh frost! ❄️',
    '🎄 NORTH POLE GUST! Fresh powder drifts down! 🌨️',
];

const SNOW_CHARS = ['❄️', '❅', '❆', '🌨️', '❄️', '❅', '✨', '❄️'];
const CURSOR_WINTER_SPARKS = ['❄️', '✨', '❅', '⭐', '⛄', '🦌', '🍪', '🎁'];
const FAIRY_BULB_COLORS = ['#ef4444', '#22c55e', '#facc15', '#38bdf8', '#f43f5e', '#a855f7'];

function SnowmanSvg({ className = 'w-14 h-16' }: { className?: string }) {
    return (
        <svg viewBox="0 0 80 96" className={className} aria-hidden="true">
            <defs>
                <radialGradient id="snowGrad" cx="35%" cy="30%" r="70%">
                    <stop offset="0%" stopColor="#ffffff" />
                    <stop offset="70%" stopColor="#e0f2fe" />
                    <stop offset="100%" stopColor="#bae6fd" />
                </radialGradient>
            </defs>
            {/* Top Hat */}
            <rect x="24" y="4" width="32" height="15" rx="3" fill="#0f172a" stroke="#38bdf8" strokeWidth="1" />
            <rect x="24" y="15" width="32" height="4" fill="#dc2626" />
            <rect x="17" y="18" width="46" height="5" rx="2.5" fill="#0f172a" />
            {/* Stick Arms */}
            <path d="M 22 52 L 5 41 M 9 43 L 6 36" stroke="#78350f" strokeWidth="3" strokeLinecap="round" />
            <path d="M 58 52 L 75 41 M 71 43 L 74 36" stroke="#78350f" strokeWidth="3" strokeLinecap="round" />
            {/* Lower Body */}
            <circle cx="40" cy="74" r="20" fill="url(#snowGrad)" />
            {/* Middle Torso */}
            <circle cx="40" cy="49" r="15" fill="url(#snowGrad)" />
            {/* Head */}
            <circle cx="40" cy="30" r="12" fill="url(#snowGrad)" />
            {/* Cozy Red Scarf */}
            <rect x="27" y="38" width="26" height="5.5" rx="2.5" fill="#ef4444" />
            <path d="M 44 41 L 51 54 L 45 55 L 40 42 Z" fill="#dc2626" />
            {/* Face: Coal Eyes, Carrot Nose, Coal Smile */}
            <circle cx="35.5" cy="27.5" r="1.7" fill="#0f172a" />
            <circle cx="44.5" cy="27.5" r="1.7" fill="#0f172a" />
            <polygon points="40,29.5 52,32 40,33.5" fill="#f97316" />
            <circle cx="35.5" cy="34.5" r="1.1" fill="#0f172a" />
            <circle cx="38.5" cy="35.7" r="1.1" fill="#0f172a" />
            <circle cx="41.5" cy="35.7" r="1.1" fill="#0f172a" />
            <circle cx="44.5" cy="34.5" r="1.1" fill="#0f172a" />
            {/* Coal Buttons */}
            <circle cx="40" cy="48" r="1.8" fill="#0f172a" />
            <circle cx="40" cy="54" r="1.8" fill="#0f172a" />
            <circle cx="40" cy="70" r="2" fill="#0f172a" />
        </svg>
    );
}

function GingerbreadSvg({ className = 'w-12 h-14' }: { className?: string }) {
    return (
        <svg viewBox="0 0 80 92" className={className} aria-hidden="true">
            {/* Cookie Base Shape */}
            <circle cx="40" cy="22" r="14" fill="#b45309" stroke="#fcd34d" strokeWidth="1.5" />
            <rect x="25" y="32" width="30" height="32" rx="12" fill="#b45309" stroke="#fcd34d" strokeWidth="1.5" />
            {/* Arms */}
            <rect x="8" y="34" width="24" height="11" rx="5.5" fill="#b45309" stroke="#fcd34d" strokeWidth="1.2" />
            <rect x="48" y="34" width="24" height="11" rx="5.5" fill="#b45309" stroke="#fcd34d" strokeWidth="1.2" />
            {/* Legs */}
            <rect x="25" y="56" width="12" height="28" rx="6" fill="#b45309" stroke="#fcd34d" strokeWidth="1.2" />
            <rect x="43" y="56" width="12" height="28" rx="6" fill="#b45309" stroke="#fcd34d" strokeWidth="1.2" />
            {/* White Icing Cuffs */}
            <path d="M 12 36 Q 14 40 12 43" stroke="#ffffff" strokeWidth="2.5" fill="none" strokeLinecap="round" />
            <path d="M 68 36 Q 66 40 68 43" stroke="#ffffff" strokeWidth="2.5" fill="none" strokeLinecap="round" />
            <path d="M 27 77 Q 31 74 35 77" stroke="#ffffff" strokeWidth="2.5" fill="none" strokeLinecap="round" />
            <path d="M 45 77 Q 49 74 53 77" stroke="#ffffff" strokeWidth="2.5" fill="none" strokeLinecap="round" />
            {/* Icing Eyes & Happy Smile */}
            <circle cx="35" cy="19" r="2.1" fill="#ffffff" />
            <circle cx="45" cy="19" r="2.1" fill="#ffffff" />
            <path d="M 34 25 Q 40 31 46 25" stroke="#ffffff" strokeWidth="2.3" fill="none" strokeLinecap="round" />
            {/* Red Icing Bowtie */}
            <polygon points="33,34 40,37 33,40" fill="#ef4444" />
            <polygon points="47,34 40,37 47,40" fill="#ef4444" />
            <circle cx="40" cy="37" r="2.2" fill="#fde047" />
            {/* Gumdrop Buttons */}
            <circle cx="40" cy="46" r="2.8" fill="#22c55e" />
            <circle cx="40" cy="55" r="2.8" fill="#ef4444" />
        </svg>
    );
}

function ReindeerSvg({ className = 'w-16 h-14' }: { className?: string }) {
    return (
        <svg viewBox="0 0 96 84" className={className} aria-hidden="true">
            {/* Antlers */}
            <path d="M 62 22 L 58 6 M 60 14 L 52 10 M 68 22 L 74 5 M 71 13 L 80 10" stroke="#fde68a" strokeWidth="2.8" strokeLinecap="round" fill="none" />
            {/* Legs */}
            <rect x="24" y="54" width="6" height="22" rx="3" fill="#78350f" />
            <rect x="35" y="56" width="6" height="20" rx="3" fill="#92400e" />
            <rect x="52" y="54" width="6" height="22" rx="3" fill="#78350f" />
            <rect x="61" y="56" width="6" height="20" rx="3" fill="#92400e" />
            {/* Body & Tail */}
            <ellipse cx="44" cy="46" rx="23" ry="14" fill="#92400e" />
            <ellipse cx="20" cy="40" rx="5" ry="3.5" fill="#fef3c7" />
            {/* Neck & Head */}
            <path d="M 55 44 L 63 26 L 73 30 L 65 48 Z" fill="#92400e" />
            <ellipse cx="71" cy="28" rx="12" ry="9" fill="#b45309" />
            {/* Cozy Collar + Bell */}
            <path d="M 57 38 Q 64 42 68 38" stroke="#dc2626" strokeWidth="4.5" strokeLinecap="round" fill="none" />
            <circle cx="66" cy="43" r="3" fill="#facc15" />
            {/* Ear & Eye */}
            <ellipse cx="59" cy="23" rx="4.5" ry="2.5" transform="rotate(-25 59 23)" fill="#78350f" />
            <circle cx="71" cy="25" r="2" fill="#0f172a" />
            <circle cx="71.6" cy="24.4" r="0.7" fill="#ffffff" />
            {/* Rudolph Glowing Red Nose */}
            <circle cx="83" cy="28" r="4.2" fill="#ef4444" />
            <circle cx="82" cy="27" r="1.4" fill="#fca5a5" />
        </svg>
    );
}

export default function WinterEffects() {
    const [mounted, setMounted] = useState(false);
    const [enabled, setEnabled] = useState(true);
    const [soundBursts, setSoundBursts] = useState<{ id: number; text: string; x: number; y: number }[]>([]);
    const [fallingSnow, setFallingSnow] = useState<FallingSnow[]>([]);
    const [flurrySnow, setFlurrySnow] = useState<FallingSnow[]>([]);
    const [isFlurryActive, setIsFlurryActive] = useState(false);
    const [cursorSparks, setCursorSparks] = useState<CursorSpark[]>([]);
    const [snowmanPeeking, setSnowmanPeeking] = useState(false);
    const [santaFlightKey, setSantaFlightKey] = useState(1);
    const [shakingLeftTree, setShakingLeftTree] = useState(false);
    const [shakingRightTree, setShakingRightTree] = useState(false);
    const lastSparkTime = useRef(0);

    useEffect(() => {
        setMounted(true);
        try {
            const saved = localStorage.getItem('domainvoodoo_winter_enabled');
            if (saved !== null) {
                setEnabled(saved === 'true');
            }
        } catch {
            // ignore
        }

        const initialSnow: FallingSnow[] = [
            { id: 1, char: '❄️', left: 8, topOffset: 95, size: 22, duration: 14, delay: 0, swayDuration: 3.8, opacity: 0.9, animationType: 'fallFromLeftTree' },
            { id: 2, char: '❅', left: 16, topOffset: 112, size: 18, duration: 17, delay: 2, swayDuration: 4.4, opacity: 0.85, animationType: 'fallFromLeftTree' },
            { id: 3, char: '❆', left: 13, topOffset: 130, size: 24, duration: 15, delay: 4.5, swayDuration: 3.6, opacity: 0.92, animationType: 'fallFromLeftTree' },
            { id: 4, char: '❄️', left: 84, topOffset: 96, size: 22, duration: 15, delay: 1.5, swayDuration: 4.1, opacity: 0.9, animationType: 'fallFromRightTree' },
            { id: 5, char: '❅', left: 89, topOffset: 118, size: 26, duration: 13.5, delay: 3.8, swayDuration: 3.5, opacity: 0.92, animationType: 'fallFromRightTree' },
            { id: 6, char: '✨', left: 79, topOffset: 128, size: 18, duration: 18, delay: 6, swayDuration: 4.7, opacity: 0.8, animationType: 'fallFromRightTree' },
            { id: 7, char: '❄️', left: 32, topOffset: 90, size: 20, duration: 16, delay: 1, swayDuration: 4.0, opacity: 0.85, animationType: 'centerFall' },
            { id: 8, char: '❆', left: 48, topOffset: 90, size: 22, duration: 19, delay: 4, swayDuration: 5.0, opacity: 0.82, animationType: 'centerFall' },
            { id: 9, char: '❅', left: 64, topOffset: 90, size: 18, duration: 15, delay: 2.5, swayDuration: 4.2, opacity: 0.78, animationType: 'centerFall' },
            { id: 10, char: '❄️', left: 74, topOffset: 90, size: 24, duration: 14, delay: 6.5, swayDuration: 3.7, opacity: 0.88, animationType: 'centerFall' },
            { id: 11, char: '🌨️', left: 56, topOffset: 90, size: 20, duration: 21, delay: 8.5, swayDuration: 5.2, opacity: 0.75, animationType: 'centerFall' },
            { id: 12, char: '❄️', left: 22, topOffset: 90, size: 17, duration: 18, delay: 5.2, swayDuration: 4.5, opacity: 0.8, animationType: 'centerFall' },
        ];
        setFallingSnow(initialSnow);

        // Snowman peek-a-boo interval every 11s
        setSnowmanPeeking(true);
        const initialHide = setTimeout(() => setSnowmanPeeking(false), 4500);
        const peekInterval = setInterval(() => {
            setSnowmanPeeking(true);
            setTimeout(() => setSnowmanPeeking(false), 4800);
        }, 11500);

        // Automatic blizzard flurry every 36s for 15s
        const flurryInterval = setInterval(() => {
            triggerFlurryCycle();
        }, 36000);

        return () => {
            clearTimeout(initialHide);
            clearInterval(peekInterval);
            clearInterval(flurryInterval);
        };
    }, []);

    const triggerFlurryCycle = () => {
        setIsFlurryActive(true);
        const flurryItems: FallingSnow[] = Array.from({ length: 22 }, (_, idx) => ({
            id: 300 + idx + Math.random(),
            char: SNOW_CHARS[idx % SNOW_CHARS.length] || '❄️',
            left: Math.min(97, Math.round(idx * 4.4 + Math.random() * 3)),
            topOffset: 92,
            size: Math.floor(Math.random() * 14) + 15,
            duration: Math.floor(Math.random() * 5) + 9,
            delay: Number((Math.random() * 3.5).toFixed(1)),
            swayDuration: Number((Math.random() * 2 + 2.8).toFixed(1)),
            opacity: Number((Math.random() * 0.25 + 0.72).toFixed(2)),
            animationType: 'centerFall',
        }));
        setFlurrySnow(flurryItems);

        setTimeout(() => {
            setIsFlurryActive(false);
            setFlurrySnow([]);
        }, 15000);
    };

    // Winter Cursor Sparkle Trail
    useEffect(() => {
        if (!enabled) return;
        const handleMouseMove = (e: MouseEvent) => {
            const now = Date.now();
            if (now - lastSparkTime.current < 90) return;
            lastSparkTime.current = now;

            const char = CURSOR_WINTER_SPARKS[Math.floor(Math.random() * CURSOR_WINTER_SPARKS.length)] || '❄️';
            const sparkId = now + Math.random();
            setCursorSparks((prev) => [
                ...prev.slice(-14),
                { id: sparkId, x: e.clientX, y: e.clientY, char, size: Math.floor(Math.random() * 7) + 15 },
            ]);
            setTimeout(() => {
                setCursorSparks((prev) => prev.filter((s) => s.id !== sparkId));
            }, 800);
        };

        window.addEventListener('mousemove', handleMouseMove, { passive: true });
        return () => window.removeEventListener('mousemove', handleMouseMove);
    }, [enabled]);

    const toggleTheme = () => {
        const next = !enabled;
        setEnabled(next);
        try {
            localStorage.setItem('domainvoodoo_winter_enabled', String(next));
        } catch {
            // ignore
        }
    };

    const triggerBurst = (e: React.MouseEvent, textOverride?: string) => {
        e.stopPropagation();
        const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
        const x = rect.left + rect.width / 2;
        const y = rect.top;
        const text = textOverride || HOLIDAY_MESSAGES[Math.floor(Math.random() * HOLIDAY_MESSAGES.length)]!;
        const burstId = Date.now() + Math.random();
        setSoundBursts((prev) => [...prev, { id: burstId, text, x, y }]);
        setTimeout(() => {
            setSoundBursts((prev) => prev.filter((b) => b.id !== burstId));
        }, 1800);
    };

    const shakeTree = (side: 'left' | 'right', e: React.MouseEvent) => {
        e.stopPropagation();
        if (side === 'left') {
            setShakingLeftTree(true);
            setTimeout(() => setShakingLeftTree(false), 900);
        } else {
            setShakingRightTree(true);
            setTimeout(() => setShakingRightTree(false), 900);
        }

        const msg = TREE_SHAKE_MESSAGES[Math.floor(Math.random() * TREE_SHAKE_MESSAGES.length)]!;
        triggerBurst(e, msg);

        const freshPowder: FallingSnow[] = Array.from({ length: 6 }, (_, i) => ({
            id: Date.now() + i + Math.random(),
            char: SNOW_CHARS[Math.floor(Math.random() * SNOW_CHARS.length)] || '❄️',
            left: side === 'left' ? 10 + i * 3 : 78 + i * 3,
            topOffset: 115 + i * 14,
            size: Math.floor(Math.random() * 8) + 20,
            duration: Math.floor(Math.random() * 4) + 10,
            delay: Number((i * 0.25).toFixed(1)),
            swayDuration: 3.4,
            opacity: 0.95,
            animationType: side === 'left' ? 'fallFromLeftTree' : 'fallFromRightTree',
        }));

        setFallingSnow((prev) => [...prev, ...freshPowder]);
        setTimeout(() => {
            setFallingSnow((prev) => prev.filter((item) => !freshPowder.some((f) => f.id === item.id)));
        }, 14000);
    };

    const summonSantaSleigh = () => {
        setSantaFlightKey((k) => k + 1);
        const burstId = Date.now() + Math.random();
        setSoundBursts((prev) => [
            ...prev,
            { id: burstId, text: '🎅 SANTA & REINDEER SLEIGH LAUNCHED! 🦌🛷', x: window.innerWidth / 2, y: 165 },
        ]);
        setTimeout(() => {
            setSoundBursts((prev) => prev.filter((b) => b.id !== burstId));
        }, 2100);
    };

    const triggerManualBlizzard = () => {
        triggerFlurryCycle();
        const burstId = Date.now() + Math.random();
        setSoundBursts((prev) => [
            ...prev,
            { id: burstId, text: '❄️ NORTH POLE BLIZZARD ACTIVATED! 🌨️', x: window.innerWidth / 2, y: 165 },
        ]);
        setTimeout(() => {
            setSoundBursts((prev) => prev.filter((b) => b.id !== burstId));
        }, 2100);
    };

    if (!mounted) return null;

    return (
        <>
            {enabled && (
                <div
                    aria-hidden="true"
                    className="fixed inset-0 pointer-events-none z-30 overflow-hidden select-none"
                >
                    {/* Aurora Borealis & Crisp Winter Frost Ambient Glow */}
                    <div
                        className="absolute top-20 left-1/4 w-[640px] h-[300px] bg-gradient-to-br from-sky-500/14 via-cyan-400/10 to-emerald-500/10 blur-[140px] pointer-events-none rounded-full"
                        style={{ animation: 'auroraShift 10s ease-in-out infinite' }}
                    />
                    <div
                        className="absolute top-1/3 -right-28 w-[480px] h-[380px] bg-gradient-to-br from-indigo-500/12 via-sky-500/10 to-emerald-600/8 blur-[150px] pointer-events-none rounded-full"
                        style={{ animation: 'winterFrostPulse 6s ease-in-out infinite' }}
                    />

                    {/* Extra Frost Horizon Glow During Blizzard */}
                    {isFlurryActive && (
                        <div
                            className="absolute top-20 inset-x-0 h-44 bg-gradient-to-b from-sky-300/20 via-cyan-300/10 to-transparent blur-2xl pointer-events-none"
                            style={{ animation: 'winterFrostPulse 3s ease-in-out infinite' }}
                        />
                    )}

                    {/* Blizzard Notification Pill */}
                    {isFlurryActive && (
                        <div className="fixed top-28 left-1/2 -translate-x-1/2 pointer-events-auto z-40 animate-bounce">
                            <div className="px-3.5 py-1 rounded-full bg-slate-900/95 border border-sky-400/60 shadow-lg shadow-sky-500/30 text-sky-200 text-xs font-mono font-bold flex items-center gap-1.5 backdrop-blur-md">
                                <span>❄️</span>
                                <span>North Pole Blizzard Active</span>
                                <span>🌨️</span>
                            </div>
                        </div>
                    )}

                    {/* ----------------- FLYING SANTA & REINDEER SLEIGH ACROSS SKY ----------------- */}
                    <div
                        key={santaFlightKey}
                        className="fixed top-24 left-0 pointer-events-auto cursor-pointer z-30 flex items-center gap-1.5"
                        style={{
                            animation: 'santaFlyAcross 19s linear infinite',
                        }}
                        onClick={(e) => triggerBurst(e, 'HO HO HO! MERRY VALUATIONS! 🎅🛷')}
                        title="Click Santa's Sleigh & Reindeer! 🎅"
                    >
                        <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-900/65 border border-red-500/40 shadow-lg shadow-sky-500/25 backdrop-blur-sm">
                            <span className="text-2xl sm:text-3xl filter drop-shadow-[0_0_10px_rgba(248,113,113,0.9)]">🎅</span>
                            <span className="text-xl sm:text-2xl">🛷</span>
                            <span className="text-xs sm:text-sm text-amber-300 animate-pulse">✨</span>
                            <span className="text-xl sm:text-2xl filter drop-shadow-[0_0_8px_rgba(250,204,21,0.8)]" style={{ animation: 'characterBounce 0.45s ease-in-out infinite' }}>
                                🦌
                            </span>
                            <span className="text-xl sm:text-2xl filter drop-shadow-[0_0_10px_rgba(239,68,68,0.95)]" style={{ animation: 'characterBounce 0.45s ease-in-out infinite 0.15s' }}>
                                🦌
                            </span>
                            <span className="inline-block h-2 w-2 rounded-full bg-red-500 animate-ping shadow-[0_0_8px_#ef4444]" />
                        </div>
                    </div>

                    {/* ----------------- LEFT SNOW-CAPPED PINE TREE ----------------- */}
                    <div
                        className={`fixed top-24 -left-6 sm:left-1 md:left-4 w-32 sm:w-44 md:w-56 h-72 sm:h-84 pointer-events-auto cursor-pointer z-30 transition-transform duration-300 origin-bottom-left ${
                            shakingLeftTree ? 'animate-[treeShake_0.8s_ease-in-out]' : ''
                        }`}
                        style={{ animation: shakingLeftTree ? undefined : 'treeSwayLeft 6.5s ease-in-out infinite' }}
                        onClick={(e) => shakeTree('left', e)}
                        title="Click the Snow-Capped Pine Tree to shake fresh snow loose! 🎄"
                    >
                        <svg viewBox="0 0 200 300" className="w-full h-full filter drop-shadow-[0_4px_18px_rgba(56,189,248,0.28)]">
                            <defs>
                                <linearGradient id="pineLeft" x1="0%" y1="0%" x2="100%" y2="100%">
                                    <stop offset="0%" stopColor="#10b981" />
                                    <stop offset="60%" stopColor="#047857" />
                                    <stop offset="100%" stopColor="#064e3b" />
                                </linearGradient>
                            </defs>
                            {/* Trunk */}
                            <rect x="86" y="230" width="28" height="65" rx="4" fill="#5c2b0c" />
                            {/* Tiered Pine Boughs */}
                            <polygon points="100,130 22,240 178,240" fill="url(#pineLeft)" />
                            <polygon points="100,82 36,182 164,182" fill="url(#pineLeft)" />
                            <polygon points="100,36 54,118 146,118" fill="url(#pineLeft)" />
                            {/* Snow Caps on Boughs */}
                            <path d="M 100 36 L 68 94 Q 84 103 100 92 Q 116 103 132 94 Z" fill="#f0f9ff" opacity="0.95" />
                            <path d="M 60 144 Q 80 156 100 145 Q 120 156 140 144 L 154 166 Q 127 175 100 163 Q 73 175 46 166 Z" fill="#e0f2fe" opacity="0.92" />
                            <path d="M 42 212 Q 70 225 100 214 Q 130 225 158 212 L 172 232 Q 136 241 100 230 Q 64 241 28 232 Z" fill="#e0f2fe" opacity="0.9" />
                            {/* Golden Tree Topper Star */}
                            <text x="86" y="34" fontSize="26">⭐</text>
                            {/* Twinkling Ornament Lights */}
                            {FAIRY_BULB_COLORS.map((color, idx) => {
                                const coords = [
                                    [86, 86],
                                    [114, 96],
                                    [74, 140],
                                    [124, 148],
                                    [62, 198],
                                    [134, 204],
                                ];
                                const [cx, cy] = coords[idx]!;
                                return (
                                    <circle
                                        key={idx}
                                        cx={cx}
                                        cy={cy}
                                        r="5.5"
                                        fill={color}
                                        style={{ animation: `twinkleLight ${1.4 + idx * 0.25}s ease-in-out infinite` }}
                                    />
                                );
                            })}
                        </svg>
                        {/* Frosty Ornament Accents */}
                        <span className="absolute top-28 right-4 text-base animate-pulse">🔔</span>
                    </div>

                    {/* ----------------- RIGHT SNOW-CAPPED PINE TREE ----------------- */}
                    <div
                        className={`fixed top-24 -right-6 sm:right-1 md:right-4 w-32 sm:w-44 md:w-56 h-72 sm:h-84 pointer-events-auto cursor-pointer z-30 transition-transform duration-300 origin-bottom-right ${
                            shakingRightTree ? 'animate-[treeShake_0.8s_ease-in-out]' : ''
                        }`}
                        style={{ animation: shakingRightTree ? undefined : 'treeSwayRight 6.8s ease-in-out infinite' }}
                        onClick={(e) => shakeTree('right', e)}
                        title="Click the Holiday Pine Tree to shake fresh snow loose! 🎄"
                    >
                        <svg viewBox="0 0 200 300" className="w-full h-full filter drop-shadow-[0_4px_18px_rgba(16,185,129,0.28)]">
                            <defs>
                                <linearGradient id="pineRight" x1="0%" y1="0%" x2="100%" y2="100%">
                                    <stop offset="0%" stopColor="#14b8a6" />
                                    <stop offset="60%" stopColor="#047857" />
                                    <stop offset="100%" stopColor="#064e3b" />
                                </linearGradient>
                            </defs>
                            <rect x="86" y="230" width="28" height="65" rx="4" fill="#5c2b0c" />
                            <polygon points="100,130 22,240 178,240" fill="url(#pineRight)" />
                            <polygon points="100,82 36,182 164,182" fill="url(#pineRight)" />
                            <polygon points="100,36 54,118 146,118" fill="url(#pineRight)" />
                            <path d="M 100 36 L 68 94 Q 84 103 100 92 Q 116 103 132 94 Z" fill="#f0f9ff" opacity="0.95" />
                            <path d="M 60 144 Q 80 156 100 145 Q 120 156 140 144 L 154 166 Q 127 175 100 163 Q 73 175 46 166 Z" fill="#e0f2fe" opacity="0.92" />
                            <path d="M 42 212 Q 70 225 100 214 Q 130 225 158 212 L 172 232 Q 136 241 100 230 Q 64 241 28 232 Z" fill="#e0f2fe" opacity="0.9" />
                            <text x="86" y="34" fontSize="26">⭐</text>
                            {FAIRY_BULB_COLORS.map((color, idx) => {
                                const coords = [
                                    [110, 88],
                                    [86, 98],
                                    [120, 142],
                                    [74, 152],
                                    [136, 200],
                                    [62, 206],
                                ];
                                const [cx, cy] = coords[idx]!;
                                return (
                                    <circle
                                        key={idx}
                                        cx={cx}
                                        cy={cy}
                                        r="5.5"
                                        fill={color}
                                        style={{ animation: `twinkleLight ${1.5 + idx * 0.25}s ease-in-out infinite` }}
                                    />
                                );
                            })}
                        </svg>
                        <span className="absolute top-28 left-4 text-base animate-pulse">🎁</span>
                    </div>

                    {/* ----------------- NORTH POLE WORKSHOP CRATE (TOP-RIGHT BELOW HEADER) ----------------- */}
                    <div
                        className="fixed top-28 right-4 sm:right-10 pointer-events-auto cursor-pointer hover:scale-110 transition-transform"
                        style={{
                            animation: 'winterGlowPulse 4.5s ease-in-out infinite',
                            zIndex: 35,
                        }}
                        onClick={(e) => triggerBurst(e, '🎁 SPECIAL GIFT: UNLIMITED FREE COMPS! 🍬')}
                        title="Click North Pole Workshop Crate! 🎁"
                    >
                        <div className="relative flex items-center gap-1.5 px-2.5 py-1.5 rounded-2xl bg-slate-900/90 border border-sky-400/50 shadow-xl shadow-sky-950/50 backdrop-blur-md">
                            <span className="text-xl sm:text-2xl filter drop-shadow-[0_0_8px_rgba(248,113,113,0.85)]">🎁</span>
                            <span className="text-lg sm:text-xl">🍪</span>
                            <span className="text-[11px] font-mono font-bold text-sky-200 hidden sm:inline">
                                North Pole Mode
                            </span>
                        </div>
                    </div>

                    {/* ----------------- CONTINUOUS FALLING SNOWFLAKES ----------------- */}
                    {fallingSnow.map((snow) => {
                        let anim = `snowFall ${snow.duration}s infinite linear, snowDrift ${snow.swayDuration}s infinite ease-in-out alternate`;
                        if (snow.animationType === 'fallFromLeftTree') {
                            anim = `snowDriftFromLeftTree ${snow.duration}s infinite ease-in-out`;
                        } else if (snow.animationType === 'fallFromRightTree') {
                            anim = `snowDriftFromRightTree ${snow.duration}s infinite ease-in-out`;
                        }

                        return (
                            <div
                                key={snow.id}
                                className="absolute pointer-events-auto cursor-pointer"
                                style={{
                                    left: `${snow.left}%`,
                                    top: `${snow.topOffset}px`,
                                    fontSize: `${snow.size}px`,
                                    opacity: snow.opacity,
                                    animation: anim,
                                    animationDelay: `${snow.delay}s`,
                                    filter: 'drop-shadow(0 0 8px rgba(186, 230, 253, 0.9))',
                                    zIndex: 35,
                                }}
                                onClick={(e) => triggerBurst(e, `${snow.char} Crisp Winter Flake!`)}
                                title="Catch a snowflake! ❄️"
                            >
                                <span className="inline-block hover:scale-125 transition-transform duration-200">
                                    {snow.char}
                                </span>
                            </div>
                        );
                    })}

                    {/* ----------------- EXTRA BLIZZARD SNOW PARTICLES ----------------- */}
                    {isFlurryActive &&
                        flurrySnow.map((snow) => (
                            <div
                                key={snow.id}
                                className="absolute pointer-events-auto cursor-pointer"
                                style={{
                                    left: `${snow.left}%`,
                                    top: `${snow.topOffset}px`,
                                    fontSize: `${snow.size}px`,
                                    opacity: snow.opacity,
                                    animation: `snowFall ${snow.duration}s linear infinite, snowDrift ${snow.swayDuration}s ease-in-out infinite alternate`,
                                    animationDelay: `${snow.delay}s`,
                                    filter: 'drop-shadow(0 0 10px rgba(224, 242, 254, 0.95))',
                                    zIndex: 36,
                                }}
                                onClick={(e) => triggerBurst(e, `${snow.char} Blizzard Burst! 🌨️`)}
                                title="Catch the blizzard flake! ❄️"
                            >
                                <span className="inline-block hover:scale-125 transition-transform duration-200">
                                    {snow.char}
                                </span>
                            </div>
                        ))}

                    {/* ----------------- PEEK-A-BOO FROSTY SNOWMAN MASCOT (BOTTOM-LEFT) ----------------- */}
                    <div
                        className={`fixed bottom-0 left-4 sm:left-12 pointer-events-auto cursor-pointer transition-transform duration-700 ease-out ${
                            snowmanPeeking ? 'translate-y-0' : 'translate-y-[76%]'
                        }`}
                        style={{ zIndex: 35 }}
                        onClick={(e) => triggerBurst(e, 'FROSTY APPROVED LIQUIDITY! ⛄')}
                        title="Frosty the Snowman peeks out! Click to say hi!"
                    >
                        <div className="relative flex flex-col items-center group">
                            <div className="mb-1 px-2.5 py-0.5 rounded-xl bg-slate-900/95 border border-sky-400/60 text-sky-200 text-[11px] font-black font-mono shadow-lg shadow-sky-950/60 flex items-center gap-1 animate-bounce">
                                <span>⛄</span>
                                <span>Frosty Comps!</span>
                            </div>
                            <SnowmanSvg className="w-16 h-20 sm:w-20 sm:h-24 filter drop-shadow-[0_0_14px_rgba(186,230,253,0.8)] group-hover:scale-110 transition-transform" />
                        </div>
                    </div>

                    {/* ----------------- RIGHT EDGE GINGERBREAD MAN MASCOT ----------------- */}
                    <div
                        className="fixed bottom-24 -right-1 sm:right-2 pointer-events-auto cursor-pointer hover:scale-115 transition-transform"
                        style={{
                            animation: 'holidayBob 3.6s ease-in-out infinite',
                            zIndex: 34,
                        }}
                        onClick={(e) => triggerBurst(e, 'RUN, RUN AS FAST AS YOU CAN! 🍪')}
                        title="Click the Holiday Gingerbread Man! 🍪"
                    >
                        <div className="relative flex items-center gap-1.5 px-2.5 py-1.5 rounded-l-2xl bg-slate-900/90 border-l border-y border-amber-500/50 shadow-xl shadow-amber-950/40 backdrop-blur-md">
                            <GingerbreadSvg className="w-9 h-11 sm:w-11 sm:h-12 filter drop-shadow-[0_0_10px_rgba(245,158,11,0.7)]" />
                            <span className="text-[10px] font-mono font-black text-amber-300 hidden sm:inline pr-1">
                                Sweet Deals!
                            </span>
                        </div>
                    </div>

                    {/* ----------------- WINTER HOLIDAY PARADE (REINDEER + GINGERBREAD + MINI SNOWMAN) ----------------- */}
                    {/* 1. Trotting Rudolph Reindeer (Left to Right) */}
                    <div
                        className="fixed bottom-3 left-0 pointer-events-auto cursor-pointer"
                        style={{
                            animation: 'paradeLeftToRight 17s linear infinite',
                            animationDelay: '1s',
                            zIndex: 32,
                        }}
                        onClick={(e) => triggerBurst(e, 'RUDOLPH LEADS THE PORTFOLIO! 🦌🔴')}
                        title="Click Rudolph the Red-Nosed Reindeer! 🦌"
                    >
                        <div
                            className="hover:scale-125 transition-transform"
                            style={{ animation: 'characterBounce 0.4s ease-in-out infinite' }}
                        >
                            <ReindeerSvg className="w-16 h-14 sm:w-20 sm:h-16 filter drop-shadow-[0_0_12px_rgba(239,68,68,0.6)]" />
                        </div>
                    </div>

                    {/* 2. Chasing Gingerbread Man Following Reindeer (Left to Right) */}
                    <div
                        className="fixed bottom-3 left-0 pointer-events-auto cursor-pointer"
                        style={{
                            animation: 'paradeLeftToRight 17s linear infinite',
                            animationDelay: '3.2s',
                            zIndex: 32,
                        }}
                        onClick={(e) => triggerBurst(e, 'GINGERBREAD SPRINT! 🍪')}
                        title="Catch the running Gingerbread Man! 🍪"
                    >
                        <div
                            className="hover:scale-125 transition-transform"
                            style={{ animation: 'characterBounce 0.32s ease-in-out infinite' }}
                        >
                            <GingerbreadSvg className="w-10 h-12 sm:w-12 sm:h-14 filter drop-shadow-[0_0_10px_rgba(251,191,36,0.7)]" />
                        </div>
                    </div>

                    {/* 3. Opposite Bounding Reindeer & Snowman Duo (Right to Left) */}
                    <div
                        className="fixed bottom-12 left-0 pointer-events-auto cursor-pointer"
                        style={{
                            animation: 'paradeRightToLeft 21s linear infinite',
                            animationDelay: '8.5s',
                            zIndex: 31,
                        }}
                        onClick={(e) => triggerBurst(e, 'DASHER & FROSTY MARKET WATCH! 🦌⛄')}
                        title="Click the Holiday Reindeer! 🦌"
                    >
                        <span
                            className="inline-block text-3xl sm:text-4xl filter drop-shadow-[0_0_10px_rgba(186,230,253,0.8)] hover:scale-125 transition-transform"
                            style={{ animation: 'characterBounce 0.36s ease-in-out infinite' }}
                        >
                            🦌
                        </span>
                    </div>

                    {/* ----------------- ICY SNOWBANK GROUND DRIFT & BOTTOM-CENTER PILL ----------------- */}
                    <div className="fixed bottom-0 inset-x-0 h-5 bg-gradient-to-t from-sky-100/15 via-sky-300/5 to-transparent pointer-events-none" />
                    <div className="fixed bottom-2 left-1/2 -translate-x-1/2 pointer-events-auto hidden md:flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-slate-950/85 border border-sky-500/35 shadow-lg shadow-sky-950/30 backdrop-blur-md z-30">
                        <span className="text-sm">🎅</span>
                        <span className="text-xs font-mono text-sky-300 font-medium">Winter Wonderland</span>
                        <span className="text-sm">⛄</span>
                        <span className="text-sm">🦌</span>
                        <span className="text-sm">🍪</span>
                        <span className="text-xs font-mono text-emerald-300/90">CVM-4 Holiday Engine</span>
                        <span className="text-sm">❄️</span>
                    </div>
                </div>
            )}

            {/* ----------------- WINTER CURSOR TRAIL ----------------- */}
            {cursorSparks.map((spark) => (
                <div
                    key={spark.id}
                    className="fixed pointer-events-none z-50 select-none"
                    style={{
                        left: `${spark.x}px`,
                        top: `${spark.y}px`,
                        fontSize: `${spark.size}px`,
                        animation: 'sparkFade 0.75s ease-out forwards',
                        filter: 'drop-shadow(0 0 6px rgba(125, 211, 252, 0.95))',
                    }}
                >
                    {spark.char}
                </div>
            ))}

            {/* ----------------- HOLIDAY SOUNDBURST POPUPS ----------------- */}
            {soundBursts.map((burst) => (
                <div
                    key={burst.id}
                    className="fixed z-50 pointer-events-none animate-holiday-pop flex flex-col items-center select-none"
                    style={{ left: `${burst.x}px`, top: `${burst.y}px`, transform: 'translate(-50%, -100%)' }}
                >
                    <div className="px-4 py-2 rounded-2xl bg-slate-900/95 border-2 border-sky-400 text-sky-200 font-black text-sm sm:text-base shadow-2xl shadow-sky-500/50 backdrop-blur-md flex items-center gap-2 animate-bounce">
                        <span className="text-xl">🎅</span>
                        <span>{burst.text}</span>
                        <span className="text-xl">❄️</span>
                    </div>
                </div>
            ))}

            {/* ----------------- BOTTOM-RIGHT WINTER CONTROLS ----------------- */}
            <div className="fixed bottom-4 right-4 z-40 flex items-center gap-2">
                {enabled && (
                    <>
                        <button
                            onClick={summonSantaSleigh}
                            className="px-3 py-1.5 rounded-full bg-red-950/85 border border-red-500/60 text-red-200 text-xs font-mono font-bold hover:bg-red-900/90 hover:scale-105 active:scale-95 transition-all shadow-lg shadow-red-500/25 backdrop-blur-md flex items-center gap-1.5"
                            title="Launch Santa & Reindeer Sleigh!"
                        >
                            <span>🎅</span>
                            <span className="hidden md:inline">Santa Sleigh!</span>
                        </button>
                        <button
                            onClick={triggerManualBlizzard}
                            className={`px-3 py-1.5 rounded-full border text-xs font-mono font-bold transition-all shadow-lg backdrop-blur-md flex items-center gap-1.5 ${
                                isFlurryActive
                                    ? 'bg-sky-950/90 border-sky-400 text-sky-200 shadow-sky-500/40 animate-pulse'
                                    : 'bg-slate-900/85 border-sky-500/50 text-sky-300 hover:bg-sky-950/75 hover:scale-105'
                            }`}
                            title="Summon a Winter Snow Blizzard!"
                        >
                            <span>❄️</span>
                            <span className="hidden md:inline">Blizzard</span>
                        </button>
                    </>
                )}

                <button
                    onClick={toggleTheme}
                    className={`group flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-xs font-mono font-semibold transition-all duration-300 shadow-xl backdrop-blur-md ${
                        enabled
                            ? 'bg-slate-900/90 border-sky-400/60 text-sky-200 hover:border-sky-300 hover:bg-sky-950/50 shadow-sky-500/30'
                            : 'bg-slate-900/80 border-slate-700 text-slate-400 hover:text-slate-200'
                    }`}
                    title={enabled ? 'Turn Winter Wonderland Theme Off' : 'Turn Winter Wonderland Theme On'}
                >
                    <span className="text-base group-hover:scale-125 transition-transform duration-200">
                        {enabled ? '⛄' : '❄️'}
                    </span>
                    <span className="font-bold">
                        {enabled ? 'Winter Theme: ON' : 'Winter: OFF'}
                    </span>
                    <span
                        className={`h-2.5 w-2.5 rounded-full ${
                            enabled ? 'bg-sky-400 animate-ping shadow-[0_0_10px_#38bdf8]' : 'bg-slate-600'
                        }`}
                    />
                </button>
            </div>
        </>
    );
}
