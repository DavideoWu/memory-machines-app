// RecordingButton.jsx - BETTER VERSION
import { useState, useRef } from 'react'
import './RecordingButton.css'

function RecordingButton({ onTranscript }) {
  const [isRecording, setIsRecording] = useState(false)
  const [audioURL, setAudioURL] = useState('')
  const [transcript, setTranscript] = useState('')
  const [interimTranscript, setInterimTranscript] = useState('')
  
  const mediaRecorderRef = useRef(null)
  const audioChunksRef = useRef([])
  const socketRef = useRef(null)

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: true 
      })

      const apiKey = import.meta.env.VITE_DEEPGRAM_API_KEY
      if (!apiKey) {
        alert('Deepgram API key is missing. Please check your .env file.')
        return
      }
      
      const ws = new WebSocket(
        'wss://api.deepgram.com/v1/listen?language=en&model=nova-2&smart_format=true&interim_results=true',
        ['token', apiKey]
      )
        socketRef.current = ws

      ws.onopen = () => {
        console.log('WebSocket connected!')
        
        const mediaRecorder = new MediaRecorder(stream)
        mediaRecorderRef.current = mediaRecorder
        audioChunksRef.current = []

        mediaRecorder.ondataavailable = (event) => {
          if (event.data.size > 0) {
            audioChunksRef.current.push(event.data)
            
            if (ws.readyState === WebSocket.OPEN) {
              ws.send(event.data)
            }
          }
        }

        mediaRecorder.onstop = () => {
          const audioBlob = new Blob(audioChunksRef.current, { 
            type: 'audio/webm' 
          })
          
          const url = URL.createObjectURL(audioBlob)
          setAudioURL(url)
          
          stream.getTracks().forEach(track => track.stop())
          console.log('Recording finished!', audioBlob)
        }

        mediaRecorder.start(250)
        setIsRecording(true)
      }

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data)
          const text = data.channel?.alternatives?.[0]?.transcript || ''
          const isFinal = data.is_final || false

          if (text) {
            if (isFinal) {
              setTranscript(prev => prev + (prev ? ' ' : '') + text)
              setInterimTranscript('')
              
              if (onTranscript) {
                onTranscript(text)
              }
            } else {
              setInterimTranscript(text)
            }
          }
        } catch (error) {
          console.error('Error parsing message:', error)
        }
      }

      ws.onerror = (error) => {
        console.error('WebSocket error details:', error)
        console.error('WebSocket URL:', `wss://api.deepgram.com/v1/listen?token=${apiKey.substring(0, 10)}...`)
        console.error('API Key length:', apiKey?.length)
        alert(`Connection error. Check console for details. Error: ${error.message || 'Unknown error'}`)
      }
      
      ws.onclose = (event) => {
        console.log('WebSocket closed:', event.code, event.reason)
        if (event.code !== 1000) { 
          alert(`WebSocket closed unexpectedly. Code: ${event.code}, Reason: ${event.reason || 'Unknown'}`)
        }
      }

    } catch (error) {
      console.error('Error accessing microphone:', error)
      alert('Please allow microphone access to record')
    }
  }

  const stopRecording = () => {
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop()
    }
    
    if (socketRef.current) {
      socketRef.current.close()
    }
    
    setIsRecording(false)
    setInterimTranscript('')
  }

  return (
    <div className="recording-button-container">
      <h2>Audio Recorder</h2>
      
      <button
        onClick={isRecording ? stopRecording : startRecording}
        className={`record-button ${isRecording ? 'stop' : 'start'}`}
      >
        {isRecording ? 'Stop Recording' : 'Start Recording'}
      </button>

      {isRecording && (
        <div className="recording-indicator">
          ● Recording in progress...
        </div>
      )}

      {(transcript || interimTranscript) && (
        <div className="transcript-container">
          <h3>Transcript:</h3>
          <div className="transcript-text">
            {transcript && <span className="final-text">{transcript}</span>}
            {interimTranscript && (
              <span className="interim-text"> {interimTranscript}</span>
            )}
          </div>
        </div>
      )}

      {audioURL && (
        <div className="playback-container">
          <h3>Playback:</h3>
          <audio src={audioURL} controls className="playback-audio" />
        </div>
      )}
    </div>
  )
}

export default RecordingButton