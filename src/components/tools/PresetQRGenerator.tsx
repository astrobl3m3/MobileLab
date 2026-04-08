import { useState, useCallback, useEffect, useRef } from 'react'
import { useKV } from '@github/spark/hooks'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Label } from '@/components/ui/label'
import { InstrumentPreset } from '@/lib/sensorTypes'
import { 
  QrCode, 
  Download,
  CheckCircle,
  Copy,
  ShareNetwork
} from '@phosphor-icons/react'
import { toast } from 'sonner'
import QRCode from 'qrcode'

interface PresetQRGeneratorProps {
  trigger?: React.ReactNode
}

export function PresetQRGenerator({ trigger }: PresetQRGeneratorProps) {
  const [presets] = useKV<InstrumentPreset[]>('instrument-presets', [])
  const [isOpen, setIsOpen] = useState(false)
  const [selectedPresets, setSelectedPresets] = useState<string[]>([])
  const [qrDataUrl, setQrDataUrl] = useState<string>('')
  const canvasRef = useRef<HTMLCanvasElement>(null)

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
    setQrDataUrl('')
  }, [])

  const generateQRCode = useCallback(async () => {
    if (selectedPresets.length === 0) {
      toast.error('Please select at least one preset')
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

    try {
      const qrDataUrl = await QRCode.toDataURL(url, {
        width: 512,
        margin: 2,
        color: {
          dark: '#75E600',
          light: '#0F0F0F'
        },
        errorCorrectionLevel: 'M'
      })
      
      setQrDataUrl(qrDataUrl)
      toast.success('QR Code generated!', {
        icon: <QrCode size={16} weight="fill" className="text-primary" />
      })
    } catch (err) {
      toast.error('Failed to generate QR code')
      console.error(err)
    }
  }, [presets, selectedPresets])

  const downloadQRCode = useCallback(() => {
    if (!qrDataUrl) return

    const a = document.createElement('a')
    a.href = qrDataUrl
    a.download = `sensorlab-presets-qr-${Date.now()}.png`
    a.click()
    
    toast.success('QR Code downloaded')
  }, [qrDataUrl])

  const copyShareURL = useCallback(() => {
    if (selectedPresets.length === 0) {
      toast.error('Please select at least one preset')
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

    try {
      navigator.clipboard.writeText(url)
      toast.success('Share URL copied to clipboard', {
        icon: <Copy size={16} weight="fill" className="text-primary" />
      })
    } catch (err) {
      toast.error('Failed to copy URL')
    }
  }, [presets, selectedPresets])

  return (
    <>
      {trigger ? (
        <div onClick={() => setIsOpen(true)}>{trigger}</div>
      ) : (
        <Button onClick={() => setIsOpen(true)} variant="outline" size="sm">
          <QrCode size={16} className="mr-2" />
          QR Share
        </Button>
      )}

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <QrCode size={24} weight="duotone" className="text-primary" />
              Generate QR Code for Mobile Sharing
            </DialogTitle>
            <DialogDescription>
              Create a scannable QR code to instantly share presets with mobile devices
            </DialogDescription>
          </DialogHeader>

          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label className="text-sm font-semibold">Select Presets</Label>
                <div className="flex gap-2">
                  <Button size="sm" variant="ghost" onClick={selectAllPresets}>
                    Select All
                  </Button>
                  <Button size="sm" variant="ghost" onClick={deselectAllPresets}>
                    Clear
                  </Button>
                </div>
              </div>

              <ScrollArea className="h-[400px] border rounded-sm p-3">
                {(presets || []).length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-16 text-center">
                    <QrCode size={64} weight="duotone" className="text-muted-foreground mb-4" />
                    <h3 className="text-lg font-semibold mb-2">No Presets Available</h3>
                    <p className="text-sm text-muted-foreground max-w-sm">
                      Create some presets first to generate QR codes
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2">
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
                        <CardHeader className="pb-2 pt-3 px-3">
                          <div className="flex items-center gap-2">
                            <div className={`w-4 h-4 rounded border-2 flex items-center justify-center flex-shrink-0 ${
                              selectedPresets.includes(preset.id)
                                ? 'bg-primary border-primary'
                                : 'border-border'
                            }`}>
                              {selectedPresets.includes(preset.id) && (
                                <CheckCircle size={12} weight="fill" className="text-primary-foreground" />
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <CardTitle className="text-xs truncate">{preset.name}</CardTitle>
                              <CardDescription className="text-xs truncate mt-0.5">
                                {preset.customSettings.sensors?.length || 0} sensors
                              </CardDescription>
                            </div>
                            {preset.category && (
                              <Badge variant="outline" className="text-xs">
                                {preset.category}
                              </Badge>
                            )}
                          </div>
                        </CardHeader>
                      </Card>
                    ))}
                  </div>
                )}
              </ScrollArea>

              <div className="flex gap-2">
                <Button 
                  onClick={generateQRCode} 
                  className="flex-1"
                  disabled={selectedPresets.length === 0}
                >
                  <QrCode size={16} className="mr-2" />
                  Generate QR Code
                </Button>
                <Button 
                  onClick={copyShareURL} 
                  variant="outline"
                  disabled={selectedPresets.length === 0}
                >
                  <ShareNetwork size={16} />
                </Button>
              </div>
            </div>

            <div className="space-y-4">
              <Card className="bg-muted/30">
                <CardHeader>
                  <CardTitle className="text-sm">QR Code Preview</CardTitle>
                  <CardDescription className="text-xs">
                    {selectedPresets.length} preset{selectedPresets.length !== 1 ? 's' : ''} selected
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {qrDataUrl ? (
                    <div className="space-y-4">
                      <div className="bg-background p-4 rounded-sm border flex items-center justify-center">
                        <img 
                          src={qrDataUrl} 
                          alt="QR Code" 
                          className="w-full max-w-[300px] h-auto"
                        />
                      </div>
                      <Button 
                        onClick={downloadQRCode} 
                        variant="outline"
                        className="w-full"
                      >
                        <Download size={16} className="mr-2" />
                        Download QR Code
                      </Button>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center py-16 text-center">
                      <QrCode size={64} weight="duotone" className="text-muted-foreground mb-4" />
                      <p className="text-sm text-muted-foreground">
                        Select presets and click "Generate QR Code"
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card className="bg-primary/5 border-primary/20">
                <CardHeader>
                  <CardTitle className="text-xs">How to Use</CardTitle>
                </CardHeader>
                <CardContent className="text-xs text-muted-foreground space-y-2">
                  <p>
                    <strong>1. Select presets</strong> you want to share from the list
                  </p>
                  <p>
                    <strong>2. Generate QR code</strong> by clicking the button
                  </p>
                  <p>
                    <strong>3. Scan with mobile device</strong> to instantly import presets
                  </p>
                  <p>
                    <strong>4. Download</strong> the QR code image to share via messaging apps
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
