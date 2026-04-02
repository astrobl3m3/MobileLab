export type SensorCategory = 
  | 'inertial' 
  | 'environmental' 
  | 'radio' 
  | 'positioning' 
  | 'biological'

export type SensorStatus = 'inactive' | 'initializing' | 'active' | 'error'

export type VisualizationType = 'line' | 'numeric' | 'radar' | 'heatmap' | 'scatter'

export interface SensorConfig {
  id: string
  name: string
  category: SensorCategory
  unit: string
  description: string
  apiType?: string
  minValue?: number
  maxValue?: number
}

export interface SensorData {
  timestamp: number
  value: number | number[]
  sensorId: string
}

export interface Tool {
  id: string
  name: string
  sensors: string[]
  visualizationType: VisualizationType
  isTemplate?: boolean
  description?: string
  fusionMode?: boolean
  fusionSensors?: [string, string]
}

export interface RecordingSession {
  id: string
  startTime: number
  endTime?: number
  data: Map<string, SensorData[]>
}

export const AVAILABLE_SENSORS: SensorConfig[] = [
  {
    id: 'accelerometer-x',
    name: 'Accelerometer X',
    category: 'inertial',
    unit: 'm/s²',
    description: 'X-axis acceleration',
    apiType: 'accelerometer',
    minValue: -20,
    maxValue: 20
  },
  {
    id: 'accelerometer-y',
    name: 'Accelerometer Y',
    category: 'inertial',
    unit: 'm/s²',
    description: 'Y-axis acceleration',
    apiType: 'accelerometer',
    minValue: -20,
    maxValue: 20
  },
  {
    id: 'accelerometer-z',
    name: 'Accelerometer Z',
    category: 'inertial',
    unit: 'm/s²',
    description: 'Z-axis acceleration',
    apiType: 'accelerometer',
    minValue: -20,
    maxValue: 20
  },
  {
    id: 'gyroscope-x',
    name: 'Gyroscope X',
    category: 'inertial',
    unit: 'rad/s',
    description: 'X-axis rotation',
    apiType: 'gyroscope',
    minValue: -10,
    maxValue: 10
  },
  {
    id: 'gyroscope-y',
    name: 'Gyroscope Y',
    category: 'inertial',
    unit: 'rad/s',
    description: 'Y-axis rotation',
    apiType: 'gyroscope',
    minValue: -10,
    maxValue: 10
  },
  {
    id: 'gyroscope-z',
    name: 'Gyroscope Z',
    category: 'inertial',
    unit: 'rad/s',
    description: 'Z-axis rotation',
    apiType: 'gyroscope',
    minValue: -10,
    maxValue: 10
  },
  {
    id: 'magnetometer-x',
    name: 'Magnetometer X',
    category: 'positioning',
    unit: 'μT',
    description: 'X-axis magnetic field',
    apiType: 'magnetometer',
    minValue: -100,
    maxValue: 100
  },
  {
    id: 'magnetometer-y',
    name: 'Magnetometer Y',
    category: 'positioning',
    unit: 'μT',
    description: 'Y-axis magnetic field',
    apiType: 'magnetometer',
    minValue: -100,
    maxValue: 100
  },
  {
    id: 'magnetometer-z',
    name: 'Magnetometer Z',
    category: 'positioning',
    unit: 'μT',
    description: 'Z-axis magnetic field',
    apiType: 'magnetometer',
    minValue: -100,
    maxValue: 100
  },
  {
    id: 'light-sensor',
    name: 'Light Sensor',
    category: 'environmental',
    unit: 'lux',
    description: 'Ambient light intensity',
    apiType: 'light',
    minValue: 0,
    maxValue: 100000
  },
  {
    id: 'proximity',
    name: 'Proximity Sensor',
    category: 'environmental',
    unit: 'cm',
    description: 'Distance to nearest object',
    apiType: 'proximity',
    minValue: 0,
    maxValue: 100
  },
  {
    id: 'gps-latitude',
    name: 'GPS Latitude',
    category: 'positioning',
    unit: '°',
    description: 'Geographic latitude',
    apiType: 'geolocation',
    minValue: -90,
    maxValue: 90
  },
  {
    id: 'gps-longitude',
    name: 'GPS Longitude',
    category: 'positioning',
    unit: '°',
    description: 'Geographic longitude',
    apiType: 'geolocation',
    minValue: -180,
    maxValue: 180
  },
  {
    id: 'gps-speed',
    name: 'GPS Speed',
    category: 'positioning',
    unit: 'm/s',
    description: 'Movement speed',
    apiType: 'geolocation',
    minValue: 0,
    maxValue: 50
  },
  {
    id: 'gps-accuracy',
    name: 'GPS Accuracy',
    category: 'positioning',
    unit: 'm',
    description: 'Position accuracy',
    apiType: 'geolocation',
    minValue: 0,
    maxValue: 100
  },
  {
    id: 'microphone-db',
    name: 'Microphone Level',
    category: 'biological',
    unit: 'dB',
    description: 'Sound pressure level',
    apiType: 'microphone',
    minValue: 0,
    maxValue: 120
  },
  {
    id: 'microphone-frequency',
    name: 'Dominant Frequency',
    category: 'biological',
    unit: 'Hz',
    description: 'Peak frequency component',
    apiType: 'microphone',
    minValue: 0,
    maxValue: 20000
  },
  {
    id: 'camera-luminance',
    name: 'Camera Luminance',
    category: 'biological',
    unit: 'cd/m²',
    description: 'Average brightness',
    apiType: 'camera',
    minValue: 0,
    maxValue: 1000
  },
  {
    id: 'wifi-rssi',
    name: 'WiFi Signal Strength',
    category: 'radio',
    unit: 'dBm',
    description: 'WiFi signal power',
    apiType: 'network',
    minValue: -100,
    maxValue: 0
  },
  {
    id: 'wifi-count',
    name: 'WiFi Network Count',
    category: 'radio',
    unit: 'networks',
    description: 'Detected WiFi networks',
    apiType: 'network',
    minValue: 0,
    maxValue: 50
  },
  {
    id: 'pressure',
    name: 'Barometric Pressure',
    category: 'environmental',
    unit: 'hPa',
    description: 'Atmospheric pressure',
    apiType: 'pressure',
    minValue: 950,
    maxValue: 1050
  },
  {
    id: 'temperature',
    name: 'Temperature',
    category: 'environmental',
    unit: '°C',
    description: 'Ambient temperature',
    apiType: 'temperature',
    minValue: -40,
    maxValue: 85
  },
  {
    id: 'humidity',
    name: 'Humidity',
    category: 'environmental',
    unit: '%',
    description: 'Relative humidity',
    apiType: 'humidity',
    minValue: 0,
    maxValue: 100
  },
  {
    id: 'touch-pressure',
    name: 'Touch Pressure',
    category: 'biological',
    unit: 'force',
    description: 'Screen touch pressure',
    apiType: 'touch',
    minValue: 0,
    maxValue: 1
  }
]

