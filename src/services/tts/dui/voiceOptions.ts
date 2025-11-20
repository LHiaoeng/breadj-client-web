/**
 * DUI TTS Voice Options Service
 * This file is deprecated. Use DuiTtsService.fetchVoiceOptions() instead.
 */

import { DuiVoiceOption } from '@/services/tts/dui/types'
import { DuiTtsService } from './index'

/**
 * 获取DUI平台的语音选项列表
 * @returns Promise<DuiVoiceOption[]>
 * @deprecated Use DuiTtsService.fetchVoiceOptions() instead
 */
export async function fetchVoiceOptions(): Promise<DuiVoiceOption[]> {
    return DuiTtsService.fetchVoiceOptions()
}

export { DuiTtsService } from './index'
