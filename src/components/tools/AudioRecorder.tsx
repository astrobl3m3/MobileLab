import { useState, useRef, useEffect } from 'react'
import { useKV } from '@github/spark/hooks'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Slider } from '@/components/ui/slider'
import { WaveformVisualization } from '@/components/visualizations/WaveformVisualization'
import { Microphone, Stop, Play, Pause, Trash, Download, Gear } from '@phosphor-icons/react'
import { toast } from 'sonner'

interface AudioRecording {
  id: string
  timestamp: number
  duration: number
  audioUrl: string
  waveformData: number[]
  quality: string
}

export function AudioRecorder() {
  const [recordings, setRecordings] = useKV<AudioRecording[]>('audio-recordings', [])
  const [isRecording, setIsRecording] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [playingId, setPlayingId] = useState<string | null>(null)
  const [playbackSpeed, setPlaybackSpeed] = useState(1.0)
  const [recordQuality, setRecordQuality] = useState<'low' | 'medium' | 'high'>('medium')
  const [settingsOpen, setSettingsOpen] = useState(false)
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const audioChunksRef = useRef<Blob[]>([])
  const recordingStartTimeRef = useRef<number>(0)
  const intervalRef = useRef<number | null>(null)
  const audioContextRef = useRef<AudioContext | null>(null)
  const analyserRef = useRef<AnalyserNode | null>(null)
  const waveformDataRef = useRef<number[]>([])
  const audioElementRef = useRef<HTMLAudioElement | null>(null)

  const getQualitySettings = () => {
    switch (recordQuality) {
      case 'low':
        return { audioBitsPerSecond: 32000, sampleRate: 16000 }
      case 'high':
        return { audioBitsPerSecond: 192000, sampleRate: 48000 }
      default:
        return { audioBitsPerSecond: 96000, sampleRate: 44100 }
    }
  }

  const startRecording = async () => {
    try {
      const qualitySettings = getQualitySettings()
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          sampleRate: qualitySettings.sampleRate,
          echoCancellation: true,
          noiseSuppression: true
        }
      })
      
      const audioContext = new AudioContext()
      const analyser = audioContext.createAnalyser()
      analyser.fftSize = 2048
      const source = audioContext.createMediaStreamSource(stream)
      source.connect(analyser)
      
      audioContextRef.current = audioContext
      analyserRef.current = analyser
      waveformDataRef.current = []
      
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'audio/webm',
        audioBitsPerSecond: qualitySettings.audioBitsPerSecond
      })
      
      audioChunksRef.current = []
      
      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data)
        }
      }
      
      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' })
        const audioUrl = URL.createObjectURL(audioBlob)
        const duration = (Date.now() - recordingStartTimeRef.current) / 1000
        
        const newRecording: AudioRecording = {
          id: `recording-${Date.now()}`,
          timestamp: Date.now(),
          duration,
          audioUrl,
          waveformData: waveformDataRef.current.slice(0, 500),
          quality: recordQuality
        }
        
        setRecordings(current => [...(current || []), newRecording])
        toast.success(`Recording saved (${duration.toFixed(1)}s)`)
        
        stream.getTracks().forEach(track => track.stop())
        if (audioContextRef.current) {
          audioContextRef.current.close()
        }
      }
      
      mediaRecorder.start()
      mediaRecorderRef.current = mediaRecorder
      recordingStartTimeRef.current = Date.now()
      setIsRecording(true)
      setCurrentTime(0)
      
      const updateWaveform = () => {
        if (!analyserRef.current) return
        
        const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount)
        analyserRef.current.getByteTimeDomainData(dataArray)
        
        const average = dataArray.reduce((a, b) => a + b, 0) / dataArray.length
        waveformDataRef.current.push(average)
      }
      
      intervalRef.current = window.setInterval(() => {
        setCurrentTime((Date.now() - recordingStartTimeRef.current) / 1000)
        updateWaveform()
      }, 100)
      
      toast.success('Recording started')
    } catch (error) {
      toast.error('Failed to start recording')
    }
  }

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop()
      setIsRecording(false)
      
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }

  const playRecording = (recording: AudioRecording) => {
    if (playingId === recording.id) {
      audioElementRef.current?.pause()
      setPlayingId(null)
      return
    }
    
    if (audioElementRef.current) {
      audioElementRef.current.pause()
    }
    
    const audio = new Audio(recording.audioUrl)
    audio.playbackRate = playbackSpeed
    audio.play()
    
    audio.onended = () => {
      setPlayingId(null)
    }
    
    audioElementRef.current = audio
    setPlayingId(recording.id)
  }

  const deleteRecording = (id: string) => {
    setRecordings(current => (current || []).filter(r => r.id !== id))
    if (playingId === id) {
      audioElementRef.current?.pause()
      setPlayingId(null)
    }
    toast.success('Recording deleted')
  }

  const downloadRecording = (recording: AudioRecording) => {
    const a = document.createElement('a')
    a.href = recording.audioUrl
    a.download = `sensorlab-audio-${recording.timestamp}.webm`
    a.click()
    toast.success('Recording downloaded')
  }

  useEffect(() => {
    if (audioElementRef.current) {
      audioElementRef.current.playbackRate = playbackSpeed
    }
  }, [playbackSpeed])

  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
      if (audioContextRef.current) {
        audioContextRef.current.close()
      }
      if (audioElementRef.current) {
        audioElementRef.current.pause()
      }
    }
  }, [])

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Microphone size={16} className="mr-2" />
          Audio Recorder
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Audio Recorder</DialogTitle>
          <DialogDescription>
            Record audio with waveform visualization and playback controls
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          <div className="flex items-center justify-between gap-4">
            {isRecording ? (
              <Button onClick={stopRecording} variant="destructive" size="lg">
                <Stop size={20} weight="fill" className="mr-2" />
                Stop Recording ({currentTime.toFixed(1)}s)
              </Button>
            ) : (
              <Button onClick={startRecording} variant="default" size="lg">
                <Microphone size={20} className="mr-2" />
                Start Recording
              </Button>
            )}

            <Dialog open={settingsOpen} onOpenChange={setSettingsOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm">
                  <Gear size={16} className="mr-2" />
                  Settings
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Recording Settings</DialogTitle>
                  <DialogDescription>
                    Configure audio recording and playback preferences
                  </DialogDescription>
                </DialogHeader>
                
                <div className="space-y-6 py-4">
                  <div className="space-y-2">
                    <Label>Recording Quality</Label>
                    <Select value={recordQuality} onValueChange={(v) => setRecordQuality(v as 'low' | 'medium' | 'high')}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="low">Low (32 kbps, 16 kHz)</SelectItem>
                        <SelectItem value="medium">Medium (96 kbps, 44.1 kHz)</SelectItem>
                        <SelectItem value="high">High (192 kbps, 48 kHz)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label>Playback Speed</Label>
                      <span className="text-sm text-muted-foreground">{playbackSpeed.toFixed(1)}x</span>
                    </div>
                    <Slider
                      value={[playbackSpeed]}
                      onValueChange={(v) => setPlaybackSpeed(v[0])}
                      min={0.5}
                      max={2.0}
                      step={0.1}
                      className="w-full"
                    />
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>0.5x</span>
                      <span>1.0x</span>
                      <span>2.0x</span>
                    </div>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <div className="space-y-4">
            <h3 className="text-sm font-semibold">Recordings ({(recordings || []).length})</h3>
            
            {(recordings || []).length === 0 ? (
              <div className="flex items-center justify-center py-12 text-muted-foreground text-sm">
                No recordings yet. Start recording to capture audio.
              </div>
            ) : (
              <div className="space-y-3">
                {[...(recordings || [])].reverse().map(recording => (
                  <Card key={recording.id} className="border-border">
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <CardTitle className="text-sm">
                            {new Date(recording.timestamp).toLocaleString()}
                          </CardTitle>
                          <CardDescription className="text-xs">
                            {recording.duration.toFixed(1)}s · {recording.quality} quality
                          </CardDescription>
                        </div>
                        <div className="flex gap-1">
                          <Button
                            size="sm"
                            variant={playingId === recording.id ? "default" : "outline"}
                            onClick={() => playRecording(recording)}
                            className="h-8 w-8 p-0"
                          >
                            {playingId === recording.id ? (
                              <Pause size={14} weight="fill" />
                            ) : (
                              <Play size={14} weight="fill" />
                            )}
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => downloadRecording(recording)}
                            className="h-8 w-8 p-0"
                          >
                            <Download size={14} />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => deleteRecording(recording.id)}
                            className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                          >
                            <Trash size={14} />
                          </Button>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <WaveformVisualization
                        audioData={recording.waveformData}
                        width={600}
                        height={80}
                      />
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
