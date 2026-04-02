# SensorLab Features Reference

This document captures the key features that have been implemented in SensorLab.

## Implemented Features

### 1. Random Settings Generator (Custom Tools)
- **Location**: Custom Tools tab, inside the Custom Tool Builder dialog
- **Feature**: "Random Generator" button with sparkle icon
- **Functionality**: 
  - Automatically generates a random tool name from a curated list
  - Selects a random description
  - Picks 3-7 random sensors from all available sensors
  - Randomly selects a visualization type (line, numeric, radar, heatmap, scatter)
  - Populates all fields in the tool builder for quick testing and experimentation
- **User Benefit**: Allows users to quickly explore different sensor combinations and discover interesting configurations

### 2. Ghost Communication Device (Template Instrument)
- **Location**: Template Instruments tab
- **Description**: Maps changes in magnetic fields, temperature, captures sounds in higher and lower frequencies and normalizes them to human audible frequencies for paranormal investigation
- **Sensors Used**:
  - Magnetometer X, Y, Z (magnetic field detection)
  - Temperature sensor (cold spots detection)
  - Microphone dB level (sound capture)
  - Microphone frequency (frequency analysis and normalization)
- **Visualization**: Line graph showing all sensor readings over time
- **Use Case**: Paranormal investigation, detecting electromagnetic anomalies and temperature changes

### 3. Ouija Board Communicator (Template Instrument)
- **Location**: Template Instruments tab
- **Description**: Triggers letters and word building based on subtle magnetic, motion or field interferences for spirit communication sessions
- **Sensors Used**:
  - Magnetometer X, Y, Z (magnetic field variations)
  - Linear Acceleration X, Y, Z (subtle motion detection)
  - WiFi RSSI (electromagnetic field interference)
- **Visualization**: Line graph showing sensor fluctuations
- **Use Case**: Spirit communication, detecting subtle environmental changes during séances

## Feature Categories

### Template Instruments (18 total)
1. Seismograph (Earthquake Monitor)
2. Lumen-Meter (Photography Assistant)
3. Plant Health Monitor
4. Tachometer
5. Metal Detector Pro
6. SuperSonar
7. GhostHunter PIR
8. Aero-Altimeter
9. Precision Compass Navigator
10. Cellular Signal Analyzer
11. Bluetooth Device Scanner
12. Health & Activity Tracker
13. Air Quality Monitor
14. Radiation Detector
15. Advanced GPS Tracker
16. Motion & Orientation Analyzer
17. **Ghost Communication Device** ⭐ NEW
18. **Ouija Board Communicator** ⭐ NEW

### Custom Tool Features
- **Multi-sensor selection**: Choose from 65+ available sensors
- **8 sensor categories**: Inertial, Environmental, Radio, Positioning, Biological, Biometric, Connectivity, Experimental
- **5 visualization types**: Line Graph, Numeric Display, Radar View, Heat Map, Scatter Plot
- **Edit existing tools**: Modify custom tools after creation
- **Random Generator**: Instantly create random tool configurations ⭐ NEW

### Sensor Discovery
- Comprehensive sensor catalog with descriptions
- Support for experimental sensors (thermal cameras, gas sensors, radiation detectors)
- External sensor port connections

### Data Recording & Export
- Record all active sensors simultaneously
- Export to CSV format with timestamps
- Visual recording indicator with pulse animation

## Next Steps (Potential Enhancements)
Based on the screenshot reference, potential future features could include:
- Add more specialized template instruments (Seismograph, Metal Detector Pro improvements)
- Improve sensor data visualization with graphs and real-time charts
- Add calibration options for individual sensors
- Enhanced UI for data analysis and pattern recognition
