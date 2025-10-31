import React from 'react'
import { useWallet } from '@solana/wallet-adapter-react'
import { useWalletModal } from '@solana/wallet-adapter-react-ui'

type Props = {
  onConnect?: () => void
  onModeChange?: (mode: 'deck' | 'battle') => void
  mode: 'deck' | 'battle'
}

export const Navbar: React.FC<Props> = ({ onConnect, onModeChange, mode }) => {
  const { connected, publicKey, disconnect } = useWallet()
  const { setVisible } = useWalletModal()
  const [menuOpen, setMenuOpen] = React.useState(false)

  const buttonRef = React.useRef<HTMLButtonElement>(null)
  const dropdownRef = React.useRef<HTMLDivElement>(null)

  const shortAddress = publicKey
    ? `${publicKey.toBase58().slice(0, 4)}...${publicKey.toBase58().slice(-4)}`
    : ''

  const handleButtonClick = () => {
    if (!connected) setVisible(true)
    else setMenuOpen((prev) => !prev)
  }

  const handleDisconnect = async () => {
    await disconnect()
    setMenuOpen(false)
  }

  // 🧠 Close dropdown when clicking outside
  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node) &&
        !buttonRef.current?.contains(event.target as Node)
      ) {
        setMenuOpen(false)
      }
    }

    if (menuOpen) document.addEventListener('mousedown', handleClickOutside)
    else document.removeEventListener('mousedown', handleClickOutside)

    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [menuOpen])

  // 🟣 Toggle between deck ↔ battle
  const toggleMode = () => {
    if (!connected || !publicKey) return // only toggle if wallet connected
    const newMode = mode === 'deck' ? 'battle' : 'deck'
    onModeChange?.(newMode)
  }

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '24px 50px',
        borderBottom: '1px solid rgba(0,0,0,0.3)',
        boxSizing: 'border-box',
        background: 'transparent',
        zIndex: 50,
      }}
      data-name="navbar"
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 36 }}>
        <div
          style={{
            fontFamily:
              'system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif',
            fontWeight: 600,
            fontSize: 26,
            letterSpacing: -2,
            textAlign: 'center',
          }}
        >
          [SUPERULTRAMEGA]
        </div>

        {/* 🟡 Toggle container */}
        <div
          onClick={toggleMode}
          style={{
            display: 'flex',
            gap: 8,
            background: '#bdbdbd',
            border: '1px solid #b0b0b0',
            padding: 4,
            borderRadius: 24,
            cursor: connected ? 'pointer' : 'not-allowed',
            position: 'relative',
            overflow: 'hidden',
            width: 200,
            top: 5,
            height: 40,
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          {/* 🟢 Sliding highlight */}
          <div
            style={{
              position: 'absolute',
              top: 4,
              left: mode === 'deck' ? 4 : 'calc(50% + 4px)',
              width: 'calc(50% - 8px)',
              height: 'calc(100% - 8px)',
              background: '#282726',
              borderRadius: 20,
              transition: 'left 0.35s ease',
            }}
          />

          <div
            style={{
              flex: 1,
              textAlign: 'center',
              color: mode === 'deck' ? '#fff' : 'rgba(0,0,0,0.5)',
              fontWeight: 600,
              lineHeight: '20px',
              zIndex: 2,
              transition: 'color 0.3s ease',
            }}
          >
            My Deck
          </div>
          <div
            style={{
              flex: 1,
              textAlign: 'center',
              color: mode === 'battle' ? '#fff' : 'rgba(0,0,0,0.5)',
              fontWeight: 600,
              lineHeight: '20px',
              zIndex: 2,
              transition: 'color 0.3s ease',
            }}
          >
            Battle
          </div>
        </div>
      </div>

      {/* 🔳 Wallet button + dropdown */}
      <div style={{ position: 'relative' }}>
        <button
          ref={buttonRef}
          onClick={handleButtonClick}
          style={{
            background: '#000',
            color: '#fff',
            border: 0,
            borderRadius: 24,
            padding: '8px 24px',
            boxShadow: '0px 1px 0px rgba(17,27,43,0.05)',
            cursor: 'pointer',
            fontWeight: 600,
            fontSize: 16,
          }}
        >
          {connected ? shortAddress : 'Connect'}
        </button>

        {menuOpen && connected && (
          <div
            ref={dropdownRef}
            style={{
              position: 'absolute',
              right: 0,
              top: '110%',
              background: 'rgba(175, 170, 170, 1)',
              borderRadius: 12,
              minWidth: 130,
              boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
              zIndex: 100,
            }}
          >
            <button
              onClick={handleDisconnect}
              style={{
                width: '100%',
                background: 'none',
                border: 'none',
                color: '#000000ff',
                fontSize: 15,
                padding: '10px 16px',
                textAlign: 'center',
                cursor: 'pointer',
                fontWeight: 500,
              }}
            >
              disconnect
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
