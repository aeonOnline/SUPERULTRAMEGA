import React from 'react'
import { Modal } from './Modal'

const top = ['/assets/editTop1.png','/assets/editTop2.png','/assets/editTop3.png','/assets/editTop4.png','/assets/editTop5.png']
const bottom = [
  { src: '/assets/editBottom1.png', name: 'Great P' },
  { src: '/assets/editBottom2.png', name: 'Flash' },
  { src: '/assets/editBottom3.png', name: 'Gladiator' },
]

type Props = { open: boolean; onClose: () => void }

export const EditDeckModal: React.FC<Props> = ({ open, onClose }) => {
  return (
    <Modal open={open} onClose={onClose}>
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <div style={{ fontSize: 22, fontWeight: 500, color: '#000', marginTop: 4, marginBottom: 12 }}>Edit Deck</div>

        <div style={{ width: 828, display: 'flex', gap: 12, marginBottom: 24 }}>
          {top.map((src, i) => (
            <img key={i} src={src} alt="card" style={{ width: 156, height: 228, borderRadius: 12, objectFit: 'cover' }} />
          ))}
        </div>

        <div style={{ width: 828, display: 'flex', justifyContent: 'center', gap: 19, marginTop: 12, marginBottom: 40 }}>
          {bottom.map((b) => (
            <div key={b.name} style={{ width: 130, display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'center' }}>
              <img src={b.src} alt={b.name} style={{ width: '100%', height: 180, borderRadius: 12, objectFit: 'cover' }} />
              <div style={{ fontSize: 14, color: '#000', fontWeight: 600 }}>{b.name}</div>
            </div>
          ))}
        </div>

        <button
          style={{
            background: '#000',
            color: '#fff',
            border: '1px solid rgba(255,255,255,0.35)',
            borderRadius: 24,
            padding: '16px 24px',
            fontSize: 18
          }}
          onClick={onClose}
        >
          Save Deck
        </button>
      </div>
    </Modal>
  )
}
