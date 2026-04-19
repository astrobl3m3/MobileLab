import { useState, useCallback } from 'react'
import { useKV } from '@github/spark/hooks'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Checkbox } from '@/components/ui/checkbox'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { InstrumentPreset, Tool, TOOL_TEMPLATES, AVAILABLE_SENSORS, VisualizationType, PresetCategory } from '@/lib/sensorTypes'
import { CategoryManager } from './CategoryManager'
import { 
  FloppyDisk, 
  FolderOpen, 
  Trash, 
  Wrench, 
  Play,
  Star,
  StarFour,
  BookmarkSimple,
  CheckCircle,
  Folders
} from '@phosphor-icons/react'
import * as PhosphorIcons from '@phosphor-icons/react'
import { toast } from 'sonner'

interface PresetManagerProps {
  onLoadPreset: (tool: Tool) => void
}

export function PresetManager({ onLoadPreset }: PresetManagerProps) {
  const [presets, setPresets] = useKV<InstrumentPreset[]>('instrument-presets', [])
  const [categories, setCategories] = useKV<PresetCategory[]>('preset-categories', [])
  const [isOpen, setIsOpen] = useState(false)
  const [isSaveDialogOpen, setIsSaveDialogOpen] = useState(false)
  const [selectedTemplate, setSelectedTemplate] = useState<string>('')
  const [presetName, setPresetName] = useState('')
  const [presetDescription, setPresetDescription] = useState('')
  const [selectedSensors, setSelectedSensors] = useState<string[]>([])
  const [visualizationType, setVisualizationType] = useState<VisualizationType>('line')
  const [category, setCategory] = useState('Custom')
  const [alertEnabled, setAlertEnabled] = useState(false)
  const [alertThreshold, setAlertThreshold] = useState(50)
  const [filterCategory, setFilterCategory] = useState<string>('all')

  const handleOpenSaveDialog = useCallback(() => {
    setIsSaveDialogOpen(true)
  }, [])

  const handleCreatePreset = useCallback(() => {
    if (!selectedTemplate) {
      toast.error('Please select a base template')
      return
    }
    if (!presetName.trim()) {
      toast.error('Please enter a preset name')
      return
    }
    if (selectedSensors.length === 0) {
      toast.error('Please select at least one sensor')
      return
    }

    const template = TOOL_TEMPLATES.find(t => t.id === selectedTemplate)
    if (!template) return

    const newPreset: InstrumentPreset = {
      id: `preset-${Date.now()}`,
      name: presetName,
      description: presetDescription || `Custom preset based on ${template.name}`,
      baseTemplateId: selectedTemplate,
      customSettings: {
        sensors: selectedSensors,
        visualizationType,
        alertEnabled,
        alertThreshold: alertEnabled ? alertThreshold : undefined,
      },
      createdAt: Date.now(),
      category,
    }

    setPresets(current => [...(current || []), newPreset])
    
    toast.success(`Preset "${presetName}" created!`, {
      icon: <Star size={16} weight="fill" className="text-primary" />
    })

    setPresetName('')
    setPresetDescription('')
    setSelectedSensors([])
    setSelectedTemplate('')
    setCategory('Custom')
    setAlertEnabled(false)
    setAlertThreshold(50)
    setIsSaveDialogOpen(false)
  }, [
    selectedTemplate, 
    presetName, 
    presetDescription, 
    selectedSensors, 
    visualizationType, 
    category, 
    alertEnabled, 
    alertThreshold, 
    setPresets
  ])

  const handleLoadPreset = useCallback((preset: InstrumentPreset) => {
    const template = TOOL_TEMPLATES.find(t => t.id === preset.baseTemplateId)
    if (!template) {
      toast.error('Base template not found')
      return
    }

    const customTool: Tool = {
      id: `${preset.id}-instance-${Date.now()}`,
      name: preset.name,
      description: preset.description,
      sensors: preset.customSettings.sensors || template.sensors,
      visualizationType: preset.customSettings.visualizationType || template.visualizationType,
      fusionMode: preset.customSettings.fusionMode,
      fusionSensors: preset.customSettings.fusionSensors,
      isTemplate: false,
    }

    onLoadPreset(customTool)
    toast.success(`Loaded preset: ${preset.name}`, {
      icon: <CheckCircle size={16} weight="fill" className="text-primary" />
    })
    setIsOpen(false)
  }, [onLoadPreset])

  const handleDeletePreset = useCallback((presetId: string) => {
    setPresets(current => (current || []).filter(p => p.id !== presetId))
    toast.success('Preset deleted')
  }, [setPresets])

  const handleTemplateChange = useCallback((templateId: string) => {
    setSelectedTemplate(templateId)
    const template = TOOL_TEMPLATES.find(t => t.id === templateId)
    if (template) {
      setSelectedSensors(template.sensors)
      setVisualizationType(template.visualizationType)
    }
  }, [])

  const toggleSensor = useCallback((sensorId: string) => {
    setSelectedSensors(current => {
      if (current.includes(sensorId)) {
        return current.filter(id => id !== sensorId)
      } else {
        return [...current, sensorId]
      }
    })
  }, [])

  const groupedPresets = (presets || []).reduce((acc, preset) => {
    const cat = preset.category || 'Custom'
    if (!acc[cat]) acc[cat] = []
    acc[cat].push(preset)
    return acc
  }, {} as Record<string, InstrumentPreset[]>)

  const renderIcon = (iconName: string, className?: string) => {
    const IconComponent = (PhosphorIcons as any)[iconName]
    if (!IconComponent) return <Folders className={className} weight="duotone" />
    return <IconComponent className={className} weight="duotone" />
  }

  const getCategoryDetails = (categoryName: string): PresetCategory | undefined => {
    return (categories || []).find(c => c.name === categoryName)
  }

  const filteredPresets = filterCategory === 'all' 
    ? (presets || [])
    : (presets || []).filter(p => p.category === filterCategory)

  return (
    <>
      <Button onClick={() => setIsOpen(true)} variant="outline" size="sm">
        <BookmarkSimple size={16} className="mr-2" />
        Presets
      </Button>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-5xl max-h-[90vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <div className="flex items-center justify-between">
              <div>
                <DialogTitle className="flex items-center gap-2">
                  <StarFour size={24} weight="duotone" className="text-primary" />
                  Instrument Presets
                </DialogTitle>
                <DialogDescription>
                  Load saved presets or create new ones from templates with custom settings
                </DialogDescription>
              </div>
              <CategoryManager />
            </div>
          </DialogHeader>

          <Tabs value={filterCategory} onValueChange={setFilterCategory} className="flex-1 flex flex-col overflow-hidden">
            <div className="flex items-center gap-2 mb-4">
              <TabsList className="flex-1 justify-start overflow-x-auto">
                <TabsTrigger value="all" className="gap-2">
                  All Presets
                  <Badge variant="secondary" className="ml-1">{(presets || []).length}</Badge>
                </TabsTrigger>
                {(categories || []).map(cat => {
                  const count = (presets || []).filter(p => p.category === cat.name).length
                  return (
                    <TabsTrigger key={cat.id} value={cat.name} className="gap-2">
                      <div 
                        className="w-4 h-4 rounded-sm flex items-center justify-center text-xs"
                        style={{ backgroundColor: `${cat.color}30`, color: cat.color }}
                      >
                        {renderIcon(cat.icon, 'w-3 h-3')}
                      </div>
                      {cat.name}
                      <Badge variant="secondary" className="ml-1">{count}</Badge>
                    </TabsTrigger>
                  )
                })}
              </TabsList>
            </div>

            <div className="flex gap-4 flex-1 overflow-hidden">
              <TabsContent value={filterCategory} className="flex-1 m-0" asChild>
                <ScrollArea className="h-full pr-4">
                  {filteredPresets.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-16 text-center">
                      <StarFour size={64} weight="duotone" className="text-muted-foreground mb-4" />
                      <h3 className="text-lg font-semibold mb-2">
                        {filterCategory === 'all' ? 'No Presets Yet' : `No Presets in ${filterCategory}`}
                      </h3>
                      <p className="text-sm text-muted-foreground max-w-sm mb-6">
                        {filterCategory === 'all' 
                          ? 'Create custom instrument presets by combining templates with your preferred sensor configurations'
                          : `Create a preset and assign it to the ${filterCategory} category`
                        }
                      </p>
                      <Button onClick={handleOpenSaveDialog}>
                        <FloppyDisk size={16} className="mr-2" />
                        Create First Preset
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {filteredPresets.map(preset => {
                        const categoryDetails = getCategoryDetails(preset.category || '')
                        return (
                          <Card key={preset.id} className="overflow-hidden group hover:border-primary/50 transition-colors"
                            style={categoryDetails ? { borderLeftColor: categoryDetails.color, borderLeftWidth: '3px' } : undefined}
                          >
                            <CardHeader className="pb-3">
                              <div className="flex items-start justify-between">
                                <div className="flex items-start gap-3 flex-1">
                                  {categoryDetails && (
                                    <div 
                                      className="w-10 h-10 rounded-sm flex items-center justify-center flex-shrink-0"
                                      style={{ backgroundColor: `${categoryDetails.color}20`, color: categoryDetails.color }}
                                    >
                                      {renderIcon(categoryDetails.icon, 'w-5 h-5')}
                                    </div>
                                  )}
                                  <div className="flex-1 min-w-0">
                                    <CardTitle className="text-base flex items-center gap-2">
                                      <Star size={16} weight="fill" className="text-primary flex-shrink-0" />
                                      <span className="truncate">{preset.name}</span>
                                    </CardTitle>
                                    <CardDescription className="text-xs mt-1">
                                      {preset.description}
                                    </CardDescription>
                                  </div>
                                </div>
                                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    onClick={() => handleLoadPreset(preset)}
                                    title="Load Preset"
                                  >
                                    <Play size={16} weight="fill" />
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    onClick={() => handleDeletePreset(preset.id)}
                                    className="hover:bg-destructive/20 hover:text-destructive"
                                    title="Delete Preset"
                                  >
                                    <Trash size={16} />
                                  </Button>
                                </div>
                              </div>
                            </CardHeader>
                            <CardContent>
                              <div className="flex flex-wrap gap-1.5">
                                {preset.customSettings.sensors?.slice(0, 6).map(sensorId => {
                                  const sensor = AVAILABLE_SENSORS.find(s => s.id === sensorId)
                                  return sensor ? (
                                    <Badge key={sensorId} variant="secondary" className="text-xs">
                                      {sensor.name}
                                    </Badge>
                                  ) : null
                                })}
                                {(preset.customSettings.sensors?.length || 0) > 6 && (
                                  <Badge variant="outline" className="text-xs">
                                    +{(preset.customSettings.sensors?.length || 0) - 6} more
                                  </Badge>
                                )}
                              </div>
                            </CardContent>
                          </Card>
                        )
                      })}
                    </div>
                  )}
                </ScrollArea>
              </TabsContent>

              <div className="w-px bg-border" />

              <div className="w-80 space-y-4">
                <Button onClick={handleOpenSaveDialog} className="w-full">
                  <FloppyDisk size={16} className="mr-2" />
                  Create New Preset
                </Button>
                
                <div className="text-xs text-muted-foreground space-y-2 p-4 bg-muted/30 rounded-sm">
                  <p className="font-semibold">About Presets</p>
                  <p>
                    Presets combine instrument templates with custom sensor configurations, 
                    allowing you to save and quickly load your favorite setups.
                  </p>
                  <Separator className="my-2" />
                  <p>
                    <strong>Tip:</strong> Create presets for different investigation scenarios 
                    like indoor vs outdoor, EMF-focused, or audio analysis.
                  </p>
                  <Separator className="my-2" />
                  <p>
                    <strong>Categories:</strong> Organize presets using the Category Manager 
                    with custom icons and colors.
                  </p>
                </div>
              </div>
            </div>
          </Tabs>
        </DialogContent>
      </Dialog>

      <Dialog open={isSaveDialogOpen} onOpenChange={setIsSaveDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Wrench size={24} weight="duotone" className="text-primary" />
              Create Instrument Preset
            </DialogTitle>
            <DialogDescription>
              Customize a template with your preferred sensors and settings
            </DialogDescription>
          </DialogHeader>

          <ScrollArea className="max-h-[60vh] pr-4">
            <div className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="preset-name">Preset Name *</Label>
                <Input
                  id="preset-name"
                  placeholder="e.g., Indoor EMF Investigation"
                  value={presetName}
                  onChange={(e) => setPresetName(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="preset-description">Description</Label>
                <Textarea
                  id="preset-description"
                  placeholder="Describe what this preset is used for..."
                  value={presetDescription}
                  onChange={(e) => setPresetDescription(e.target.value)}
                  rows={2}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="base-template">Base Template *</Label>
                  <Select value={selectedTemplate} onValueChange={handleTemplateChange}>
                    <SelectTrigger id="base-template">
                      <SelectValue placeholder="Select a template" />
                    </SelectTrigger>
                    <SelectContent>
                      {TOOL_TEMPLATES.map(template => (
                        <SelectItem key={template.id} value={template.id}>
                          {template.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="category">Category</Label>
                  <Select value={category} onValueChange={setCategory}>
                    <SelectTrigger id="category">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Custom">Custom (Default)</SelectItem>
                      {(categories || []).map(cat => (
                        <SelectItem key={cat.id} value={cat.name}>
                          <div className="flex items-center gap-2">
                            <div 
                              className="w-4 h-4 rounded-sm flex items-center justify-center"
                              style={{ backgroundColor: `${cat.color}30`, color: cat.color }}
                            >
                              {renderIcon(cat.icon, 'w-3 h-3')}
                            </div>
                            {cat.name}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground">
                    Manage categories in the Preset Manager
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="visualization">Visualization Type</Label>
                <Select value={visualizationType} onValueChange={(v) => setVisualizationType(v as VisualizationType)}>
                  <SelectTrigger id="visualization">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="line">Line Graph</SelectItem>
                    <SelectItem value="numeric">Numeric Display</SelectItem>
                    <SelectItem value="radar">Radar View</SelectItem>
                    <SelectItem value="heatmap">Heatmap</SelectItem>
                    <SelectItem value="scatter">Scatter Plot</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {selectedTemplate && (
                <div className="space-y-3">
                  <Label>Custom Sensors *</Label>
                  <ScrollArea className="h-48 border rounded-sm p-3">
                    <div className="space-y-2">
                      {AVAILABLE_SENSORS.map(sensor => (
                        <div key={sensor.id} className="flex items-center gap-2">
                          <Checkbox
                            id={sensor.id}
                            checked={selectedSensors.includes(sensor.id)}
                            onCheckedChange={() => toggleSensor(sensor.id)}
                          />
                          <Label
                            htmlFor={sensor.id}
                            className="text-xs cursor-pointer flex-1"
                          >
                            <span className="font-semibold">{sensor.name}</span>
                            <span className="text-muted-foreground ml-2">({sensor.unit})</span>
                          </Label>
                          <Badge variant="outline" className="text-xs">
                            {sensor.category}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                  <p className="text-xs text-muted-foreground">
                    {selectedSensors.length} sensor{selectedSensors.length !== 1 ? 's' : ''} selected
                  </p>
                </div>
              )}

              <div className="flex items-center gap-3 p-3 border rounded-sm bg-muted/30">
                <Checkbox
                  id="alert-enabled"
                  checked={alertEnabled}
                  onCheckedChange={(checked) => setAlertEnabled(checked as boolean)}
                />
                <div className="flex-1">
                  <Label htmlFor="alert-enabled" className="cursor-pointer">
                    Enable Alert Threshold
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    Trigger alerts when sensor values exceed threshold
                  </p>
                </div>
                {alertEnabled && (
                  <Input
                    type="number"
                    value={alertThreshold}
                    onChange={(e) => setAlertThreshold(Number(e.target.value))}
                    className="w-20"
                  />
                )}
              </div>
            </div>
          </ScrollArea>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsSaveDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreatePreset}>
              <FloppyDisk size={16} className="mr-2" />
              Create Preset
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
