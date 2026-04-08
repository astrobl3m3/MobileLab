export type SensorCategory = 
  | 'inertial' 
  | 'environmental' 
  | 'radio' 
  | 'positioning' 
  | 'biological'
  | 'biometric'
  | 'connectivity'
  | 'experimental'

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

export interface PresetReview {
  id: string
  presetId: string
  userId: string
  userName: string
  rating: number
  comment: string
  createdAt: number
  helpful: number
}

export interface PresetCollaborator {
  userId: string
  userName: string
  role: 'owner' | 'editor' | 'viewer'
  addedAt: number
}

export interface PresetCategory {
  id: string
  name: string
  description: string
  icon: string
  color: string
}

export interface InstrumentPreset {
  id: string
  name: string
  description: string
  baseTemplateId: string
  customSettings: {
    sensors?: string[]
    visualizationType?: VisualizationType
    fusionMode?: boolean
    fusionSensors?: [string, string]
    thresholds?: Record<string, { min: number; max: number }>
    alertEnabled?: boolean
    alertThreshold?: number
  }
  createdAt: number
  category?: string
  icon?: string
  version?: number
  author?: string
  lastModified?: number
  tags?: string[]
  rating?: number
  downloadCount?: number
  isPublic?: boolean
  parentPresetId?: string
  reviews?: PresetReview[]
  collaborators?: PresetCollaborator[]
  averageRating?: number
  totalReviews?: number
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
  },
  {
    id: 'gps-altitude',
    name: 'GPS Altitude',
    category: 'positioning',
    unit: 'm',
    description: 'Altitude above sea level',
    apiType: 'geolocation',
    minValue: -500,
    maxValue: 9000
  },
  {
    id: 'gps-heading',
    name: 'GPS Heading',
    category: 'positioning',
    unit: '°',
    description: 'Compass heading direction',
    apiType: 'geolocation',
    minValue: 0,
    maxValue: 360
  },
  {
    id: 'gps-satellite-count',
    name: 'GPS Satellite Count',
    category: 'positioning',
    unit: 'satellites',
    description: 'Number of GPS satellites in view',
    apiType: 'gps-extended',
    minValue: 0,
    maxValue: 30
  },
  {
    id: 'gps-signal-strength',
    name: 'GPS Signal Strength',
    category: 'positioning',
    unit: 'dB',
    description: 'GPS signal quality',
    apiType: 'gps-extended',
    minValue: 0,
    maxValue: 50
  },
  {
    id: 'cellular-signal',
    name: 'Cellular Signal Strength',
    category: 'radio',
    unit: 'dBm',
    description: 'Cell radio signal power',
    apiType: 'cellular',
    minValue: -120,
    maxValue: -50
  },
  {
    id: 'cellular-type',
    name: 'Cellular Network Type',
    category: 'radio',
    unit: 'type',
    description: 'Network technology (4G, 5G, etc)',
    apiType: 'cellular',
    minValue: 0,
    maxValue: 5
  },
  {
    id: 'bluetooth-devices',
    name: 'Bluetooth Device Count',
    category: 'connectivity',
    unit: 'devices',
    description: 'Nearby Bluetooth devices',
    apiType: 'bluetooth',
    minValue: 0,
    maxValue: 20
  },
  {
    id: 'bluetooth-rssi',
    name: 'Bluetooth Signal Strength',
    category: 'connectivity',
    unit: 'dBm',
    description: 'Bluetooth signal power',
    apiType: 'bluetooth',
    minValue: -100,
    maxValue: 0
  },
  {
    id: 'nfc-present',
    name: 'NFC Tag Detection',
    category: 'connectivity',
    unit: 'bool',
    description: 'NFC tag presence',
    apiType: 'nfc',
    minValue: 0,
    maxValue: 1
  },
  {
    id: 'heart-rate',
    name: 'Heart Rate',
    category: 'biometric',
    unit: 'bpm',
    description: 'Heart beats per minute',
    apiType: 'heartrate',
    minValue: 40,
    maxValue: 200
  },
  {
    id: 'fingerprint-quality',
    name: 'Fingerprint Scan Quality',
    category: 'biometric',
    unit: 'score',
    description: 'Fingerprint recognition quality',
    apiType: 'biometric',
    minValue: 0,
    maxValue: 100
  },
  {
    id: 'camera-r',
    name: 'Camera Red Channel',
    category: 'biological',
    unit: 'intensity',
    description: 'Average red color value',
    apiType: 'camera',
    minValue: 0,
    maxValue: 255
  },
  {
    id: 'camera-g',
    name: 'Camera Green Channel',
    category: 'biological',
    unit: 'intensity',
    description: 'Average green color value',
    apiType: 'camera',
    minValue: 0,
    maxValue: 255
  },
  {
    id: 'camera-b',
    name: 'Camera Blue Channel',
    category: 'biological',
    unit: 'intensity',
    description: 'Average blue color value',
    apiType: 'camera',
    minValue: 0,
    maxValue: 255
  },
  {
    id: 'camera-motion',
    name: 'Camera Motion Detection',
    category: 'biological',
    unit: 'delta',
    description: 'Pixel change rate for motion',
    apiType: 'camera',
    minValue: 0,
    maxValue: 100
  },
  {
    id: 'ir-proximity',
    name: 'IR Proximity',
    category: 'environmental',
    unit: 'cm',
    description: 'Infrared distance sensor',
    apiType: 'ir',
    minValue: 0,
    maxValue: 50
  },
  {
    id: 'uv-index',
    name: 'UV Index',
    category: 'environmental',
    unit: 'index',
    description: 'Ultraviolet radiation level',
    apiType: 'uv',
    minValue: 0,
    maxValue: 15
  },
  {
    id: 'altitude-barometric',
    name: 'Barometric Altitude',
    category: 'environmental',
    unit: 'm',
    description: 'Altitude calculated from pressure',
    apiType: 'pressure',
    minValue: -500,
    maxValue: 9000
  },
  {
    id: 'vertical-speed',
    name: 'Vertical Speed',
    category: 'positioning',
    unit: 'm/s',
    description: 'Rate of altitude change',
    apiType: 'pressure',
    minValue: -20,
    maxValue: 20
  },
  {
    id: 'rotation-vector-x',
    name: 'Rotation Vector X',
    category: 'inertial',
    unit: 'quaternion',
    description: 'Device orientation X component',
    apiType: 'rotation',
    minValue: -1,
    maxValue: 1
  },
  {
    id: 'rotation-vector-y',
    name: 'Rotation Vector Y',
    category: 'inertial',
    unit: 'quaternion',
    description: 'Device orientation Y component',
    apiType: 'rotation',
    minValue: -1,
    maxValue: 1
  },
  {
    id: 'rotation-vector-z',
    name: 'Rotation Vector Z',
    category: 'inertial',
    unit: 'quaternion',
    description: 'Device orientation Z component',
    apiType: 'rotation',
    minValue: -1,
    maxValue: 1
  },
  {
    id: 'gravity-x',
    name: 'Gravity X',
    category: 'inertial',
    unit: 'm/s²',
    description: 'Gravity component X-axis',
    apiType: 'gravity',
    minValue: -10,
    maxValue: 10
  },
  {
    id: 'gravity-y',
    name: 'Gravity Y',
    category: 'inertial',
    unit: 'm/s²',
    description: 'Gravity component Y-axis',
    apiType: 'gravity',
    minValue: -10,
    maxValue: 10
  },
  {
    id: 'gravity-z',
    name: 'Gravity Z',
    category: 'inertial',
    unit: 'm/s²',
    description: 'Gravity component Z-axis',
    apiType: 'gravity',
    minValue: -10,
    maxValue: 10
  },
  {
    id: 'linear-accel-x',
    name: 'Linear Acceleration X',
    category: 'inertial',
    unit: 'm/s²',
    description: 'Acceleration without gravity X',
    apiType: 'linear-acceleration',
    minValue: -20,
    maxValue: 20
  },
  {
    id: 'linear-accel-y',
    name: 'Linear Acceleration Y',
    category: 'inertial',
    unit: 'm/s²',
    description: 'Acceleration without gravity Y',
    apiType: 'linear-acceleration',
    minValue: -20,
    maxValue: 20
  },
  {
    id: 'linear-accel-z',
    name: 'Linear Acceleration Z',
    category: 'inertial',
    unit: 'm/s²',
    description: 'Acceleration without gravity Z',
    apiType: 'linear-acceleration',
    minValue: -20,
    maxValue: 20
  },
  {
    id: 'thermal-temp',
    name: 'Thermal Camera',
    category: 'experimental',
    unit: '°C',
    description: 'Infrared thermal imaging',
    apiType: 'thermal',
    minValue: -20,
    maxValue: 100
  },
  {
    id: 'gas-co2',
    name: 'CO2 Sensor',
    category: 'experimental',
    unit: 'ppm',
    description: 'Carbon dioxide concentration',
    apiType: 'gas',
    minValue: 300,
    maxValue: 5000
  },
  {
    id: 'gas-voc',
    name: 'VOC Sensor',
    category: 'experimental',
    unit: 'ppb',
    description: 'Volatile organic compounds',
    apiType: 'gas',
    minValue: 0,
    maxValue: 1000
  },
  {
    id: 'radiation',
    name: 'Radiation Detector',
    category: 'experimental',
    unit: 'μSv/h',
    description: 'Ionizing radiation level',
    apiType: 'radiation',
    minValue: 0,
    maxValue: 10
  },
  {
    id: 'external-sensor-1',
    name: 'External Sensor Port 1',
    category: 'experimental',
    unit: 'raw',
    description: 'Custom external sensor input',
    apiType: 'external',
    minValue: 0,
    maxValue: 1024
  },
  {
    id: 'external-sensor-2',
    name: 'External Sensor Port 2',
    category: 'experimental',
    unit: 'raw',
    description: 'Custom external sensor input',
    apiType: 'external',
    minValue: 0,
    maxValue: 1024
  },
  {
    id: 'step-counter',
    name: 'Step Counter',
    category: 'biometric',
    unit: 'steps',
    description: 'Pedometer step count',
    apiType: 'step',
    minValue: 0,
    maxValue: 100000
  },
  {
    id: 'step-cadence',
    name: 'Step Cadence',
    category: 'biometric',
    unit: 'steps/min',
    description: 'Walking/running pace',
    apiType: 'step',
    minValue: 0,
    maxValue: 200
  }
]

