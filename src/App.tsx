import { useState, useEffect, useCallback, useRef } from 'react'
import { useKV } from '@github/spark/hooks'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ToolCard } from '@/components/tools/ToolCard'
import { CustomToolBuilder } from '@/components/tools/CustomToolBuilder'
import { SensorDiscovery } from '@/components/tools/SensorDiscovery'
import { AudioRecorder } from '@/components/tools/AudioRecorder'
import { ParanormalReportExporter } from '@/components/tools/ParanormalReportExporter'
import { PresetManager } from '@/components/tools/PresetManager'
import { PresetShareExport } from '@/components/tools/PresetShareExport'
import { PresetQRGenerator } from '@/components/tools/PresetQRGenerator'
import { PresetMarketplace } from '@/components/tools/PresetMarketplace'
import { PresetVersionNotifications } from '@/components/tools/PresetVersionNotifications'
import { Tool, TOOL_TEMPLATES, AVAILABLE_SENSORS, SensorData, InstrumentPreset } from '@/lib/sensorTypes'
import { useSensor } from '@/hooks/use-sensor'
import { Record, Stop, Download, Cpu, PencilSimple } from '@phosphor-icons/react'
import { toast, Toaster } from 'sonner'

function App() {
  const [activeTools, setActiveTools] = useKV<string[]>('active-tools', [])
  const [userTools, setUserTools] = useKV<Tool[]>('user-tools', [])
  const [presets, setPresets] = useKV<InstrumentPreset[]>('instrument-presets', [])
  const [sensorDataMap, setSensorDataMap] = useState<Map<string, SensorData[]>>(new Map())
  const [isRecording, setIsRecording] = useState(false)
  const [recordingData, setRecordingData] = useState<Map<string, SensorData[]>>(new Map())
  const [editingTool, setEditingTool] = useState<Tool | undefined>(undefined)
  const recordingStartTime = useRef<number>(0)

  const allTools = [...TOOL_TEMPLATES, ...(userTools || [])]
  const activeToolObjects = allTools.filter(tool => (activeTools || []).includes(tool.id))

  const allActiveSensors = Array.from(new Set(
    activeToolObjects.flatMap(tool => tool.sensors)
  ))

  const allSensorConfigs = AVAILABLE_SENSORS.filter(sensor => 
    allActiveSensors.includes(sensor.id)
  )

  const sensorHook0 = useSensor(allSensorConfigs[0] || AVAILABLE_SENSORS[0])
  const sensorHook1 = useSensor(allSensorConfigs[1] || AVAILABLE_SENSORS[0])
  const sensorHook2 = useSensor(allSensorConfigs[2] || AVAILABLE_SENSORS[0])
  const sensorHook3 = useSensor(allSensorConfigs[3] || AVAILABLE_SENSORS[0])
  const sensorHook4 = useSensor(allSensorConfigs[4] || AVAILABLE_SENSORS[0])
  const sensorHook5 = useSensor(allSensorConfigs[5] || AVAILABLE_SENSORS[0])
  const sensorHook6 = useSensor(allSensorConfigs[6] || AVAILABLE_SENSORS[0])
  const sensorHook7 = useSensor(allSensorConfigs[7] || AVAILABLE_SENSORS[0])
  const sensorHook8 = useSensor(allSensorConfigs[8] || AVAILABLE_SENSORS[0])
  const sensorHook9 = useSensor(allSensorConfigs[9] || AVAILABLE_SENSORS[0])

  const allSensorHooks = [
    sensorHook0, sensorHook1, sensorHook2, sensorHook3, sensorHook4,
    sensorHook5, sensorHook6, sensorHook7, sensorHook8, sensorHook9
  ].slice(0, allSensorConfigs.length)

  const sensorHooks = allSensorConfigs.reduce((acc, config, index) => {
    const hook = allSensorHooks[index]
    if (hook) {
      acc[config.id] = hook
    }
    return acc
  }, {} as Record<string, ReturnType<typeof useSensor>>)

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search)
    const presetsParam = urlParams.get('presets')
    
    if (presetsParam) {
      try {
        const decoded = atob(decodeURIComponent(presetsParam))
        const importData = JSON.parse(decoded)
        
        if (importData.presets && Array.isArray(importData.presets)) {
          setPresets(current => {
            const existingIds = new Set((current || []).map(p => p.id))
            const uniqueNewPresets = importData.presets.map((preset: InstrumentPreset) => {
              if (existingIds.has(preset.id)) {
                return {
                  ...preset,
                  id: `${preset.id}-imported-${Date.now()}`,
                  name: `${preset.name} (Shared)`
                }
              }
              return preset
            })
            
            toast.success(`Imported ${uniqueNewPresets.length} shared preset${uniqueNewPresets.length !== 1 ? 's' : ''}!`)
            
            window.history.replaceState({}, '', window.location.pathname)
            
            return [...(current || []), ...uniqueNewPresets]
          })
        }
      } catch (err) {
        console.error('Failed to import presets from URL:', err)
      }
    }
  }, [])

  useEffect(() => {
    Object.entries(sensorHooks).forEach(([sensorId, sensor]) => {
      if (sensor && sensor.status === 'inactive') {
        sensor.start()
      }
    })

    return () => {
      Object.values(sensorHooks).forEach(sensor => {
        if (sensor) {
          sensor.stop()
        }
      })
    }
  }, [Object.keys(sensorHooks).join(',')])

  useEffect(() => {
    const interval = setInterval(() => {
      setSensorDataMap(currentDataMap => {
        const newDataMap = new Map(currentDataMap)
        
        Object.entries(sensorHooks).forEach(([sensorId, sensor]) => {
          if (sensor && sensor.status === 'active' && sensor.data.length > 0) {
            newDataMap.set(sensorId, sensor.data)
          }
        })
        
        return newDataMap
      })
      
      if (isRecording) {
        setRecordingData(currentRecording => {
          const newRecording = new Map(currentRecording)
          
          Object.entries(sensorHooks).forEach(([sensorId, sensor]) => {
            if (sensor && sensor.status === 'active' && sensor.data.length > 0) {
              const existing = newRecording.get(sensorId) || []
              newRecording.set(sensorId, [...existing, ...sensor.data.slice(-1)])
            }
          })
          
          return newRecording
        })
      }
    }, 100)

    return () => clearInterval(interval)
  }, [sensorHooks, isRecording])

  const toggleTool = useCallback((toolId: string) => {
    setActiveTools(current => {
      const currentArray = current || []
      if (currentArray.includes(toolId)) {
        return currentArray.filter(id => id !== toolId)
      } else {
        return [...currentArray, toolId]
      }
    })
  }, [setActiveTools])

  const deleteTool = useCallback((toolId: string) => {
    const tool = allTools.find(t => t.id === toolId)
    if (tool?.isTemplate) {
      setActiveTools(current => (current || []).filter(id => id !== toolId))
      toast.info(`Removed template: ${tool.name}`)
    } else {
      setUserTools(current => (current || []).filter(t => t.id !== toolId))
      setActiveTools(current => (current || []).filter(id => id !== toolId))
      toast.success(`Deleted custom tool: ${tool?.name}`)
    }
  }, [setUserTools, setActiveTools, allTools])

  const cloneTool = useCallback((toolId: string) => {
    const tool = allTools.find(t => t.id === toolId)
    if (!tool) return

    const clonedTool: Tool = {
      ...tool,
      id: `${tool.id}-clone-${Date.now()}`,
      name: `${tool.name} (Copy)`,
      isTemplate: false
    }

    setUserTools(current => [...(current || []), clonedTool])
    setActiveTools(current => [...(current || []), clonedTool.id])
    toast.success(`Cloned: ${tool.name}`)
  }, [allTools, setUserTools, setActiveTools])

  const customizeTemplate = useCallback((toolId: string) => {
    const tool = allTools.find(t => t.id === toolId)
    if (!tool) return

    const customizedTool: Tool = {
      ...tool,
      id: `${tool.id}-custom-${Date.now()}`,
      name: `${tool.name} (Custom)`,
      isTemplate: false
    }

    setUserTools(current => [...(current || []), customizedTool])
    setEditingTool(customizedTool)
    toast.info(`Customizing: ${tool.name}`)
  }, [allTools, setUserTools])

  const createCustomTool = useCallback((tool: Tool) => {
    setUserTools(current => [...(current || []), tool])
    setActiveTools(current => [...(current || []), tool.id])
  }, [setUserTools, setActiveTools])

  const loadPresetAsTool = useCallback((tool: Tool) => {
    setUserTools(current => [...(current || []), tool])
    setActiveTools(current => [...(current || []), tool.id])
    toast.success(`Activated: ${tool.name}`)
  }, [setUserTools, setActiveTools])

  const saveToolAsPreset = useCallback((toolId: string) => {
    const tool = allTools.find(t => t.id === toolId)
    if (!tool) return

    const newPreset: InstrumentPreset = {
      id: `preset-from-${toolId}-${Date.now()}`,
      name: `${tool.name} Preset`,
      description: tool.description || `Saved preset from ${tool.name}`,
      baseTemplateId: tool.isTemplate ? tool.id : TOOL_TEMPLATES[0].id,
      customSettings: {
        sensors: tool.sensors,
        visualizationType: tool.visualizationType,
        fusionMode: tool.fusionMode,
        fusionSensors: tool.fusionSensors
      },
      createdAt: Date.now(),
      category: 'Custom'
    }

    setPresets(current => [...(current || []), newPreset])
    toast.success(`Saved as preset: ${newPreset.name}`)
  }, [allTools, setPresets])

  const updateCustomTool = useCallback((tool: Tool) => {
    setUserTools(current => 
      (current || []).map(t => t.id === tool.id ? tool : t)
    )
    setEditingTool(undefined)
  }, [setUserTools])

  const handleEditTool = useCallback((tool: Tool) => {
    setEditingTool(tool)
  }, [])

  const startRecording = useCallback(() => {
    setIsRecording(true)
    setRecordingData(new Map())
    recordingStartTime.current = Date.now()
    toast.success('Recording started')
  }, [])

  const stopRecording = useCallback(() => {
    setIsRecording(false)
    toast.success('Recording stopped')
  }, [])

  const exportToCSV = useCallback(() => {
    if (recordingData.size === 0) {
      toast.error('No recording data to export')
      return
    }

    const headers = ['timestamp']
    const allSensorIds = Array.from(recordingData.keys())
    headers.push(...allSensorIds)

    const timestamps = new Set<number>()
    recordingData.forEach(data => {
      data.forEach(point => timestamps.add(point.timestamp))
    })

    const sortedTimestamps = Array.from(timestamps).sort()
    
    const rows = [headers.join(',')]
    sortedTimestamps.forEach(ts => {
      const row = [new Date(ts).toISOString()]
      allSensorIds.forEach(sensorId => {
        const sensorData = recordingData.get(sensorId)
        const point = sensorData?.find(d => d.timestamp === ts)
        const value = point ? (Array.isArray(point.value) ? point.value[0] : point.value) : ''
        row.push(String(value))
      })
      rows.push(row.join(','))
    })

    const csvContent = rows.join('\n')
    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `sensorlab-recording-${Date.now()}.csv`
    a.click()
    URL.revokeObjectURL(url)
    
    toast.success('Data exported successfully')
  }, [recordingData])

  const getSensorDataForTool = useCallback((tool: Tool): Map<string, SensorData[]> => {
    const toolData = new Map<string, SensorData[]>()
    tool.sensors.forEach(sensorId => {
      const data = sensorDataMap.get(sensorId)
      if (data) {
        toolData.set(sensorId, data)
      }
    })
    return toolData
  }, [sensorDataMap])

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Toaster position="bottom-right" theme="dark" />
      <PresetVersionNotifications />
      <div className="border-b border-border bg-card/50 backdrop-blur sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Cpu size={32} weight="duotone" className="text-primary" />
              <div>
                <h1 className="text-2xl font-bold tracking-tight">SENSORLAB</h1>
                <p className="text-xs text-muted-foreground uppercase tracking-wider">
                  Modular Scientific Instruments
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <PresetMarketplace onLoadPreset={loadPresetAsTool} />
              <PresetManager onLoadPreset={loadPresetAsTool} />
              <PresetShareExport />
              <PresetQRGenerator />
              <AudioRecorder />
              <SensorDiscovery />
              
              {isRecording && (
                <div className="flex items-center gap-2 px-3 py-1 rounded-sm bg-destructive/20 border border-destructive/50">
                  <div className="w-2 h-2 rounded-full bg-destructive pulse-glow" />
                  <span className="text-xs font-mono text-destructive">REC</span>
                </div>
              )}
              
              {isRecording ? (
                <Button onClick={stopRecording} size="sm" variant="destructive">
                  <Stop size={16} weight="fill" className="mr-2" />
                  Stop Recording
                </Button>
              ) : (
                <Button onClick={startRecording} size="sm" variant="default">
                  <Record size={16} className="mr-2" />
                  Start Recording
                </Button>
              )}
              
              <Button 
                onClick={exportToCSV} 
                size="sm" 
                variant="outline"
                disabled={recordingData.size === 0}
              >
                <Download size={16} className="mr-2" />
                Export CSV
              </Button>

              <ParanormalReportExporter 
                recordingData={recordingData}
                activeToolNames={activeToolObjects.map(t => t.name)}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-8 py-8">
        <Tabs defaultValue="templates" className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-8">
            <TabsTrigger value="templates">Template Instruments</TabsTrigger>
            <TabsTrigger value="custom">Custom Tools</TabsTrigger>
            <TabsTrigger value="dashboard">Active Dashboard</TabsTrigger>
          </TabsList>

          <TabsContent value="templates" className="space-y-4">
            <div className="text-sm text-muted-foreground mb-6">
              Professional-grade sensor instruments ready to deploy. Click the button to activate sensors and start measurements.
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {TOOL_TEMPLATES.map(tool => (
                <ToolCard
                  key={tool.id}
                  tool={tool}
                  sensorData={getSensorDataForTool(tool)}
                  isActive={(activeTools || []).includes(tool.id)}
                  onToggle={() => toggleTool(tool.id)}
                  onDelete={() => deleteTool(tool.id)}
                  onClone={() => cloneTool(tool.id)}
                  onCustomize={() => customizeTemplate(tool.id)}
                  onSaveAsPreset={() => saveToolAsPreset(tool.id)}
                />
              ))}
            </div>
          </TabsContent>

          <TabsContent value="custom" className="space-y-4">
            <div className="flex items-center justify-between mb-6">
              <div className="text-sm text-muted-foreground">
                Create custom instruments by combining any sensors you need
              </div>
              <CustomToolBuilder 
                onCreateTool={createCustomTool}
              />
            </div>
            
            {(userTools || []).length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-center">
                <Cpu size={64} weight="duotone" className="text-muted-foreground mb-4" />
                <h3 className="text-xl font-semibold mb-2">No Custom Tools Yet</h3>
                <p className="text-muted-foreground max-w-md mb-6">
                  Build your own scientific instruments by selecting any combination of sensors.
                </p>
                <CustomToolBuilder onCreateTool={createCustomTool} />
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {(userTools || []).map(tool => (
                  <ToolCard
                    key={tool.id}
                    tool={tool}
                    sensorData={getSensorDataForTool(tool)}
                    isActive={(activeTools || []).includes(tool.id)}
                    onToggle={() => toggleTool(tool.id)}
                    onDelete={() => deleteTool(tool.id)}
                    onEdit={() => handleEditTool(tool)}
                  />
                ))}
              </div>
            )}
            
            {editingTool && (
              <CustomToolBuilder
                existingTool={editingTool}
                onCreateTool={createCustomTool}
                onUpdateTool={updateCustomTool}
                trigger={<div />}
              />
            )}
          </TabsContent>

          <TabsContent value="dashboard" className="space-y-4">
            {activeToolObjects.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-center">
                <Cpu size={64} weight="duotone" className="text-muted-foreground mb-4" />
                <h3 className="text-xl font-semibold mb-2">No Active Instruments</h3>
                <p className="text-muted-foreground max-w-md">
                  Activate template instruments or create custom tools to start measuring sensor data in real-time.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {activeToolObjects.map(tool => (
                  <ToolCard
                    key={tool.id}
                    tool={tool}
                    sensorData={getSensorDataForTool(tool)}
                    isActive={true}
                    onToggle={() => toggleTool(tool.id)}
                    onDelete={() => deleteTool(tool.id)}
                    onEdit={!tool.isTemplate ? () => handleEditTool(tool) : undefined}
                    onClone={tool.isTemplate ? () => cloneTool(tool.id) : undefined}
                    onCustomize={tool.isTemplate ? () => customizeTemplate(tool.id) : undefined}
                  />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}

export default App
