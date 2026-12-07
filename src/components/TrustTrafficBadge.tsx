'use client';

import { useState } from 'react';

interface Props {
    className?: string;
}

export default function TrustTrafficBadge({ className = '' }: Props) {
    const [imgSrc, setImgSrc] = useState('https://trust-traffic.com/badges/Listed_on_trust_traffic.svg');

    return (
        <a
            href="https://trust-traffic.com/startup/aa5d621f-414a-4d08-b0b3-f6aa4467dcfc"
            target="_blank"
            rel="noopener noreferrer"
            title="Verified on Trust Traffic"
            className={`inline-flex items-center transition-all hover:scale-105 hover:opacity-95 focus:outline-none focus:ring-2 focus:ring-brand-500 rounded-lg ${className}`}
        >
            <img
                src={imgSrc}
                alt="Verified on Trust Traffic"
                width={200}
                height={54}
                onError={() => {
                    // Fail-safe local fallback if external CDN is blocked
                    setImgSrc('/badges/trust-traffic-listed.svg');
                }}
                className="h-9 w-auto rounded-md shadow-md shadow-black/20"
            />
        </a>
    );
}