export interface SensorPreset {
  id: string
  name: string
  description: string
  sensors: string[]
  category: string
}

export const SENSOR_PRESETS: SensorPreset[] = [
  {
    id: 'motion-detection',
    name: 'Motion Detection',
    description: 'Basic movement and orientation sensors',
    sensors: ['accelerometer-x', 'accelerometer-y', 'accelerometer-z', 'gyroscope-x', 'gyroscope-y', 'gyroscope-z'],
    category: 'Common'
  },
  {
    id: 'environmental-suite',
    name: 'Environmental Suite',
    description: 'Weather and atmospheric monitoring',
    sensors: ['temperature', 'humidity', 'pressure', 'light-sensor', 'uv-index'],
    category: 'Common'
  },
  {
    id: 'magnetic-field',
    name: 'Magnetic Field Analysis',
    description: 'Complete magnetic vector sensing',
    sensors: ['magnetometer-x', 'magnetometer-y', 'magnetometer-z'],
    category: 'Common'
  },
  {
    id: 'location-tracking',
    name: 'Location Tracking',
    description: 'GPS position and navigation sensors',
    sensors: ['gps-latitude', 'gps-longitude', 'gps-altitude', 'gps-speed', 'gps-heading', 'gps-accuracy'],
    category: 'Common'
  },
  {
    id: 'audio-analysis',
    name: 'Audio Analysis',
    description: 'Sound level and frequency monitoring',
    sensors: ['microphone-db', 'microphone-frequency'],
    category: 'Common'
  },
  {
    id: 'wireless-signals',
    name: 'Wireless Signals',
    description: 'Radio and connectivity monitoring',
    sensors: ['wifi-rssi', 'wifi-count', 'cellular-signal', 'bluetooth-devices', 'bluetooth-rssi'],
    category: 'Common'
  },
  {
    id: 'paranormal-basic',
    name: 'Paranormal Investigation',
    description: 'EMF, temperature, and audio for ghost hunting',
    sensors: ['magnetometer-x', 'magnetometer-y', 'magnetometer-z', 'temperature', 'microphone-db', 'microphone-frequency'],
    category: 'Specialty'
  },
  {
    id: 'fitness-tracking',
    name: 'Fitness & Health',
    description: 'Activity and biometric monitoring',
    sensors: ['heart-rate', 'step-counter', 'step-cadence', 'accelerometer-x', 'accelerometer-y', 'accelerometer-z'],
    category: 'Specialty'
  },
  {
    id: 'air-quality-full',
    name: 'Full Air Quality',
    description: 'Complete indoor air monitoring',
    sensors: ['gas-co2', 'gas-voc', 'temperature', 'humidity', 'pressure'],
    category: 'Specialty'
  },
  {
    id: 'camera-vision',
    name: 'Camera Vision',
    description: 'Visual analysis and motion detection',
    sensors: ['camera-r', 'camera-g', 'camera-b', 'camera-luminance', 'camera-motion'],
    category: 'Advanced'
  },
  {
    id: 'altitude-system',
    name: 'Altitude System',
    description: 'Multi-source altitude and vertical speed',
    sensors: ['pressure', 'altitude-barometric', 'gps-altitude', 'vertical-speed'],
    category: 'Advanced'
  },
  {
    id: 'experimental-sensors',
    name: 'Experimental Sensors',
    description: 'Thermal, radiation, and external ports',
    sensors: ['thermal-temp', 'radiation', 'ir-proximity', 'external-sensor-1', 'external-sensor-2'],
    category: 'Advanced'
  }
]

