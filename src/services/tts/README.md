# 全局TTS服务

该目录包含全局的TTS（文本转语音）服务，整合了多个TTS提供商，提供统一的接口和增强功能。

## 功能特性

1. **统一接口** - 通过一个API访问多个TTS服务
2. **异常处理** - 内置统一的异常处理机制
3. **音频播放** - 支持直接播放生成的音频
4. **音频下载** - 支持将生成的音频保存到本地
5. **手动重试机制** - 提供手动重试方法，支持指数退避
6. **可配置默认服务** - 可以设置默认使用的TTS服务
7. **选项数据接口** - 提供各种TTS选项的标准化数据接口

## 使用方法

### 基本使用

```typescript
import { globalTtsService, TTSServiceProvider } from './index'

// 生成语音（使用默认服务）
const result = await globalTtsService.synthesize({
  text: '你好，世界！',
  lang: 'zh'
})

// 指定使用DUI服务生成语音
const duiResult = await globalTtsService.synthesize({
  text: '你好，世界！'
}, TTSServiceProvider.DUI)

// 指定使用Edge服务生成语音
const edgeResult = await globalTtsService.synthesize({
  text: '你好，世界！',
  voiceId: 'zh-CN-XiaoxiaoNeural'
}, TTSServiceProvider.EDGE)

// 播放音频（使用默认服务）
await globalTtsService.play({
  text: '你好，世界！',
  lang: 'zh'
})

// 下载音频（使用默认服务）
await globalTtsService.download({
  text: '你好，世界！',
  lang: 'zh'
}, 'hello.wav')
```

### 使用手动重试机制

```typescript
// 使用手动重试播放音频
try {
  await globalTtsService.play({
    text: '你好，世界！',
    lang: 'zh'
  })
} catch (error) {
  // 手动重试播放
  await globalTtsService.retry(async () => {
    await globalTtsService.play({
      text: '你好，世界！',
      lang: 'zh'
    })
  }, {
    maxRetries: 5,
    delay: 1000
  })
}

// 重试生成语音
const result = await globalTtsService.retry(async () => {
  return await globalTtsService.synthesize({
    text: '你好，世界！',
    lang: 'zh'
  })
}, {
  maxRetries: 3,
  delay: 1000
})
```

### 使用特定服务

```typescript
import { TTSServiceProvider } from './types'

// 使用DUI服务
const result = await globalTtsService.synthesizeWithDui('你好，世界！', {
  voiceId: 'qiumum_0gushi',
  speed: 1.2
})

// 使用Edge服务
const edgeResult = await globalTtsService.synthesizeWithEdge('你好，世界！', {
  voice: 'zh-CN-XiaoxiaoNeural',
  speed: 1.0,
  pitch: 0,
  volume: 100
})

// 或者通过synthesize方法指定服务提供者
const result2 = await globalTtsService.synthesize({
  text: '你好，世界！'
}, TTSServiceProvider.DUI)
```

### 获取Edge TTS选项数据

```typescript
import { edgeTTSOptions } from './index'

// 获取所有选项数据
const { voices, speeds, pitches, styles } = edgeTTSOptions

// 或者通过服务实例获取
import { edgeTtsService } from './edgeTTS'
const voiceOptions = edgeTtsService.getVoiceOptions()
const speedOptions = edgeTtsService.getSpeedOptions()
const pitchOptions = edgeTtsService.getPitchOptions()
const styleOptions = edgeTtsService.getStyleOptions()
```

## 配置默认服务

可以通过修改 [types.ts](file:///F:/webProject/breadj-client-web/src/services/tts/types.ts) 文件中的 `DEFAULT_TTS_PROVIDER` 常量来更改默认服务：

```typescript
// 将默认服务更改为DUI
export const DEFAULT_TTS_PROVIDER = TTSServiceProvider.DUI
```

## 配置Edge TTS服务地址

可以通过调用以下方法来配置Edge TTS服务的基础URL：

```typescript
import { edgeTtsService } from './edgeTTS'

// 设置自定义基础URL
edgeTtsService.setBaseUrl('https://your-custom-domain.workers.dev')
```

## API参考

### globalTtsService.synthesize(options, provider)

生成语音但不播放

**参数:**
- `options`: TTS选项
  - `text`: 要转换的文本
  - `lang`: 语言代码（默认: 'zh'）
- `provider`: TTS服务提供者（默认: GBASE）

**返回:**
Promise<TTSResult> 对象包含:
- `audioBlob`: 音频Blob对象
- `audioUrl`: 音频URL
- `audioElement`: HTMLAudioElement对象

### globalTtsService.play(options, provider)

生成并播放语音

**参数:**
- `options`: TTS选项
- `provider`: TTS服务提供者

### globalTtsService.download(options, filename, provider)

生成并下载语音

**参数:**
- `options`: TTS选项
- `filename`: 下载文件名
- `provider`: TTS服务提供者

### globalTtsService.synthesizeWithDui(text, config)

使用DUI服务生成语音

**参数:**
- `text`: 要转换的文本
- `config`: DUI配置选项

### globalTtsService.synthesizeWithEdge(text, config)

使用Edge服务生成语音

**参数:**
- `text`: 要转换的文本
- `config`: Edge配置选项

### edgeTtsService.getVoiceOptions()

获取Edge TTS语音选项列表

**返回:**
VoiceOption[] 数组

### edgeTtsService.getSpeedOptions()

获取Edge TTS语速选项列表

**返回:**
SpeedOption[] 数组

### edgeTtsService.getPitchOptions()

获取Edge TTS音调选项列表

**返回:**
PitchOption[] 数组

### edgeTtsService.getStyleOptions()

获取Edge TTS风格选项列表

**返回:**
StyleOption[] 数组

### globalTtsService.retry(fn, retryOptions)

手动重试方法

**参数:**
- `fn`: 要执行和重试的函数
- `retryOptions`: 重试选项
  - `maxRetries`: 最大重试次数（默认: 3）
  - `delay`: 初始延迟毫秒数（默认: 1000）

**返回:**
传递函数的返回结果