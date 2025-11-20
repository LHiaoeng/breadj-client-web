/**
 * TTS Service for gbase.ai
 * Provides text-to-speech functionality using the gbase.ai API
 */

import type { GBaseTTSOptions } from './types'

// Constants
const API_URL = 'https://tts.gbase.ai/tts'
const API_REFERER = 'https://gbase.ai/'

/**
 * Generate speech from text
 * @param options - Text and language options
 * @returns Promise resolving to TTSResult with audio blob and URL
 */
async function synthesize(options: GBaseTTSOptions) {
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
            const audioElement = new Audio(audioUrl)

            return {
                audioBlob,
                audioUrl,
                audioElement
            }
        }
        // If not audio, it might be an API error message
        const errorText = await audioBlob.text()
        throw new Error(`API returned invalid format: ${errorText}`)
    } catch (error) {
        console.error('TTS generation failed:', error)
        throw error
    }
}

/**
 * 播放指定文本的语音
 * @param text 要播放的文本
 * @param lang 语言
 * @returns 返回音频播放完成的 Promise
 */
async function play(text: string, lang: string = 'zh'): Promise<void> {
    const result = await synthesize({ text, lang })
    await result.audioElement.play()
}

export default {
    synthesize,
    play
}