export const TOOL_TEMPLATES: Tool[] = [
  {
    id: 'seismograph',
    name: 'Seismograph (Earthquake Monitor)',
    description: 'Uses accelerometer and gyroscope with high-pass filter to detect tiny vibrations on flat surfaces',
    sensors: ['accelerometer-x', 'accelerometer-y', 'accelerometer-z', 'gyroscope-x', 'gyroscope-y', 'gyroscope-z'],
    visualizationType: 'line',
    isTemplate: true
  },
  {
    id: 'lumen-meter',
    name: 'Lumen-Meter (Photography Assistant)',
    description: 'Uses ambient light sensor to suggest ISO and shutter speed settings for cameras',
    sensors: ['light-sensor', 'camera-luminance'],
    visualizationType: 'numeric',
    isTemplate: true
  },
  {
    id: 'plant-health',
    name: 'Plant Health Monitor',
    description: 'Uses camera color analysis and environmental sensors to monitor plant health',
    sensors: ['camera-r', 'camera-g', 'camera-b', 'humidity', 'temperature', 'light-sensor'],
    visualizationType: 'line',
    isTemplate: true
  },
  {
    id: 'tachometer',
    name: 'Tachometer',
    description: 'Uses magnetometer to count rotations of a wheel with small magnet attached',
    sensors: ['magnetometer-z', 'magnetometer-x', 'magnetometer-y'],
    visualizationType: 'numeric',
    isTemplate: true
  },
  {
    id: 'metal-detector-pro',
    name: 'Metal Detector Pro',
    description: 'Uses magnetometer to detect fluctuations. Visualizes 3D vector and triggers alerts when magnetic intensity exceeds threshold',
    sensors: ['magnetometer-x', 'magnetometer-y', 'magnetometer-z'],
    visualizationType: 'line',
    isTemplate: true
  },
  {
    id: 'super-sonar',
    name: 'SuperSonar',
    description: 'Uses microphone to listen for echoes of high-frequency pulses. Proximity and IR sensors map distances in radar-style circular sweep',
    sensors: ['microphone-db', 'microphone-frequency', 'proximity', 'ir-proximity'],
    visualizationType: 'radar',
    isTemplate: true
  },
  {
    id: 'ghost-hunter-pir',
    name: 'GhostHunter PIR',
    description: 'Uses camera pixel-change detection, microphone sensitivity, and WiFi signal fluctuations to alert of movement in a room',
    sensors: ['camera-motion', 'microphone-db', 'wifi-rssi', 'wifi-count'],
    visualizationType: 'line',
    isTemplate: true
  },
  {
    id: 'aero-altimeter',
    name: 'Aero-Altimeter',
    description: 'Uses barometer and GPS to calculate exact altitude and vertical speed—perfect for hikers',
    sensors: ['pressure', 'altitude-barometric', 'gps-altitude', 'vertical-speed'],
    visualizationType: 'numeric',
    isTemplate: true
  },
  {
    id: 'compass-navigator',
    name: 'Precision Compass Navigator',
    description: 'Advanced navigation using magnetometer and GPS heading with satellite tracking',
    sensors: ['magnetometer-x', 'magnetometer-y', 'magnetometer-z', 'gps-heading', 'gps-satellite-count'],
    visualizationType: 'radar',
    isTemplate: true
  },
  {
    id: 'cellular-analyzer',
    name: 'Cellular Signal Analyzer',
    description: 'Monitors cellular signal strength, network type, and variations for connectivity diagnostics',
    sensors: ['cellular-signal', 'cellular-type'],
    visualizationType: 'line',
    isTemplate: true
  },
  {
    id: 'bluetooth-scanner',
    name: 'Bluetooth Device Scanner',
    description: 'Detects nearby Bluetooth devices and monitors signal strength for proximity detection',
    sensors: ['bluetooth-devices', 'bluetooth-rssi'],
    visualizationType: 'line',
    isTemplate: true
  },
  {
    id: 'health-tracker',
    name: 'Health & Activity Tracker',
    description: 'Monitors heart rate, steps, and cadence for fitness tracking',
    sensors: ['heart-rate', 'step-counter', 'step-cadence'],
    visualizationType: 'line',
    isTemplate: true
  },
  {
    id: 'air-quality',
    name: 'Air Quality Monitor',
    description: 'Measures CO2, VOCs, temperature, and humidity for indoor air quality assessment',
    sensors: ['gas-co2', 'gas-voc', 'temperature', 'humidity'],
    visualizationType: 'line',
    isTemplate: true
  },
  {
    id: 'radiation-detector',
    name: 'Radiation Detector',
    description: 'Monitors ionizing radiation levels for safety and scientific measurements',
    sensors: ['radiation'],
    visualizationType: 'line',
    isTemplate: true
  },
  {
    id: 'gps-tracker',
    name: 'Advanced GPS Tracker',
    description: 'Full-featured GPS with position, speed, accuracy, and satellite information',
    sensors: ['gps-latitude', 'gps-longitude', 'gps-speed', 'gps-accuracy', 'gps-satellite-count', 'gps-signal-strength'],
    visualizationType: 'line',
    isTemplate: true
  },
  {
    id: 'motion-analyzer',
    name: 'Motion & Orientation Analyzer',
    description: 'Comprehensive inertial measurement with gravity, linear acceleration, and rotation vectors',
    sensors: ['linear-accel-x', 'linear-accel-y', 'linear-accel-z', 'rotation-vector-x', 'rotation-vector-y', 'rotation-vector-z'],
    visualizationType: 'line',
    isTemplate: true
  },
  {
    id: 'ghost-communicator',
    name: 'Ghost Communication Device',
    description: 'Maps changes in magnetic fields, temperature, captures sounds in higher and lower frequencies and normalizes them to human audible frequencies for paranormal investigation',
    sensors: ['magnetometer-x', 'magnetometer-y', 'magnetometer-z', 'temperature', 'microphone-db', 'microphone-frequency'],
    visualizationType: 'line',
    isTemplate: true
  },
  {
    id: 'ouija-communicator',
    name: 'Ouija Board Communicator',
    description: 'Triggers letters and word building based on subtle magnetic, motion or field interferences for spirit communication sessions',
    sensors: ['magnetometer-x', 'magnetometer-y', 'magnetometer-z', 'linear-accel-x', 'linear-accel-y', 'linear-accel-z', 'wifi-rssi'],
    visualizationType: 'line',
    isTemplate: true
  }
]

