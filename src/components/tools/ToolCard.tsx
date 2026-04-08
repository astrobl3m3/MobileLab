import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Tool, AVAILABLE_SENSORS, SensorData } from '@/lib/sensorTypes'
import { LineGraph } from '@/components/visualizations/LineGraph'
import { NumericDisplay } from '@/components/visualizations/NumericDisplay'
import { RadarVisualization } from '@/components/visualizations/RadarVisualization'
import { OuijaBoardVisualization } from '@/components/visualizations/OuijaBoardVisualization'
import { ParanormalHeatmap } from '@/components/visualizations/ParanormalHeatmap'
import { ChartLine, Pause, Trash, PencilSimple, X, DotsThreeVertical, Copy, Wrench, FloppyDisk } from '@phosphor-icons/react'

interface ToolCardProps {
  tool: Tool
  sensorData: Map<string, SensorData[]>
  isActive: boolean
  onToggle: () => void
  onDelete: () => void
  onEdit?: () => void
  onClone?: () => void
  onCustomize?: () => void
  onSaveAsPreset?: () => void
}

export function ToolCard({ tool, sensorData, isActive, onToggle, onDelete, onEdit, onClone, onCustomize, onSaveAsPreset }: ToolCardProps) {
  const renderVisualization = () => {
    if (tool.id === 'ouija-communicator') {
      return <OuijaBoardVisualization data={sensorData} width={700} height={450} />
    }
    
    if (tool.id === 'ghost-communicator') {
      return <ParanormalHeatmap data={sensorData} width={700} height={400} />
    }
    
    if (tool.visualizationType === 'numeric') {
      const firstSensorId = tool.sensors[0]
      if (!firstSensorId) return null
      
      const config = AVAILABLE_SENSORS.find(s => s.id === firstSensorId)
      const data = sensorData.get(firstSensorId) || []
      
      if (!config) return null
      
      return <NumericDisplay data={data} config={config} />
    }
    
    if (tool.visualizationType === 'radar') {
      return <RadarVisualization data={sensorData} width={350} height={300} />
    }
    
    if (tool.visualizationType === 'heatmap') {
      return <ParanormalHeatmap data={sensorData} width={700} height={400} />
    }
    
    return (
      <div className="space-y-4">
        {tool.sensors.map(sensorId => {
          const config = AVAILABLE_SENSORS.find(s => s.id === sensorId)
          const data = sensorData.get(sensorId) || []
          
          if (!config) return null
          
          return (
            <div key={sensorId}>
              <div className="text-xs text-muted-foreground mb-1">{config.name}</div>
              <LineGraph data={data} config={config} width={350} height={120} />
            </div>
          )
        })}
      </div>
    )
  }

  return (
    <TooltipProvider>
      <Card className="border-border hover:border-primary/50 transition-colors">
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <CardTitle className="text-lg flex items-center gap-2">
                {tool.name}
                {tool.isTemplate && (
                  <Badge variant="outline" className="text-xs font-normal">Template</Badge>
                )}
              </CardTitle>
              {tool.description && (
                <CardDescription className="mt-1 text-xs">
                  {tool.description}
                </CardDescription>
              )}
            </div>
            <div className="flex gap-2">
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    size="sm"
                    variant={isActive ? "default" : "outline"}
                    onClick={onToggle}
                    className="h-8 w-8 p-0"
                  >
                    {isActive ? <Pause size={16} weight="fill" /> : <ChartLine size={16} />}
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  {isActive ? 'Deactivate sensors' : 'Activate sensors'}
                </TooltipContent>
              </Tooltip>
              
              {tool.isTemplate ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-8 w-8 p-0"
                    >
                      <DotsThreeVertical size={16} weight="bold" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    {onSaveAsPreset && (
                      <>
                        <DropdownMenuItem onClick={onSaveAsPreset}>
                          <FloppyDisk size={16} className="mr-2" />
                          Save as Preset
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                      </>
                    )}
                    {onClone && (
                      <DropdownMenuItem onClick={onClone}>
                        <Copy size={16} className="mr-2" />
                        Clone Instrument
                      </DropdownMenuItem>
                    )}
                    {onCustomize && (
                      <DropdownMenuItem onClick={onCustomize}>
                        <Wrench size={16} className="mr-2" />
                        Customize
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={onDelete} className="text-muted-foreground">
                      <X size={16} weight="bold" className="mr-2" />
                      Remove from List
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <>
                  {onEdit && (
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={onEdit}
                          className="h-8 w-8 p-0"
                        >
                          <PencilSimple size={16} />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>Edit tool</TooltipContent>
                    </Tooltip>
                  )}
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={onDelete}
                        className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                      >
                        <Trash size={16} />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>Delete custom tool</TooltipContent>
                  </Tooltip>
                </>
              )}
            </div>
          </div>
          <div className="flex flex-wrap gap-1 mt-3">
            {tool.sensors.map(sensorId => {
              const config = AVAILABLE_SENSORS.find(s => s.id === sensorId)
              if (!config) return null
              
              return (
                <Badge key={sensorId} variant="secondary" className="text-xs">
                  {config.name}
                </Badge>
              )
            })}
          </div>
        </CardHeader>
        <CardContent>
          {isActive ? (
            renderVisualization()
          ) : (
            <div className="flex items-center justify-center h-32 text-muted-foreground text-sm">
              Click start to activate sensors
            </div>
          )}
        </CardContent>
      </Card>
    </TooltipProvider>
  )
}
