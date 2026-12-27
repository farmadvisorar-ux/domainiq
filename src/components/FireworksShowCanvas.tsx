'use client';

import React, { useEffect, useRef, useState } from 'react';
import { FireworksEngine } from '@/theme-engine';

/**
 * Behind-the-scenes 3.5-minute (210s) choreographed fireworks show with realistic
 * physics-based shells, water reflections, and pyrotechnician crew slapstick misfires.
 */
export default function FireworksShowCanvas() {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const engineRef = useRef<FireworksEngine | null>(null);
    const [active, setActive] = useState(true);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
        try {
            const pref = localStorage.getItem('dv_fireworks_canvas');
            const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
            if (pref === 'paused' || reduced) {
                setActive(false);
            }
        } catch {
            // ignore storage errors
        }
    }, []);

    useEffect(() => {
        if (!mounted || !active) return;
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const engine = engineRef.current ?? new FireworksEngine(window.innerWidth, window.innerHeight);
        engineRef.current = engine;

        const syncSize = () => {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            const width = window.innerWidth;
            const height = window.innerHeight;
            canvas.width = Math.floor(width * dpr);
            canvas.height = Math.floor(height * dpr);
            canvas.style.width = `${width}px`;
            canvas.style.height = `${height}px`;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            engine.resize(width, height);
        };
        syncSize();

        const handlePointerMove = (e: MouseEvent) => engine.onPointerMove(e.clientX, e.clientY);
        window.addEventListener('resize', syncSize);
        window.addEventListener('mousemove', handlePointerMove, { passive: true });

        let rafId = 0;
        let lastTs = performance.now();

        const loop = (now: number) => {
            const dt = (now - lastTs) / 1000;
            lastTs = now;
            engine.stepAndRender(ctx, dt);
            rafId = requestAnimationFrame(loop);
        };

        rafId = requestAnimationFrame(loop);

        return () => {
            cancelAnimationFrame(rafId);
            window.removeEventListener('resize', syncSize);
            window.removeEventListener('mousemove', handlePointerMove);
        };
    }, [mounted, active]);

    const toggleCanvas = () => {
        const next = !active;
        setActive(next);
        try {
            localStorage.setItem('dv_fireworks_canvas', next ? 'active' : 'paused');
        } catch {
            // ignore
        }
    };

    if (!mounted) return null;

    return (
        <>
            {active && (
                <canvas
                    ref={canvasRef}
                    aria-hidden="true"
                    className="fixed inset-0 pointer-events-none z-[1] select-none"
                />
            )}

            {/* Discreet 32x32 pause/resume fireworks toggle */}
            <button
                type="button"
                onClick={toggleCanvas}
                aria-label={active ? 'Pause fireworks show' : 'Resume fireworks show'}
                title={active ? 'Pause fireworks show' : 'Resume fireworks show'}
                className="fixed bottom-3.5 right-3.5 z-40 h-8 w-8 rounded-full border border-slate-800/70 bg-slate-950/60 hover:bg-slate-900/90 hover:border-amber-400/50 text-slate-400 hover:text-amber-200 flex items-center justify-center backdrop-blur-md transition-all opacity-60 hover:opacity-100"
            >
                <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                >
                    <path d="M12 2v4" />
                    <path d="M12 18v4" />
                    <path d="M4.93 4.93l2.83 2.83" />
                    <path d="M16.24 16.24l2.83 2.83" />
                    <path d="M2 12h4" />
                    <path d="M18 12h4" />
                    <path d="M4.93 19.07l2.83-2.83" />
                    <path d="M16.24 7.76l2.83-2.83" />
                </svg>
            </button>
        </>
    );
}
