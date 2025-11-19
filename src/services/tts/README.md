# TTS 服务模块

## 简介

TTS（Text-to-Speech）服务模块为项目提供统一的文本转语音功能接口。通过抽象不同服务提供商的实现细节，提供一致的API供业务层调用。

## 特性

- 多服务提供商支持
- 统一接口调用
- 可配置参数
- 自动重试机制
- 易于扩展新服务

## 支持的服务提供商

1. **GBASE** - 默认服务
2. **DUI** - 百度DUI语音服务
3. **Edge TTS** - 微软Edge TTS服务

## 使用方法

### 基础用法

```typescript
import { globalTtsService } from '@/services/tts'

// 播放文本
await globalTtsService.play({ text: '你好，世界！' })

// 下载音频
await globalTtsService.download({ text: '你好，世界！' }, 'hello.wav')
```

### 指定服务提供商

```typescript
import { globalTtsService, TTSServiceProviderValues } from '@/services/tts'

// 使用Edge TTS服务
await globalTtsService.play(
    { text: '你好，世界！' },
    TTSServiceProviderValues.EDGE
)
```

### 高级配置

```typescript
import { globalTtsService } from '@/services/tts'

// 使用配置参数
await globalTtsService.play({
    text: '你好，世界！',
    lang: 'zh',
    voiceId: 'zh-CN-YunxiNeural',
    speed: 1.2,
    volume: 80
})
```

## 配置说明

### 系统配置

TTS服务的相关配置存储在系统Store中，可以通过设置面板进行修改：

- `ttsServiceProvider`: 当前选择的服务提供商
- `ttsEdgeBaseUrl`: Edge TTS服务的基础URL
- `ttsEdgeConfig`: Edge TTS服务的具体配置

### Edge TTS配置

Edge TTS服务支持以下配置项：

- `voice`: 语音类型
- `speed`: 语速 (0.5-2.0)
- `pitch`: 音调 (-50-50)
- `volume`: 音量 (0-100)
- `style`: 语音风格

## 添加新的TTS服务

要添加一个新的TTS服务，需要执行以下步骤：

### 1. 在配置对象中添加新的服务提供者

在 [types.ts](file:///F:/webProject/breadj-client-web/src/services/tts/types.ts) 文件中，将新的服务添加到 [TTSServiceProviders](file:///F:/webProject/breadj-client-web/src/services/tts/types.ts#L52-L64) 对象中：

```typescript
export const TTSServiceProviders = {
    GBASE: {
        value: 'gbase',
        label: 'GBASE'
    },
    DUI: {
        value: 'dui',
        label: 'DUI'
    },
    EDGE: {
        value: 'edge',
        label: 'EdgeTTS'
    },
    NEW_SERVICE: {
        value: 'new-service',
        label: 'New Service'
    }  // 添加新服务
}
```

### 2. 创建服务实现文件

创建一个新的服务实现文件，例如 `newService.ts`，并实现相应的功能：

```typescript
// newService.ts
import axios from 'axios'
import { registerTTSProvider, TTSServiceProviders } from './types'

// 注册服务提供者
registerTTSProvider(TTSServiceProviders.NEW_SERVICE.value, 'New Service')

// 实现服务类
class NewTtsService {
    async synthesize(text: string, config?: any): Promise<HTMLAudioElement> {
        // 实现语音合成逻辑
        // ...
    }
}

// 导出实例
export const newTtsService = new NewTtsService()
```

### 3. 在主入口文件中导出服务

在 [index.ts](file:///F:/webProject/breadj-client-web/src/services/tts/index.ts) 文件中导入并导出新服务：

```typescript
import { newTtsService } from './newService'

export { newTtsService } from './newService'
```

### 4. 在GlobalTTSService类中添加处理逻辑

在 [index.ts](file:///F:/webProject/breadj-client-web/src/services/tts/index.ts) 文件的 `GlobalTTSService` 类中添加对应的服务处理逻辑：

```typescript
class GlobalTTSService {
    // ... 其他代码

    private newService = newTtsService

    async synthesize(
        options: GlobalTTSOptions,
        provider: string | null = null
    ): Promise<TTSResult> {
        // ... 其他代码

        switch (actualProvider) {
            // ... 其他case

            case TTSServiceProviderValues.NEW_SERVICE: {
                // 处理新服务
                return this.synthesizeWithNewService(options.text, {
                    // 传递配置参数
                })
            }

            // ... 其他case
        }
    }

    // 添加新服务的处理方法
    async synthesizeWithNewService(text: string, config?: any): Promise<TTSResult> {
        const audioElement = await this.newService.synthesize(text, config)
        const audioUrl = audioElement.src

        return {
            audioBlob: new Blob(),
            audioUrl,
            audioElement
        }
    }
}
```

完成以上步骤后，新服务将自动出现在服务选择列表中，无需手动更新UI组件。

## 配置默认服务

可以通过修改 [types.ts](file:///F:/webProject/breadj-client-web/src/services/tts/types.ts) 文件中的 `DEFAULT_TTS_PROVIDER` 常量来更改默认服务：

```typescript
// 将默认服务更改为新服务
export const DEFAULT_TTS_PROVIDER = TTSServiceProviderValues.NEW_SERVICE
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