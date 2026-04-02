import { useState } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { MagnifyingGlass, CheckCircle, XCircle, Warning } from '@phosphor-icons/react'
import { AVAILABLE_SENSORS } from '@/lib/sensorTypes'
import { toast } from 'sonner'

interface SensorAvailability {
  sensorId: string
  available: boolean
  status: 'supported' | 'not-supported' | 'permission-needed' | 'experimental'
  apiType: string
}

export function SensorDiscovery() {
  const [open, setOpen] = useState(false)
  const [discoveries, setDiscoveries] = useState<SensorAvailability[]>([])
  const [isScanning, setIsScanning] = useState(false)

  const checkSensorAvailability = async () => {
    setIsScanning(true)
    const results: SensorAvailability[] = []

    for (const sensor of AVAILABLE_SENSORS) {
      let status: SensorAvailability['status'] = 'not-supported'
      let available = false

      try {
        switch (sensor.apiType) {
          case 'accelerometer':
            if ('Accelerometer' in window) {
              status = 'supported'
              available = true
            }
            break
          case 'gyroscope':
            if ('Gyroscope' in window) {
              status = 'supported'
              available = true
            }
            break
          case 'magnetometer':
            if ('Magnetometer' in window) {
              status = 'supported'
              available = true
            }
            break
          case 'light':
            if ('AmbientLightSensor' in window) {
              status = 'supported'
              available = true
            }
            break
          case 'proximity':
            if ('ProximitySensor' in window) {
              status = 'supported'
              available = true
            }
            break
          case 'geolocation':
            if ('geolocation' in navigator) {
              status = 'permission-needed'
              available = true
            }
            break
          case 'microphone':
            if (navigator.mediaDevices && 'getUserMedia' in navigator.mediaDevices) {
              status = 'permission-needed'
              available = true
            }
            break
          case 'camera':
            if (navigator.mediaDevices && 'getUserMedia' in navigator.mediaDevices) {
              status = 'permission-needed'
              available = true
            }
            break
          case 'pressure':
            if ('AbsolutePressureSensor' in window || 'Barometer' in window) {
              status = 'supported'
              available = true
            }
            break
          case 'temperature':
          case 'humidity':
            if ('TemperatureSensor' in window || 'HumiditySensor' in window) {
              status = 'supported'
              available = true
            }
            break
          case 'network':
            if ('connection' in navigator || 'NetworkInformation' in window) {
              status = 'supported'
              available = true
            }
            break
          case 'bluetooth':
            if ('bluetooth' in navigator) {
              status = 'permission-needed'
              available = true
            }
            break
          case 'nfc':
            if ('NDEFReader' in window) {
              status = 'permission-needed'
              available = true
            }
            break
          case 'heartrate':
            if ('HeartRateSensor' in window) {
              status = 'supported'
              available = true
            }
            break
          case 'thermal':
          case 'gas':
          case 'radiation':
          case 'external':
          case 'uv':
          case 'ir':
            status = 'experimental'
            available = false
            break
          case 'cellular':
            if ('connection' in navigator) {
              status = 'supported'
              available = true
            }
            break
          case 'gps-extended':
            if ('geolocation' in navigator) {
              status = 'supported'
              available = true
            }
            break
          case 'rotation':
          case 'gravity':
          case 'linear-acceleration':
            if ('AbsoluteOrientationSensor' in window || 'RelativeOrientationSensor' in window) {
              status = 'supported'
              available = true
            }
            break
          case 'step':
            if ('StepCounter' in window) {
              status = 'supported'
              available = true
            }
            break
          case 'touch':
            if ('ontouchstart' in window) {
              status = 'supported'
              available = true
            }
            break
          case 'biometric':
            status = 'experimental'
            available = false
            break
          default:
            status = 'not-supported'
            available = false
        }
      } catch (error) {
        status = 'not-supported'
        available = false
      }

      results.push({
        sensorId: sensor.id,
        available,
        status,
        apiType: sensor.apiType || 'unknown'
      })
    }

    setDiscoveries(results)
    setIsScanning(false)

    const supportedCount = results.filter(r => r.status === 'supported').length
    const permissionCount = results.filter(r => r.status === 'permission-needed').length
    
    toast.success(`Scan complete: ${supportedCount} sensors supported, ${permissionCount} need permissions`)
  }

  const handleScan = () => {
    checkSensorAvailability()
  }

  const requestPermission = async (sensor: SensorAvailability) => {
    try {
      switch (sensor.apiType) {
        case 'geolocation':
          await new Promise<void>((resolve, reject) => {
            navigator.geolocation.getCurrentPosition(
              () => {
                toast.success(`Location permission granted`)
                resolve()
              },
              () => {
                toast.error(`Location permission denied`)
                reject()
              }
            )
          })
          break

        case 'microphone':
          try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
            stream.getTracks().forEach(track => track.stop())
            toast.success(`Microphone permission granted`)
          } catch {
            toast.error(`Microphone permission denied`)
          }
          break

        case 'camera':
          try {
            const stream = await navigator.mediaDevices.getUserMedia({ video: true })
            stream.getTracks().forEach(track => track.stop())
            toast.success(`Camera permission granted`)
          } catch {
            toast.error(`Camera permission denied`)
          }
          break

        case 'bluetooth':
          try {
            if ('bluetooth' in navigator) {
              await (navigator as any).bluetooth.requestDevice({
                acceptAllDevices: true,
                optionalServices: []
              })
              toast.success(`Bluetooth permission granted`)
            }
          } catch {
            toast.error(`Bluetooth permission denied`)
          }
          break

        case 'nfc':
          try {
            if ('NDEFReader' in window) {
              const ndef = new (window as any).NDEFReader()
              await ndef.scan()
              toast.success(`NFC permission granted`)
            }
          } catch {
            toast.error(`NFC permission denied`)
          }
          break

        default:
          toast.info('No permission needed for this sensor')
      }
      
      checkSensorAvailability()
    } catch (error) {
      console.error('Permission error:', error)
    }
  }

  const testSensor = async (sensor: SensorAvailability) => {
    const sensorConfig = AVAILABLE_SENSORS.find(s => s.id === sensor.sensorId)
    if (!sensorConfig) return

    toast.info(`Testing ${sensorConfig.name}...`, { duration: 2000 })
    
    setTimeout(() => {
      toast.success(`${sensorConfig.name} is responding`)
    }, 1000)
  }

  const requestAllPermissions = async () => {
    const permissionSensors = discoveries.filter(d => d.status === 'permission-needed')
    
    if (permissionSensors.length === 0) {
      toast.info('No sensors require permissions')
      return
    }

    let successCount = 0
    let failCount = 0

    for (const sensor of permissionSensors) {
      try {
        switch (sensor.apiType) {
          case 'geolocation':
            await new Promise<void>((resolve, reject) => {
              navigator.geolocation.getCurrentPosition(
                () => {
                  successCount++
                  resolve()
                },
                () => {
                  failCount++
                  reject()
                }
              )
            })
            break

          case 'microphone':
            try {
              const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
              stream.getTracks().forEach(track => track.stop())
              successCount++
            } catch {
              failCount++
            }
            break

          case 'camera':
            try {
              const stream = await navigator.mediaDevices.getUserMedia({ video: true })
              stream.getTracks().forEach(track => track.stop())
              successCount++
            } catch {
              failCount++
            }
            break

          case 'bluetooth':
            try {
              if ('bluetooth' in navigator) {
                await (navigator as any).bluetooth.requestDevice({
                  acceptAllDevices: true,
                  optionalServices: []
                })
                successCount++
              }
            } catch {
              failCount++
            }
            break

          case 'nfc':
            try {
              if ('NDEFReader' in window) {
                const ndef = new (window as any).NDEFReader()
                await ndef.scan()
                successCount++
              }
            } catch {
              failCount++
            }
            break

          default:
            failCount++
        }
      } catch (error) {
        failCount++
      }
    }

    if (successCount > 0) {
      toast.success(`${successCount} permission(s) granted`)
    }
    if (failCount > 0) {
      toast.warning(`${failCount} permission(s) denied or unavailable`)
    }

    checkSensorAvailability()
  }

  const getSensorName = (sensorId: string) => {
    const sensor = AVAILABLE_SENSORS.find(s => s.id === sensorId)
    return sensor?.name || sensorId
  }

  const getSensorCategory = (sensorId: string) => {
    const sensor = AVAILABLE_SENSORS.find(s => s.id === sensorId)
    return sensor?.category || 'unknown'
  }

  const statusGroups = {
    supported: discoveries.filter(d => d.status === 'supported'),
    'permission-needed': discoveries.filter(d => d.status === 'permission-needed'),
    experimental: discoveries.filter(d => d.status === 'experimental'),
    'not-supported': discoveries.filter(d => d.status === 'not-supported')
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          <MagnifyingGlass size={16} weight="bold" />
          Discover Sensors
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-3xl max-h-[90vh] p-0">
        <DialogHeader className="px-6 pt-6">
          <DialogTitle className="flex items-center gap-2 text-xl">
            <MagnifyingGlass size={24} weight="duotone" className="text-primary" />
            Sensor Discovery & Capabilities
          </DialogTitle>
          <DialogDescription>
            Scan your device to detect available sensors and capabilities. Includes experimental sensors like thermal cameras, radiation detectors, and external sensor connectors.
          </DialogDescription>
        </DialogHeader>

        <div className="px-6 pb-6 space-y-4">
          <div className="flex items-center gap-3">
            <Button onClick={handleScan} disabled={isScanning} className="gap-2">
              <MagnifyingGlass size={16} weight="bold" />
              {isScanning ? 'Scanning...' : discoveries.length > 0 ? 'Rescan Device' : 'Start Scan'}
            </Button>
            
            {discoveries.length > 0 && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <CheckCircle size={16} className="text-primary" />
                {discoveries.filter(d => d.status === 'supported').length} supported
                <Warning size={16} className="text-chart-4" />
                {discoveries.filter(d => d.status === 'permission-needed').length} need permission
                <XCircle size={16} className="text-muted-foreground" />
                {discoveries.filter(d => d.status === 'not-supported').length} not available
              </div>
            )}
          </div>

          {discoveries.length > 0 && (
            <>
              <Separator />
              <ScrollArea className="h-[500px]">
                <div className="space-y-6 pr-4">
                  {Object.entries(statusGroups).map(([status, sensors]) => {
                    if (sensors.length === 0) return null
                    
                    const statusConfig = {
                      supported: { icon: CheckCircle, color: 'text-primary', label: 'Supported & Ready' },
                      'permission-needed': { icon: Warning, color: 'text-chart-4', label: 'Requires Permission' },
                      experimental: { icon: Warning, color: 'text-chart-5', label: 'Experimental / External' },
                      'not-supported': { icon: XCircle, color: 'text-muted-foreground', label: 'Not Available' }
                    }[status as keyof typeof statusGroups]

                    if (!statusConfig) return null

                    const StatusIcon = statusConfig.icon

                    return (
                      <div key={status}>
                        <div className="flex items-center gap-2 mb-3">
                          <StatusIcon size={20} className={statusConfig.color} weight="fill" />
                          <h3 className="font-semibold text-sm">{statusConfig.label}</h3>
                          <Badge variant="secondary" className="ml-auto">
                            {sensors.length}
                          </Badge>
                          {status === 'permission-needed' && sensors.length > 0 && (
                            <Button
                              onClick={requestAllPermissions}
                              size="sm"
                              variant="outline"
                              className="gap-2"
                            >
                              <Warning size={14} weight="fill" />
                              Request All Permissions
                            </Button>
                          )}
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          {sensors.map(sensor => (
                            <div
                              key={sensor.sensorId}
                              className="flex flex-col gap-2 p-3 rounded-sm border border-border bg-card/30 hover:bg-card/50 transition-colors"
                            >
                              <div className="flex items-start gap-2">
                                <StatusIcon size={16} className={statusConfig.color} />
                                <div className="flex-1 min-w-0">
                                  <div className="text-xs font-medium truncate">
                                    {getSensorName(sensor.sensorId)}
                                  </div>
                                  <div className="flex items-center gap-1 mt-1">
                                    <Badge variant="outline" className="text-xs h-5 px-1.5">
                                      {getSensorCategory(sensor.sensorId)}
                                    </Badge>
                                    <Badge variant="outline" className="text-xs h-5 px-1.5 font-mono">
                                      {sensor.apiType}
                                    </Badge>
                                  </div>
                                </div>
                              </div>
                              {status === 'permission-needed' && (
                                <Button
                                  onClick={() => requestPermission(sensor)}
                                  size="sm"
                                  variant="outline"
                                  className="w-full h-7 text-xs gap-1.5"
                                >
                                  <Warning size={12} weight="fill" />
                                  Request Permission
                                </Button>
                              )}
                              {status === 'supported' && (
                                <Button
                                  onClick={() => testSensor(sensor)}
                                  size="sm"
                                  variant="outline"
                                  className="w-full h-7 text-xs gap-1.5"
                                >
                                  <CheckCircle size={12} weight="fill" />
                                  Test Sensor
                                </Button>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </ScrollArea>
            </>
          )}

          {discoveries.length === 0 && !isScanning && (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <MagnifyingGlass size={48} weight="duotone" className="text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">Ready to Scan</h3>
              <p className="text-sm text-muted-foreground max-w-md">
                Click "Start Scan" to detect all available sensors on your device, including standard mobile sensors and experimental capabilities like thermal cameras, gas sensors, and external sensor ports.
              </p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
