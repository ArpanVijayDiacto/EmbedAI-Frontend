import React from "react";

const RobotWave = ({ size = 64 }) => {
    const px = typeof size === "number" ? `${size}px` : size;

    return (
        <div style={{ width: px, height: px, display: "inline-block" }}>
            <style>{`
        @keyframes wave {
          0% { transform: rotate(0deg); }
          20% { transform: rotate(18deg); }
          40% { transform: rotate(0deg); }
          60% { transform: rotate(12deg); }
          100% { transform: rotate(0deg); }
        }
        @keyframes blink {
          0%, 7%, 100% { transform: scaleY(1); }
          3%, 5% { transform: scaleY(0.05); }
        }
        @keyframes bob {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-1.5px); }
        }
        @media (prefers-reduced-motion: reduce) {
          .k-wave, .k-blink, .k-bob { animation: none !important; }
        }
        .k-blink { transform-origin: center; animation: blink 5s infinite; }
        .k-wave  { transform-origin: 50px 20px; animation: wave 1.6s ease-in-out infinite; }
        .k-bob   { animation: bob 3.5s ease-in-out infinite; }
      `}</style>

            <svg viewBox="0 0 72 72" width={px} height={px} role="img" aria-label="Cute robot waving">
                {/* subtle shadow */}
                <ellipse cx="36" cy="62" rx="16" ry="3.5" fill="rgba(0,0,0,0.12)" />

                <g className="k-bob">
                    {/* head */}
                    <defs>
                        <linearGradient id="gHead" x1="0" x2="0" y1="0" y2="1">
                            <stop offset="0%" stopColor="#ffffff" />
                            <stop offset="100%" stopColor="#eef2ff" />
                        </linearGradient>
                        <linearGradient id="gBody" x1="0" x2="0" y1="0" y2="1">
                            <stop offset="0%" stopColor="#e0f2fe" />
                            <stop offset="100%" stopColor="#bae6fd" />
                        </linearGradient>
                    </defs>

                    <rect x="14" y="12" width="44" height="34" rx="16" fill="url(#gHead)" />
                    <rect x="14" y="12" width="44" height="34" rx="16" fill="none" stroke="#1f2937" strokeWidth="1.5" />

                    {/* antenna */}
                    <line x1="36" y1="6" x2="36" y2="12" stroke="#1f2937" strokeWidth="1.5" />
                    <circle cx="36" cy="4.5" r="3" fill="#60a5fa" />

                    {/* ears */}
                    <rect x="9" y="22" width="6" height="12" rx="3" fill="#e5e7eb" stroke="#1f2937" strokeWidth="1.2" />
                    <rect x="57" y="22" width="6" height="12" rx="3" fill="#e5e7eb" stroke="#1f2937" strokeWidth="1.2" />

                    {/* eyes (big + glossy) */}
                    <g className="k-blink">
                        <circle cx="26" cy="28" r="5.2" fill="#111827" />
                        <circle cx="46" cy="28" r="5.2" fill="#111827" />
                        {/* highlights */}
                        <circle cx="24.8" cy="26.8" r="1.5" fill="#ffffff" />
                        <circle cx="44.8" cy="26.8" r="1.5" fill="#ffffff" />
                    </g>

                    {/* mouth */}
                    <path d="M26 36c3.5 4 16.5 4 20 0" fill="none" stroke="#10b981" strokeWidth="3" strokeLinecap="round" />

                    {/* blush */}
                    <ellipse cx="19.5" cy="33.5" rx="3.6" ry="2.2" fill="#fecaca" opacity="0.9" />
                    <ellipse cx="52.5" cy="33.5" rx="3.6" ry="2.2" fill="#fecaca" opacity="0.9" />

                    {/* tiny body */}
                    <rect x="28" y="46" width="16" height="10" rx="5" fill="url(#gBody)" stroke="#1f2937" strokeWidth="1.2" />

                    {/* left arm (down) */}
                    <g>
                        <rect x="12.5" y="18" width="6.5" height="16" rx="3.25" fill="#93c5fd" />
                        <circle cx="15.75" cy="16.5" r="3.4" fill="#93c5fd" />
                        <path d="M15.75 16.5 m -2 0 a2,2 0 1,0 4,0 a2,2 0 1,0 -4,0" fill="none" stroke="#3b82f6" strokeWidth="1" opacity="0.7" />
                    </g>

                    {/* right arm (waving) */}
                    <g className="k-wave">
                        <rect x="50.5" y="18" width="6.5" height="16" rx="3.25" fill="#93c5fd" />
                        {/* glove hand */}
                        <g transform="translate(53.75,16.5)">
                            <circle r="3.6" fill="#93c5fd" />
                            <path d="M-1.2 2.2 Q 0.8 3.4 2.4 1.6" stroke="#3b82f6" strokeWidth="1" fill="none" opacity="0.8" />
                        </g>
                    </g>
                </g>
            </svg>
        </div>
    );
};

export default RobotWave;
