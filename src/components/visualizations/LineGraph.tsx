import { useEffect, useRef } from 'react'
import { SensorData, SensorConfig } from '@/lib/sensorTypes'

interface LineGraphProps {
  data: SensorData[]
  config: SensorConfig
  width?: number
  height?: number
  color?: string
}

export function LineGraph({ data, config, width = 400, height = 200, color = 'oklch(0.75 0.15 75)' }: LineGraphProps) {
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

    if (data.length === 0) return

    const minValue = config.minValue ?? Math.min(...data.map(d => Array.isArray(d.value) ? d.value[0] : d.value))
    const maxValue = config.maxValue ?? Math.max(...data.map(d => Array.isArray(d.value) ? d.value[0] : d.value))
    const range = maxValue - minValue || 1

    const padding = 30
    const graphWidth = width - padding * 2
    const graphHeight = height - padding * 2

    ctx.strokeStyle = 'oklch(0.35 0 0)'
    ctx.lineWidth = 1
    for (let i = 0; i <= 5; i++) {
      const y = padding + (graphHeight * i) / 5
      ctx.beginPath()
      ctx.moveTo(padding, y)
      ctx.lineTo(width - padding, y)
      ctx.stroke()
      
      const value = maxValue - (range * i) / 5
      ctx.fillStyle = 'oklch(0.65 0 0)'
      ctx.font = '10px JetBrains Mono'
      ctx.textAlign = 'right'
      ctx.fillText(value.toFixed(1), padding - 5, y + 3)
    }

    ctx.strokeStyle = color
    ctx.lineWidth = 2
    ctx.beginPath()

    data.forEach((point, index) => {
      const value = Array.isArray(point.value) ? point.value[0] : point.value
      const x = padding + (index / Math.max(data.length - 1, 1)) * graphWidth
      const y = padding + graphHeight - ((value - minValue) / range) * graphHeight

      if (index === 0) {
        ctx.moveTo(x, y)
      } else {
        ctx.lineTo(x, y)
      }
    })

    ctx.stroke()

    const lastPoint = data[data.length - 1]
    const lastValue = lastPoint ? (Array.isArray(lastPoint.value) ? lastPoint.value[0] : lastPoint.value) : undefined

    if (lastValue !== undefined) {
      ctx.fillStyle = color
      ctx.font = 'bold 14px JetBrains Mono'
      ctx.textAlign = 'left'
      ctx.fillText(
        `${lastValue.toFixed(2)} ${config.unit}`,
        padding,
        height - 10
      )
    }
  }, [data, config, width, height, color])

  return (
    <canvas
      ref={canvasRef}
      style={{ width: `${width}px`, height: `${height}px` }}
      className="rounded-sm"
    />
  )
}
