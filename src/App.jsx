import { useEffect, useRef, useState } from 'react'
import './App.css'

const consonantMap = {
  'क': 'k',
  'ख': 'kh',
  'ग': 'g',
  'घ': 'gh',
  'ङ': 'ng',
  'च': 'ch',
  'छ': 'chh',
  'ज': 'j',
  'झ': 'jh',
  'ञ': 'ny',
  'ट': 't',
  'ठ': 'th',
  'ड': 'd',
  'ढ': 'dh',
  'ण': 'n',
  'त': 't',
  'थ': 'th',
  'द': 'd',
  'ध': 'dh',
  'न': 'n',
  'प': 'p',
  'फ': 'ph',
  'ब': 'b',
  'भ': 'bh',
  'म': 'm',
  'य': 'y',
  'र': 'r',
  'ल': 'l',
  'व': 'v',
  'श': 'sh',
  'ष': 'sh',
  'स': 's',
  'ह': 'h',
  'क्ष': 'ksh',
  'त्र': 'tr',
  'ज्ञ': 'gy'
}

const vowelMap = {
  'अ': 'a',
  'आ': 'aa',
  'इ': 'i',
  'ई': 'ee',
  'उ': 'u',
  'ऊ': 'oo',
  'ऋ': 'ri',
  'ए': 'e',
  'ऐ': 'ai',
  'ओ': 'o',
  'औ': 'au',
  'औं': 'aun'
}

const matraMap = {
  'ा': 'aa',
  'ि': 'i',
  'ी': 'ee',
  'ु': 'u',
  'ू': 'oo',
  'ृ': 'ri',
  'े': 'e',
  'ै': 'ai',
  'ो': 'o',
  'ौ': 'au',
  'ं': 'n',
  'ँ': 'n',
  'ः': 'h'
}

const symbolMap = {
  '।': '.',
  '०': '0',
  '१': '1',
  '२': '2',
  '३': '3',
  '४': '4',
  '५': '5',
  '६': '6',
  '७': '7',
  '८': '8',
  '९': '9'
}

const transliterate = (input = '') => {
  if (!input) return ''
  let output = ''

  for (let i = 0; i < input.length; i += 1) {
    const char = input[i]

    if (symbolMap[char]) {
      output += symbolMap[char]
      continue
    }

    if (vowelMap[char]) {
      output += vowelMap[char]
      continue
    }

    if (char === '्') {
      if (output.endsWith('a')) {
        output = output.slice(0, -1)
      }
      continue
    }

    if (matraMap[char]) {
      if (output.endsWith('a')) {
        output = output.slice(0, -1)
      }
      output += matraMap[char]
      continue
    }

    const nextTwo = input.slice(i, i + 2)
    if (consonantMap[nextTwo]) {
      output += consonantMap[nextTwo]
      i += 1
      continue
    }

    if (consonantMap[char]) {
      output += `${consonantMap[char]}a`
      continue
    }

    output += char
  }

  return output.replace(/\s+/g, ' ').trim()
}

