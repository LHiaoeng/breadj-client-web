/**
 * Edge TTS 选项数据接口
 */

export interface VoiceOption {
    value: string
    label: string
    gender: 'male' | 'female'
    description: string
}

export interface SpeedOption {
    value: number
    label: string
    emoji: string
}

export interface PitchOption {
    value: number
    label: string
    emoji: string
}

export interface StyleOption {
    value: string
    label: string
    emoji: string
}

/**
 * 获取语音选项列表
 */
export function getVoiceOptions(): VoiceOption[] {
    return [
        {
            value: 'zh-CN-XiaoxiaoNeural',
            label: '晓晓',
            gender: 'female',
            description: '女声·温柔'
        },

        { value: 'zh-CN-YunxiNeural', label: '云希', gender: 'male', description: '男声·清朗' },
        { value: 'zh-CN-YunyangNeural', label: '云扬', gender: 'male', description: '男声·阳光' },
        { value: 'zh-CN-XiaoyiNeural', label: '晓伊', gender: 'female', description: '女声·甜美' },
        { value: 'zh-CN-YunjianNeural', label: '云健', gender: 'male', description: '男声·稳重' },
        {
            value: 'zh-CN-XiaochenNeural',
            label: '晓辰',
            gender: 'female',
            description: '女声·知性'
        },
        { value: 'zh-CN-XiaohanNeural', label: '晓涵', gender: 'female', description: '女声·优雅' },
        {
            value: 'zh-CN-XiaomengNeural',
            label: '晓梦',
            gender: 'female',
            description: '女声·梦幻'
        },
        { value: 'zh-CN-XiaomoNeural', label: '晓墨', gender: 'female', description: '女声·文艺' },
        { value: 'zh-CN-XiaoqiuNeural', label: '晓秋', gender: 'female', description: '女声·成熟' },
        { value: 'zh-CN-XiaoruiNeural', label: '晓睿', gender: 'female', description: '女声·智慧' },
        {
            value: 'zh-CN-XiaoshuangNeural',
            label: '晓双',
            gender: 'female',
            description: '女声·活泼'
        },
        {
            value: 'zh-CN-XiaoxuanNeural',
            label: '晓萱',
            gender: 'female',
            description: '女声·清新'
        },
        { value: 'zh-CN-XiaoyanNeural', label: '晓颜', gender: 'female', description: '女声·柔美' },
        { value: 'zh-CN-XiaoyouNeural', label: '晓悠', gender: 'female', description: '女声·悠扬' },
        {
            value: 'zh-CN-XiaozhenNeural',
            label: '晓甄',
            gender: 'female',
            description: '女声·端庄'
        },
        { value: 'zh-CN-YunfengNeural', label: '云枫', gender: 'male', description: '男声·磁性' },
        { value: 'zh-CN-YunhaoNeural', label: '云皓', gender: 'male', description: '男声·豪迈' },
        { value: 'zh-CN-YunxiaNeural', label: '云夏', gender: 'male', description: '男声·热情' },
        { value: 'zh-CN-YunyeNeural', label: '云野', gender: 'male', description: '男声·野性' },
        { value: 'zh-CN-YunzeNeural', label: '云泽', gender: 'male', description: '男声·深沉' }
    ]
}

/**
 * 获取语速选项列表
 */
export function getSpeedOptions(): SpeedOption[] {
    return [
        { value: 0.5, label: '很慢', emoji: '🐌' },
        { value: 0.75, label: '慢速', emoji: '🚶' },
        { value: 1.0, label: '正常', emoji: '⚡' },
        { value: 1.25, label: '快速', emoji: '🏃' },
        { value: 1.5, label: '很快', emoji: '🚀' },
        { value: 2.0, label: '极速', emoji: '💨' }
    ]
}

/**
 * 获取音调选项列表
 */
export function getPitchOptions(): PitchOption[] {
    return [
        { value: -50, label: '很低沉', emoji: '📉' },
        { value: -25, label: '低沉', emoji: '📊' },
        { value: 0, label: '标准', emoji: '🎵' },
        { value: 25, label: '高亢', emoji: '📈' },
        { value: 50, label: '很高亢', emoji: '🎶' }
    ]
}

/**
 * 获取风格选项列表
 */
export function getStyleOptions(): StyleOption[] {
    return [
        { value: 'general', label: '通用风格', emoji: '🎭' },
        { value: 'assistant', label: '智能助手', emoji: '🤖' },
        { value: 'chat', label: '聊天对话', emoji: '💬' },
        { value: 'customerservice', label: '客服专业', emoji: '📞' },
        { value: 'newscast', label: '新闻播报', emoji: '📺' },
        { value: 'affectionate', label: '亲切温暖', emoji: '💕' },
        { value: 'calm', label: '平静舒缓', emoji: '😌' },
        { value: 'cheerful', label: '愉快欢乐', emoji: '😊' },
        { value: 'gentle', label: '温和柔美', emoji: '🌸' },
        { value: 'lyrical', label: '抒情诗意', emoji: '🎼' },
        { value: 'serious', label: '严肃正式', emoji: '🎯' }
    ]
}

/**
 * Edge TTS 选项数据
 */
export const edgeTTSOptions = {
    voices: getVoiceOptions(),
    speeds: getSpeedOptions(),
    pitches: getPitchOptions(),
    styles: getStyleOptions()
}

export default edgeTTSOptions
