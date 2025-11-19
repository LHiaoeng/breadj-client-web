/**
 * TTS Service for gbase.ai
 * Provides text-to-speech functionality using the gbase.ai API
 */

// Define types
export interface TTSOptions {
    text: string
    lang: string
}

export interface TTSResult {
    audioBlob: Blob
    audioUrl: string
}

// Constants
const API_URL = 'https://tts.gbase.ai/tts'
const API_REFERER = 'https://gbase.ai/'

/**
 * Main TTS service class
 */
class GBaseTTSService {
    /**
     * Generate speech from text
     * @param options - Text and language options
     * @returns Promise resolving to TTSResult with audio blob and URL
     */
    static async generateSpeech(options: TTSOptions): Promise<TTSResult> {
        const { text, lang } = options

        if (!text) {
            throw new Error('Text is required')
        }

        try {
            const response = await fetch(API_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Referer: API_REFERER
                },
                body: JSON.stringify({ text, lang })
            })

            if (!response.ok) {
                // Try to parse error message
                let errorMsg = `Request failed with status: ${response.status}`
                try {
                    const errorData = await response.json()
                    errorMsg = `Error: ${errorData.message || response.statusText}`
                } catch (e) {
                    // Ignore parsing errors
                }
                throw new Error(errorMsg)
            }

            const audioBlob = await response.blob()

            // Check if response is actually audio
            if (audioBlob.type.startsWith('audio/')) {
                const audioUrl = URL.createObjectURL(audioBlob)
                return { audioBlob, audioUrl }
            }
            // If not audio, it might be an API error message
            const errorText = await audioBlob.text()
            throw new Error(`API returned invalid format: ${errorText}`)
        } catch (error) {
            console.error('TTS generation failed:', error)
            throw error
        }
    }
}

export default GBaseTTSService
