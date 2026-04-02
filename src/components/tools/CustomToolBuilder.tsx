import { useState, useEffect } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Plus, Check, Wrench, X, PencilSimple, Sparkle, Broadcast, Pulse, MapPin, Thermometer, Heart, Fingerprint, WifiHigh, Flask } from '@phosphor-icons/react'
import { AVAILABLE_SENSORS, Tool, VisualizationType, SensorCategory } from '@/lib/sensorTypes'
import { toast } from 'sonner'

interface CustomToolBuilderProps {
  onCreateTool: (tool: Tool) => void
  onUpdateTool?: (tool: Tool) => void
  existingTool?: Tool
  trigger?: React.ReactNode
}

const CATEGORIES: { id: SensorCategory; name: string; color: string; icon: typeof Pulse }[] = [
  { id: 'inertial', name: 'Inertial', color: 'bg-chart-1', icon: Pulse },
  { id: 'environmental', name: 'Environmental', color: 'bg-chart-2', icon: Thermometer },
  { id: 'radio', name: 'Radio', color: 'bg-chart-3', icon: Broadcast },
  { id: 'positioning', name: 'Positioning', color: 'bg-chart-4', icon: MapPin },
  { id: 'biological', name: 'Biological', color: 'bg-chart-5', icon: Plus },
  { id: 'biometric', name: 'Biometric', color: 'bg-chart-1', icon: Fingerprint },
  { id: 'connectivity', name: 'Connectivity', color: 'bg-chart-2', icon: WifiHigh },
  { id: 'experimental', name: 'Experimental', color: 'bg-chart-3', icon: Flask }
]

const getCategoryIcon = (category: SensorCategory) => {
  const cat = CATEGORIES.find(c => c.id === category)
  return cat?.icon || Plus
}

const getCategoryColor = (category: SensorCategory) => {
  const cat = CATEGORIES.find(c => c.id === category)
  return cat?.color || 'bg-muted'
}

const VISUALIZATION_OPTIONS: { value: VisualizationType; label: string; description: string }[] = [
  { value: 'line', label: 'Line Graph', description: 'Time-series data with continuous lines' },
  { value: 'numeric', label: 'Numeric Display', description: 'Large real-time numeric value' },
  { value: 'radar', label: 'Radar View', description: '360° spatial representation' },
  { value: 'heatmap', label: 'Heat Map', description: 'Intensity-based color mapping' },
  { value: 'scatter', label: 'Scatter Plot', description: 'X/Y correlation analysis' }
]

