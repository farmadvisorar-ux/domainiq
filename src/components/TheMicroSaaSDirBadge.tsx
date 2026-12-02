'use client';

import { useState } from 'react';

interface Props {
    className?: string;
}

export default function TheMicroSaaSDirBadge({ className = '' }: Props) {
    const [imgSrc, setImgSrc] = useState('https://themicrosaasdir.com/badge/domainvoodoo.svg');

    return (
        <a
            href="https://themicrosaasdir.com/product/domainvoodoo?ref=badge"
            target="_blank"
            rel="dofollow"
            title="Featured on TheMicroSaaSDir"
            className={`inline-flex items-center transition-all hover:scale-105 hover:opacity-95 focus:outline-none focus:ring-2 focus:ring-brand-500 rounded-lg ${className}`}
        >
            <img
                src={imgSrc}
                alt="Featured on TheMicroSaaSDir"
                width={160}
                height={44}
                onError={() => {
                    // Fail-safe local fallback if external CDN is blocked
                    setImgSrc('/badges/themicrosaasdir-domainvoodoo.svg');
                }}
                className="h-9 w-auto rounded-md shadow-md shadow-black/20"
            />
        </a>
    );
}
