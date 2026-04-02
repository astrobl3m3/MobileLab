import { useEffect, useRef, useState } from 'react'
import { SensorData } from '@/lib/sensorTypes'
import { useKV } from '@github/spark/hooks'

interface HeatmapPoint {
  x: number
  y: number
  intensity: number
  timestamp: number
}

interface ParanormalHeatmapProps {
  data: Map<string, SensorData[]>
  width?: number
  height?: number
}

export function ParanormalHeatmap({ data, width = 700, height = 500 }: ParanormalHeatmapProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [heatmapData, setHeatmapData] = useKV<HeatmapPoint[]>('paranormal-heatmap-data', [])
  const [isRecording, setIsRecording] = useState(false)
  const [totalEvents, setTotalEvents] = useState(0)

  useEffect(() => {
    if (!isRecording) return

    const magnetX = data.get('magnetometer-x') || []
    const magnetY = data.get('magnetometer-y') || []
    const magnetZ = data.get('magnetometer-z') || []
    const temp = data.get('temperature') || []
    const motion = data.get('camera-motion') || []
    const wifi = data.get('wifi-rssi') || []

    if (magnetX.length < 5) return

    const recentMagnetX = magnetX.slice(-10)
    const recentMagnetY = magnetY.slice(-10)
    const recentMagnetZ = magnetZ.slice(-10)

    const calculateVariance = (values: SensorData[]) => {
      const nums = values.map(v => Array.isArray(v.value) ? v.value[0] : v.value)
      const mean = nums.reduce((a, b) => a + b, 0) / nums.length
      return nums.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / nums.length
    }

    let activityScore = 0
    activityScore += calculateVariance(recentMagnetX) * 2
    activityScore += calculateVariance(recentMagnetY) * 2
    activityScore += calculateVariance(recentMagnetZ) * 2

    if (temp.length > 5) {
      activityScore += calculateVariance(temp.slice(-10)) * 5
    }

    if (motion.length > 0) {
      const lastMotion = motion[motion.length - 1]
      const motionVal = Array.isArray(lastMotion.value) ? lastMotion.value[0] : lastMotion.value
      activityScore += motionVal * 3
    }

    if (wifi.length > 5) {
      activityScore += calculateVariance(wifi.slice(-10)) * 0.5
    }

    const threshold = 8
    if (activityScore > threshold) {
      const x = Math.random() * width
      const y = Math.random() * height
      const intensity = Math.min(activityScore / 50, 1)

      setHeatmapData(current => {
        const newPoint: HeatmapPoint = { x, y, intensity, timestamp: Date.now() }
        const updated = [...(current || []), newPoint]
        return updated.slice(-200)
      })

      setTotalEvents(prev => prev + 1)
    }

    const decayInterval = setInterval(() => {
      setHeatmapData(current => {
        const now = Date.now()
        return (current || [])
          .map(point => ({
            ...point,
            intensity: point.intensity * 0.98
          }))
          .filter(point => point.intensity > 0.05 && now - point.timestamp < 300000)
      })
    }, 1000)

    return () => clearInterval(decayInterval)
  }, [data, isRecording, width, height, setHeatmapData])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const dpr = window.devicePixelRatio || 1
    canvas.width = width * dpr
    canvas.height = height * dpr
    ctx.scale(dpr, dpr)

    ctx.fillStyle = 'oklch(0.10 0 0)'
    ctx.fillRect(0, 0, width, height)

    ctx.strokeStyle = 'oklch(0.25 0 0)'
    ctx.lineWidth = 1
    const gridSize = 50
    for (let x = 0; x < width; x += gridSize) {
      ctx.beginPath()
      ctx.moveTo(x, 0)
      ctx.lineTo(x, height)
      ctx.stroke()
    }
    for (let y = 0; y < height; y += gridSize) {
      ctx.beginPath()
      ctx.moveTo(0, y)
      ctx.lineTo(width, y)
      ctx.stroke()
    }

    (heatmapData || []).forEach(point => {
      const gradient = ctx.createRadialGradient(point.x, point.y, 0, point.x, point.y, 40)
      
      const alpha = point.intensity * 0.8
      gradient.addColorStop(0, `oklch(0.75 0.25 30 / ${alpha})`)
      gradient.addColorStop(0.5, `oklch(0.70 0.20 25 / ${alpha * 0.5})`)
      gradient.addColorStop(1, `oklch(0.60 0.15 20 / 0)`)

      ctx.fillStyle = gradient
      ctx.beginPath()
      ctx.arc(point.x, point.y, 40, 0, Math.PI * 2)
      ctx.fill()

      ctx.fillStyle = `oklch(0.95 0.25 75 / ${alpha})`
      ctx.beginPath()
      ctx.arc(point.x, point.y, 3, 0, Math.PI * 2)
      ctx.fill()
    })

    ctx.fillStyle = 'oklch(0.70 0 0)'
    ctx.font = '11px JetBrains Mono'
    ctx.textAlign = 'left'
    ctx.fillText(`ACTIVE HOTSPOTS: ${(heatmapData || []).filter(p => p.intensity > 0.3).length}`, 10, 20)
    ctx.fillText(`TOTAL EVENTS: ${totalEvents}`, 10, 35)
    ctx.fillText(`STATUS: ${isRecording ? 'MONITORING' : 'PAUSED'}`, 10, 50)

  }, [heatmapData, width, height, totalEvents, isRecording])

  const clearHeatmap = () => {
    setHeatmapData([])
    setTotalEvents(0)
  }

  return (
    <div className="space-y-3">
      <canvas
        ref={canvasRef}
        style={{ width: `${width}px`, height: `${height}px` }}
        className="rounded-sm border border-border"
      />
      <div className="flex gap-3">
        <button
          onClick={() => setIsRecording(!isRecording)}
          className="px-4 py-2 rounded-sm bg-primary text-primary-foreground font-mono text-xs hover:bg-primary/90 transition-colors"
        >
          {isRecording ? 'PAUSE MONITORING' : 'START MONITORING'}
        </button>
        <button
          onClick={clearHeatmap}
          className="px-4 py-2 rounded-sm bg-secondary text-secondary-foreground font-mono text-xs hover:bg-secondary/90 transition-colors"
        >
          CLEAR HEATMAP
        </button>
        <div className="flex-1 bg-card border border-border rounded-sm px-4 py-2 flex items-center justify-between">
          <div className="text-xs text-muted-foreground">
            Paranormal activity hotspots tracked over time
          </div>
          <div className="font-mono text-sm text-primary">
            {(heatmapData || []).length} points
          </div>
        </div>
      </div>
    </div>
  )
}
