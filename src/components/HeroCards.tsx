import React, { useRef, useEffect } from 'react'

export const HeroCards: React.FC = () => {
  const imgRef = useRef<HTMLImageElement>(null)
  const wrapperRef = useRef<HTMLDivElement>(null)

  // Store state in refs so it survives re-renders
  const targetX = useRef(0)
  const targetY = useRef(0)
  const currentX = useRef(0)
  const currentY = useRef(0)
  const frameRef = useRef<number | null>(null)


  // Animation loop
  const updateTilt = () => {
    const img = imgRef.current
    if (!img) return

    currentX.current += (targetX.current - currentX.current) * 0.1
    currentY.current += (targetY.current - currentY.current) * 0.1

    img.style.transform = `scale(1.05) rotateX(${currentY.current}deg) rotateY(${currentX.current}deg)`
    frameRef.current = requestAnimationFrame(updateTilt)
  }

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    const centerX = rect.width / 2
    const centerY = rect.height / 2

    const rotateY = ((x - centerX) / centerX) * 15 // left-right
    const rotateX = -((y - centerY) / centerY) * 15 // up-down

    targetX.current = rotateY
    targetY.current = rotateX
  }

  const handleMouseLeave = () => {
    targetX.current = 0
    targetY.current = 0
  }

  useEffect(() => {
  frameRef.current = requestAnimationFrame(updateTilt)
  return () => {
    if (frameRef.current) cancelAnimationFrame(frameRef.current)
  }
}, [])


  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        paddingTop: 240,
        paddingBottom: 0,
        paddingLeft: 45,
        overflow: 'visible',
        perspective: '1000px',
      }}
    >
      <div
        ref={wrapperRef}
        style={{
          animation: 'floaty 5s ease-in-out infinite',
          transformStyle: 'preserve-3d',
        }}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      >
        <img
          ref={imgRef}
          src="/assets/centercardsdisplay.png"
          alt="Center cards display"
          style={{
            width: '1600px',
            minWidth: '1500px',
            height: 'auto',
            borderRadius: 16,
            objectFit: 'contain',
            userSelect: 'none',
            transform: 'scale(1)',
            transition: 'filter 0.3s ease',
            imageRendering: 'auto',
          }}
        />
      </div>

      <style>
        {`
          @keyframes floaty {
            0% { transform: translateY(0px); }
            50% { transform: translateY(-32px); }
            100% { transform: translateY(0px); }
          }
        `}
      </style>
    </div>
  )
}
