import React from 'react'

type ModalProps = {
  open: boolean
  onClose: () => void
  children: React.ReactNode
}

export const Modal: React.FC<ModalProps> = ({ open, onClose, children }) => {
  if (!open) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(10, 10, 20, 0.45)', // darker overlay for better contrast
        backdropFilter: 'blur(10px) saturate(130%)',
        WebkitBackdropFilter: 'blur(10px) saturate(130%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
        transition: 'backdrop-filter 0.3s ease, background 0.3s ease',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: 876,
          height: 554,
          borderRadius: 24,
          background:
            'linear-gradient(145deg, rgba(240, 235, 235, 0.42), rgba(180, 191, 216, 0.75))',
          backdropFilter: 'blur(18px) saturate(160%)',
          WebkitBackdropFilter: 'blur(18px) saturate(160%)',
          border: '1px solid rgba(255, 255, 255, 0.25)',
          boxShadow:
            '0 0 25px rgba(120, 80, 255, 0.3), inset 0 0 12px rgba(255,255,255,0.1)',
          boxSizing: 'border-box',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 24,
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {children}

        <button
          onClick={onClose}
          style={{
            position: 'absolute',
            top: 14,
            right: 18,
            border: 0,
            background: 'rgba(255, 255, 255, 0)',
            borderRadius: 8,
            color: '#fff',
            fontSize: 22,
            width: 34,
            height: 34,
            lineHeight: '28px',
            cursor: 'pointer',
            // backdropFilter: 'blur(6px)',
            WebkitBackdropFilter: 'blur(6px)',
            transition: 'all 0.25s ease',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'rgba(255, 255, 255, 0)'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'rgba(255, 255, 255, 0)'
          }}
          aria-label="Close"
        >
          ×
        </button>
      </div>
    </div>
  )
}