export const DEFAULT_PRESET_CATEGORIES: PresetCategory[] = [
  {
    id: 'paranormal',
    name: 'Paranormal',
    description: 'Ghost hunting and paranormal investigation tools',
    icon: 'ghost',
    color: 'oklch(0.75 0.15 320)'
  },
  {
    id: 'environmental',
    name: 'Environmental',
    description: 'Weather, climate, and air quality monitoring',
    icon: 'cloud',
    color: 'oklch(0.70 0.15 150)'
  },
  {
    id: 'navigation',
    name: 'Navigation',
    description: 'GPS, compass, and positioning tools',
    icon: 'compass',
    color: 'oklch(0.65 0.15 200)'
  },
  {
    id: 'analysis',
    name: 'Analysis',
    description: 'Audio, RF, and signal analysis tools',
    icon: 'waveform',
    color: 'oklch(0.70 0.15 280)'
  },
  {
    id: 'monitoring',
    name: 'Monitoring',
    description: 'Structural, seismic, and motion monitoring',
    icon: 'activity',
    color: 'oklch(0.75 0.15 50)'
  },
  {
    id: 'custom',
    name: 'Custom',
    description: 'User-created and customized presets',
    icon: 'wrench',
    color: 'oklch(0.68 0.15 75)'
  },
  {
    id: 'fitness',
    name: 'Fitness & Health',
    description: 'Activity tracking and biometric monitoring',
    icon: 'heart-pulse',
    color: 'oklch(0.72 0.15 10)'
  },
  {
    id: 'experimental',
    name: 'Experimental',
    description: 'Thermal, radiation, and advanced sensors',
    icon: 'flask',
    color: 'oklch(0.65 0.15 180)'
  }
]

