# Preset Sharing & Export Guide

## Overview

SensorLab's preset sharing system allows you to save, export, and share your custom instrument configurations with others. This enables collaboration, backup of important setups, and community-driven tool development.

## Features

### 1. Export Presets

You can export your instrument presets in multiple formats:

#### JSON File Export
- **Use Case**: Backup your presets or share via file transfer
- **How To**: 
  1. Click "Share & Export" in the header
  2. Select the presets you want to export
  3. Click "Download JSON File"
  4. File downloads as `sensorlab-presets-{timestamp}.json`

#### Preset Package Export
- **Use Case**: Create a complete collection with metadata
- **How To**:
  1. Select multiple presets
  2. Click "Create Package"
  3. Downloads as `sensorlab-preset-package-{timestamp}.slpkg.json`
- **Package Contents**:
  - All selected presets
  - Creation timestamp
  - Author information
  - Description
  - Metadata (total sensors, categories)

#### Copy to Clipboard
- **Use Case**: Quick sharing via messaging apps
- **How To**:
  1. Select preset(s)
  2. Click "Copy to Clipboard"
  3. Paste the JSON data anywhere

#### Shareable URL
- **Use Case**: One-click sharing via link
- **How To**:
  1. Select preset(s)
  2. Click "Generate Share URL"
  3. URL is automatically copied to clipboard
  4. Share the URL with others
- **How It Works**: Preset data is encoded in base64 and embedded in the URL
- **Auto-Import**: When someone visits the URL, presets are automatically imported

### 2. Import Presets

You can import presets from multiple sources:

#### File Import
- **Supported Formats**:
  - Standard JSON exports (`.json`)
  - Preset packages (`.slpkg.json`)
  - Community shared presets
- **How To**:
  1. Click "Share & Export" → "Import" tab
  2. Click "Choose File"
  3. Select the preset file
  4. Presets are automatically imported

#### Text/JSON Import
- **Use Case**: Import from copied JSON data
- **How To**:
  1. Go to Import tab
  2. Paste JSON data in the text area
  3. Click "Import Presets"
  4. Presets are validated and imported

#### URL Import (Automatic)
- **How To**: Simply visit a shared preset URL
- **What Happens**:
  1. URL is detected on page load
  2. Preset data is decoded
  3. Presets are automatically imported
  4. Success notification appears
  5. URL is cleaned (parameters removed)

### 3. Duplicate Handling

When importing presets:
- If a preset ID already exists, it's automatically renamed
- Format: `{Original Name} (Imported)` or `{Original Name} (Shared)`
- New unique ID is generated
- All settings are preserved

## Export Format

### Standard JSON Export

```json
{
  "version": "1.0",
  "exportDate": "2024-01-15T10:30:00.000Z",
  "appName": "SensorLab",
  "presets": [
    {
      "id": "preset-1234567890",
      "name": "Indoor EMF Investigation",
      "description": "Optimized for indoor electromagnetic field detection",
      "baseTemplateId": "metal-detector",
      "customSettings": {
        "sensors": ["magnetometer-x", "magnetometer-y", "wifi-signal"],
        "visualizationType": "line",
        "alertEnabled": true,
        "alertThreshold": 50
      },
      "createdAt": 1705315800000,
      "category": "Paranormal"
    }
  ]
}
```

### Preset Package Format

```json
{
  "version": "1.0",
  "appName": "SensorLab",
  "packageName": "Custom Preset Collection",
  "createdAt": "2024-01-15T10:30:00.000Z",
  "author": "SensorLab User",
  "description": "Collection of 5 custom instrument presets",
  "presets": [...],
  "metadata": {
    "totalSensors": 12,
    "categories": ["Paranormal", "Environmental", "Custom"]
  }
}
```

## Use Cases

### Backup Your Presets
1. Select all presets
2. Export as JSON file
3. Store safely for future recovery

### Share with Team
1. Create presets for specific investigation scenarios
2. Export as package with metadata
3. Share file with team members
4. Team imports to get same configurations

### Community Sharing
1. Create useful preset configurations
2. Generate shareable URL
3. Post URL on forums/social media
4. Others can import with one click

### Quick Collaboration
1. Export preset to clipboard
2. Paste in chat/email
3. Colleague imports from text

## Best Practices

### Naming Conventions
- Use descriptive names: "Outdoor Ghost Hunt - Winter" vs "Preset 1"
- Include context: Location, purpose, conditions
- Add version if iterating: "EMF Detector v2"

### Categories
- Use consistent categories across your presets
- Categories help organize large collections
- Suggested categories:
  - Paranormal
  - Environmental
  - Navigation
  - Analysis
  - Monitoring
  - Custom

### Descriptions
- Explain what the preset is optimized for
- Mention specific use cases
- Note any special sensor requirements

### Package Exports
- Group related presets together
- Add meaningful package descriptions
- Include metadata about the collection

## Tips

1. **Regular Backups**: Export your presets monthly as backup
2. **Version Control**: Keep old versions when updating presets
3. **Share Wisely**: Only share presets you've tested thoroughly
4. **Import Carefully**: Review imported presets before using
5. **Clean URLs**: Share URLs work best when shortened (use URL shortener services)

## Troubleshooting

### Import Fails
- **Check Format**: Ensure JSON is valid
- **Version Mismatch**: Older formats may not be compatible
- **Corrupted Data**: Try re-exporting from source

### Share URL Too Long
- **Limit Presets**: URLs grow with more presets
- **Use URL Shortener**: Services like bit.ly can help
- **Alternative**: Use file export instead

### Duplicate Names
- System auto-renames duplicates
- You can manually rename after import
- Check preset IDs to identify duplicates

## Security & Privacy

- Presets contain only configuration data (sensor selections, settings)
- No personal information is included
- No sensor data or recordings are exported
- Share URLs are not tracked or logged
- All imports are validated for safety
