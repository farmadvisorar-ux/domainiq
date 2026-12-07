'use client';

import { useState } from 'react';

interface Props {
    className?: string;
}

export default function TheDevToolsDirBadge({ className = '' }: Props) {
    const [imgSrc, setImgSrc] = useState('https://thedevtoolsdir.com/badge/domainvoodoo.svg');

    return (
        <a
            href="https://thedevtoolsdir.com/product/domainvoodoo?ref=badge"
            target="_blank"
            rel="dofollow"
            title="Featured on TheDevToolsDir"
            className={`inline-flex items-center transition-all hover:scale-105 hover:opacity-95 focus:outline-none focus:ring-2 focus:ring-brand-500 rounded-lg ${className}`}
        >
            <img
                src={imgSrc}
                alt="Featured on TheDevToolsDir"
                width={160}
                height={44}
                onError={() => {
                    // Fail-safe local fallback if external CDN is blocked
                    setImgSrc('/badges/thedevtoolsdir-domainvoodoo.svg');
                }}
                className="h-9 w-auto rounded-md shadow-md shadow-black/20"
            />
        </a>
    );
}
