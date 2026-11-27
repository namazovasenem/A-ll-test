interface MathDiagramProps {
  type?: "right-triangle" | "parabola" | "linear-graph" | "circle-angle";
}

export function MathDiagram({ type }: MathDiagramProps) {
  if (!type) return null;

  return (
    <div className="my-4 rounded-xl bg-surface-low p-4 flex items-center justify-center border border-surface-high">
      {type === "right-triangle" && (
        <svg viewBox="0 0 240 150" className="w-full max-w-[240px] h-32" aria-label="Düzbucaqlı üçbucaq sxemi">
          <polygon
            points="40,120 40,30 190,120"
            fill="#ffffff"
            stroke="#0b1c30"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <polyline points="40,104 56,104 56,120" fill="none" stroke="#ff7a00" strokeWidth="2" />
          <text x="24" y="80" fill="#49607c" fontSize="13" fontFamily="JetBrains Mono, monospace">
            a
          </text>
          <text x="112" y="138" fill="#49607c" fontSize="13" fontFamily="JetBrains Mono, monospace">
            b
          </text>
          <text x="122" y="68" fill="#ff7a00" fontSize="13" fontWeight="600" fontFamily="JetBrains Mono, monospace">
            c
          </text>
        </svg>
      )}

      {type === "parabola" && (
        <svg viewBox="0 0 240 150" className="w-full max-w-[240px] h-32" aria-label="Parabola koordinat qrafiki">
          <line x1="20" y1="110" x2="220" y2="110" stroke="#49607c" strokeWidth="1.5" />
          <line x1="90" y1="15" x2="90" y2="140" stroke="#49607c" strokeWidth="1.5" />
          <path
            d="M 65 25 Q 130 185 195 25"
            fill="none"
            stroke="#ff7a00"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <circle cx="130" cy="105" r="4" fill="#0b1c30" />
          <text x="210" y="104" fill="#49607c" fontSize="11" fontFamily="JetBrains Mono, monospace">
            x
          </text>
          <text x="96" y="24" fill="#49607c" fontSize="11" fontFamily="JetBrains Mono, monospace">
            y
          </text>
        </svg>
      )}

      {type === "linear-graph" && (
        <svg viewBox="0 0 240 150" className="w-full max-w-[240px] h-32" aria-label="Xətti funksiya qrafiki">
          <line x1="20" y1="80" x2="220" y2="80" stroke="#49607c" strokeWidth="1.5" />
          <line x1="110" y1="15" x2="110" y2="140" stroke="#49607c" strokeWidth="1.5" />
          <line x1="65" y1="135" x2="185" y2="20" stroke="#ff7a00" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="110" cy="92" r="4" fill="#0b1c30" />
          <text x="210" y="74" fill="#49607c" fontSize="11" fontFamily="JetBrains Mono, monospace">
            x
          </text>
          <text x="116" y="24" fill="#49607c" fontSize="11" fontFamily="JetBrains Mono, monospace">
            y
          </text>
        </svg>
      )}

      {type === "circle-angle" && (
        <svg viewBox="0 0 240 150" className="w-full max-w-[240px] h-32" aria-label="Çevrə sxemi">
          <circle cx="120" cy="75" r="52" fill="#ffffff" stroke="#0b1c30" strokeWidth="2.5" />
          <circle cx="120" cy="75" r="3" fill="#ff7a00" />
          <line x1="120" y1="75" x2="172" y2="75" stroke="#ff7a00" strokeWidth="2" />
          <text x="142" y="68" fill="#0b1c30" fontSize="12" fontFamily="JetBrains Mono, monospace">
            R
          </text>
        </svg>
      )}
    </div>
  );
}
