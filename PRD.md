# Planning Guide

SensorLab is a modular scientific instrument builder that transforms device sensors into professional-grade measurement tools, enabling users to create custom dashboards combining any sensor inputs for specialized applications from metal detection to structural health monitoring.

**Experience Qualities**:
1. **Professional** - The interface should feel like laboratory-grade scientific equipment with precision data visualization and technical accuracy
2. **Modular** - Users should experience complete freedom to combine any sensors into custom tools with an intuitive building workflow
3. **Responsive** - Real-time data streams should update smoothly with immediate visual feedback and zero perceived latency

**Complexity Level**: Complex Application (advanced functionality, likely with multiple views)
This is a sophisticated multi-sensor platform with real-time data visualization, modular tool composition, multiple specialized instrument templates, data fusion capabilities, and CSV export functionality requiring advanced state management and sensor API integration.

## Essential Features

### Custom Tool Builder
- **Functionality**: Interactive dialog-based builder where users create custom instrument dashboards by selecting and combining multiple hardware sensors from any category, with optional random tool generator for quick experimentation
- **Purpose**: Enables building specialized scientific tools tailored to specific measurement needs without coding
- **Trigger**: Click "Build Custom Tool" button from Custom Tools tab, or use "Random Generator" for instant configuration
- **Progression**: Click Build Custom Tool → (Optional: Click Random Generator to auto-populate) → Enter/edit tool name and description → Browse sensor categories (Inertial, Environmental, Radio, Positioning, Biological, Biometric, Connectivity, Experimental) → Multi-select sensors with preview → Choose visualization type (Line, Numeric, Radar, Heatmap, Scatter) → Create tool → Tool appears in Custom Tools tab and automatically activates
- **Success criteria**: Custom tool appears with all selected sensors streaming real-time data in chosen visualization format, persists between sessions, can be edited or deleted, and random generator creates valid interesting configurations

### Pre-built Template Tools
- **Functionality**: Instant access to 18 advanced instrument templates including scientific tools, paranormal investigation equipment, health monitors, and environmental sensors (Metal Detector, SuperSonar, GhostHunter PIR, Seismograph, Ghost Communication Device, Ouija Board Communicator, and more)
- **Purpose**: Provide immediate utility and demonstrate sensor fusion capabilities across various domains
- **Trigger**: Click "Templates" tab and select a pre-configured tool
- **Progression**: Browse templates → Select template → Tool activates with sensors → Start measurement → View real-time data
- **Success criteria**: Template loads with all required sensors active, displaying appropriate specialized visualization

### Real-time Data Visualization
- **Functionality**: Canvas-based line graphs, radar plots, heatmaps, and numeric displays update in real-time for all active sensors
- **Purpose**: Provide immediate visual feedback of sensor data changes for scientific observation
- **Trigger**: Automatic when tool is activated
- **Progression**: Activate tool → Sensors initialize → Data streams begin → Visualizations render at 30-60 FPS → Historical data scrolls
- **Success criteria**: Smooth animation with no frame drops, data updates reflect actual sensor changes within 100ms

### Data Fusion Mode
- **Functionality**: Plot two different sensor streams on an X/Y scatter plot to reveal correlations
- **Purpose**: Enable advanced analysis of sensor relationships and multi-dimensional data patterns
- **Trigger**: Toggle "Fusion Mode" switch on any tool
- **Progression**: Enable Fusion → Select X-axis sensor → Select Y-axis sensor → Scatter plot renders → Points accumulate over time → Pattern emerges
- **Success criteria**: Clear visualization showing relationship between two sensor streams with color-coded temporal information

### Data Logging & Export
- **Functionality**: Record all active sensor streams and export to CSV format, plus comprehensive paranormal investigation session reports
- **Purpose**: Enable external analysis, long-term data preservation, and professional investigation documentation
- **Trigger**: Click "Global Record" button for data logging or "Export Report" button for investigation reports
- **Progression**: Click Record → All sensors begin logging with timestamps → Visual indicator shows recording → Click Stop → Generate CSV OR Click Export Report → Fill in session details (location, investigator, team, weather, objectives) → Select export options (include sensor data, audio recordings, anomaly detection) → Choose format (HTML, Markdown, JSON) → Export complete report
- **Success criteria**: CSV file contains timestamped data for all active sensors in properly formatted columns; Investigation reports include session metadata, statistical anomaly detection, audio recording summaries, and sensor statistics in beautiful formatted documents

### Sensor Categories & Selection
- **Functionality**: Organized sensor library with Inertial, Environmental, Radio, Positioning, Biological, Biometric, Connectivity, and Experimental categories covering 65+ sensors
- **Purpose**: Make complex sensor options discoverable and understandable
- **Trigger**: Access during tool creation or editing
- **Progression**: Open selector → Browse categories → View sensor descriptions and units → Multi-select sensors → Confirm selection
- **Success criteria**: Users can easily find and understand any available sensor type

