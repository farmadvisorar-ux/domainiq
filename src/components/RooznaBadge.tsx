'use client';

import { useState } from 'react';

interface Props {
    className?: string;
}

export default function RooznaBadge({ className = '' }: Props) {
    const [imgSrc, setImgSrc] = useState('https://roozna.com/api/badge/domainvoodoo');

    return (
        <a
            href="https://roozna.com/project/domainvoodoo"
            target="_blank"
            rel="noopener"
            title="Featured on Roozna"
            className={`inline-flex items-center transition-all hover:scale-105 hover:opacity-95 focus:outline-none focus:ring-2 focus:ring-brand-500 rounded-lg ${className}`}
        >
            <img
                src={imgSrc}
                alt="Featured on Roozna"
                width={200}
                height={50}
                onError={() => {
                    // Fail-safe local fallback if external CDN is blocked
                    setImgSrc('/badges/roozna-domainvoodoo.svg');
                }}
                className="h-9 w-auto rounded-md shadow-md shadow-black/20"
            />
        </a>
    );
}