export function CustomToolBuilder({ onCreateTool, onUpdateTool, existingTool, trigger }: CustomToolBuilderProps) {
  const [open, setOpen] = useState(false)
  const [toolName, setToolName] = useState('')
  const [toolDescription, setToolDescription] = useState('')
  const [selectedSensors, setSelectedSensors] = useState<string[]>([])
  const [visualizationType, setVisualizationType] = useState<VisualizationType>('line')
  const [activeCategory, setActiveCategory] = useState<SensorCategory>('inertial')

  const isEditMode = !!existingTool

  useEffect(() => {
    if (existingTool && open) {
      setToolName(existingTool.name)
      setToolDescription(existingTool.description || '')
      setSelectedSensors(existingTool.sensors)
      setVisualizationType(existingTool.visualizationType)
    } else if (!open) {
      setToolName('')
      setToolDescription('')
      setSelectedSensors([])
      setVisualizationType('line')
    }
  }, [existingTool, open])

  const toggleSensor = (sensorId: string) => {
    setSelectedSensors(prev => 
      prev.includes(sensorId) 
        ? prev.filter(id => id !== sensorId)
        : [...prev, sensorId]
    )
  }

  const clearSelection = () => {
    setSelectedSensors([])
  }

  const generateRandomTool = () => {
    const toolNames = [
      'Quantum Field Detector',
      'Harmonic Resonance Analyzer',
      'Bio-Energy Scanner',
      'Electromagnetic Pulse Monitor',
      'Gravitational Wave Sensor',
      'Spectral Anomaly Detector',
      'Thermal Flux Analyzer',
      'Acoustic Signature Scanner',
      'Pressure Wave Monitor',
      'Temporal Distortion Meter',
      'Magnetic Vortex Tracker',
      'Ionization Level Scanner',
      'Vibration Pattern Analyzer',
      'Signal Interference Detector',
      'Environmental Flux Monitor'
    ]

    const toolDescriptions = [
      'Monitors complex interactions between multiple sensor inputs for anomaly detection',
      'Advanced multi-sensor fusion for scientific observation and data collection',
      'Specialized instrument for detecting subtle environmental changes and patterns',
      'Professional-grade measurement tool combining various sensor modalities',
      'Experimental apparatus for detecting unusual signal correlations',
      'Research-grade sensor array for field work and laboratory analysis',
      'Custom-built instrument for specialized measurement applications'
    ]

    const randomName = toolNames[Math.floor(Math.random() * toolNames.length)]
    const randomDesc = toolDescriptions[Math.floor(Math.random() * toolDescriptions.length)]
    
    const sensorCount = Math.floor(Math.random() * 5) + 3
    const shuffled = [...AVAILABLE_SENSORS].sort(() => Math.random() - 0.5)
    const randomSensors = shuffled.slice(0, sensorCount).map(s => s.id)
    
    const vizTypes: VisualizationType[] = ['line', 'numeric', 'radar', 'heatmap', 'scatter']
    const randomViz = vizTypes[Math.floor(Math.random() * vizTypes.length)]

    setToolName(randomName)
    setToolDescription(randomDesc)
    setSelectedSensors(randomSensors)
    setVisualizationType(randomViz)
    
    toast.success('Random tool configuration generated!')
  }

  const handleSave = () => {
    if (!toolName.trim()) {
      toast.error('Please enter a tool name')
      return
    }

    if (selectedSensors.length === 0) {
      toast.error('Please select at least one sensor')
      return
    }

    const tool: Tool = {
      id: existingTool?.id || `custom-${Date.now()}`,
      name: toolName.trim(),
      description: toolDescription.trim() || undefined,
      sensors: selectedSensors,
      visualizationType,
      isTemplate: false
    }

    if (isEditMode && onUpdateTool) {
      onUpdateTool(tool)
      toast.success(`Updated tool: ${toolName}`)
    } else {
      onCreateTool(tool)
      toast.success(`Created custom tool: ${toolName}`)
    }
    
    setToolName('')
    setToolDescription('')
    setSelectedSensors([])
    setVisualizationType('line')
    setOpen(false)
  }

  const sensorsByCategory = AVAILABLE_SENSORS.filter(s => s.category === activeCategory)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button size="lg" className="gap-2">
            <Plus size={20} weight="bold" />
            Build Custom Tool
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[90vh] p-0">
        <DialogHeader className="px-6 pt-6">
          <DialogTitle className="flex items-center gap-2 text-xl">
            {isEditMode ? (
              <>
                <PencilSimple size={24} weight="duotone" className="text-primary" />
                Edit Custom Tool
              </>
            ) : (
              <>
                <Wrench size={24} weight="duotone" className="text-primary" />
                Custom Tool Builder
              </>
            )}
          </DialogTitle>
          <DialogDescription>
            {isEditMode 
              ? 'Modify your custom tool configuration'
              : 'Combine any sensors to create your own scientific instrument'
            }
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-3 gap-6 px-6 pb-6">
          <div className="col-span-2 space-y-4">
            <div className="flex items-center justify-between mb-2">
              <div className="text-sm font-medium text-muted-foreground">
                Quick Start
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={generateRandomTool}
                className="gap-2"
              >
                <Sparkle size={16} weight="fill" className="text-primary" />
                Random Generator
              </Button>
            </div>
            
            <Separator />
            
            <div className="space-y-2">
              <Label htmlFor="tool-name">Tool Name</Label>
              <Input
                id="tool-name"
                placeholder="e.g., Advanced Vibration Monitor"
                value={toolName}
                onChange={(e) => setToolName(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="tool-description">Description</Label>
              <Textarea
                id="tool-description"
                placeholder="Brief description of what this tool measures..."
                value={toolDescription}
                onChange={(e) => setToolDescription(e.target.value)}
                rows={2}
              />
            </div>

            <div className="space-y-2">
              <Label>Visualization Type</Label>
              <Select value={visualizationType} onValueChange={(v) => setVisualizationType(v as VisualizationType)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {VISUALIZATION_OPTIONS.map(opt => (
                    <SelectItem key={opt.value} value={opt.value}>
                      <div>
                        <div className="font-medium">{opt.label}</div>
                        <div className="text-xs text-muted-foreground">{opt.description}</div>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Separator />

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>Select Sensors ({selectedSensors.length})</Label>
                {selectedSensors.length > 0 && (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={clearSelection}
                    className="h-auto py-1 text-xs"
                  >
                    <X size={14} className="mr-1" />
                    Clear All
                  </Button>
                )}
              </div>

              <Tabs value={activeCategory} onValueChange={(v) => setActiveCategory(v as SensorCategory)}>
                <TabsList className="grid w-full grid-cols-4 gap-1">
                  {CATEGORIES.slice(0, 4).map(cat => {
                    const Icon = cat.icon
                    return (
                      <TabsTrigger key={cat.id} value={cat.id} className="text-xs px-2 gap-1.5">
                        <Icon size={14} weight="duotone" />
                        {cat.name.split(' ')[0]}
                      </TabsTrigger>
                    )
                  })}
                </TabsList>
                <TabsList className="grid w-full grid-cols-4 gap-1 mt-2">
                  {CATEGORIES.slice(4).map(cat => {
                    const Icon = cat.icon
                    return (
                      <TabsTrigger key={cat.id} value={cat.id} className="text-xs px-2 gap-1.5">
                        <Icon size={14} weight="duotone" />
                        {cat.name}
                      </TabsTrigger>
                    )
                  })}
                </TabsList>

                <TabsContent value={activeCategory} className="mt-4">
                  <ScrollArea className="h-[200px] rounded-md border border-border p-4">
                    <div className="space-y-2">
                      {sensorsByCategory.map(sensor => {
                        const isSelected = selectedSensors.includes(sensor.id)
                        const CategoryIcon = getCategoryIcon(sensor.category)
                        const categoryColor = getCategoryColor(sensor.category)
                        
                        return (
                          <button
                            key={sensor.id}
                            onClick={() => toggleSensor(sensor.id)}
                            className={`w-full flex items-start gap-3 p-3 rounded-sm border transition-all text-left ${
                              isSelected 
                                ? 'border-primary bg-primary/10 shadow-sm' 
                                : 'border-border hover:border-primary/50 hover:bg-card/50'
                            }`}
                          >
                            <div className={`flex-shrink-0 w-8 h-8 rounded-sm flex items-center justify-center mt-0.5 ${
                              isSelected ? categoryColor + ' text-primary-foreground' : 'bg-muted text-muted-foreground'
                            }`}>
                              <CategoryIcon size={18} weight="duotone" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="font-semibold text-sm mb-0.5">{sensor.name}</div>
                              <div className="text-xs text-muted-foreground leading-relaxed">{sensor.description}</div>
                              <div className="flex items-center gap-2 mt-1.5">
                                <Badge variant="outline" className="text-xs h-5 px-1.5 font-mono">
                                  {sensor.unit}
                                </Badge>
                                {sensor.apiType && (
                                  <span className="text-xs text-muted-foreground">
                                    {sensor.apiType}
                                  </span>
                                )}
                              </div>
                            </div>
                            <div className={`flex-shrink-0 w-5 h-5 rounded-sm border-2 flex items-center justify-center ${
                              isSelected ? 'border-primary bg-primary' : 'border-muted-foreground'
                            }`}>
                              {isSelected && <Check size={14} weight="bold" className="text-primary-foreground" />}
                            </div>
                          </button>
                        )
                      })}
                    </div>
                  </ScrollArea>
                </TabsContent>
              </Tabs>
            </div>
          </div>

          <div className="col-span-1 space-y-4">
            <div className="rounded-md border border-border bg-card/30 p-4">
              <div className="text-sm font-medium mb-3">Selected Sensors</div>
              {selectedSensors.length === 0 ? (
                <div className="text-xs text-muted-foreground text-center py-8">
                  No sensors selected yet
                </div>
              ) : (
                <ScrollArea className="h-[400px]">
                  <div className="space-y-2">
                    {selectedSensors.map(sensorId => {
                      const sensor = AVAILABLE_SENSORS.find(s => s.id === sensorId)
                      if (!sensor) return null
                      const category = CATEGORIES.find(c => c.id === sensor.category)
                      const CategoryIcon = getCategoryIcon(sensor.category)
                      const categoryColor = getCategoryColor(sensor.category)
                      
                      return (
                        <div
                          key={sensorId}
                          className="flex items-start gap-2 p-2 rounded-sm bg-card border border-border"
                        >
                          <div className={`flex-shrink-0 w-6 h-6 rounded-sm flex items-center justify-center ${categoryColor} text-primary-foreground`}>
                            <CategoryIcon size={14} weight="duotone" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="text-xs font-medium truncate">{sensor.name}</div>
                            <Badge variant="secondary" className="text-xs mt-1 h-5 px-1.5 font-mono">
                              {sensor.unit}
                            </Badge>
                          </div>
                          <button
                            onClick={() => toggleSensor(sensorId)}
                            className="flex-shrink-0 text-muted-foreground hover:text-destructive"
                          >
                            <X size={16} />
                          </button>
                        </div>
                      )
                    })}
                  </div>
                </ScrollArea>
              )}
            </div>

            <div className="space-y-2">
              <Button 
                onClick={handleSave} 
                className="w-full"
                disabled={!toolName.trim() || selectedSensors.length === 0}
              >
                <Check size={16} weight="bold" className="mr-2" />
                {isEditMode ? 'Save Changes' : 'Create Tool'}
              </Button>
              <Button 
                onClick={() => setOpen(false)} 
                variant="outline" 
                className="w-full"
              >
                Cancel
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
