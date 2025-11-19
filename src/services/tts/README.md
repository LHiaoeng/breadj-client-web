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

``typescript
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

``typescript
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

``typescript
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

## 添加新的TTS服务

要添加一个新的TTS服务，需要执行以下步骤：

### 1. 在枚举中添加新的服务提供者

在 [types.ts](file:///F:/webProject/breadj-client-web/src/services/tts/types.ts) 文件中，将新的服务添加到 [TTSServiceProviderEnum](file:///F:/webProject/breadj-client-web/src/services/tts/types.ts#L51-L55) 枚举中：

```typescript
export enum TTSServiceProviderEnum {
    GBASE = 'gbase',
    DUI = 'dui',
    EDGE = 'edge',
    NEW_SERVICE = 'new-service'  // 添加新服务
}
```

### 2. 创建服务实现文件

创建一个新的服务实现文件，例如 `newService.ts`，并实现相应的功能：

```
// newService.ts
import axios from 'axios'
import { registerTTSProvider, TTSServiceProviderEnum } from './types'

// 注册服务提供者
registerTTSProvider(TTSServiceProviderEnum.NEW_SERVICE, 'New Service')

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

```
import { newTtsService } from './newService'

export { newTtsService } from './newService'
```

### 4. 在GlobalTTSService中添加处理逻辑

在 [index.ts](file:///F:/webProject/breadj-client-web/src/services/tts/index.ts) 的 [GlobalTTSService](file:///F:/webProject/breadj-client-web/src/services/tts/index.ts#L23-L234) 类中添加新服务的处理逻辑：

```
class GlobalTTSService {
    
    private newService = newTtsService
    
    async synthesize(
        options: GlobalTTSOptions,
        provider: TTSServiceProviderEnum | null = null
    ): Promise<TTSResult> {
        // 如果没有指定provider，则使用系统配置的provider
        const actualProvider = provider || GlobalTTSService.getCurrentProvider()

        // 根据指定的服务提供者选择对应的服务
        switch (actualProvider) {
            // ... existing cases ...
            
            case TTSServiceProviderEnum.NEW_SERVICE: {
                // 实现新服务的处理逻辑
                const audioElement = await this.newService.synthesize(options.text, {
                    // 传递配置参数
                });
                
                const audioUrl = audioElement.src;
                
                return {
                    audioBlob: new Blob(),
                    audioUrl,
                    audioElement
                };
            }
            
            // ... existing cases ...
        }
    }
}
```

完成以上步骤后，新服务将自动出现在服务选择列表中，无需手动更新UI组件。

## 配置默认服务

可以通过修改 [types.ts](file:///F:/webProject/breadj-client-web/src/services/tts/types.ts) 文件中的 `DEFAULT_TTS_PROVIDER` 常量来更改默认服务：

```
// 将默认服务更改为新服务
export const DEFAULT_TTS_PROVIDER = TTSServiceProviderEnum.NEW_SERVICE
```

## 配置Edge TTS服务地址

可以通过调用以下方法来配置Edge TTS服务的基础URL：

```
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