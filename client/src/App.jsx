import { useState, useEffect } from 'react'
import './App.css'
import RecordingButton from './components/RecordingButton'
import PerlinNoiseBackground from './components/PerlinNoiseBackground'

function App() {
  const [transcript, setTranscript] = useState('')
  const [sentiment, setSentiment] = useState(0)
  const [keywords, setKeywords] = useState([])

  const handleTranscript = (text) => {
    setTranscript(prev => prev + (prev ? ' ' : '') + text)
  }

  useEffect(() => {
    if (!transcript.trim()) {
      return
    }

    const abortController = new AbortController()

    const fetchSentimentAndKeywords = async () => {
      try {
        const response = await fetch('http://localhost:3000/process_text', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ text: transcript }),
          signal: abortController.signal
        })
        
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`)
        }
        
        const data = await response.json()
        setSentiment(data.sentiment)
        setKeywords(data.keywords)
      } catch (error) {
        if (error.name !== 'AbortError') {
          console.error('Error fetching sentiment and keywords:', error)
        }
      }
    }
    
    fetchSentimentAndKeywords()
    return () => {
      abortController.abort()
    }
  }, [transcript])

  

  return (
    <div className="app">
      <PerlinNoiseBackground sentiment={sentiment} />
      <header className="header">
        <h1>Memory Machines</h1>
        <p className="subtitle">Welcome to your application</p>
      </header>
      
      <main className="main-content">
        <RecordingButton onTranscript={handleTranscript} />
        
        {transcript && (
          <div className="transcript-container">
            <h3>Saved Transcript:</h3>
            <div className="transcript-text">
              <span className="final-text">{transcript}</span>
            </div>
          </div>
        )}

        {keywords.length > 0 && (
          <div className="keywords-container fade-in">
            <h3>Keywords:</h3>
            <div className="keywords-list">
              {keywords.map((keyword, index) => (
                <span 
                  key={`${keyword}-${index}`} 
                  className="keyword-tag"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  {keyword}
                </span>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  )
}

export default App