### Paranormal Investigation Tools
- **Functionality**: Specialized template instruments for paranormal research including Ghost Communication Device and Ouija Board Communicator, with professional investigation report export
- **Purpose**: Provide professional-grade tools for electromagnetic anomaly detection, temperature fluctuations, subtle environmental changes, and comprehensive session documentation
- **Trigger**: Select from Template Instruments tab; Export Report button for session documentation
- **Progression**: Activate tool → Sensors monitor magnetic fields, temperature, motion, and electromagnetic interference → Real-time visualization shows fluctuations → Record anomalies for analysis → Export comprehensive investigation report with session details, anomaly detection analysis, audio recordings, and sensor statistics
- **Success criteria**: Tools detect and visualize subtle environmental changes that may indicate paranormal activity, with smooth real-time updates, CSV export capability, and professional HTML/Markdown/JSON investigation reports including metadata, team information, weather conditions, objectives, statistical anomaly detection, and complete sensor data analysis

### Preset Sharing & Export
- **Functionality**: Export instrument presets as JSON files, preset packages, shareable URLs, or clipboard data; Import presets from files, pasted JSON, or shared URLs; Support for multi-preset batch operations; QR code generation for mobile sharing; Preset marketplace with curated community configurations; Version notifications for preset updates
- **Purpose**: Enable community sharing of custom instrument configurations, backup of valuable setups, collaboration between users with similar measurement needs, easy mobile sharing via QR codes, and discovery of popular preset configurations
- **Trigger**: Click "Share & Export" button for export/import; Click "QR Share" for QR code generation; Click "Marketplace" for preset discovery
- **Progression**: Export: Select presets from list → Choose export format (JSON file, Package, Clipboard, or Share URL) → Export/Copy → Share with community OR Import: Choose import method (File upload or Paste JSON) → System validates format → Presets automatically imported and renamed if duplicates exist → Success notification OR QR: Select presets → Generate QR code → Preview QR image → Download or share QR code → Recipients scan with mobile device → Automatic import on scan OR Marketplace: Browse curated presets → Filter by category (Paranormal, Environmental, Navigation, etc.) → Sort by popularity, rating, or recency → Preview preset details and tags → Download to personal collection or use immediately
- **Success criteria**: Exported files contain complete preset configurations in valid JSON format; Share URLs encode preset data in base64 and auto-import when visited; Imported presets appear in Preset Manager with all settings intact; Duplicate IDs are handled gracefully with automatic renaming; Package exports include metadata (author, creation date, description, sensor counts); QR codes generate successfully with embedded preset data; Scanning QR codes with mobile devices automatically imports presets; Marketplace displays curated community presets with ratings, download counts, tags, and filtering; Version notifications appear for updated shared presets

## Edge Case Handling

- **Empty Custom Tools**: Display compelling empty state with prominent "Build Custom Tool" CTA when user has no custom tools yet
- **Sensor Unavailable**: Display clear message indicating which sensors are unsupported by device with graceful degradation
- **Permission Denied**: Show persistent banner requesting sensor permissions with explanation of why each is needed
- **No Active Tools**: Display compelling empty state encouraging template exploration or custom tool creation
- **Browser Incompatibility**: Detect API support on load and show compatibility matrix with recommendations
- **Data Overflow**: Automatically clear graph history after 1000 data points to prevent memory issues
- **Concurrent Recording**: Limit to one active recording session, warn if attempting to start multiple
- **Export Failure**: Retry mechanism with fallback to copying data to clipboard if download fails
- **Sensor Error**: Auto-retry connection 3 times, then disable that sensor with error indicator

## Design Direction

The design should evoke precision laboratory instrumentation with a technical, scientific aesthetic. Think oscilloscopes, spectrum analyzers, and professional measurement equipment - dark interfaces with high-contrast data visualization, amber/green monochrome accent colors reminiscent of CRT displays, and technical typography that communicates accuracy and professionalism.

## Color Selection

A dark laboratory aesthetic with high-contrast amber accent for data visualization, evoking precision scientific equipment and reducing eye strain during extended measurement sessions.

