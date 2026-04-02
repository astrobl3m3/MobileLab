import { SensorData, SensorConfig } from '@/lib/sensorTypes'

interface NumericDisplayProps {
  data: SensorData[]
  config: SensorConfig
}

export function NumericDisplay({ data, config }: NumericDisplayProps) {
  const lastPoint = data[data.length - 1]
  const value = lastPoint ? (Array.isArray(lastPoint.value) ? lastPoint.value[0] : lastPoint.value) : 0

  return (
    <div className="flex flex-col items-center justify-center h-full min-h-[200px] bg-card/50 rounded-sm border border-border p-8">
      <div className="text-6xl font-bold text-primary tabular-nums">
        {value.toFixed(2)}
      </div>
      <div className="text-lg text-muted-foreground mt-2 uppercase tracking-wider">
        {config.unit}
      </div>
      <div className="text-sm text-muted-foreground mt-4">
        {config.name}
      </div>
    </div>
  )
}