export const TOOL_TEMPLATES: Tool[] = [
  {
    id: 'metal-detector',
    name: 'Metal & EM Detector',
    description: 'Detects metallic objects and active electronics using magnetic field variations',
    sensors: ['magnetometer-x', 'magnetometer-y', 'magnetometer-z', 'wifi-rssi'],
    visualizationType: 'line',
    isTemplate: true
  },
  {
    id: 'super-sonar',
    name: 'SuperSonar Mapper',
    description: 'High-frequency ultrasonic mapping for spatial awareness',
    sensors: ['microphone-db', 'microphone-frequency', 'proximity'],
    visualizationType: 'radar',
    isTemplate: true
  },
  {
    id: 'pir-sentinel',
    name: 'Security PIR Sentinel',
    description: 'Motion and intrusion detection system',
    sensors: ['camera-luminance', 'microphone-db', 'wifi-count'],
    visualizationType: 'line',
    isTemplate: true
  },
  {
    id: 'seismograph',
    name: 'Structural Health Monitor',
    description: 'Detects micro-vibrations and structural movements',
    sensors: ['accelerometer-x', 'accelerometer-y', 'accelerometer-z', 'pressure'],
    visualizationType: 'line',
    isTemplate: true
  },
  {
    id: 'tachometer',
    name: 'Smart Tachometer',
    description: 'Measures RPM using optical or magnetic interruption',
    sensors: ['magnetometer-z', 'light-sensor'],
    visualizationType: 'numeric',
    isTemplate: true
  },
  {
    id: 'bio-logger',
    name: 'Bio-Environment Logger',
    description: 'Maps microclimates with environmental correlation',
    sensors: ['light-sensor', 'humidity', 'temperature', 'gps-latitude', 'gps-longitude'],
    visualizationType: 'line',
    isTemplate: true
  },
  {
    id: 'digital-forensic',
    name: 'Digital Forensic Scanner',
    description: 'Maps wireless signal density and device presence',
    sensors: ['wifi-count', 'wifi-rssi'],
    visualizationType: 'heatmap',
    isTemplate: true
  },
  {
    id: 'pressure-map',
    name: 'Ergonomic Pressure Map',
    description: 'Visualizes touch interaction patterns',
    sensors: ['touch-pressure'],
    visualizationType: 'heatmap',
    isTemplate: true
  },
  {
    id: 'ghost-mapper',
    name: 'Digital Ghost Mapper',
    description: 'RF pollution and hidden device detection',
    sensors: ['wifi-rssi', 'wifi-count'],
    visualizationType: 'radar',
    isTemplate: true
  }
]
