import { useState, useEffect, useCallback, useRef } from 'react'
import { SensorData, SensorConfig, SensorStatus } from '@/lib/sensorTypes'

interface SensorState {
  status: SensorStatus
  data: SensorData[]
  currentValue: number | number[]
}

export function useSensor(config: SensorConfig) {
  const [state, setState] = useState<SensorState>({
    status: 'inactive',
    data: [],
    currentValue: 0
  })
  
  const sensorRef = useRef<any>(null)
  const intervalRef = useRef<number | null>(null)
  const audioContextRef = useRef<AudioContext | null>(null)
  const analyserRef = useRef<AnalyserNode | null>(null)
  const geoWatchIdRef = useRef<number | null>(null)

  const generateSimulatedValue = useCallback(() => {
    const min = config.minValue ?? 0
    const max = config.maxValue ?? 100
    const range = max - min
    
    const baseValue = min + (range / 2)
    const variance = range * 0.1
    const noise = (Math.random() - 0.5) * variance
    
    return baseValue + noise + Math.sin(Date.now() / 1000) * variance * 0.5
  }, [config])

  const initializeSensor = useCallback(async () => {
    setState(prev => ({ ...prev, status: 'initializing' }))

    try {
      if (config.apiType === 'accelerometer') {
        if ('Accelerometer' in window) {
          const sensor = new (window as any).Accelerometer({ frequency: 60 })
          sensor.addEventListener('reading', () => {
            const axis = config.id.split('-')[1]
            const value = axis === 'x' ? sensor.x : axis === 'y' ? sensor.y : sensor.z
            updateSensorValue(value)
          })
          sensor.addEventListener('error', () => {
            setState(prev => ({ ...prev, status: 'error' }))
          })
          sensor.start()
          sensorRef.current = sensor
          setState(prev => ({ ...prev, status: 'active' }))
        } else {
          startSimulation()
        }
      } else if (config.apiType === 'gyroscope') {
        if ('Gyroscope' in window) {
          const sensor = new (window as any).Gyroscope({ frequency: 60 })
          sensor.addEventListener('reading', () => {
            const axis = config.id.split('-')[1]
            const value = axis === 'x' ? sensor.x : axis === 'y' ? sensor.y : sensor.z
            updateSensorValue(value)
          })
          sensor.addEventListener('error', () => {
            setState(prev => ({ ...prev, status: 'error' }))
          })
          sensor.start()
          sensorRef.current = sensor
          setState(prev => ({ ...prev, status: 'active' }))
        } else {
          startSimulation()
        }
      } else if (config.apiType === 'magnetometer') {
        if ('Magnetometer' in window) {
          const sensor = new (window as any).Magnetometer({ frequency: 60 })
          sensor.addEventListener('reading', () => {
            const axis = config.id.split('-')[1]
            const value = axis === 'x' ? sensor.x : axis === 'y' ? sensor.y : sensor.z
            updateSensorValue(value)
          })
          sensor.addEventListener('error', () => {
            setState(prev => ({ ...prev, status: 'error' }))
          })
          sensor.start()
          sensorRef.current = sensor
          setState(prev => ({ ...prev, status: 'active' }))
        } else {
          startSimulation()
        }
      } else if (config.apiType === 'light') {
        if ('AmbientLightSensor' in window) {
          const sensor = new (window as any).AmbientLightSensor({ frequency: 10 })
          sensor.addEventListener('reading', () => {
            updateSensorValue(sensor.illuminance)
          })
          sensor.addEventListener('error', () => {
            setState(prev => ({ ...prev, status: 'error' }))
          })
          sensor.start()
          sensorRef.current = sensor
          setState(prev => ({ ...prev, status: 'active' }))
        } else {
          startSimulation()
        }
      } else if (config.apiType === 'geolocation') {
        if ('geolocation' in navigator) {
          const watchId = navigator.geolocation.watchPosition(
            (position) => {
              let value = 0
              if (config.id.includes('latitude')) value = position.coords.latitude
              else if (config.id.includes('longitude')) value = position.coords.longitude
              else if (config.id.includes('speed')) value = position.coords.speed ?? 0
              else if (config.id.includes('accuracy')) value = position.coords.accuracy
              updateSensorValue(value)
              setState(prev => ({ ...prev, status: 'active' }))
            },
            () => {
              setState(prev => ({ ...prev, status: 'error' }))
            },
            { enableHighAccuracy: true }
          )
          geoWatchIdRef.current = watchId
        } else {
          startSimulation()
        }
      } else if (config.apiType === 'microphone') {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
          const audioContext = new AudioContext()
          const analyser = audioContext.createAnalyser()
          analyser.fftSize = 2048
          const source = audioContext.createMediaStreamSource(stream)
          source.connect(analyser)
          
          audioContextRef.current = audioContext
          analyserRef.current = analyser
          
          const updateAudio = () => {
            if (!analyserRef.current) return
            
            const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount)
            analyserRef.current.getByteFrequencyData(dataArray)
            
            if (config.id.includes('db')) {
              const average = dataArray.reduce((a, b) => a + b, 0) / dataArray.length
              const db = 20 * Math.log10(average / 255) + 100
              updateSensorValue(Math.max(0, db))
            } else if (config.id.includes('frequency')) {
              const maxIndex = dataArray.indexOf(Math.max(...Array.from(dataArray)))
              const frequency = maxIndex * audioContext.sampleRate / analyserRef.current.fftSize
              updateSensorValue(frequency)
            }
          }
          
          intervalRef.current = window.setInterval(updateAudio, 50)
          setState(prev => ({ ...prev, status: 'active' }))
        } catch {
          startSimulation()
        }
      } else if (config.apiType === 'ir') {
        if ('ProximitySensor' in window) {
          const sensor = new (window as any).ProximitySensor({ frequency: 10 })
          sensor.addEventListener('reading', () => {
            updateSensorValue(sensor.distance * 100)
          })
          sensor.addEventListener('error', () => {
            setState(prev => ({ ...prev, status: 'error' }))
          })
          sensor.start()
          sensorRef.current = sensor
          setState(prev => ({ ...prev, status: 'active' }))
        } else {
          startSimulation()
        }
      } else if (config.apiType === 'uv') {
        if ('UVSensor' in window) {
          const sensor = new (window as any).UVSensor({ frequency: 5 })
          sensor.addEventListener('reading', () => {
            updateSensorValue(sensor.uvIndex)
          })
          sensor.addEventListener('error', () => {
            setState(prev => ({ ...prev, status: 'error' }))
          })
          sensor.start()
          sensorRef.current = sensor
          setState(prev => ({ ...prev, status: 'active' }))
        } else {
          startSimulation()
        }
      } else {
        startSimulation()
      }
    } catch {
      startSimulation()
    }
  }, [config])

  const startSimulation = useCallback(() => {
    setState(prev => ({ ...prev, status: 'active' }))
    intervalRef.current = window.setInterval(() => {
      updateSensorValue(generateSimulatedValue())
    }, 100)
  }, [generateSimulatedValue])

  const updateSensorValue = useCallback((value: number | number[]) => {
    const data: SensorData = {
      timestamp: Date.now(),
      value,
      sensorId: config.id
    }
    
    setState(prev => ({
      ...prev,
      currentValue: value,
      data: [...prev.data.slice(-100), data]
    }))
  }, [config.id])

  const start = useCallback(() => {
    if (state.status === 'inactive' || state.status === 'error') {
      initializeSensor()
    }
  }, [state.status, initializeSensor])

  const stop = useCallback(() => {
    if (sensorRef.current && 'stop' in sensorRef.current) {
      sensorRef.current.stop()
    }
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
    }
    if (audioContextRef.current) {
      audioContextRef.current.close()
    }
    if (analyserRef.current) {
      analyserRef.current = null
    }
    if (geoWatchIdRef.current) {
      navigator.geolocation.clearWatch(geoWatchIdRef.current)
    }
    setState(prev => ({ ...prev, status: 'inactive' }))
  }, [])

  useEffect(() => {
    return () => {
      stop()
    }
  }, [stop])

  return {
    ...state,
    start,
    stop
  }
}
