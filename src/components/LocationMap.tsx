import { ExternalLink, MapPin } from 'lucide-react';
import { BRAND } from '../data/siteData';

export function LocationMap() {
  return (
    <div className="relative rounded-2xl overflow-hidden border border-slate-200 shadow-sm bg-[#eef2f6]">
      <svg
        viewBox="0 0 1200 340"
        className="w-full h-[240px] sm:h-[300px] block"
        role="img"
        aria-label="Map showing Al Harm Printers at 3 Press Market, Aminpur Bazar, Clock Tower, Faisalabad"
        preserveAspectRatio="xMidYMid slice"
      >
        {/* Base land */}
        <rect width="1200" height="340" fill="#eef1ec" />

        {/* Subtle city blocks & green spaces */}
        <rect x="40" y="30" width="170" height="90" rx="8" fill="#dfeadc" />
        <rect x="255" y="25" width="150" height="75" rx="6" fill="#e6e9e3" />
        <rect x="870" y="20" width="210" height="105" rx="10" fill="#d9e8d6" />
        <rect x="960" y="210" width="190" height="95" rx="8" fill="#e0ebde" />
        <rect x="80" y="215" width="180" height="85" rx="8" fill="#e6e9e3" />
        <rect x="440" y="220" width="220" height="80" rx="8" fill="#e5e9e2" />
        <rect x="720" y="195" width="170" height="95" rx="8" fill="#e5e9e2" />

        {/* Secondary grid streets */}
        <g stroke="#ffffff" strokeWidth="7" strokeLinecap="round">
          <line x1="0" y1="75" x2="1200" y2="90" />
          <line x1="0" y1="265" x2="1200" y2="250" />
          <line x1="225" y1="0" x2="215" y2="340" />
          <line x1="420" y1="0" x2="435" y2="340" />
          <line x1="775" y1="0" x2="760" y2="340" />
          <line x1="940" y1="0" x2="960" y2="340" />
          <line x1="1080" y1="0" x2="1060" y2="340" />
        </g>

        {/* Clock Tower 8-bazaar radial spokes */}
        <g stroke="#ffffff" strokeWidth="9" strokeLinecap="round">
          <line x1="600" y1="168" x2="400" y2="0" />
          <line x1="600" y1="168" x2="820" y2="0" />
          <line x1="600" y1="168" x2="360" y2="340" />
          <line x1="600" y1="168" x2="850" y2="340" />
          <line x1="600" y1="168" x2="0" y2="140" />
          <line x1="600" y1="168" x2="1200" y2="190" />
        </g>

        {/* Main arterial roads (soft yellow-amber Google Maps style) */}
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M0,195 Q310,170 600,168 T1200,145" stroke="#e4c67a" strokeWidth="14" />
          <path d="M0,195 Q310,170 600,168 T1200,145" stroke="#fde8a4" strokeWidth="10" />
          <path d="M600,0 L600,340" stroke="#e4c67a" strokeWidth="13" />
          <path d="M600,0 L600,340" stroke="#fde8a4" strokeWidth="9" />
          <path d="M120,0 Q340,95 600,168" stroke="#d5dce5" strokeWidth="10" />
          <path d="M120,0 Q340,95 600,168" stroke="#ffffff" strokeWidth="6" />
        </g>

        {/* Subtle blue canal line */}
        <path d="M0,25 Q220,45 480,15 T1200,32" fill="none" stroke="#b9d8f4" strokeWidth="6" opacity="0.85" />

        {/* Clock Tower roundabout */}
        <circle cx="600" cy="168" r="24" fill="#fde8a4" stroke="#e4c67a" strokeWidth="2.5" />
        <circle cx="600" cy="168" r="11" fill="#d9e8d6" stroke="#b9d1b4" strokeWidth="1.5" />

        {/* Area labels */}
        <g fill="#5b6675" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="13" fontWeight="600">
          <text x="275" y="135">Aminpur Bazar</text>
          <text x="635" y="128">Kutchery Bazar</text>
          <text x="455" y="218">Railway Road</text>
          <text x="795" y="138">Sargodha Road</text>
          <text x="90" y="65" fill="#4f6d4c">Jinnah Garden</text>
          <text x="915" y="68" fill="#4f6d4c">Company Bagh</text>
          <text x="615" y="275">Chiniot Bazar</text>
          <text x="530" y="172" textAnchor="end" fontSize="12" fill="#475569">Clock Tower</text>
        </g>

        {/* Soft shadow under pin */}
        <ellipse cx="600" cy="158" rx="14" ry="5" fill="#0f172a" opacity="0.22" />

        {/* Crisp red location pin */}
        <g transform="translate(578, 98)">
          <path
            d="M22,0 C9.85,0 0,9.85 0,22 C0,38.5 22,60 22,60 C22,60 44,38.5 44,22 C44,9.85 34.15,0 22,0 Z"
            fill="#e11d48"
            stroke="#ffffff"
            strokeWidth="2.5"
          />
          <circle cx="22" cy="21" r="8" fill="#ffffff" />
        </g>

        {/* Crisp pin callout label */}
        <g transform="translate(628, 108)">
          <rect width="166" height="36" rx="8" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1" />
          <text
            x="12"
            y="23"
            fontFamily="Outfit, sans-serif"
            fontSize="15"
            fontWeight="700"
            fill="#0a2351"
          >
            Al Harm Printers
          </text>
        </g>
      </svg>

      {/* Bottom-left address overlay bar */}
      <div className="absolute bottom-3 left-3 right-3 sm:right-auto bg-white/95 backdrop-blur rounded-xl border border-slate-200 shadow-md px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-[13px] font-semibold text-[#0a2351]">
          <MapPin className="w-4 h-4 text-[#e11d48] shrink-0" />
          <span>{BRAND.address}</span>
        </div>
        <a
          href="https://www.google.com/maps/search/?api=1&query=Press+Market+Aminpur+Bazar+Clock+Tower+Faisalabad"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-[#0e5bd8] hover:underline whitespace-nowrap"
        >
          Directions
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    </div>
  );
}
