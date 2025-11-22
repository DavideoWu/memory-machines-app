const express = require('express')
const cors = require('cors')
const { OpenAI } = require('openai')
require('dotenv').config()

const app = express()
const port = process.env.PORT || 3000

app.use(express.json())
app.use(cors())

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
})

app.post('/process_text', async (req, res) => {
    try {
        const { text } = req.body
        if (!text) {
            return res.status(400).json({
                error: 'Text is required'
            })
        }

        const prompt = `You are a helpful assistant that helps users obtain sentiment and keywords from text.
        The text is: ${text}
        Return the sentiment and keywords in a JSON object.
        The sentiment should be a number between 0 and 100.
        The keywords should be an array of strings.
        The keywords should be the most important words in the text.
        The keywords should be sorted by the importance of the word.
        The keywords should be sorted by the importance of the word.

        Response:`
            const completion = await openai.chat.completions.create({
                model: 'gpt-3.5-turbo',
                messages: [
                    {
                        role: 'system',
                        content: 'You are a helpful assistant that helps users obtain sentiment and keywords from text.'
                    },
                    {
                        role: 'user',
                        content: prompt
                    }
                ],
                temperature: 0.7,
                max_tokens: 500
            })

            const aiResponse = completion.choices[0].message.content
            const { sentiment, keywords } = JSON.parse(aiResponse)

            res.status(200).json({
                sentiment,
                keywords
            })

    } catch (error) { 
        console.error('Error processing text:', error)
        res.status(500).json({
            error: 'Failed to process text',
            message: error.message
        })
    }
})

app.listen(port, () => {
    console.log(`Server running on port ${port}`)
})