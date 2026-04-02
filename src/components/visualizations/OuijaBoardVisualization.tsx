import { useEffect, useRef, useState } from 'react'
import { SensorData } from '@/lib/sensorTypes'

interface OuijaBoardVisualizationProps {
  data: Map<string, SensorData[]>
  width?: number
  height?: number
}

const LETTERS = [
  ['A', 'B', 'C', 'D', 'E', 'F', 'G'],
  ['H', 'I', 'J', 'K', 'L', 'M', 'N'],
  ['O', 'P', 'Q', 'R', 'S', 'T', 'U'],
  ['V', 'W', 'X', 'Y', 'Z']
]

const BOTTOM_ROW = ['YES', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', 'NO']

export function OuijaBoardVisualization({ data, width = 700, height = 500 }: OuijaBoardVisualizationProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [detectedLetters, setDetectedLetters] = useState<string[]>([])
  const [currentLetter, setCurrentLetter] = useState<string>('')
  const lastTriggerTime = useRef<number>(0)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const dpr = window.devicePixelRatio || 1
    canvas.width = width * dpr
    canvas.height = height * dpr
    ctx.scale(dpr, dpr)

    ctx.fillStyle = 'oklch(0.15 0 0)'
    ctx.fillRect(0, 0, width, height)

    const magnetX = data.get('magnetometer-x') || []
    const magnetY = data.get('magnetometer-y') || []
    const magnetZ = data.get('magnetometer-z') || []
    const accelX = data.get('linear-accel-x') || []
    const accelY = data.get('linear-accel-y') || []
    const wifiRssi = data.get('wifi-rssi') || []

    let totalFluctuation = 0
    if (magnetX.length > 5) {
      const recentX = magnetX.slice(-10)
      const recentY = magnetY.slice(-10)
      const recentZ = magnetZ.slice(-10)
      
      const variance = (values: SensorData[]) => {
        const nums = values.map(v => Array.isArray(v.value) ? v.value[0] : v.value)
        const mean = nums.reduce((a, b) => a + b, 0) / nums.length
        return nums.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / nums.length
      }

      totalFluctuation = variance(recentX) + variance(recentY) + variance(recentZ)
      
      if (accelX.length > 5) {
        totalFluctuation += variance(accelX.slice(-10)) * 2
        totalFluctuation += variance(accelY.slice(-10)) * 2
      }
      
      if (wifiRssi.length > 5) {
        totalFluctuation += variance(wifiRssi.slice(-10)) * 0.5
      }
    }

    const threshold = 5
    const now = Date.now()
    
    if (totalFluctuation > threshold && now - lastTriggerTime.current > 1500) {
      const allChars = [...LETTERS.flat(), ...BOTTOM_ROW]
      const selectedIndex = Math.floor((totalFluctuation * 137.5) % allChars.length)
      const letter = allChars[selectedIndex]
      
      setCurrentLetter(letter)
      lastTriggerTime.current = now
      
      setTimeout(() => {
        setDetectedLetters(prev => {
          const newLetters = [...prev, letter]
          return newLetters.slice(-20)
        })
      }, 500)
    }

    const padding = 40
    const letterSpacingY = (height - padding * 2 - 60) / (LETTERS.length + 1)
    
    LETTERS.forEach((row, rowIndex) => {
      const letterSpacingX = (width - padding * 2) / row.length
      row.forEach((letter, colIndex) => {
        const x = padding + colIndex * letterSpacingX + letterSpacingX / 2
        const y = padding + rowIndex * letterSpacingY + 20

        const isActive = letter === currentLetter
        
        ctx.beginPath()
        ctx.arc(x, y, 18, 0, Math.PI * 2)
        ctx.fillStyle = isActive ? 'oklch(0.75 0.15 75)' : 'oklch(0.30 0 0)'
        ctx.fill()
        
        ctx.strokeStyle = isActive ? 'oklch(0.85 0.18 75)' : 'oklch(0.45 0 0)'
        ctx.lineWidth = isActive ? 3 : 1
        ctx.stroke()

        ctx.fillStyle = isActive ? 'oklch(0.15 0 0)' : 'oklch(0.85 0 0)'
        ctx.font = isActive ? 'bold 18px JetBrains Mono' : 'bold 16px JetBrains Mono'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText(letter, x, y)
      })
    })

    const bottomY = padding + LETTERS.length * letterSpacingY + 20
    const bottomSpacingX = (width - padding * 2) / BOTTOM_ROW.length
    
    BOTTOM_ROW.forEach((item, index) => {
      const x = padding + index * bottomSpacingX + bottomSpacingX / 2
      const isActive = item === currentLetter
      
      ctx.beginPath()
      ctx.arc(x, bottomY, 18, 0, Math.PI * 2)
      ctx.fillStyle = isActive ? 'oklch(0.75 0.15 75)' : 'oklch(0.30 0 0)'
      ctx.fill()
      
      ctx.strokeStyle = isActive ? 'oklch(0.85 0.18 75)' : 'oklch(0.45 0 0)'
      ctx.lineWidth = isActive ? 3 : 1
      ctx.stroke()

      ctx.fillStyle = isActive ? 'oklch(0.15 0 0)' : 'oklch(0.85 0 0)'
      ctx.font = isActive ? 'bold 12px JetBrains Mono' : 'bold 10px JetBrains Mono'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(item, x, bottomY)
    })

    ctx.fillStyle = 'oklch(0.65 0 0)'
    ctx.font = '10px JetBrains Mono'
    ctx.textAlign = 'center'
    ctx.fillText(`FLUCTUATION: ${totalFluctuation.toFixed(2)}`, width / 2, height - 15)

  }, [data, width, height, currentLetter])

  return (
    <div className="space-y-3">
      <canvas
        ref={canvasRef}
        style={{ width: `${width}px`, height: `${height}px` }}
        className="rounded-sm border border-border"
      />
      <div className="bg-card border border-border rounded-sm p-4">
        <div className="text-xs text-muted-foreground uppercase tracking-wider mb-2">
          Detected Message
        </div>
        <div className="font-mono text-xl text-primary min-h-[32px] break-all">
          {detectedLetters.join('')}
        </div>
      </div>
    </div>
  )
}
