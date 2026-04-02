import { useEffect, useRef } from 'react'

interface WaveformVisualizationProps {
  audioData: number[]
  width?: number
  height?: number
  color?: string
}

export function WaveformVisualization({ 
  audioData, 
  width = 600, 
  height = 150,
  color = 'oklch(0.75 0.15 75)'
}: WaveformVisualizationProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const dpr = window.devicePixelRatio || 1
    canvas.width = width * dpr
    canvas.height = height * dpr
    ctx.scale(dpr, dpr)

    ctx.fillStyle = 'oklch(0.25 0 0)'
    ctx.fillRect(0, 0, width, height)

    if (audioData.length === 0) return

    const sliceWidth = width / audioData.length
    let x = 0

    ctx.lineWidth = 2
    ctx.strokeStyle = color
    ctx.beginPath()

    for (let i = 0; i < audioData.length; i++) {
      const v = audioData[i] / 128.0
      const y = (v * height) / 2

      if (i === 0) {
        ctx.moveTo(x, y)
      } else {
        ctx.lineTo(x, y)
      }

      x += sliceWidth
    }

    ctx.lineTo(width, height / 2)
    ctx.stroke()
  }, [audioData, width, height, color])

  return (
    <canvas
      ref={canvasRef}
      style={{ width, height }}
      className="rounded border border-border"
    />
  )
}
