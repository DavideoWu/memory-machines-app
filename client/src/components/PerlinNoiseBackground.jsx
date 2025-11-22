import { useEffect, useRef } from 'react'
import { createNoise2D } from 'simplex-noise'
import './PerlinNoiseBackground.css'

function PerlinNoiseBackground({ sentiment = 0 }) {
  const canvasRef = useRef(null)
  const animationFrameRef = useRef(null)
  const timeXRef = useRef(0)
  const timeYRef = useRef(0)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    const noise2D = createNoise2D()
    
    const resizeCanvas = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }
    
    resizeCanvas()
    window.addEventListener('resize', resizeCanvas)

    const normalizedSentiment = sentiment / 100

    // Color mapping based on sentiment
    // Low sentiment (0-33): Blue/purple (sad)
    // Mid sentiment (34-66): Green/yellow (neutral)
    // High sentiment (67-100): Red/orange (happy)
    const getColor = (sentimentValue) => {
      if (sentimentValue < 0.33) {
        const t = sentimentValue / 0.33
        return {
          r: Math.floor(50 + t * 100),
          g: Math.floor(50 + t * 50),
          b: Math.floor(150 + t * 100)
        }
      } else if (sentimentValue < 0.67) {
        const t = (sentimentValue - 0.33) / 0.34
        return {
          r: Math.floor(150 - t * 50),
          g: Math.floor(100 + t * 100),
          b: Math.floor(250 - t * 100)
        }
      } else {
        const t = (sentimentValue - 0.67) / 0.33
        return {
          r: Math.floor(100 + t * 155),
          g: Math.floor(200 - t * 50),
          b: Math.floor(150 - t * 100)
        }
      }
    }

    const color = getColor(normalizedSentiment)

    const animate = () => {
      timeXRef.current += 0.003
      timeYRef.current += 0.005
      
      const imageData = ctx.createImageData(canvas.width, canvas.height)
      const data = imageData.data

      const scale = 0.01 + normalizedSentiment * 0.02 
      const intensity = 0.3 + normalizedSentiment * 0.4 

      for (let y = 0; y < canvas.height; y++) {
        for (let x = 0; x < canvas.width; x++) {
          const index = (y * canvas.width + x) * 4
          
          const noiseValue = noise2D(x * scale + timeXRef.current, y * scale + timeYRef.current)
          
          const normalizedNoise = (noiseValue + 1) / 2 
          const brightness = normalizedNoise * intensity

          data[index] = Math.floor(color.r * brightness) 
          data[index + 1] = Math.floor(color.g * brightness) 
          data[index + 2] = Math.floor(color.b * brightness) 
          data[index + 3] = Math.floor(100 + normalizedSentiment * 155) /
        }
      }

      ctx.putImageData(imageData, 0, 0)
      animationFrameRef.current = requestAnimationFrame(animate)
    }

    animate()

    return () => {
      window.removeEventListener('resize', resizeCanvas)
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current)
      }
    }
  }, [sentiment])

  return (
    <canvas
      ref={canvasRef}
      className="perlin-noise-background"
    />
  )
}

export default PerlinNoiseBackground

