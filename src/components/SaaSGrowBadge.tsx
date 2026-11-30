'use client';

import { useState } from 'react';

interface Props {
    className?: string;
}

export default function SaaSGrowBadge({ className = '' }: Props) {
    const [imgSrc, setImgSrc] = useState('https://saasgrow.app/api/badge?type=verified&style=light');

    return (
        <a
            href="https://saasgrow.app?ref=prstuvw.xyz"
            target="_blank"
            rel="noopener"
            title="DomainVoodoo on SaaSGrow"
            className={`inline-flex items-center transition-all hover:scale-105 hover:opacity-95 focus:outline-none focus:ring-2 focus:ring-brand-500 rounded-lg ${className}`}
        >
            <img
                src={imgSrc}
                alt="DomainVoodoo on SaaSGrow"
                width={240}
                height={54}
                onError={() => {
                    // Fail-safe local fallback if external CDN is blocked
                    setImgSrc('/badges/saasgrow-verified-light.svg');
                }}
                className="h-9 w-auto rounded-md shadow-md shadow-black/20"
            />
        </a>
    );
}
