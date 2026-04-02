import { useEffect, useRef } from 'react'
import { SensorData } from '@/lib/sensorTypes'

interface RadarVisualizationProps {
  data: Map<string, SensorData[]>
  width?: number
  height?: number
}

export function RadarVisualization({ data, width = 400, height = 400 }: RadarVisualizationProps) {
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

    ctx.fillStyle = 'oklch(0.20 0 0)'
    ctx.fillRect(0, 0, width, height)

    const centerX = width / 2
    const centerY = height / 2
    const maxRadius = Math.min(width, height) / 2 - 20

    ctx.strokeStyle = 'oklch(0.35 0 0)'
    ctx.lineWidth = 1
    for (let i = 1; i <= 5; i++) {
      const radius = (maxRadius * i) / 5
      ctx.beginPath()
      ctx.arc(centerX, centerY, radius, 0, Math.PI * 2)
      ctx.stroke()
    }

    for (let i = 0; i < 8; i++) {
      const angle = (Math.PI * 2 * i) / 8
      ctx.beginPath()
      ctx.moveTo(centerX, centerY)
      ctx.lineTo(
        centerX + Math.cos(angle) * maxRadius,
        centerY + Math.sin(angle) * maxRadius
      )
      ctx.stroke()
    }

    const dataEntries = Array.from(data.entries())
    dataEntries.forEach(([sensorId, sensorData], index) => {
      const lastPoint = sensorData[sensorData.length - 1]
      if (!lastPoint) return

      const value = Array.isArray(lastPoint.value) ? lastPoint.value[0] : lastPoint.value
      const normalizedValue = Math.abs(value) / 100
      const angle = (Math.PI * 2 * index) / Math.max(dataEntries.length, 1) - Math.PI / 2
      
      const distance = Math.min(normalizedValue * maxRadius, maxRadius)
      const x = centerX + Math.cos(angle) * distance
      const y = centerY + Math.sin(angle) * distance

      ctx.fillStyle = `oklch(0.75 0.15 ${index * (360 / dataEntries.length)})`
      ctx.beginPath()
      ctx.arc(x, y, 5, 0, Math.PI * 2)
      ctx.fill()
    })

    ctx.fillStyle = 'oklch(0.75 0.15 75)'
    ctx.globalAlpha = 0.3
    ctx.beginPath()
    dataEntries.forEach(([sensorId, sensorData], index) => {
      const lastPoint = sensorData[sensorData.length - 1]
      if (!lastPoint) return

      const value = Array.isArray(lastPoint.value) ? lastPoint.value[0] : lastPoint.value
      const normalizedValue = Math.abs(value) / 100
      const angle = (Math.PI * 2 * index) / Math.max(dataEntries.length, 1) - Math.PI / 2
      
      const distance = Math.min(normalizedValue * maxRadius, maxRadius)
      const x = centerX + Math.cos(angle) * distance
      const y = centerY + Math.sin(angle) * distance

      if (index === 0) {
        ctx.moveTo(x, y)
      } else {
        ctx.lineTo(x, y)
      }
    })
    ctx.closePath()
    ctx.fill()
    ctx.globalAlpha = 1

  }, [data, width, height])

  return (
    <canvas
      ref={canvasRef}
      style={{ width: `${width}px`, height: `${height}px` }}
      className="rounded-sm"
    />
  )
}
