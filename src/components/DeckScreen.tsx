import React from 'react'

interface CardData {
  name: string
  attack: number
  health: number
  percentChange: number
}

type DeckScreenProps = {
  cards: CardData[]
  mode: 'deck' | 'battle'
}

export const DeckScreen: React.FC<DeckScreenProps> = ({ cards, mode }) => {
  if (!cards || cards.length === 0) {
    return (
      <div style={{ marginTop: 240, textAlign: 'center', fontSize: 22, fontWeight: 500, color: '#000' }}>
        You don’t have any cards yet.
      </div>
    )
  }

  const handleInnerMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = e.currentTarget
    const rect = el.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    const midX = rect.width / 2
    const midY = rect.height / 2
    const rotateY = ((x - midX) / midX) * 15
    const rotateX = -((y - midY) / midY) * 15
    const isHover = el.dataset.hover === '1'
    const scale = isHover ? 1.26 : 1.0
    el.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(${scale})`
  }

  const handleInnerMouseEnter = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = e.currentTarget
    el.dataset.hover = '1'
    el.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) scale(1.06)`
  }

  const handleInnerMouseLeave = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = e.currentTarget
    el.dataset.hover = '0'
    el.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) scale(1)`
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: 160, gap: 40, perspective: '1200px' }}>
      <div style={{
        width: '100%', maxWidth: 1300, borderRadius: 24,
        background: mode === 'battle'
          ? 'linear-gradient(180deg, rgba(50,0,90,0.8) 0%, rgba(30,0,60,0.9) 100%)'
          : 'linear-gradient(180deg, #cfcfc8 0%, #e4e3de 100%)',
        padding: '25px 30px 50px', boxSizing: 'border-box',
        boxShadow: mode === 'battle' ? '0 0 25px rgba(180, 100, 255, 0.5)' : '0 0 10px rgba(0,0,0,0.1)',
        transition: 'all 0.4s ease',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
          <div style={{ fontSize: 20, fontWeight: 600, color: mode === 'battle' ? '#f3eaff' : '#000' }}>
            Your Deck
          </div>
          {mode === 'deck' && (
            <button style={{ background: '#000', color: '#fff', borderRadius: 12, padding: '8px 14px', border: 0, cursor: 'pointer' }}>
              Edit
            </button>
          )}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', justifyItems: 'center', gap: 24 }}>
          {cards.map((card, index) => (
            <div key={card.name} style={{
              display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10,
              opacity: 0, animation: 'cardReveal 1.2s cubic-bezier(0.22, 1, 0.36, 1) forwards',
              animationDelay: `${index * 0.12}s`, transformStyle: 'preserve-3d',
            }}>
              <div
                className="card-inner" data-hover="0"
                onMouseMove={handleInnerMouseMove}
                onMouseEnter={handleInnerMouseEnter}
                onMouseLeave={handleInnerMouseLeave}
                style={{
                  transition: 'transform 220ms cubic-bezier(.2,.9,.2,1), box-shadow 220ms ease',
                  transformStyle: 'preserve-3d', display: 'inline-block', position: 'relative'
                }}
              >
                <img
                  src={`/assets/${card.name}.png`}
                  alt={card.name}
                  style={{
                    width: 220, height: 320, borderRadius: 12, objectFit: 'cover', display: 'block',
                    boxShadow: mode === 'battle' ? '0 10px 30px rgba(150,80,255,0.18)' : '0 8px 20px rgba(0,0,0,0.12)',
                  }}
                />

                {/* === +10% BADGE WITH CONTINUOUS MOVING GLOW === */}
                {mode === 'battle' && (
                  <div
                    style={{
                      position: 'absolute', top: 242, right: 80,
                      background: card.percentChange > 0 ? 'rgba(56, 17, 100, 0.9)' : 'rgba(255,70,70,0.9)',
                      color: '#fff', padding: '4px 10px', borderRadius: 8, fontSize: 13, fontWeight: 700,
                      minWidth: 44, textAlign: 'center', backdropFilter: 'blur(6px)',
                      border: '1px solid rgba(255, 255, 255, 0.13)', zIndex: 10,
                      opacity: 0,
                      animation: 'fadeInGlow 0.6s ease-out 0.4s forwards, pulseGlow 2s ease-in-out infinite',
                    }}
                  >
                    {card.percentChange > 0 ? '+' : ''}{card.percentChange}%
                  </div>
                )}

                <div style={{
                  fontSize: 16, fontWeight: 600, color: mode === 'battle' ? '#e3d6ff' : '#000000ff',
                  textAlign: 'center', marginTop: 8, transform: 'translateZ(18px)',
                }}>
                  {card.name}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {mode === 'battle' && (
        <button style={{
          background: 'radial-gradient(circle at center, rgba(130,60,255,0.9), rgba(70,0,150,0.8))',
          color: '#f3eaff', border: '2px solid rgba(200,150,255,0.5)', borderRadius: 16,
          padding: '14px 48px', fontSize: 22, fontWeight: 700, letterSpacing: 1, cursor: 'pointer',
          boxShadow: '0 0 25px rgba(180,120,255,0.7), inset 0 0 10px rgba(255,255,255,0.2)',
          textShadow: '0 0 8px rgba(240,200,255,0.6)', transition: 'transform 0.25s ease, box-shadow 0.25s ease',
          animation: 'pulseGlow 2.5s ease-in-out infinite',
        }}
        onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
        onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
        onClick={() => alert('Battle starting soon!')}>
          Start Battle
        </button>
      )}

      <style>{`
        @keyframes cardReveal {
          0% { transform: translateY(50px) scale(0.96); opacity: 0; filter: brightness(0.85); }
          60% { transform: translateY(-8px) scale(1.02); opacity: 1; filter: brightness(1.08); }
          100% { transform: translateY(0) scale(1); opacity: 1; filter: brightness(1); }
        }

        @keyframes pulseGlow {
          0% { box-shadow: 0 0 25px rgba(180,120,255,0.7); }
          50% { box-shadow: 0 0 35px rgba(240,160,255,0.9); }
          100% { box-shadow: 0 0 25px rgba(180,120,255,0.7); }
        }

        @keyframes fadeInGlow {
          0% {
            opacity: 0;
            transform: scale(0.8);
            box-shadow: 0 0 0 rgba(180,120,255,0);
          }
          70% {
            opacity: 1;
            transform: scale(1.1);
            box-shadow: 0 0 20px rgba(180,120,255,0.6);
          }
          100% {
            opacity: 1;
            transform: scale(1);
            box-shadow: 0 2px 6px rgba(0,0,0,0.3);
          }
        }

        @keyframes movingGlow {
          0% {
            box-shadow: 
              0 0 10px rgba(180,120,255,0.6),
              0 0 20px rgba(180,120,255,0.4),
              0 0 30px rgba(180,120,255,0.2);
          }
          50% {
            box-shadow: 
              0 0 15px rgba(180,120,255,0.8),
              0 0 25px rgba(180,120,255,0.6),
              0 0 35px rgba(180,120,255,0.4);
          }
          100% {
            box-shadow: 
              0 0 10px rgba(180,120,255,0.6),
              0 0 20px rgba(180,120,255,0.4),
              0 0 30px rgba(180,120,255,0.2);
          }
        }
      `}</style>
    </div>
  )
}