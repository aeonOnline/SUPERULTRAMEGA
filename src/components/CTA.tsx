import React from 'react'

type Props = {
  onConnect?: () => void
  connected?: boolean
}

export const CTA: React.FC<Props> = ({ onConnect, connected }) => {
  if (connected) return null // ✅ Hide everything when wallet connected

  return (
    <div>
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: 743,
          transform: 'translateX(-50%)',
          fontFamily: '"Press Start 2P", system-ui, monospace',
          fontSize: 22,
          lineHeight: '20px',
          color: '#000',
          textAlign: 'center',
          textTransform: 'lowercase',
        }}
      >
        press to start
      </div>

      <button
        style={{
          position: 'absolute',
          left: '50%',
          top: 790,
          transform: 'translateX(-50%)',
          background: '#000',
          color: '#fff',
          border: 0,
          borderRadius: 24,
          padding: '16px 24px',
          fontSize: 18,
          cursor: 'pointer',
        }}
        onClick={onConnect}
      >
        Connect Wallet
      </button>
    </div>
  )
}
