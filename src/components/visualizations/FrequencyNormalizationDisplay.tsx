import { useEffect, useRef, useState } from 'react'

interface FrequencyNormalizationDisplayProps {
  audioData: Float32Array | null
  sampleRate: number
  width?: number
  height?: number
}

export function FrequencyNormalizationDisplay({ 
  audioData,
  sampleRate = 44100,
  width = 700, 
  height = 400
}: FrequencyNormalizationDisplayProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [detectedFrequency, setDetectedFrequency] = useState<number>(0)
  const [normalizedFrequency, setNormalizedFrequency] = useState<number>(0)
  const [spectralData, setSpectralData] = useState<number[]>([])

  useEffect(() => {
    if (!audioData || audioData.length === 0) return

    const fftSize = 2048
    const fft = new Float32Array(fftSize)
    for (let i = 0; i < Math.min(fftSize, audioData.length); i++) {
      fft[i] = audioData[i]
    }

    const magnitudes: number[] = []
    for (let i = 0; i < fftSize / 2; i++) {
      const real = fft[i * 2] || 0
      const imag = fft[i * 2 + 1] || 0
      magnitudes.push(Math.sqrt(real * real + imag * imag))
    }

    setSpectralData(magnitudes)

    let maxMagnitude = 0
    let maxIndex = 0
    magnitudes.forEach((mag, i) => {
      if (mag > maxMagnitude) {
        maxMagnitude = mag
        maxIndex = i
      }
    })

    const frequency = (maxIndex * sampleRate) / fftSize
    setDetectedFrequency(frequency)

    let normalized = frequency
    if (frequency < 20) {
      normalized = frequency * Math.pow(2, Math.ceil(Math.log2(20 / frequency)))
    } else if (frequency > 20000) {
      normalized = frequency / Math.pow(2, Math.ceil(Math.log2(frequency / 20000)))
    }
    
    setNormalizedFrequency(normalized)

  }, [audioData, sampleRate])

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

    const graphHeight = height - 120
    const padding = 40

    ctx.strokeStyle = 'oklch(0.35 0 0)'
    ctx.lineWidth = 1
    
    const frequencyMarkers = [20, 100, 500, 1000, 5000, 10000, 20000]
    frequencyMarkers.forEach(freq => {
      const x = padding + (Math.log10(freq) / Math.log10(20000)) * (width - padding * 2)
      ctx.beginPath()
      ctx.moveTo(x, 20)
      ctx.lineTo(x, 20 + graphHeight)
      ctx.stroke()
      
      ctx.fillStyle = 'oklch(0.55 0 0)'
      ctx.font = '9px JetBrains Mono'
      ctx.textAlign = 'center'
      ctx.fillText(`${freq >= 1000 ? freq / 1000 + 'k' : freq}Hz`, x, 20 + graphHeight + 15)
    })

    if (spectralData.length > 0) {
      ctx.strokeStyle = 'oklch(0.70 0.15 150)'
      ctx.lineWidth = 1.5
      ctx.beginPath()

      spectralData.forEach((magnitude, i) => {
        const freq = (i * sampleRate) / (spectralData.length * 2)
        if (freq < 20 || freq > 20000) return
        
        const x = padding + (Math.log10(freq) / Math.log10(20000)) * (width - padding * 2)
        const normalized = Math.min(magnitude / 10, 1)
        const y = 20 + graphHeight - (normalized * graphHeight)
        
        if (i === 0) {
          ctx.moveTo(x, y)
        } else {
          ctx.lineTo(x, y)
        }
      })
      
      ctx.stroke()
    }

    if (detectedFrequency > 0) {
      const detectedX = padding + (Math.log10(Math.max(20, detectedFrequency)) / Math.log10(20000)) * (width - padding * 2)
      ctx.strokeStyle = 'oklch(0.75 0.20 25)'
      ctx.lineWidth = 2
      ctx.setLineDash([5, 5])
      ctx.beginPath()
      ctx.moveTo(detectedX, 20)
      ctx.lineTo(detectedX, 20 + graphHeight)
      ctx.stroke()
      ctx.setLineDash([])
      
      ctx.fillStyle = 'oklch(0.75 0.20 25)'
      ctx.font = 'bold 11px JetBrains Mono'
      ctx.textAlign = 'center'
      ctx.fillText('DETECTED', detectedX, 12)
    }

    if (normalizedFrequency > 0 && normalizedFrequency !== detectedFrequency) {
      const normalizedX = padding + (Math.log10(Math.max(20, normalizedFrequency)) / Math.log10(20000)) * (width - padding * 2)
      ctx.strokeStyle = 'oklch(0.75 0.15 75)'
      ctx.lineWidth = 2
      ctx.setLineDash([5, 5])
      ctx.beginPath()
      ctx.moveTo(normalizedX, 20)
      ctx.lineTo(normalizedX, 20 + graphHeight)
      ctx.stroke()
      ctx.setLineDash([])
      
      ctx.fillStyle = 'oklch(0.75 0.15 75)'
      ctx.font = 'bold 11px JetBrains Mono'
      ctx.textAlign = 'center'
      ctx.fillText('NORMALIZED', normalizedX, 12)
    }

    ctx.fillStyle = 'oklch(0.65 0 0)'
    ctx.font = '9px JetBrains Mono'
    ctx.textAlign = 'left'
    ctx.fillText('MAGNITUDE', 5, 25)

  }, [spectralData, detectedFrequency, normalizedFrequency, width, height, sampleRate])

  return (
    <div className="space-y-3">
      <canvas
        ref={canvasRef}
        style={{ width: `${width}px`, height: `${height}px` }}
        className="rounded-sm border border-border"
      />
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-card border border-border rounded-sm p-3">
          <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">
            Detected Frequency
          </div>
          <div className="font-mono text-2xl text-destructive">
            {detectedFrequency.toFixed(1)} Hz
          </div>
          <div className="text-xs text-muted-foreground mt-1">
            {detectedFrequency < 20 ? 'Infrasound' : detectedFrequency > 20000 ? 'Ultrasound' : 'Audible Range'}
          </div>
        </div>
        <div className="bg-card border border-border rounded-sm p-3">
          <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">
            Normalized (Audible)
          </div>
          <div className="font-mono text-2xl text-primary">
            {normalizedFrequency.toFixed(1)} Hz
          </div>
          <div className="text-xs text-muted-foreground mt-1">
            Human Hearing: 20-20,000 Hz
          </div>
        </div>
      </div>
    </div>
  )
}
