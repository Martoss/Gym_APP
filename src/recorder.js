// Nahrávanie z mikrofónu priamo vo WebView (getUserMedia) → WAV 16 kHz mono (base64) pre Gemini.
// Nepotrebuje systémové rozpoznávanie reči Androidu.
const RATE = 16000

export const canRecord = () => !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && (window.AudioContext || window.webkitAudioContext))

export async function startRecording() {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true } })
  const ctx = new (window.AudioContext || window.webkitAudioContext)()
  if (ctx.state === 'suspended') await ctx.resume()
  const src = ctx.createMediaStreamSource(stream)
  const proc = ctx.createScriptProcessor(4096, 1, 1)
  const chunks = []; let level = 0
  proc.onaudioprocess = e => {
    const d = e.inputBuffer.getChannelData(0); chunks.push(new Float32Array(d))
    let s = 0; for (let i = 0; i < d.length; i += 16) s += d[i] * d[i]; level = Math.sqrt(s / (d.length / 16))
  }
  src.connect(proc); proc.connect(ctx.destination)
  const t0 = Date.now()
  let stopped = false
  const cleanup = async () => { if (stopped) return; stopped = true; try { proc.disconnect(); src.disconnect() } catch (e) { } stream.getTracks().forEach(t => t.stop()); try { await ctx.close() } catch (e) { } }
  return {
    seconds: () => (Date.now() - t0) / 1000,
    level: () => level,
    cancel: cleanup,
    async stop() {
      const rate = ctx.sampleRate; await cleanup()
      const pcm = downsample(chunks, rate, RATE)
      return { b64: toBase64(wav(pcm, RATE)), seconds: pcm.length / RATE }
    },
  }
}

function downsample(chunks, from, to) {
  const len = chunks.reduce((a, c) => a + c.length, 0), all = new Float32Array(len)
  let o = 0; for (const c of chunks) { all.set(c, o); o += c.length }
  if (from === to) return all
  const ratio = from / to, out = new Float32Array(Math.floor(len / ratio))
  for (let i = 0; i < out.length; i++) {
    const a = Math.floor(i * ratio), b = Math.min(len, Math.floor((i + 1) * ratio)); let s = 0
    for (let j = a; j < b; j++) s += all[j]; out[i] = s / Math.max(1, b - a)
  }
  return out
}

function wav(pcm, rate) {
  const buf = new ArrayBuffer(44 + pcm.length * 2), v = new DataView(buf)
  const str = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)) }
  str(0, 'RIFF'); v.setUint32(4, 36 + pcm.length * 2, true); str(8, 'WAVE'); str(12, 'fmt ')
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, rate, true)
  v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); str(36, 'data'); v.setUint32(40, pcm.length * 2, true)
  for (let i = 0; i < pcm.length; i++) { const s = Math.max(-1, Math.min(1, pcm[i])); v.setInt16(44 + i * 2, s < 0 ? s * 0x8000 : s * 0x7fff, true) }
  return new Uint8Array(buf)
}

function toBase64(bytes) {
  let s = ''; const step = 0x8000
  for (let i = 0; i < bytes.length; i += step) s += String.fromCharCode.apply(null, bytes.subarray(i, i + step))
  return btoa(s)
}
