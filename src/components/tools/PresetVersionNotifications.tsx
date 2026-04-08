import { useState, useEffect, useCallback } from 'react'
import { useKV } from '@github/spark/hooks'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { InstrumentPreset } from '@/lib/sensorTypes'
import { 
  BellRinging, 
  ArrowCircleUp,
  X,
  CheckCircle
} from '@phosphor-icons/react'
import { toast } from 'sonner'

export function PresetVersionNotifications() {
  const [presets] = useKV<InstrumentPreset[]>('instrument-presets', [])
  const [dismissedUpdates, setDismissedUpdates] = useKV<string[]>('dismissed-preset-updates', [])
  const [availableUpdates, setAvailableUpdates] = useState<InstrumentPreset[]>([])

  useEffect(() => {
    const updates: InstrumentPreset[] = []
    
    const currentPresets = presets || []
    const currentDismissed = dismissedUpdates || []
    
    currentPresets.forEach((preset: InstrumentPreset) => {
      if (preset.parentPresetId && preset.version && preset.version > 1) {
        const updateKey = `${preset.id}-v${preset.version}`
        if (!currentDismissed.includes(updateKey)) {
          updates.push(preset)
        }
      }
    })
    
    setAvailableUpdates(updates)
  }, [presets, dismissedUpdates])

  const handleDismissUpdate = useCallback((preset: InstrumentPreset) => {
    const updateKey = `${preset.id}-v${preset.version}`
    setDismissedUpdates(current => [...(current || []), updateKey])
    
    setAvailableUpdates(current => current.filter(p => p.id !== preset.id))
  }, [setDismissedUpdates])

  const handleDismissAll = useCallback(() => {
    const allUpdateKeys = availableUpdates.map(p => `${p.id}-v${p.version}`)
    setDismissedUpdates(current => [...(current || []), ...allUpdateKeys])
    setAvailableUpdates([])
    
    toast.success('All notifications dismissed')
  }, [availableUpdates, setDismissedUpdates])

  if (availableUpdates.length === 0) {
    return null
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 max-w-md space-y-2">
      {availableUpdates.slice(0, 3).map(preset => (
        <Card key={preset.id} className="border-primary/50 bg-card/95 backdrop-blur shadow-lg">
          <CardHeader className="pb-2">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <BellRinging size={20} weight="fill" className="text-primary" />
                <div>
                  <CardTitle className="text-sm">Update Available</CardTitle>
                  <CardDescription className="text-xs mt-0.5">
                    {preset.name}
                  </CardDescription>
                </div>
              </div>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => handleDismissUpdate(preset)}
                className="h-6 w-6 p-0"
              >
                <X size={14} />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="text-xs">
                <ArrowCircleUp size={12} className="mr-1" />
                Version {preset.version}
              </Badge>
              <span className="text-xs text-muted-foreground">
                {preset.lastModified ? new Date(preset.lastModified).toLocaleDateString() : 'Recently updated'}
              </span>
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              This preset has been updated with new features or improvements
            </p>
          </CardContent>
        </Card>
      ))}
      
      {availableUpdates.length > 3 && (
        <Card className="border-primary/50 bg-card/95 backdrop-blur shadow-lg">
          <CardContent className="py-3 px-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs text-muted-foreground">
                +{availableUpdates.length - 3} more update{availableUpdates.length - 3 !== 1 ? 's' : ''}
              </span>
              <Button
                size="sm"
                variant="ghost"
                onClick={handleDismissAll}
                className="h-7 text-xs"
              >
                Dismiss All
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
