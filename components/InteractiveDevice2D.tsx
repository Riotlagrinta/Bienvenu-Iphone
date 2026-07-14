"use client";

import React from "react";

interface InteractiveDevice2DProps {
  condition: "perfect" | "good" | "scratched" | "broken";
  setCondition: (c: "perfect" | "good" | "scratched" | "broken") => void;
  faults: { id: string; label: string; checked: boolean }[];
  toggleFault: (id: string) => void;
}

export default function InteractiveDevice2D({
  condition,
  setCondition,
  faults,
  toggleFault,
}: InteractiveDevice2DProps) {
  const isFaultChecked = (id: string) => faults.find((f) => f.id === id)?.checked || false;

  const cycleCondition = () => {
    const sequence: ("perfect" | "good" | "scratched" | "broken")[] = ["perfect", "good", "scratched", "broken"];
    const nextIdx = (sequence.indexOf(condition) + 1) % sequence.length;
    setCondition(sequence[nextIdx]);
  };

  return (
    <div className="device-2d-container">
      <div className="device-2d-grid">
        {/* Face Avant (Écran / Boutons) */}
        <div className="device-2d-view">
          <h4 className="device-2d-view-title">Face Avant (Écran)</h4>
          <p className="device-2d-tip">Cliquez sur l'écran pour changer l'état d'usure</p>
          <div className="device-2d-svg-wrap" onClick={cycleCondition}>
            <svg viewBox="0 0 160 320" className="device-2d-svg">
              {/* Ombre portée */}
              <rect x="8" y="12" width="144" height="300" rx="32" fill="rgba(0,0,0,0.06)" filter="blur(6px)" />
              
              {/* Bouton de volume à gauche (interactif) */}
              <rect
                x="2"
                y="80"
                width="4"
                height="30"
                rx="2"
                fill={isFaultChecked("buttons") ? "#ef4444" : "#a3a3a3"}
                className="interactive-part"
                onClick={(e) => {
                  e.stopPropagation();
                  toggleFault("buttons");
                }}
              />
              <rect
                x="2"
                y="120"
                width="4"
                height="30"
                rx="2"
                fill={isFaultChecked("buttons") ? "#ef4444" : "#a3a3a3"}
                className="interactive-part"
                onClick={(e) => {
                  e.stopPropagation();
                  toggleFault("buttons");
                }}
              />

              {/* Chassis iPhone */}
              <rect x="6" y="6" width="148" height="308" rx="30" fill="#1f2937" stroke="#4b5563" strokeWidth="2" />
              <rect x="8" y="8" width="144" height="304" rx="28" fill="#111827" />

              {/* Écran LCD / Zone tactile */}
              <rect
                x="14"
                y="14"
                width="132"
                height="292"
                rx="22"
                fill={
                  condition === "perfect"
                    ? "#030712"
                    : condition === "good"
                    ? "#0b0f19"
                    : condition === "scratched"
                    ? "#111827"
                    : "#1e1b4b"
                }
                className="interactive-part screen-rect"
                stroke={condition === "broken" ? "#ef4444" : "transparent"}
                strokeWidth="1.5"
              />

              {/* Dynamic Island / Encoche */}
              <rect x="55" y="20" width="50" height="12" rx="6" fill="#000000" />
              <circle cx="95" cy="26" r="3" fill="#111827" />

              {/* États visuels de l'écran */}
              {condition === "good" && (
                <path d="M20,60 L28,68 M130,220 L138,228" stroke="rgba(255,255,255,0.12)" strokeWidth="1" strokeLinecap="round" />
              )}
              {condition === "scratched" && (
                <>
                  <path d="M25,80 Q40,60 55,75 M105,180 Q115,220 95,240" stroke="#9ca3af" strokeWidth="1" fill="none" opacity="0.6" />
                  <path d="M40,190 L75,185" stroke="#9ca3af" strokeWidth="0.8" fill="none" opacity="0.5" />
                </>
              )}
              {condition === "broken" && (
                <>
                  {/* Fissures réalistes en étoile */}
                  <path d="M40,150 L60,130 L90,140 L110,120 L80,180 L40,150 Z" stroke="#ef4444" strokeWidth="1.5" fill="none" strokeLinecap="round" />
                  <path d="M60,130 L30,110 M90,140 L120,160 M80,180 L90,240 M80,180 L50,220" stroke="#ef4444" strokeWidth="1.2" strokeLinecap="round" />
                </>
              )}

              {/* Indicateur d'état textuel sur l'écran */}
              <text x="80" y="270" textAnchor="middle" fill="#9ca3af" fontSize="9" fontWeight="600" opacity="0.7">
                ÉTAT : {condition.toUpperCase()}
              </text>

              {/* Connecteur de charge en bas (interactif) */}
              <rect
                x="65"
                y="300"
                width="30"
                height="6"
                rx="2"
                fill={isFaultChecked("charging_port") ? "#ef4444" : "#374151"}
                className="interactive-part"
                onClick={(e) => {
                  e.stopPropagation();
                  toggleFault("charging_port");
                }}
              />
            </svg>
          </div>
          <span className={`pill condition-badge cond-${condition}`}>
            {condition === "perfect" && "💎 Comme neuf"}
            {condition === "good" && "✨ Très bon état"}
            {condition === "scratched" && "🔧 État correct (Rayures)"}
            {condition === "broken" && "⚠️ Écran brisé / Fissuré"}
          </span>
        </div>

        {/* Face Arrière (Caméras / Vitre Arrière) */}
        <div className="device-2d-view">
          <h4 className="device-2d-view-title">Face Arrière (Coque)</h4>
          <p className="device-2d-tip">Cliquez sur les zones pour déclarer une panne</p>
          <div className="device-2d-svg-wrap">
            <svg viewBox="0 0 160 320" className="device-2d-svg">
              {/* Ombre portée */}
              <rect x="8" y="12" width="144" height="300" rx="32" fill="rgba(0,0,0,0.06)" filter="blur(6px)" />

              {/* Chassis iPhone arrière */}
              <rect
                x="6"
                y="6"
                width="148"
                height="308"
                rx="30"
                fill={isFaultChecked("rear_glass") ? "#b91c1c" : "#1f2937"}
                stroke="#4b5563"
                strokeWidth="2"
                className="interactive-part"
                onClick={() => toggleFault("rear_glass")}
              />
              <rect
                x="8"
                y="8"
                width="144"
                height="304"
                rx="28"
                fill={isFaultChecked("rear_glass") ? "#7f1d1d" : "#18181b"}
              />

              {/* Logo Apple */}
              <path
                d="M80,135 C75,135 71,138 68,138 C65,138 62,135 58,135 C50,135 43,143 43,155 C43,168 52,185 58,185 C62,185 64,183 67,183 C70,183 72,185 76,185 C82,185 90,169 90,163 C79,158 79,144 90,140 C86,136 82,135 80,135 Z"
                fill="#3f3f46"
                transform="scale(0.7) translate(34, 45)"
              />
              <path
                d="M80,130 C84,124 83,118 80,114 C75,115 70,120 71,126 C75,127 79,132 80,130 Z"
                fill="#3f3f46"
                transform="scale(0.7) translate(34, 45)"
              />

              {/* Bloc Caméra Arrière (interactif) */}
              <rect
                x="16"
                y="16"
                width="54"
                height="54"
                rx="14"
                fill="#27272a"
                className="interactive-part"
                stroke={isFaultChecked("camera_glass") ? "#ef4444" : "transparent"}
                strokeWidth="1.5"
                onClick={() => toggleFault("camera_glass")}
              />

              {/* Objectifs photo */}
              <circle cx="32" cy="32" r="10" fill="#09090b" stroke="#3f3f46" strokeWidth="1" />
              <circle cx="32" cy="32" r="5" fill="#18181b" />
              <circle cx="32" cy="32" r="2" fill="#3b82f6" /> {/* Lentille reflets */}

              <circle cx="54" cy="43" r="10" fill="#09090b" stroke="#3f3f46" strokeWidth="1" />
              <circle cx="54" cy="43" r="5" fill="#18181b" />
              <circle cx="54" cy="43" r="2" fill="#3b82f6" />

              <circle cx="32" cy="54" r="10" fill="#09090b" stroke="#3f3f46" strokeWidth="1" />
              <circle cx="32" cy="54" r="5" fill="#18181b" />
              <circle cx="32" cy="54" r="2" fill="#3b82f6" />

              {/* Vitre Caméra Cassée (Overlay de fissure) */}
              {isFaultChecked("camera_glass") && (
                <>
                  <path d="M22,22 L38,38 M44,43 L54,33" stroke="#ef4444" strokeWidth="1.5" strokeLinecap="round" />
                  <text x="43" y="13" textAnchor="middle" fill="#ef4444" fontSize="8" fontWeight="600">
                    VITRE BRISÉE
                  </text>
                </>
              )}

              {/* Flash & LiDaR */}
              <circle cx="54" cy="24" r="3.5" fill="#fef08a" />
              <circle cx="48" cy="58" r="2.5" fill="#27272a" />

              {/* Fissure vitre arrière si cochée */}
              {isFaultChecked("rear_glass") && (
                <>
                  <path d="M10,120 L50,150 L110,140 L150,220" stroke="#fca5a5" strokeWidth="1.5" strokeLinecap="round" fill="none" />
                  <path d="M50,150 L60,250 M110,140 L80,90" stroke="#fca5a5" strokeWidth="1" strokeLinecap="round" fill="none" />
                </>
              )}
            </svg>
          </div>
          
          <div className="device-2d-faults-quick">
            <button
              className={`btn-tag ${isFaultChecked("camera_glass") ? "active" : ""}`}
              onClick={() => toggleFault("camera_glass")}
              type="button"
            >
              📸 Caméra / Vitre
            </button>
            <button
              className={`btn-tag ${isFaultChecked("rear_glass") ? "active" : ""}`}
              onClick={() => toggleFault("rear_glass")}
              type="button"
            >
              🛡️ Vitre arrière
            </button>
          </div>
        </div>
      </div>

      <style jsx global>{`
        .device-2d-container {
          background: rgba(255, 255, 255, 0.4);
          backdrop-filter: blur(10px);
          border: 1px stroke rgba(255, 255, 255, 0.6);
          border-radius: 20px;
          padding: 24px;
          margin-bottom: 30px;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.04);
        }
        .device-2d-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
        }
        @media (max-width: 640px) {
          .device-2d-grid {
            grid-template-columns: 1fr;
          }
        }
        .device-2d-view {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
        }
        .device-2d-view-title {
          font-family: var(--font-serif);
          font-size: 1.15rem;
          margin: 0 0 4px;
          color: var(--foreground);
        }
        .device-2d-tip {
          font-size: 0.8rem;
          color: var(--muted);
          margin: 0 0 16px;
        }
        .device-2d-svg-wrap {
          width: 140px;
          cursor: pointer;
          transition: transform 0.3s ease;
        }
        .device-2d-svg-wrap:hover {
          transform: translateY(-4px);
        }
        .device-2d-svg {
          width: 100%;
          height: auto;
          display: block;
          overflow: visible;
        }
        .interactive-part {
          transition: filter 0.2s, stroke 0.2s, fill 0.2s;
        }
        .interactive-part:hover {
          filter: brightness(1.2) drop-shadow(0 0 4px rgba(255, 255, 255, 0.4));
        }
        .screen-rect:hover {
          fill: #1e293b;
        }
        .condition-badge {
          margin-top: 16px;
          font-size: 0.82rem;
          font-weight: 600;
          padding: 6px 12px;
          border-radius: 12px;
        }
        .cond-perfect { background: #dcfce7; color: #16a34a; }
        .cond-good { background: #dbeafe; color: #2563eb; }
        .cond-scratched { background: #fef3c7; color: #d97706; }
        .cond-broken { background: #fee2e2; color: #dc2626; }
        
        .device-2d-faults-quick {
          display: flex;
          gap: 8px;
          margin-top: 16px;
        }
        .btn-tag {
          font-size: 0.78rem;
          font-weight: 600;
          background: #f4f4f5;
          border: 1px stroke #e4e4e7;
          color: #27272a;
          padding: 6px 10px;
          border-radius: 8px;
          cursor: pointer;
          transition: all 0.2s;
        }
        .btn-tag:hover {
          background: #e4e4e7;
        }
        .btn-tag.active {
          background: #fee2e2;
          border-color: #fca5a5;
          color: #dc2626;
        }
      `}</style>
    </div>
  );
}
