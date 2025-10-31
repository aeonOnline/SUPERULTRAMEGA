import React from 'react'

type Props = { onContinue?: () => void; cards?: string[] }

export const PackReveal: React.FC<Props> = ({ onContinue, cards = [] }) => {
  const revealInterval = 700 // ms between reveals

  return (
    <div
      style={{
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
      }}
    >
      <div
        style={{
          fontSize: 22,
          fontWeight: 600,
          color: '#000',
          marginBottom: 24,
        }}
      >
        {/* your cards */}
      </div>

      <div
        style={{
          display: 'flex',
          gap: 16,
          padding: '0 24px',
          width: '100%',
          justifyContent: 'center',
          marginBottom: 40,
          flexWrap: 'wrap',
          position: 'relative',
        }}
      >
        {cards.map((name, i) => (
          <div
            key={`${name}-${i}`}
            className="reveal-card"
            style={{
              width: 124,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 8,
              opacity: 0,
              transform: 'translateY(50px) scale(0.9)',
              animation: `cardIn 1.2s cubic-bezier(0.22, 1, 0.36, 1) forwards`,
              animationDelay: `${i * (revealInterval / 1000)}s`,
            }}
          >
            <div
              style={{
                position: 'relative',
                width: '100%',
                height: 160,
                borderRadius: 12,
                overflow: 'hidden',
                boxShadow: '0 0 0px rgba(70,181,255,0)',
                transition: 'transform 0.5s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.4s ease'

              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'scale(1.2)'
                e.currentTarget.style.boxShadow = '0 0 24px rgba(70,181,255,0.75)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'scale(1)'
                e.currentTarget.style.boxShadow = '0 0 0px rgba(70,181,255,0)'
              }}
            >
              <img
                src={`/assets/${name}.png`}
                alt={name}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  borderRadius: 12,
                  filter: 'brightness(0.98)',
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  pointerEvents: 'none',
                  background:
                    'linear-gradient(120deg, rgba(255,255,255,0.12), rgba(255,255,255,0))',
                  mixBlendMode: 'screen',
                }}
              />
            </div>
            <div
              style={{
                fontSize: 16,
                fontWeight: 600,
                color: '#000',
                textAlign: 'center',
              }}
            >
              {name}
            </div>
          </div>
        ))}
      </div>

      <button
        onClick={onContinue}
        style={{
          background: '#000',
          color: '#fff',
          border: '1px solid rgba(255,255,255,0.35)',
          borderRadius: 24,
          padding: '16px 24px',
          fontSize: 18,
          cursor: 'pointer',
          boxShadow: '0 0 12px rgba(0,0,0,0.25)',
          transition: 'transform 0.2s ease, box-shadow 0.3s ease',
          width:'70%',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = 'scale(1.04)'
          e.currentTarget.style.boxShadow = '0 0 20px rgba(70,181,255,0.5)'
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'scale(1)'
          e.currentTarget.style.boxShadow = '0 0 12px rgba(0,0,0,0.25)'
        }}
      >
        Continue
      </button>

      <style>
        {`
          @keyframes cardIn {
            0% {
              transform: translateY(50px) scale(0.9);
              opacity: 0;
              filter: brightness(0.7);
            }
            60% {
              transform: translateY(-8px) scale(1.05);
              opacity: 1;
              filter: brightness(1.15);
            }
            100% {
              transform: translateY(0) scale(1);
              opacity: 1;
              filter: brightness(1);
            }
          }
        `}
      </style>
    </div>
  )
}