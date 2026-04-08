import { useState, useCallback, useMemo } from 'react'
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
import { Input } from '@/components/ui/input'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { InstrumentPreset, AVAILABLE_SENSORS, Tool } from '@/lib/sensorTypes'
import { PresetReviews } from '@/components/tools/PresetReviews'
import { 
  Storefront, 
  Download,
  Star,
  TrendUp,
  Clock,
  Fire,
  MagnifyingGlass,
  Funnel,
  Tag,
  CheckCircle
} from '@phosphor-icons/react'
import { toast } from 'sonner'

interface PresetMarketplaceProps {
  trigger?: React.ReactNode
  onLoadPreset: (tool: Tool) => void
}

const CURATED_PRESETS: InstrumentPreset[] = [
  {
    id: 'curated-emf-investigation',
    name: 'EMF Investigation Pro',
    description: 'Professional electromagnetic field investigation setup with magnetometer, WiFi signal strength, and Bluetooth proximity detection',
    baseTemplateId: 'metal-detector',
    customSettings: {
      sensors: ['magnetometer-x', 'magnetometer-y', 'magnetometer-z', 'wifi-signal', 'bluetooth-rssi'],
      visualizationType: 'line',
    },
    createdAt: Date.now() - 86400000 * 30,
    category: 'Paranormal',
    author: 'SensorLab Community',
    version: 1,
    rating: 4.8,
    downloadCount: 2456,
    isPublic: true,
    tags: ['emf', 'paranormal', 'investigation', 'magnetometer']
  },
  {
    id: 'curated-environment-monitor',
    name: 'Environmental Monitor',
    description: 'Complete environmental monitoring with temperature, humidity, pressure, and light sensors for indoor air quality tracking',
    baseTemplateId: 'bio-environment',
    customSettings: {
      sensors: ['temperature', 'humidity', 'barometer-pressure', 'light-lux'],
      visualizationType: 'line',
    },
    createdAt: Date.now() - 86400000 * 45,
    category: 'Environmental',
    author: 'Climate Experts',
    version: 2,
    rating: 4.9,
    downloadCount: 3892,
    isPublic: true,
    tags: ['environment', 'monitoring', 'air quality', 'climate']
  },
  {
    id: 'curated-ghost-hunter',
    name: 'Ghost Hunter Complete',
    description: 'Full paranormal investigation toolkit combining EMF, audio analysis, temperature fluctuations, and motion detection',
    baseTemplateId: 'ghost-communication',
    customSettings: {
      sensors: ['magnetometer-x', 'magnetometer-y', 'magnetometer-z', 'microphone-db', 'temperature', 'accelerometer-x', 'accelerometer-y', 'accelerometer-z'],
      visualizationType: 'radar',
    },
    createdAt: Date.now() - 86400000 * 15,
    category: 'Paranormal',
    author: 'Paranormal Researchers',
    version: 3,
    rating: 4.7,
    downloadCount: 5234,
    isPublic: true,
    tags: ['paranormal', 'ghost', 'investigation', 'complete']
  },
  {
    id: 'curated-seismic-monitor',
    name: 'Seismic Activity Monitor',
    description: 'High-precision vibration and movement detection for structural analysis and earthquake monitoring',
    baseTemplateId: 'seismograph',
    customSettings: {
      sensors: ['accelerometer-x', 'accelerometer-y', 'accelerometer-z', 'gyroscope-alpha', 'gyroscope-beta', 'gyroscope-gamma', 'barometer-pressure'],
      visualizationType: 'line',
    },
    createdAt: Date.now() - 86400000 * 20,
    category: 'Monitoring',
    author: 'Structural Engineers',
    version: 1,
    rating: 4.6,
    downloadCount: 1823,
    isPublic: true,
    tags: ['seismic', 'vibration', 'structural', 'monitoring']
  },
  {
    id: 'curated-navigation-pro',
    name: 'Navigation Pro',
    description: 'Complete navigation suite with GPS, compass, altitude, and speed tracking for outdoor activities',
    baseTemplateId: 'aero-altimeter',
    customSettings: {
      sensors: ['gps-latitude', 'gps-longitude', 'gps-speed', 'gps-altitude', 'magnetometer-x', 'magnetometer-y', 'magnetometer-z', 'barometer-altitude'],
      visualizationType: 'numeric',
    },
    createdAt: Date.now() - 86400000 * 10,
    category: 'Navigation',
    author: 'Outdoor Enthusiasts',
    version: 2,
    rating: 4.9,
    downloadCount: 4567,
    isPublic: true,
    tags: ['gps', 'navigation', 'outdoor', 'hiking']
  },
  {
    id: 'curated-audio-analyzer',
    name: 'Audio Spectrum Analyzer',
    description: 'Professional audio analysis with frequency spectrum, decibel measurement, and EVP detection capabilities',
    baseTemplateId: 'super-sonar',
    customSettings: {
      sensors: ['microphone-db', 'microphone-frequency'],
      visualizationType: 'heatmap',
    },
    createdAt: Date.now() - 86400000 * 25,
    category: 'Analysis',
    author: 'Audio Engineers',
    version: 1,
    rating: 4.8,
    downloadCount: 3156,
    isPublic: true,
    tags: ['audio', 'spectrum', 'frequency', 'analysis']
  },
  {
    id: 'curated-rf-scanner',
    name: 'RF Signal Scanner',
    description: 'Radio frequency and connectivity scanner detecting WiFi, Bluetooth, NFC, and cellular signals',
    baseTemplateId: 'digital-forensic',
    customSettings: {
      sensors: ['wifi-signal', 'bluetooth-rssi', 'nfc-tag', 'cell-signal'],
      visualizationType: 'radar',
    },
    createdAt: Date.now() - 86400000 * 5,
    category: 'Analysis',
    author: 'RF Specialists',
    version: 1,
    rating: 4.5,
    downloadCount: 2134,
    isPublic: true,
    tags: ['rf', 'radio', 'scanner', 'wireless']
  },
  {
    id: 'curated-motion-tracker',
    name: 'Motion & Orientation Tracker',
    description: 'Complete motion tracking with accelerometer, gyroscope, and gravity sensors for movement analysis',
    baseTemplateId: 'tachometer',
    customSettings: {
      sensors: ['accelerometer-x', 'accelerometer-y', 'accelerometer-z', 'gyroscope-alpha', 'gyroscope-beta', 'gyroscope-gamma', 'gravity-x', 'gravity-y', 'gravity-z'],
      visualizationType: 'scatter',
    },
    createdAt: Date.now() - 86400000 * 35,
    category: 'Monitoring',
    author: 'Motion Lab',
    version: 2,
    rating: 4.7,
    downloadCount: 2789,
    isPublic: true,
    tags: ['motion', 'orientation', 'tracking', 'movement']
  }
]