- **Primary Color**: Deep Black (oklch(0.15 0 0)) - Professional lab equipment darkness for focused data observation
- **Secondary Colors**: Dark Charcoal (oklch(0.25 0 0)) for cards and elevated surfaces, creating subtle depth
- **Accent Color**: Scientific Amber (oklch(0.75 0.15 75)) - High-visibility warning orange used in laboratory equipment for critical data and active states
- **Foreground/Background Pairings**:
  - Background Deep Black (oklch(0.15 0 0)): Amber text (oklch(0.85 0.12 75)) - Ratio 12.5:1 ✓
  - Card Charcoal (oklch(0.25 0 0)): Light Gray text (oklch(0.92 0 0)) - Ratio 9.8:1 ✓
  - Accent Amber (oklch(0.75 0.15 75)): Black text (oklch(0.15 0 0)) - Ratio 8.2:1 ✓
  - Muted (oklch(0.35 0 0)): Light text (oklch(0.85 0 0)) - Ratio 6.1:1 ✓

## Font Selection

Monospaced technical typefaces that communicate precision and scientific accuracy, with tabular numerals for perfect data alignment.

- **Typographic Hierarchy**:
  - H1 (App Title): JetBrains Mono Bold/32px/tight tracking (-0.02em)
  - H2 (Tool Names): JetBrains Mono SemiBold/24px/normal tracking
  - H3 (Sensor Labels): JetBrains Mono Medium/16px/normal tracking
  - Body (Descriptions): JetBrains Mono Regular/14px/relaxed line-height (1.6)
  - Data Display: JetBrains Mono Bold/20px/tabular numerals/monospaced
  - Small (Units): JetBrains Mono Regular/12px/uppercase

## Animations

Animations should emphasize precision and data flow with subtle technical transitions that enhance understanding without distracting from measurements.

- **Graph Animations**: Smooth 60fps line drawing with easing for data point transitions
- **Tool Activation**: Quick fade-up (200ms) with subtle scale (1.0 → 1.02) to indicate sensor initialization
- **Recording Pulse**: Gentle 1.5s opacity pulse on record indicator (0.7 ↔ 1.0) for status awareness
- **Sensor Error**: Sharp shake animation (100ms) followed by red flash to grab attention
- **Page Transitions**: Fast slide transitions (250ms ease-out) maintaining spatial context
- **Data Alerts**: Bounce animation when thresholds are crossed (300ms cubic-bezier)

## Component Selection

- **Components**:
  - **Card**: Primary container for individual tool modules with dark charcoal background
  - **Tabs**: Main navigation between Templates, Custom Tools, and Active Dashboard sections
  - **Dialog**: Large modal (max-w-4xl) for custom tool builder with sensor selection interface
  - **Button**: Heavily used for tool controls, recording, and actions with amber accent for primary actions
  - **Switch**: Enable/disable individual sensors and toggle Fusion mode
  - **Select**: Dropdown for choosing visualization types and export formats
  - **Badge**: Display sensor status (active/inactive/error) and data units
  - **Separator**: Divide sensor categories and tool sections
  - **ScrollArea**: Sensor lists and template catalogs
  - **Checkbox**: Multi-select sensor inputs during tool building
  - **Progress**: Visual indicator for sensor initialization and calibration
  - **Alert**: System messages for permissions and compatibility warnings

- **Customizations**:
  - Custom Canvas components for real-time graphs (line charts, radar, scatter plots, heatmaps)
  - Custom sensor status indicators with real-time value displays
  - Custom recording timeline visualization showing active logging session
  - Numeric displays with monospaced digits and unit labels

- **States**:
  - Buttons: Default (amber border), Hover (amber fill + scale 1.05), Active (amber glow), Disabled (30% opacity)
  - Sensors: Inactive (gray), Initializing (pulsing amber), Active (solid amber), Error (red)
  - Cards: Default (dark charcoal), Hover (subtle amber border glow), Selected (amber left border)
  - Switches: Off (gray track), On (amber track with smooth slide transition)

- **Icon Selection**:
  - Activity (for active sensors and live data)
  - Compass (magnetometer tools)
  - Cpu (processing/computing indicators)
  - Radio (wireless sensor categories)
  - Target (precision/calibration)
  - Waves (audio/sonar tools)
  - Zap (energy/activity detection)
  - Download (data export)
  - Play/Pause (recording controls)
  - Plus (create new tools)

- **Spacing**:
  - Tool cards: p-6 gap-4 internally, gap-6 in grid
  - Sensor list items: p-3 gap-2
  - Page containers: p-8 max-w-7xl mx-auto
  - Section separations: mt-8 mb-6
  - Button groups: gap-3
  - Graph containers: p-4 with full internal dimensions

- **Mobile**:
  - Single column card grid on mobile (sm:grid-cols-2 lg:grid-cols-3)
  - Collapsible sensor categories with accordion
  - Bottom sheet navigation instead of sidebar
  - Simplified graphs with touch gestures for zoom/pan
  - Stacked data displays instead of side-by-side
  - Recording controls as fixed bottom bar
  - Tool cards expand to full screen on mobile for detailed view