function App() {
  const recognitionRef = useRef(null)
  const [isSupported, setIsSupported] = useState(true)
  const [isListening, setIsListening] = useState(false)
  const [liveHindi, setLiveHindi] = useState('')
  const [hinglish, setHinglish] = useState('')
  const [manualHindi, setManualHindi] = useState('')
  const [statusMessage, setStatusMessage] = useState('Ready to transcribe')
  const [errorMessage, setErrorMessage] = useState('')
  const [selectedFile, setSelectedFile] = useState(null)
  const [apiKey, setApiKey] = useState('')
  const [isUploading, setIsUploading] = useState(false)
  const [uploadStatus, setUploadStatus] = useState('No audio selected')
  const [uploadError, setUploadError] = useState('')

  useEffect(() => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition

    if (!SpeechRecognition) {
      setIsSupported(false)
      setErrorMessage(
        'Speech recognition is not supported in this browser. Try Chrome on desktop.'
      )
      return
    }

    const recognition = new SpeechRecognition()
    recognition.lang = 'hi-IN'
    recognition.continuous = true
    recognition.interimResults = true

    recognition.onresult = (event) => {
      let transcript = ''
      for (let i = 0; i < event.results.length; i += 1) {
        transcript += event.results[i][0].transcript
      }
      const cleanText = transcript.trim()
      setLiveHindi(cleanText)
      setHinglish(transliterate(cleanText))
      setStatusMessage('Hindi captured · Auto-converted to Hinglish')
    }

    recognition.onerror = (event) => {
      setIsListening(false)
      setStatusMessage('Capture paused')
      setErrorMessage(
        event.error === 'not-allowed'
          ? 'Microphone access was denied. Please allow access and try again.'
          : 'Speech service error. Try restarting capture.'
      )
    }

    recognition.onend = () => {
      setIsListening(false)
      setStatusMessage('Capture paused')
    }

    recognitionRef.current = recognition

    return () => {
      recognition.stop()
      recognitionRef.current = null
    }
  }, [])

  const handleStart = () => {
    if (!recognitionRef.current) return
    setErrorMessage('')
    try {
      recognitionRef.current.start()
      setIsListening(true)
      setStatusMessage('Listening... speak clearly in Hindi')
    } catch (err) {
      setErrorMessage('Speech service is already running.')
    }
  }

  const handleStop = () => {
    recognitionRef.current?.stop()
    setIsListening(false)
    setStatusMessage('Capture paused')
  }

  const handleManualConvert = () => {
    if (!manualHindi.trim()) {
      setErrorMessage('Please enter Hindi text to convert.')
      return
    }
    setErrorMessage('')
    const converted = transliterate(manualHindi.trim())
    setLiveHindi(manualHindi.trim())
    setHinglish(converted)
    setStatusMessage('Manual text converted successfully')
  }

  const handleCopy = async (text) => {
    if (!text) return
    try {
      await navigator.clipboard.writeText(text)
      setStatusMessage('Copied to clipboard')
    } catch (err) {
      setErrorMessage('Clipboard copy failed. Select text and copy manually.')
    }
  }

  const samplePhrases = [
    'मैं आगरा से दिल्ली जा रहा हूँ',
    'आज मौसम बहुत सुहाना है',
    'कृपया अगले मोड़ पर गाड़ी रोकें'
  ]

  const insightCards = [
    { title: 'Accuracy boost', detail: 'Native Hindi speech profile tuned for Hinglish scripts' },
    { title: 'Live syllable meter', detail: 'Auto transliteration keeps matras and conjuncts intact' },
    { title: 'One-tap sharing', detail: 'Copy Hinglish notes directly into docs or chats' }
  ]

  const handleFileChange = (event) => {
    const file = event.target.files?.[0]
    if (!file) {
      setSelectedFile(null)
      setUploadStatus('No audio selected')
      return
    }

    if (!file.type.startsWith('audio')) {
      setUploadError('Please select a valid audio file (mp3, wav, m4a, etc).')
      setSelectedFile(null)
      setUploadStatus('No audio selected')
      return
    }

    setUploadError('')
    setSelectedFile(file)
    const sizeInMb = (file.size / (1024 * 1024)).toFixed(2)
    setUploadStatus(`${file.name} · ${sizeInMb} MB ready for transcription`)
  }

  const transcribeAudio = async () => {
    if (!selectedFile) {
      setUploadError('Choose an audio file first.')
      return
    }
    if (!apiKey.trim()) {
      setUploadError('Enter your OpenAI API key to run the transcription.')
      return
    }

    setUploadError('')
    setIsUploading(true)
    setStatusMessage('Uploading audio for transcription…')

    try {
      const formData = new FormData()
      formData.append('file', selectedFile)
      formData.append('model', 'whisper-1')
      formData.append('language', 'hi')
      formData.append('response_format', 'text')

      const response = await fetch('https://api.openai.com/v1/audio/transcriptions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey.trim()}`
        },
        body: formData
      })

      if (!response.ok) {
        const errorPayload = await response.json().catch(() => ({}))
        throw new Error(errorPayload.error?.message || 'Transcription failed. Check API key and quota.')
      }

      const hindiText = (await response.text()).trim()
      if (!hindiText) {
        throw new Error('Empty transcription received. Try again or use another file.')
      }

      setLiveHindi(hindiText)
      setManualHindi(hindiText)
      setHinglish(transliterate(hindiText))
      setStatusMessage('Upload transcribed · Hinglish generated')
      setUploadStatus('Transcription complete!')
    } catch (err) {
      setUploadError(err.message)
      setStatusMessage('Upload failed')
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <div className="app-shell">
      <header className="hero-card">
        <div>
          <div className="badge-row">
            <span className="badge accent">Realtime Hindi → Hinglish</span>
            <span className="badge ghost">Studio-grade UI</span>
          </div>
          <h1>
            Fluid transcription for Hindi storytellers, podcasters, and creators
          </h1>
          <p className="hero-lede">
            Capture spoken Hindi audio, transliterate every syllable into clean
            Hinglish, and export ready-to-share notes without juggling multiple
            apps.
          </p>
        </div>
        <div className="hero-actions">
          <button
            type="button"
            className="primary-btn"
            onClick={handleStart}
            disabled={!isSupported || isListening}
          >
            Start Listening
          </button>
          <button
            type="button"
            className="secondary-btn"
            onClick={handleStop}
            disabled={!isSupported || !isListening}
          >
            Stop &amp; Hold
          </button>
          <div className="status-chip">
            <span className={`status-dot ${isListening ? 'online' : 'offline'}`} />
            {statusMessage}
          </div>
        </div>
      </header>

      <main className="workspace">
        <section className="panel capture-panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">Live Capture</p>
              <h2>Microphone stream</h2>
            </div>
            <span className={`status-badge ${isListening ? 'recording' : ''}`}>
              {isListening ? 'Recording' : 'Idle'}
            </span>
          </div>
          <p className="panel-subtitle">
            {isSupported
              ? 'Give the mic access, speak naturally in Hindi, and watch Hinglish text shape itself in real-time.'
              : 'Browser speech APIs are unavailable. Use the manual workspace below.'}
          </p>
          <div className="control-row">
            <button
              type="button"
              className="ghost-btn"
              onClick={() => {
                setLiveHindi('')
                setHinglish('')
              }}
            >
              Clear canvas
            </button>
            <div className="sample-chips">
              {samplePhrases.map((phrase) => (
                <button
                  key={phrase}
                  type="button"
                  onClick={() => {
                    setManualHindi(phrase)
                    setLiveHindi(phrase)
                    setHinglish(transliterate(phrase))
                  }}
                >
                  {phrase}
                </button>
              ))}
            </div>
          </div>
          {errorMessage && <div className="alert error">{errorMessage}</div>}
        </section>

        <section className="panel upload-panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">Audio upload lab</p>
              <h2>Bring pre-recorded Hindi audio</h2>
            </div>
            <span className="note-chip">Uses OpenAI Whisper</span>
          </div>
          <p className="panel-subtitle">
            Drop voice notes, interviews, or studio WAV files. The file is sent directly
            to OpenAI&rsquo;s Whisper API from your browser&mdash;provide a temporary API key so nothing is stored here.
          </p>

          <div className="upload-grid">
            <label className="file-drop">
              <input type="file" accept="audio/*" onChange={handleFileChange} />
              <div>
                <p className="drop-title">
                  {selectedFile ? 'Change audio file' : 'Click to choose or drag & drop audio'}
                </p>
                <p className="drop-subtitle">{uploadStatus}</p>
              </div>
            </label>

            <div className="api-key-card">
              <label htmlFor="api-key" className="eyebrow">
                OpenAI API key
              </label>
              <input
                id="api-key"
                type="password"
                placeholder="sk-..."
                value={apiKey}
                onChange={(event) => setApiKey(event.target.value)}
                className="api-input"
              />
              <p className="muted">
                Key is only used in this session and never stored. Delete it after use for security.
              </p>
              <div className="manual-actions">
                <button
                  type="button"
                  className="primary-btn"
                  onClick={transcribeAudio}
                  disabled={isUploading}
                >
                  {isUploading ? 'Transcribing…' : 'Transcribe & Convert'}
                </button>
                <button
                  type="button"
                  className="ghost-btn"
                  onClick={() => {
                    setSelectedFile(null)
                    setUploadStatus('No audio selected')
                    setUploadError('')
                  }}
                  disabled={isUploading}
                >
                  Clear selection
                </button>
              </div>
              {uploadError && <div className="alert error">{uploadError}</div>}
            </div>
          </div>
        </section>

        <section className="transcription-grid">
          <article className="text-card">
            <div className="card-header">
              <div>
                <p className="eyebrow">Hindi transcript</p>
                <h3>Captured speech</h3>
              </div>
              <button
                type="button"
                className="icon-btn"
                onClick={() => handleCopy(liveHindi)}
                disabled={!liveHindi}
              >
                Copy
              </button>
            </div>
            <textarea
              value={liveHindi}
              placeholder="Your spoken Hindi will appear here..."
              onChange={(event) => setLiveHindi(event.target.value)}
            />
          </article>

          <article className="text-card highlight">
            <div className="card-header">
              <div>
                <p className="eyebrow">Hinglish output</p>
                <h3>Phonetic script</h3>
              </div>
              <button
                type="button"
                className="icon-btn"
                onClick={() => handleCopy(hinglish)}
                disabled={!hinglish}
              >
                Copy
              </button>
            </div>
            <textarea
              value={hinglish}
              placeholder="Converted Hinglish transcript lands here..."
              onChange={(event) => setHinglish(event.target.value)}
            />
          </article>
        </section>

        <section className="panel manual-panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">Manual workspace</p>
              <h2>Drop any Hindi text</h2>
            </div>
            <span className="note-chip">Offline friendly</span>
          </div>
          <p className="panel-subtitle">
            Paste lyrics, interview quotes, or scripted lines in Devanagari and
            convert them into clean Hinglish spelling that still sounds natural.
          </p>
          <textarea
            className="manual-area"
            value={manualHindi}
            onChange={(event) => setManualHindi(event.target.value)}
            placeholder="उदाहरण: मुझे अपने पॉडकास्ट के लिए ताज़ा ट्रांसक्रिप्ट चाहिए..."
            rows={5}
          />
          <div className="manual-actions">
            <button type="button" className="primary-btn" onClick={handleManualConvert}>
              Convert to Hinglish
            </button>
            <button
              type="button"
              className="ghost-btn"
              onClick={() => {
                setManualHindi('')
                setStatusMessage('Manual workspace cleared')
              }}
            >
              Reset text
            </button>
          </div>
        </section>

        <section className="insight-grid">
          {insightCards.map((insight) => (
            <article key={insight.title} className="insight-card">
              <p className="eyebrow">{insight.title}</p>
              <p>{insight.detail}</p>
            </article>
          ))}
        </section>
      </main>
    </div>
  )
}

export default App