export function PresetMarketplace({ trigger, onLoadPreset }: PresetMarketplaceProps) {
  const [presets, setPresets] = useKV<InstrumentPreset[]>('instrument-presets', [])
  const [isOpen, setIsOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [sortBy, setSortBy] = useState<'downloads' | 'rating' | 'recent'>('downloads')

  const categories = useMemo(() => {
    const cats = new Set(CURATED_PRESETS.map(p => p.category).filter((c): c is string => Boolean(c)))
    return ['all', ...Array.from(cats)]
  }, [])

  const filteredAndSortedPresets = useMemo(() => {
    let filtered = CURATED_PRESETS.filter(preset => {
      const matchesSearch = searchQuery === '' || 
        preset.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        preset.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        preset.tags?.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
      
      const matchesCategory = selectedCategory === 'all' || preset.category === selectedCategory
      
      return matchesSearch && matchesCategory
    })

    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'downloads':
          return (b.downloadCount || 0) - (a.downloadCount || 0)
        case 'rating':
          return (b.rating || 0) - (a.rating || 0)
        case 'recent':
          return b.createdAt - a.createdAt
        default:
          return 0
      }
    })

    return filtered
  }, [searchQuery, selectedCategory, sortBy])

  const handleDownloadPreset = useCallback((preset: InstrumentPreset) => {
    const existingIds = new Set((presets || []).map(p => p.id))
    
    let newPreset = { ...preset }
    if (existingIds.has(preset.id)) {
      newPreset = {
        ...preset,
        id: `${preset.id}-downloaded-${Date.now()}`,
        name: `${preset.name} (Downloaded)`,
        downloadCount: undefined,
        isPublic: false
      }
    } else {
      newPreset = {
        ...preset,
        downloadCount: undefined,
        isPublic: false
      }
    }

    setPresets(current => [...(current || []), newPreset])
    
    toast.success(`Downloaded: ${preset.name}`, {
      icon: <Download size={16} weight="fill" className="text-primary" />
    })
  }, [presets, setPresets])

  const handleLoadPreset = useCallback((preset: InstrumentPreset) => {
    const tool: Tool = {
      id: `${preset.id}-instance-${Date.now()}`,
      name: preset.name,
      description: preset.description,
      sensors: preset.customSettings.sensors || [],
      visualizationType: preset.customSettings.visualizationType || 'line',
      fusionMode: preset.customSettings.fusionMode,
      fusionSensors: preset.customSettings.fusionSensors,
      isTemplate: false,
    }

    onLoadPreset(tool)
    toast.success(`Activated: ${preset.name}`, {
      icon: <CheckCircle size={16} weight="fill" className="text-primary" />
    })
    setIsOpen(false)
  }, [onLoadPreset])

  const formatNumber = (num: number) => {
    if (num >= 1000) {
      return `${(num / 1000).toFixed(1)}k`
    }
    return num.toString()
  }

  return (
    <>
      {trigger ? (
        <div onClick={() => setIsOpen(true)}>{trigger}</div>
      ) : (
        <Button onClick={() => setIsOpen(true)} variant="outline" size="sm">
          <Storefront size={16} className="mr-2" />
          Marketplace
        </Button>
      )}

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-6xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Storefront size={24} weight="duotone" className="text-primary" />
              Preset Marketplace
            </DialogTitle>
            <DialogDescription>
              Discover and download curated instrument configurations from the community
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="flex gap-3">
              <div className="relative flex-1">
                <MagnifyingGlass size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search presets, tags, or descriptions..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>
              
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger className="w-48">
                  <Funnel size={16} className="mr-2" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {categories.map(cat => (
                    <SelectItem key={cat} value={cat}>
                      {cat === 'all' ? 'All Categories' : cat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Tabs value={sortBy} onValueChange={(v) => setSortBy(v as any)} className="w-auto">
                <TabsList>
                  <TabsTrigger value="downloads" className="gap-1.5">
                    <Fire size={14} />
                    Popular
                  </TabsTrigger>
                  <TabsTrigger value="rating" className="gap-1.5">
                    <Star size={14} />
                    Top Rated
                  </TabsTrigger>
                  <TabsTrigger value="recent" className="gap-1.5">
                    <Clock size={14} />
                    Recent
                  </TabsTrigger>
                </TabsList>
              </Tabs>
            </div>

            <ScrollArea className="h-[500px] pr-4">
              <div className="grid grid-cols-2 gap-4">
                {filteredAndSortedPresets.map(preset => (
                  <Card key={preset.id} className="overflow-hidden">
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <CardTitle className="text-base flex items-center gap-2">
                            {preset.name}
                            {preset.version && preset.version > 1 && (
                              <Badge variant="outline" className="text-xs">
                                v{preset.version}
                              </Badge>
                            )}
                          </CardTitle>
                          <CardDescription className="text-xs mt-1.5 line-clamp-2">
                            {preset.description}
                          </CardDescription>
                        </div>
                        {preset.category && (
                          <Badge className="text-xs flex-shrink-0">
                            {preset.category}
                          </Badge>
                        )}
                      </div>
                    </CardHeader>
                    
                    <CardContent className="space-y-3">
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Star size={14} weight="fill" className="text-primary" />
                          <span className="font-semibold">{preset.rating?.toFixed(1)}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Download size={14} />
                          <span>{formatNumber(preset.downloadCount || 0)}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Tag size={14} />
                          <span>{preset.customSettings.sensors?.length || 0} sensors</span>
                        </div>
                      </div>

                      {preset.tags && preset.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {preset.tags.slice(0, 4).map(tag => (
                            <Badge key={tag} variant="secondary" className="text-xs">
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      )}

                      <div className="text-xs text-muted-foreground">
                        by <span className="font-semibold">{preset.author}</span>
                      </div>

                      <div className="pt-2">
                        <PresetReviews 
                          presetId={preset.id}
                          presetName={preset.name}
                          reviews={preset.reviews}
                        />
                      </div>

                      <div className="flex gap-2 pt-2">
                        <Button
                          onClick={() => handleLoadPreset(preset)}
                          size="sm"
                          className="flex-1"
                          type="button"
                        >
                          <CheckCircle size={14} className="mr-1.5" />
                          Use Now
                        </Button>
                        <Button
                          onClick={() => handleDownloadPreset(preset)}
                          size="sm"
                          variant="outline"
                          className="flex-1"
                        >
                          <Download size={14} className="mr-1.5" />
                          Save
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {filteredAndSortedPresets.length === 0 && (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                  <MagnifyingGlass size={64} weight="duotone" className="text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No Presets Found</h3>
                  <p className="text-sm text-muted-foreground max-w-sm">
                    Try adjusting your search or filter criteria
                  </p>
                </div>
              )}
            </ScrollArea>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
