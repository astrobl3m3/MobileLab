import { useState, useRef } from 'react'
import { useKV } from '@github/spark/hooks'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Checkbox } from '@/components/ui/checkbox'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { FileText, Download, Calendar, MapPin, Users, FileDoc } from '@phosphor-icons/react'
import { toast } from 'sonner'
import { SensorData } from '@/lib/sensorTypes'

interface AudioRecording {
  id: string
  timestamp: number
  duration: number
  audioUrl: string
  waveformData: number[]
  quality: string
}

interface SessionReport {
  id: string
  sessionDate: string
  location: string
  investigatorName: string
  teamMembers: string
  weatherConditions: string
  objectiveDescription: string
  includeAudioRecordings: boolean
  includeSensorData: boolean
  includeAnomalies: boolean
  exportFormat: 'pdf' | 'html' | 'json' | 'markdown'
  timestamp: number
}

interface ParanormalReportExporterProps {
  recordingData: Map<string, SensorData[]>
  activeToolNames: string[]
}

export function ParanormalReportExporter({ recordingData, activeToolNames }: ParanormalReportExporterProps) {
  const [audioRecordings] = useKV<AudioRecording[]>('audio-recordings', [])
  const [sessionReports, setSessionReports] = useKV<SessionReport[]>('session-reports', [])
  const [open, setOpen] = useState(false)
  
  const [sessionDate, setSessionDate] = useState(new Date().toISOString().split('T')[0])
  const [location, setLocation] = useState('')
  const [investigatorName, setInvestigatorName] = useState('')
  const [teamMembers, setTeamMembers] = useState('')
  const [weatherConditions, setWeatherConditions] = useState('')
  const [objectiveDescription, setObjectiveDescription] = useState('')
  const [includeAudioRecordings, setIncludeAudioRecordings] = useState(true)
  const [includeSensorData, setIncludeSensorData] = useState(true)
  const [includeAnomalies, setIncludeAnomalies] = useState(true)
  const [exportFormat, setExportFormat] = useState<'pdf' | 'html' | 'json' | 'markdown'>('html')

  const detectAnomalies = (sensorId: string, data: SensorData[]): Array<{ timestamp: number; value: number | number[]; severity: 'low' | 'medium' | 'high' }> => {
    if (data.length < 10) return []
    
    const values = data.map(d => Array.isArray(d.value) ? d.value[0] : d.value)
    const mean = values.reduce((a, b) => a + b, 0) / values.length
    const variance = values.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / values.length
    const stdDev = Math.sqrt(variance)
    
    const anomalies: Array<{ timestamp: number; value: number | number[]; severity: 'low' | 'medium' | 'high' }> = []
    
    data.forEach(point => {
      const value = Array.isArray(point.value) ? point.value[0] : point.value
      const deviation = Math.abs(value - mean) / stdDev
      
      if (deviation > 3) {
        anomalies.push({ timestamp: point.timestamp, value: point.value, severity: 'high' })
      } else if (deviation > 2) {
        anomalies.push({ timestamp: point.timestamp, value: point.value, severity: 'medium' })
      } else if (deviation > 1.5) {
        anomalies.push({ timestamp: point.timestamp, value: point.value, severity: 'low' })
      }
    })
    
    return anomalies
  }

  const exportToJSON = () => {
    const allAnomalies: Record<string, any[]> = {}
    
    if (includeAnomalies) {
      recordingData.forEach((data, sensorId) => {
        const anomalies = detectAnomalies(sensorId, data)
        if (anomalies.length > 0) {
          allAnomalies[sensorId] = anomalies
        }
      })
    }

    const report = {
      sessionInfo: {
        date: sessionDate,
        location,
        investigator: investigatorName,
        teamMembers: teamMembers.split(',').map(m => m.trim()).filter(Boolean),
        weatherConditions,
        objective: objectiveDescription,
        exportedAt: new Date().toISOString()
      },
      activeTools: activeToolNames,
      sensorData: includeSensorData ? Object.fromEntries(
        Array.from(recordingData.entries()).map(([key, value]) => [
          key,
          value.map(d => ({
            timestamp: new Date(d.timestamp).toISOString(),
            value: d.value
          }))
        ])
      ) : {},
      audioRecordings: includeAudioRecordings ? (audioRecordings || []).map(rec => ({
        timestamp: new Date(rec.timestamp).toISOString(),
        duration: rec.duration,
        quality: rec.quality
      })) : [],
      anomalies: includeAnomalies ? allAnomalies : {},
      statistics: includeSensorData ? Object.fromEntries(
        Array.from(recordingData.entries()).map(([key, data]) => {
          const values = data.map(d => Array.isArray(d.value) ? d.value[0] : d.value)
          const mean = values.reduce((a, b) => a + b, 0) / values.length
          const min = Math.min(...values)
          const max = Math.max(...values)
          return [key, { mean, min, max, count: data.length }]
        })
      ) : {}
    }

    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `paranormal-investigation-${Date.now()}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const exportToHTML = () => {
    const allAnomalies: Record<string, any[]> = {}
    
    if (includeAnomalies) {
      recordingData.forEach((data, sensorId) => {
        const anomalies = detectAnomalies(sensorId, data)
        if (anomalies.length > 0) {
          allAnomalies[sensorId] = anomalies
        }
      })
    }

    let html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Paranormal Investigation Report - ${sessionDate}</title>
  <style>
    body {
      font-family: 'Georgia', serif;
      max-width: 900px;
      margin: 40px auto;
      padding: 20px;
      background: #0a0a0a;
      color: #e8e8e8;
      line-height: 1.6;
    }
    h1 {
      color: #c4f563;
      border-bottom: 3px solid #c4f563;
      padding-bottom: 10px;
      font-size: 2.5em;
      margin-bottom: 30px;
    }
    h2 {
      color: #c4f563;
      margin-top: 40px;
      font-size: 1.8em;
      border-left: 4px solid #c4f563;
      padding-left: 15px;
    }
    h3 {
      color: #a8d84e;
      margin-top: 25px;
      font-size: 1.3em;
    }
    .info-section {
      background: #1a1a1a;
      padding: 20px;
      border-radius: 8px;
      margin: 20px 0;
      border: 1px solid #333;
    }
    .info-row {
      display: grid;
      grid-template-columns: 200px 1fr;
      margin: 10px 0;
      padding: 8px 0;
      border-bottom: 1px solid #2a2a2a;
    }
    .info-label {
      font-weight: bold;
      color: #a8d84e;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin: 20px 0;
      background: #1a1a1a;
    }
    th {
      background: #2a2a2a;
      color: #c4f563;
      padding: 12px;
      text-align: left;
      border: 1px solid #333;
    }
    td {
      padding: 10px;
      border: 1px solid #333;
    }
    tr:nth-child(even) {
      background: #151515;
    }
    .anomaly-high {
      background: #4a1515 !important;
      color: #ff6b6b;
      font-weight: bold;
    }
    .anomaly-medium {
      background: #4a3515 !important;
      color: #ffd93d;
    }
    .anomaly-low {
      background: #2a3515 !important;
      color: #c4f563;
    }
    .footer {
      margin-top: 60px;
      padding-top: 20px;
      border-top: 2px solid #333;
      text-align: center;
      color: #888;
      font-size: 0.9em;
    }
    .badge {
      display: inline-block;
      padding: 4px 12px;
      background: #2a2a2a;
      border-radius: 12px;
      font-size: 0.85em;
      margin: 5px;
      border: 1px solid #444;
    }
  </style>
</head>
<body>
  <h1>🔮 Paranormal Investigation Report</h1>
  
  <div class="info-section">
    <h2>Session Information</h2>
    <div class="info-row">
      <div class="info-label">📅 Date:</div>
      <div>${sessionDate}</div>
    </div>
    <div class="info-row">
      <div class="info-label">📍 Location:</div>
      <div>${location || 'Not specified'}</div>
    </div>
    <div class="info-row">
      <div class="info-label">👤 Lead Investigator:</div>
      <div>${investigatorName || 'Not specified'}</div>
    </div>
    <div class="info-row">
      <div class="info-label">👥 Team Members:</div>
      <div>${teamMembers || 'Not specified'}</div>
    </div>
    <div class="info-row">
      <div class="info-label">🌤️ Weather Conditions:</div>
      <div>${weatherConditions || 'Not specified'}</div>
    </div>
    <div class="info-row">
      <div class="info-label">🎯 Investigation Objective:</div>
      <div>${objectiveDescription || 'Not specified'}</div>
    </div>
    <div class="info-row">
      <div class="info-label">⏰ Report Generated:</div>
      <div>${new Date().toLocaleString()}</div>
    </div>
  </div>

  <div class="info-section">
    <h2>Active Instruments</h2>
    <div>
      ${activeToolNames.map(name => `<span class="badge">${name}</span>`).join('')}
    </div>
  </div>
`

    if (includeAnomalies && Object.keys(allAnomalies).length > 0) {
      html += `
  <h2>⚠️ Detected Anomalies</h2>
  <div class="info-section">
    <p>Statistical analysis detected ${Object.values(allAnomalies).reduce((sum, arr) => sum + arr.length, 0)} anomalous readings across ${Object.keys(allAnomalies).length} sensors.</p>
    ${Object.entries(allAnomalies).map(([sensorId, anomalies]) => `
      <h3>${sensorId}</h3>
      <table>
        <thead>
          <tr>
            <th>Timestamp</th>
            <th>Value</th>
            <th>Severity</th>
          </tr>
        </thead>
        <tbody>
          ${anomalies.slice(0, 20).map(a => `
            <tr class="anomaly-${a.severity}">
              <td>${new Date(a.timestamp).toLocaleString()}</td>
              <td>${Array.isArray(a.value) ? a.value.join(', ') : a.value}</td>
              <td>${a.severity.toUpperCase()}</td>
            </tr>
          `).join('')}
          ${anomalies.length > 20 ? `<tr><td colspan="3" style="text-align: center; color: #888;">... and ${anomalies.length - 20} more anomalies</td></tr>` : ''}
        </tbody>
      </table>
    `).join('')}
  </div>
`
    }

    if (includeSensorData && recordingData.size > 0) {
      html += `
  <h2>📊 Sensor Statistics</h2>
  <div class="info-section">
    <table>
      <thead>
        <tr>
          <th>Sensor</th>
          <th>Data Points</th>
          <th>Min Value</th>
          <th>Max Value</th>
          <th>Mean Value</th>
        </tr>
      </thead>
      <tbody>
        ${Array.from(recordingData.entries()).map(([sensorId, data]) => {
          const values = data.map(d => Array.isArray(d.value) ? d.value[0] : d.value)
          const mean = values.reduce((a, b) => a + b, 0) / values.length
          const min = Math.min(...values)
          const max = Math.max(...values)
          return `
            <tr>
              <td>${sensorId}</td>
              <td>${data.length}</td>
              <td>${min.toFixed(2)}</td>
              <td>${max.toFixed(2)}</td>
              <td>${mean.toFixed(2)}</td>
            </tr>
          `
        }).join('')}
      </tbody>
    </table>
  </div>
`
    }

    if (includeAudioRecordings && (audioRecordings || []).length > 0) {
      html += `
  <h2>🎤 Audio Recordings</h2>
  <div class="info-section">
    <p>Total recordings captured: ${(audioRecordings || []).length}</p>
    <table>
      <thead>
        <tr>
          <th>Timestamp</th>
          <th>Duration</th>
          <th>Quality</th>
        </tr>
      </thead>
      <tbody>
        ${(audioRecordings || []).map(rec => `
          <tr>
            <td>${new Date(rec.timestamp).toLocaleString()}</td>
            <td>${rec.duration.toFixed(2)}s</td>
            <td>${rec.quality}</td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  </div>
`
    }

    html += `
  <div class="footer">
    <p>This report was generated by SensorLab - Paranormal Investigation Edition</p>
    <p>All measurements are subject to environmental interference and should be analyzed with appropriate scientific rigor.</p>
  </div>
</body>
</html>
`

    const blob = new Blob([html], { type: 'text/html' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `paranormal-investigation-${Date.now()}.html`
    a.click()
    URL.revokeObjectURL(url)
  }

  const exportToMarkdown = () => {
    const allAnomalies: Record<string, any[]> = {}
    
    if (includeAnomalies) {
      recordingData.forEach((data, sensorId) => {
        const anomalies = detectAnomalies(sensorId, data)
        if (anomalies.length > 0) {
          allAnomalies[sensorId] = anomalies
        }
      })
    }

    let markdown = `# 🔮 Paranormal Investigation Report

## Session Information

- **📅 Date:** ${sessionDate}
- **📍 Location:** ${location || 'Not specified'}
- **👤 Lead Investigator:** ${investigatorName || 'Not specified'}
- **👥 Team Members:** ${teamMembers || 'Not specified'}
- **🌤️ Weather Conditions:** ${weatherConditions || 'Not specified'}
- **🎯 Investigation Objective:** ${objectiveDescription || 'Not specified'}
- **⏰ Report Generated:** ${new Date().toLocaleString()}

## Active Instruments

${activeToolNames.map(name => `- ${name}`).join('\n')}

`

    if (includeAnomalies && Object.keys(allAnomalies).length > 0) {
      markdown += `## ⚠️ Detected Anomalies

Statistical analysis detected ${Object.values(allAnomalies).reduce((sum, arr) => sum + arr.length, 0)} anomalous readings across ${Object.keys(allAnomalies).length} sensors.

${Object.entries(allAnomalies).map(([sensorId, anomalies]) => `
### ${sensorId}

| Timestamp | Value | Severity |
|-----------|-------|----------|
${anomalies.slice(0, 10).map(a => 
  `| ${new Date(a.timestamp).toLocaleString()} | ${Array.isArray(a.value) ? a.value.join(', ') : a.value} | ${a.severity.toUpperCase()} |`
).join('\n')}
${anomalies.length > 10 ? `\n*... and ${anomalies.length - 10} more anomalies*\n` : ''}
`).join('\n')}

`
    }

    if (includeSensorData && recordingData.size > 0) {
      markdown += `## 📊 Sensor Statistics

| Sensor | Data Points | Min | Max | Mean |
|--------|-------------|-----|-----|------|
${Array.from(recordingData.entries()).map(([sensorId, data]) => {
  const values = data.map(d => Array.isArray(d.value) ? d.value[0] : d.value)
  const mean = values.reduce((a, b) => a + b, 0) / values.length
  const min = Math.min(...values)
  const max = Math.max(...values)
  return `| ${sensorId} | ${data.length} | ${min.toFixed(2)} | ${max.toFixed(2)} | ${mean.toFixed(2)} |`
}).join('\n')}

`
    }

    if (includeAudioRecordings && (audioRecordings || []).length > 0) {
      markdown += `## 🎤 Audio Recordings

Total recordings: ${(audioRecordings || []).length}

| Timestamp | Duration | Quality |
|-----------|----------|---------|
${(audioRecordings || []).map(rec => 
  `| ${new Date(rec.timestamp).toLocaleString()} | ${rec.duration.toFixed(2)}s | ${rec.quality} |`
).join('\n')}

`
    }

    markdown += `---

*This report was generated by SensorLab - Paranormal Investigation Edition*

*All measurements are subject to environmental interference and should be analyzed with appropriate scientific rigor.*
`

    const blob = new Blob([markdown], { type: 'text/markdown' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `paranormal-investigation-${Date.now()}.md`
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleExport = () => {
    if (!location || !investigatorName) {
      toast.error('Please fill in location and investigator name')
      return
    }

    const report: SessionReport = {
      id: `report-${Date.now()}`,
      sessionDate,
      location,
      investigatorName,
      teamMembers,
      weatherConditions,
      objectiveDescription,
      includeAudioRecordings,
      includeSensorData,
      includeAnomalies,
      exportFormat,
      timestamp: Date.now()
    }

    setSessionReports(current => [...(current || []), report])

    switch (exportFormat) {
      case 'json':
        exportToJSON()
        break
      case 'markdown':
        exportToMarkdown()
        break
      case 'html':
      default:
        exportToHTML()
        break
    }

    toast.success('Report exported successfully')
    setOpen(false)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <FileText size={16} className="mr-2" />
          Export Report
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Export Paranormal Investigation Report</DialogTitle>
          <DialogDescription>
            Generate a comprehensive report of your investigation session with sensor data, anomalies, and audio recordings
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Session Information</CardTitle>
              <CardDescription>Basic details about the investigation</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="session-date">
                    <Calendar size={14} className="inline mr-1" />
                    Session Date
                  </Label>
                  <Input
                    id="session-date"
                    type="date"
                    value={sessionDate}
                    onChange={(e) => setSessionDate(e.target.value)}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="location">
                    <MapPin size={14} className="inline mr-1" />
                    Location *
                  </Label>
                  <Input
                    id="location"
                    placeholder="e.g., Historic Manor, Room 13"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="investigator">
                  <Users size={14} className="inline mr-1" />
                  Lead Investigator *
                </Label>
                <Input
                  id="investigator"
                  placeholder="Your name"
                  value={investigatorName}
                  onChange={(e) => setInvestigatorName(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="team">Team Members</Label>
                <Input
                  id="team"
                  placeholder="Names separated by commas"
                  value={teamMembers}
                  onChange={(e) => setTeamMembers(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="weather">Weather Conditions</Label>
                <Input
                  id="weather"
                  placeholder="e.g., Clear, 18°C, Low humidity"
                  value={weatherConditions}
                  onChange={(e) => setWeatherConditions(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="objective">Investigation Objective</Label>
                <Textarea
                  id="objective"
                  placeholder="Describe the purpose and goals of this investigation..."
                  value={objectiveDescription}
                  onChange={(e) => setObjectiveDescription(e.target.value)}
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Export Options</CardTitle>
              <CardDescription>Choose what to include in your report</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="include-sensor"
                  checked={includeSensorData}
                  onCheckedChange={(checked) => setIncludeSensorData(checked as boolean)}
                />
                <Label htmlFor="include-sensor" className="cursor-pointer">
                  Include sensor data and statistics ({recordingData.size} sensors, {Array.from(recordingData.values()).reduce((sum, arr) => sum + arr.length, 0)} data points)
                </Label>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="include-audio"
                  checked={includeAudioRecordings}
                  onCheckedChange={(checked) => setIncludeAudioRecordings(checked as boolean)}
                />
                <Label htmlFor="include-audio" className="cursor-pointer">
                  Include audio recordings ({(audioRecordings || []).length} recordings)
                </Label>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="include-anomalies"
                  checked={includeAnomalies}
                  onCheckedChange={(checked) => setIncludeAnomalies(checked as boolean)}
                />
                <Label htmlFor="include-anomalies" className="cursor-pointer">
                  Include anomaly detection analysis
                </Label>
              </div>

              <div className="space-y-2 pt-2">
                <Label htmlFor="format">
                  <FileDoc size={14} className="inline mr-1" />
                  Export Format
                </Label>
                <Select value={exportFormat} onValueChange={(v) => setExportFormat(v as any)}>
                  <SelectTrigger id="format">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="html">HTML (Interactive Report)</SelectItem>
                    <SelectItem value="markdown">Markdown (Text-based)</SelectItem>
                    <SelectItem value="json">JSON (Raw Data)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleExport}>
              <Download size={16} className="mr-2" />
              Export Report
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
