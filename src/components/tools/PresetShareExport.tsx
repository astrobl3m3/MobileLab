import { useState, useCallback, useRef } from 'react'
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
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { InstrumentPreset, AVAILABLE_SENSORS } from '@/lib/sensorTypes'
import { 
  ShareNetwork, 
  Download, 
  Upload,
  Copy,
  CheckCircle,
  FileArrowDown,
  FileArrowUp,
  Code,
  QrCode,
  Package
} from '@phosphor-icons/react'
import { toast } from 'sonner'

interface PresetShareExportProps {
  trigger?: React.ReactNode
}

export function PresetShareExport({ trigger }: PresetShareExportProps) {
  const [presets, setPresets] = useKV<InstrumentPreset[]>('instrument-presets', [])
  const [isOpen, setIsOpen] = useState(false)
  const [selectedPresets, setSelectedPresets] = useState<string[]>([])
  const [shareFormat, setShareFormat] = useState<'json' | 'url' | 'qr'>('json')
  const [shareUrl, setShareUrl] = useState<string>('')
  const [importText, setImportText] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)

  const togglePresetSelection = useCallback((presetId: string) => {
    setSelectedPresets(current => {
      if (current.includes(presetId)) {
        return current.filter(id => id !== presetId)
      } else {
        return [...current, presetId]
      }
    })
  }, [])

  const selectAllPresets = useCallback(() => {
    setSelectedPresets((presets || []).map(p => p.id))
  }, [presets])

  const deselectAllPresets = useCallback(() => {
    setSelectedPresets([])
  }, [])

  const exportPresetsAsJSON = useCallback(() => {
    if (selectedPresets.length === 0) {
      toast.error('Please select at least one preset to export')
      return
    }

    const presetsToExport = (presets || []).filter(p => selectedPresets.includes(p.id))
    
    const exportData = {
      version: '1.0',
      exportDate: new Date().toISOString(),
      presets: presetsToExport,
      appName: 'SensorLab'
    }

    const jsonString = JSON.stringify(exportData, null, 2)
    const blob = new Blob([jsonString], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `sensorlab-presets-${Date.now()}.json`
    a.click()
    URL.revokeObjectURL(url)
    
    toast.success(`Exported ${presetsToExport.length} preset${presetsToExport.length !== 1 ? 's' : ''}`, {
      icon: <FileArrowDown size={16} weight="fill" className="text-primary" />
    })
  }, [presets, selectedPresets])

  const copyPresetsToClipboard = useCallback(async () => {
    if (selectedPresets.length === 0) {
      toast.error('Please select at least one preset to copy')
      return
    }

    const presetsToExport = (presets || []).filter(p => selectedPresets.includes(p.id))
    
    const exportData = {
      version: '1.0',
      exportDate: new Date().toISOString(),
      presets: presetsToExport,
      appName: 'SensorLab'
    }

    const jsonString = JSON.stringify(exportData, null, 2)
    
    try {
      await navigator.clipboard.writeText(jsonString)
      toast.success('Preset data copied to clipboard', {
        icon: <Copy size={16} weight="fill" className="text-primary" />
      })
    } catch (err) {
      toast.error('Failed to copy to clipboard')
    }
  }, [presets, selectedPresets])

  const generateShareableURL = useCallback(() => {
    if (selectedPresets.length === 0) {
      toast.error('Please select at least one preset to share')
      return
    }

    const presetsToExport = (presets || []).filter(p => selectedPresets.includes(p.id))
    
    const exportData = {
      version: '1.0',
      presets: presetsToExport,
    }

    const jsonString = JSON.stringify(exportData)
    const base64 = btoa(jsonString)
    const url = `${window.location.origin}${window.location.pathname}?presets=${encodeURIComponent(base64)}`
    
    setShareUrl(url)
    
    try {
      navigator.clipboard.writeText(url)
      toast.success('Share URL copied to clipboard', {
        icon: <ShareNetwork size={16} weight="fill" className="text-primary" />
      })
    } catch (err) {
      toast.error('Failed to copy URL')
    }
  }, [presets, selectedPresets])

  const handleFileImport = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string
        const importData = JSON.parse(content)
        
        if (!importData.presets || !Array.isArray(importData.presets)) {
          toast.error('Invalid preset file format')
          return
        }

        const newPresets = importData.presets as InstrumentPreset[]
        const importedCount = newPresets.length
        
        setPresets(current => {
          const existingIds = new Set((current || []).map(p => p.id))
          const uniqueNewPresets = newPresets.map(preset => {
            if (existingIds.has(preset.id)) {
              return {
                ...preset,
                id: `${preset.id}-imported-${Date.now()}`,
                name: `${preset.name} (Imported)`
              }
            }
            return preset
          })
          return [...(current || []), ...uniqueNewPresets]
        })

        toast.success(`Imported ${importedCount} preset${importedCount !== 1 ? 's' : ''}`, {
          icon: <FileArrowUp size={16} weight="fill" className="text-primary" />
        })
        
        setImportText('')
        if (fileInputRef.current) {
          fileInputRef.current.value = ''
        }
      } catch (err) {
        toast.error('Failed to parse preset file')
      }
    }
    reader.readAsText(file)
  }, [setPresets])

  const handleTextImport = useCallback(() => {
    if (!importText.trim()) {
      toast.error('Please paste preset data')
      return
    }

    try {
      const importData = JSON.parse(importText)
      
      if (!importData.presets || !Array.isArray(importData.presets)) {
        toast.error('Invalid preset data format')
        return
      }

      const newPresets = importData.presets as InstrumentPreset[]
      const importedCount = newPresets.length
      
      setPresets(current => {
        const existingIds = new Set((current || []).map(p => p.id))
        const uniqueNewPresets = newPresets.map(preset => {
          if (existingIds.has(preset.id)) {
            return {
              ...preset,
              id: `${preset.id}-imported-${Date.now()}`,
              name: `${preset.name} (Imported)`
            }
          }
          return preset
        })
        return [...(current || []), ...uniqueNewPresets]
      })

      toast.success(`Imported ${importedCount} preset${importedCount !== 1 ? 's' : ''}`, {
        icon: <FileArrowUp size={16} weight="fill" className="text-primary" />
      })
      
      setImportText('')
    } catch (err) {
      toast.error('Failed to parse preset data')
    }
  }, [importText, setPresets])

  const exportPresetAsPackage = useCallback(() => {
    if (selectedPresets.length === 0) {
      toast.error('Please select at least one preset to package')
      return
    }

    const presetsToExport = (presets || []).filter(p => selectedPresets.includes(p.id))
    
    const packageData = {
      version: '1.0',
      appName: 'SensorLab',
      packageName: 'Custom Preset Collection',
      createdAt: new Date().toISOString(),
      author: 'SensorLab User',
      description: `Collection of ${presetsToExport.length} custom instrument preset${presetsToExport.length !== 1 ? 's' : ''}`,
      presets: presetsToExport,
      metadata: {
        totalSensors: Array.from(new Set(presetsToExport.flatMap(p => p.customSettings.sensors || []))).length,
        categories: Array.from(new Set(presetsToExport.map(p => p.category))),
      }
    }

    const jsonString = JSON.stringify(packageData, null, 2)
    const blob = new Blob([jsonString], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `sensorlab-preset-package-${Date.now()}.slpkg.json`
    a.click()
    URL.revokeObjectURL(url)
    
    toast.success('Preset package created', {
      icon: <Package size={16} weight="fill" className="text-primary" />
    })
  }, [presets, selectedPresets])

  return (
    <>
      {trigger ? (
        <div onClick={() => setIsOpen(true)}>{trigger}</div>
      ) : (
        <Button onClick={() => setIsOpen(true)} variant="outline" size="sm">
          <ShareNetwork size={16} className="mr-2" />
          Share & Export
        </Button>
      )}

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-5xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ShareNetwork size={24} weight="duotone" className="text-primary" />
              Share & Export Presets
            </DialogTitle>
            <DialogDescription>
              Export your presets to share with others or import presets from the community
            </DialogDescription>
          </DialogHeader>

          <Tabs defaultValue="export" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="export">
                <Download size={16} className="mr-2" />
                Export
              </TabsTrigger>
              <TabsTrigger value="import">
                <Upload size={16} className="mr-2" />
                Import
              </TabsTrigger>
            </TabsList>

            <TabsContent value="export" className="space-y-4 mt-4">
              <div className="flex gap-4">
                <ScrollArea className="flex-1 h-[400px] border rounded-sm p-4">
                  {(presets || []).length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-16 text-center">
                      <Package size={64} weight="duotone" className="text-muted-foreground mb-4" />
                      <h3 className="text-lg font-semibold mb-2">No Presets to Export</h3>
                      <p className="text-sm text-muted-foreground max-w-sm">
                        Create some presets first, then come back here to export and share them
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between mb-4">
                        <Label className="text-sm font-semibold">Select Presets to Export</Label>
                        <div className="flex gap-2">
                          <Button size="sm" variant="ghost" onClick={selectAllPresets}>
                            Select All
                          </Button>
                          <Button size="sm" variant="ghost" onClick={deselectAllPresets}>
                            Clear
                          </Button>
                        </div>
                      </div>
                      
                      {(presets || []).map(preset => (
                        <Card 
                          key={preset.id} 
                          className={`cursor-pointer transition-all ${
                            selectedPresets.includes(preset.id) 
                              ? 'ring-2 ring-primary bg-primary/5' 
                              : 'hover:bg-muted/50'
                          }`}
                          onClick={() => togglePresetSelection(preset.id)}
                        >
                          <CardHeader className="pb-2">
                            <div className="flex items-center gap-3">
                              <div className={`w-5 h-5 rounded border-2 flex items-center justify-center ${
                                selectedPresets.includes(preset.id)
                                  ? 'bg-primary border-primary'
                                  : 'border-border'
                              }`}>
                                {selectedPresets.includes(preset.id) && (
                                  <CheckCircle size={16} weight="fill" className="text-primary-foreground" />
                                )}
                              </div>
                              <div className="flex-1">
                                <CardTitle className="text-sm">{preset.name}</CardTitle>
                                <CardDescription className="text-xs mt-0.5">
                                  {preset.description}
                                </CardDescription>
                              </div>
                              {preset.category && (
                                <Badge variant="outline" className="text-xs">
                                  {preset.category}
                                </Badge>
                              )}
                            </div>
                          </CardHeader>
                          <CardContent>
                            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                              <span>{preset.customSettings.sensors?.length || 0} sensors</span>
                              <span>•</span>
                              <span>{preset.customSettings.visualizationType || 'line'}</span>
                              <span>•</span>
                              <span>{new Date(preset.createdAt).toLocaleDateString()}</span>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}
                </ScrollArea>

                <div className="w-80 space-y-4">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-sm">Export Options</CardTitle>
                      <CardDescription className="text-xs">
                        {selectedPresets.length} preset{selectedPresets.length !== 1 ? 's' : ''} selected
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      <Button 
                        onClick={exportPresetsAsJSON} 
                        className="w-full justify-start"
                        variant="outline"
                        disabled={selectedPresets.length === 0}
                      >
                        <FileArrowDown size={16} className="mr-2" />
                        Download JSON File
                      </Button>

                      <Button 
                        onClick={exportPresetAsPackage} 
                        className="w-full justify-start"
                        variant="outline"
                        disabled={selectedPresets.length === 0}
                      >
                        <Package size={16} className="mr-2" />
                        Create Package
                      </Button>

                      <Button 
                        onClick={copyPresetsToClipboard} 
                        className="w-full justify-start"
                        variant="outline"
                        disabled={selectedPresets.length === 0}
                      >
                        <Copy size={16} className="mr-2" />
                        Copy to Clipboard
                      </Button>

                      <Button 
                        onClick={generateShareableURL} 
                        className="w-full justify-start"
                        variant="outline"
                        disabled={selectedPresets.length === 0}
                      >
                        <ShareNetwork size={16} className="mr-2" />
                        Generate Share URL
                      </Button>

                      {shareUrl && (
                        <div className="mt-4 p-3 bg-muted rounded-sm">
                          <Label className="text-xs font-semibold mb-2 block">Share URL</Label>
                          <div className="flex gap-2">
                            <Input 
                              value={shareUrl} 
                              readOnly 
                              className="text-xs font-mono"
                            />
                          </div>
                          <p className="text-xs text-muted-foreground mt-2">
                            URL copied to clipboard
                          </p>
                        </div>
                      )}
                    </CardContent>
                  </Card>

                  <Card className="bg-muted/30">
                    <CardHeader>
                      <CardTitle className="text-xs">Export Formats</CardTitle>
                    </CardHeader>
                    <CardContent className="text-xs text-muted-foreground space-y-2">
                      <p><strong>JSON File:</strong> Standard format for backup and sharing</p>
                      <p><strong>Package:</strong> Includes metadata and multiple presets</p>
                      <p><strong>Clipboard:</strong> Quick sharing via text</p>
                      <p><strong>URL:</strong> Share via link (data embedded in URL)</p>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="import" className="space-y-4 mt-4">
              <div className="grid grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base flex items-center gap-2">
                      <FileArrowUp size={20} weight="duotone" className="text-primary" />
                      Import from File
                    </CardTitle>
                    <CardDescription>
                      Upload a preset JSON file or package
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".json"
                      onChange={handleFileImport}
                      className="hidden"
                      id="preset-file-input"
                    />
                    <Button
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full"
                      variant="outline"
                    >
                      <Upload size={16} className="mr-2" />
                      Choose File
                    </Button>

                    <div className="text-xs text-muted-foreground space-y-1 p-3 bg-muted/30 rounded-sm">
                      <p className="font-semibold">Supported formats:</p>
                      <p>• Standard JSON export files (.json)</p>
                      <p>• Preset packages (.slpkg.json)</p>
                      <p>• Community shared presets</p>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-base flex items-center gap-2">
                      <Code size={20} weight="duotone" className="text-primary" />
                      Import from Text
                    </CardTitle>
                    <CardDescription>
                      Paste preset JSON data directly
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <Textarea
                      placeholder='Paste preset JSON data here...'
                      value={importText}
                      onChange={(e) => setImportText(e.target.value)}
                      rows={8}
                      className="font-mono text-xs"
                    />
                    <Button
                      onClick={handleTextImport}
                      className="w-full"
                      disabled={!importText.trim()}
                    >
                      <FileArrowUp size={16} className="mr-2" />
                      Import Presets
                    </Button>
                  </CardContent>
                </Card>
              </div>

              <Card className="bg-primary/5 border-primary/20">
                <CardHeader>
                  <CardTitle className="text-sm flex items-center gap-2">
                    <QrCode size={18} weight="duotone" className="text-primary" />
                    Tips for Importing
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-xs text-muted-foreground space-y-2">
                  <p>
                    <strong>File Import:</strong> Click "Choose File" and select a .json preset file from your device
                  </p>
                  <p>
                    <strong>Text Import:</strong> Copy preset data from another source and paste it into the text area
                  </p>
                  <p>
                    <strong>Duplicates:</strong> If a preset with the same ID already exists, the imported one will be renamed automatically
                  </p>
                  <p>
                    <strong>Validation:</strong> The app will verify the preset format before importing
                  </p>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>
    </>
  )
}
