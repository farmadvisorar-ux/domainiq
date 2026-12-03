'use client';

import { useState } from 'react';

interface Props {
    className?: string;
}

export default function CurlShipBadge({ className = '' }: Props) {
    const [imgSrc, setImgSrc] = useState('https://curlship.com/badge.svg');

    return (
        <a
            href="https://curlship.com"
            target="_blank"
            rel="noopener noreferrer"
            title="Listed on CurlShip"
            className={`inline-flex h-9 items-center justify-center px-2.5 rounded-md border border-slate-700/80 bg-slate-950/90 shadow-md shadow-black/20 transition-all hover:scale-105 hover:opacity-95 focus:outline-none focus:ring-2 focus:ring-brand-500 ${className}`}
        >
            <img
                src={imgSrc}
                alt="Listed on CurlShip"
                width={120}
                height={20}
                onError={() => {
                    // Fail-safe local fallback if external CDN is blocked
                    setImgSrc('/badges/curlship-badge.svg');
                }}
                className="h-5 w-auto rounded-[3px]"
            />
        </a>
    );
}
