import html2canvas from 'html2canvas'

export async function exportPagePng(elementId: string, filename = 'opc-export.png') {
  const el = document.getElementById(elementId)
  if (!el) return
  const canvas = await html2canvas(el, {
    backgroundColor: '#0a0e17',
    scale: 2,
    useCORS: true,
  })
  const link = document.createElement('a')
  link.download = filename
  link.href = canvas.toDataURL('image/png')
  link.click()
}

let mediaRecorder: MediaRecorder | null = null
let recordedChunks: Blob[] = []

export async function startRecording(elementId: string): Promise<boolean> {
  const el = document.getElementById(elementId)
  if (!el) return false
  try {
    const stream = await navigator.mediaDevices.getDisplayMedia({
      video: { displaySurface: 'browser' } as MediaTrackConstraints,
      audio: false,
    })
    recordedChunks = []
    mediaRecorder = new MediaRecorder(stream, { mimeType: 'video/webm' })
    mediaRecorder.ondataavailable = (e) => {
      if (e.data.size > 0) recordedChunks.push(e.data)
    }
    mediaRecorder.start()
    return true
  } catch {
    return false
  }
}

export function stopRecording(filename = 'opc-recording.webm') {
  if (!mediaRecorder) return
  mediaRecorder.onstop = () => {
    const blob = new Blob(recordedChunks, { type: 'video/webm' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = filename
    link.click()
    URL.revokeObjectURL(url)
  }
  mediaRecorder.stop()
  mediaRecorder.stream.getTracks().forEach((t) => t.stop())
  mediaRecorder = null
}

export function isRecording() {
  return mediaRecorder?.state === 'recording'
}

export async function exportDashboardReport() {
  const charts = document.querySelectorAll('[data-export-chart]')
  const link = document.createElement('a')
  for (let i = 0; i < charts.length; i++) {
    const canvas = await html2canvas(charts[i] as HTMLElement, {
      backgroundColor: '#0a0e17',
      scale: 2,
    })
    link.download = `dashboard-chart-${i + 1}.png`
    link.href = canvas.toDataURL('image/png')
    link.click()
    await new Promise((r) => setTimeout(r, 300))
  }
}
