'use client';

import { useState } from 'react';

interface Props {
    className?: string;
}

export default function DodoDirectoryBadge({ className = '' }: Props) {
    const [imgSrc, setImgSrc] = useState('https://dododirectory.com/badge-dark.png');

    return (
        <a
            href="https://dododirectory.com"
            target="_blank"
            rel="dofollow"
            title="Featured on DodoDirectory"
            className={`inline-flex items-center transition-all hover:scale-105 hover:opacity-95 focus:outline-none focus:ring-2 focus:ring-brand-500 rounded-lg ${className}`}
        >
            <img
                src={imgSrc}
                alt="Featured on DodoDirectory"
                width={200}
                height={54}
                onError={() => {
                    // Fail-safe local fallback if external CDN is blocked
                    setImgSrc('/badges/dododirectory-badge-dark.png');
                }}
                className="h-9 w-auto rounded-md shadow-md shadow-black/20"
            />
        </a>
    );
}
