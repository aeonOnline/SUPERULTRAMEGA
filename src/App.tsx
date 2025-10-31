import './App.css'
import React, { useEffect, useState, useRef } from 'react'
import { Navbar } from './components/Navbar'
import { HeroCards } from './components/HeroCards'
import { CTA } from './components/CTA'
import { Modal } from './components/Modal'
import { PackReveal } from './components/PackReveal'
import { DeckScreen } from './components/DeckScreen'

import { useWalletModal } from '@solana/wallet-adapter-react-ui'
import { useWallet } from '@solana/wallet-adapter-react'
import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)

interface CardData {
  name: string
  attack: number
  health: number
  percentChange: number
}

export default function App() {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [stage, setStage] = useState<'pack' | 'reveal'>('pack')
  const [showDeckScreen, setShowDeckScreen] = useState(false)
  const [hasCheckedCards, setHasCheckedCards] = useState(false)
  const [mode, setMode] = useState<'deck' | 'battle'>('deck')
  const [mousePos, setMousePos] = useState({ x: 50, y: 50 })

  const [userCardIds, setUserCardIds] = useState<string[]>([])
  const [userCardNames, setUserCardNames] = useState<string[]>([])
  const [userFullCards, setUserFullCards] = useState<CardData[]>([])
  const [revealedCards, setRevealedCards] = useState<string[]>([])
  const [priceMap, setPriceMap] = useState<Record<string, number>>({})

  const { connected, publicKey } = useWallet()
  const { setVisible } = useWalletModal()
  const battleMusicRef = useRef<HTMLAudioElement | null>(null)
  const isRevealingRef = useRef(false)

  const getWalletAddr = () => publicKey?.toBase58().toLowerCase()

  // === FETCH COINGECKO PRICES (NO MAPPING) ===
  const fetchPrices = async (cardNames: string[]) => {
    if (cardNames.length === 0) return {}

    const ids = cardNames.map(name => name.toLowerCase()).filter(Boolean)

    if (ids.length === 0) return {}

    const url = `https://api.coingecko.com/api/v3/simple/price?vs_currencies=usd&ids=${ids.join(
      ','
    )}&include_24hr_change=true&precision=2`

    try {
      const response = await fetch(url, {
        method: 'GET',
        headers: { 'x-cg-demo-api-key': import.meta.env.VITE_COINGECKO_KEY },
      })

      if (!response.ok) throw new Error('API error')

      const data = await response.json()
      console.log(data)
      const result: Record<string, number> = {}
      cardNames.forEach(name => {
        const id = name.toLowerCase()
        if (data[id]?.usd_24h_change !== undefined) {
          result[id] = Number(data[id].usd_24h_change.toFixed(2))
        } else {
          result[id] = 0
        }
      })

      return result
    } catch (error) {
      console.error('CoinGecko fetch error:', error)
      const fallback: Record<string, number> = {}
      cardNames.forEach(name => {
        fallback[name.toLowerCase()] = 0
      })
      return fallback
    }
  }

  // === LOAD USER + PRICES (ON CONNECT) ===
  useEffect(() => {
    if (!connected || !publicKey) {
      setShowDeckScreen(false)
      setHasCheckedCards(false)
      setIsModalOpen(false)
      setStage('pack')
      setMode('deck')
      isRevealingRef.current = false
      setUserCardIds([])
      setUserCardNames([])
      setUserFullCards([])
      setPriceMap({})
      return
    }

    const addr = getWalletAddr()

    const loadUser = async () => {
      setHasCheckedCards(false)

      const { data: player, error } = await supabase
        .from('players')
        .select('card_ids')
        .eq('wallet_address', addr)
        .maybeSingle()

      if (error && error.code !== 'PGRST116') {
        console.error('Error loading player:', error)
        setHasCheckedCards(true)
        return
      }

      if (!player || !player.card_ids || player.card_ids.length === 0) {
        console.log('No cards for wallet:', addr)
        setUserCardIds([])
        setUserCardNames([])
        setUserFullCards([])
        setShowDeckScreen(false)
        setHasCheckedCards(true)
        return
      }

      const { data: cards, error: cardError } = await supabase
        .from('cards')
        .select('id, name, attack, defence')
        .in('id', player.card_ids)

      if (cardError || !cards) {
        console.error('Error loading card details:', cardError)
        setHasCheckedCards(true)
        return
      }

      const uniqueMap = new Map(cards.map(c => [c.id, c]))
      const uniqueCards = Array.from(uniqueMap.values())
      const names = uniqueCards.map(c => c.name)

      const prices = await fetchPrices(names)
      setPriceMap(prices)

      const fullCards: CardData[] = uniqueCards.map(c => ({
        name: c.name,
        attack: c.attack,
        health: c.defence,
        percentChange: prices[c.name.toLowerCase()] ?? 0
      }))

      setUserCardIds(uniqueCards.map(c => c.id))
      setUserCardNames(names)
      setUserFullCards(fullCards)
      if (!isRevealingRef.current) {
        setShowDeckScreen(true)
      }
      setHasCheckedCards(true)
    }

    loadUser()
  }, [connected, publicKey])

  // === REFETCH PRICES WHEN ENTERING BATTLE MODE ===
  useEffect(() => {
    if (mode === 'battle' && showDeckScreen && userCardNames.length > 0) {
      const refreshBattlePrices = async () => {
        const newPrices = await fetchPrices(userCardNames)
        setPriceMap(prev => ({ ...prev, ...newPrices }))

        setUserFullCards(prev =>
          prev.map(card => ({
            ...card,
            percentChange: newPrices[card.name.toLowerCase()] ?? card.percentChange
          }))
        )
      }

      refreshBattlePrices()
    }
  }, [mode, showDeckScreen, userCardNames])

  // === Music & Mode ===
  useEffect(() => {
    document.body.classList.toggle('battle-mode', mode === 'battle')
    if (mode === 'battle') {
      if (!battleMusicRef.current) {
        battleMusicRef.current = new Audio('/sounds/battle-theme.mp3')
        battleMusicRef.current.loop = true
        battleMusicRef.current.volume = 0.4
      }
      battleMusicRef.current.play().catch(() => {})
    } else {
      battleMusicRef.current?.pause()
      battleMusicRef.current && (battleMusicRef.current.currentTime = 0)
    }
  }, [mode])

  // === Mouse Parallax ===
  useEffect(() => {
    const handleMove = (e: MouseEvent) => {
      const x = (e.clientX / window.innerWidth) * 100
      const y = (e.clientY / window.innerHeight) * 100
      setMousePos({ x, y })
    }
    window.addEventListener('mousemove', handleMove)
    return () => window.removeEventListener('mousemove', handleMove)
  }, [])

  // === Open Pack: Assign 5 Random Weighted Cards + Real Price ===
  const handleOpenPack = async () => {
    if (!publicKey) return

    try {
      const addr = getWalletAddr()

      const { data: allCards, error } = await supabase
        .from('cards')
        .select('id, name, weight, attack, defence')

      if (error || !allCards || allCards.length === 0) {
        throw new Error('No cards in database')
      }

      const pool: string[] = []
      for (const card of allCards) {
        for (let i = 0; i < (card.weight || 1); i++) {
          pool.push(card.id)
        }
      }

      if (pool.length === 0) throw new Error('No weighted cards')

      const selectedSet = new Set<string>()
      const shuffled = pool.sort(() => Math.random() - 0.5)
      let i = 0
      while (selectedSet.size < 5 && i < shuffled.length) {
        selectedSet.add(shuffled[i])
        i++
      }

      if (selectedSet.size < 5) throw new Error('Not enough unique cards')

      const selectedIds = Array.from(selectedSet)
      const selectedFull = allCards.filter(c => selectedIds.includes(c.id))
      const selectedNames = selectedFull.map(c => c.name)

      const prices = await fetchPrices(selectedNames)
      setPriceMap(prev => ({ ...prev, ...prices }))

      const selectedCardData: CardData[] = selectedFull.map(c => ({
        name: c.name,
        attack: c.attack,
        health: c.defence,
        percentChange: prices[c.name.toLowerCase()] ?? 0
      }))

      const { error: upsertError } = await supabase
        .from('players')
        .upsert({
          wallet_address: addr,
          card_ids: selectedIds
        }, { onConflict: 'wallet_address' })

      if (upsertError) throw upsertError

      setRevealedCards(selectedNames)
      setUserCardIds(selectedIds)
      setUserCardNames(selectedNames)
      setUserFullCards(selectedCardData)
      setStage('reveal')
      isRevealingRef.current = true

    } catch (e: any) {
      console.error('Pack error:', e)
      alert('Failed to open pack: ' + e.message)
    }
  }

  const handleRevealContinue = () => {
    setTimeout(() => {
      setIsModalOpen(false)
      setStage('pack')
      setShowDeckScreen(true)
      isRevealingRef.current = false
    }, 500)
  }

  const handleConnect = () => {
    if (!connected) {
      setVisible(true)
      return
    }
    setIsModalOpen(true)
    setStage('pack')
  }

  const handleClose = () => {
    setIsModalOpen(false)
    setStage('pack')
    isRevealingRef.current = false
  }

  const handleModeChange = (newMode: 'deck' | 'battle') => {
    if (!connected || !publicKey) return
    if (userCardNames.length === 0) {
      setMode('deck')
      return
    }
    setMode(newMode)
  }

  return (
    <div className="app-container">
      <div
        className={`bg-layer ${
          mode === 'battle'
            ? 'battle-bg'
            : showDeckScreen && connected
            ? 'deck-bg deck-active'
            : 'deck-bg'
        }`}
        style={mode === 'battle' ? {
          backgroundPosition: `${mousePos.x}% ${mousePos.y}%`,
          transition: 'background-position 0.2s ease',
        } : {}}
      />

      {mode === 'battle' && <div className="battle-overlay" />}

      <div className={`content ${mode === 'battle' ? 'battle-mode' : ''}`}>
        <Navbar onConnect={handleConnect} onModeChange={handleModeChange} mode={mode} />

        {!connected ? (
          <>
            <HeroCards />
            <CTA onConnect={handleConnect} connected={connected} />
          </>
        ) : !showDeckScreen && hasCheckedCards ? (
          <>
            <HeroCards />
            <div style={{ display: 'flex', justifyContent: 'center', marginTop: 36 }}>
              <button
                onClick={() => { setStage('pack'); setIsModalOpen(true) }}
                style={{
                  background: '#000', color: '#fff', border: 0, borderRadius: 24,
                  padding: '12px 36px', fontSize: 18, fontWeight: 600,
                  boxShadow: '0 2px 8px rgba(0,0,0,0.15)', cursor: 'pointer',
                }}
              >
                Show Pack
              </button>
            </div>
          </>
        ) : showDeckScreen ? (
          <DeckScreen cards={userFullCards} mode={mode} />
        ) : (
          <div style={{ height: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ fontSize: 18, color: '#666' }}>Loading your deck...</div>
          </div>
        )}

        <Modal open={isModalOpen} onClose={handleClose}>
          {stage === 'pack' ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24 }}>
              <div style={{ fontSize: 22, fontWeight: 500, color: '#000' }}>Unlock Pack</div>
              <div
                style={{
                  width: 234, height: 302, borderRadius: 12, border: '2px solid #000',
                  position: 'relative', overflow: 'hidden', cursor: 'pointer',
                }}
                onClick={handleOpenPack}
              >
                <img src="/assets/hehe.gif" alt="Pack" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                <div style={{
                  position: 'absolute', inset: -2,
                  boxShadow: 'inset 0px 10px 32px rgba(255,255,255,0.4)',
                  borderRadius: 12, pointerEvents: 'none',
                }} />
              </div>
              <div style={{ fontSize: 16, opacity: 0.6 }}>Click to open</div>
            </div>
          ) : (
            <PackReveal onContinue={handleRevealContinue} cards={revealedCards} />
          )}
        </Modal>
      </div>
    </div>
  )
}