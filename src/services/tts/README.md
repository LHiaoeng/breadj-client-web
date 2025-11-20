# TTS 服务模块

## 简介

TTS（Text-to-Speech）服务模块为项目提供统一的文本转语音功能接口。通过抽象不同服务提供商的实现细节，提供一致的 API 供业务层调用。

## 特性

-   多服务提供商支持
-   统一接口调用
-   可配置参数
-   自动重试机制
-   易于扩展新服务

## 支持的服务提供商

1. **GBASE** - 默认服务
2. **DUI** - 百度 DUI 语音服务
3. **Edge TTS** - 微软 Edge TTS 服务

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
await globalTtsService.play({ text: '你好，世界！' }, TTSServiceProviderValues.EDGE)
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

TTS 服务的相关配置存储在系统 Store 中，可以通过设置面板进行修改：

-   `ttsServiceProvider`: 当前选择的服务提供商
-   `ttsEdgeBaseUrl`: Edge TTS 服务的基础 URL
-   `ttsEdgeConfig`: Edge TTS 服务的具体配置

### Edge TTS 配置

Edge TTS 服务支持以下配置项：

-   `voice`: 语音类型
-   `speed`: 语速 (0.5-2.0)
-   `pitch`: 音调 (-50-50)
-   `volume`: 音量 (0-100)
-   `style`: 语音风格

## 添加新的 TTS 服务

要添加一个新的 TTS 服务，需要执行以下步骤：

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
    } // 添加新服务
}
```

### 2. 创建服务目录和实现文件

创建一个新的服务目录，例如 `newService`，并在其中创建实现文件：

```
src/services/tts/newService/
├── index.ts          // 服务主文件
├── types.ts          // 类型定义（可选）
└── options.ts        // 选项数据（可选）
```

示例 `newService/index.ts`：

```typescript
import { registerTTSProvider, TTSServiceProviderValues } from '../types'

// 注册服务提供者
registerTTSProvider(TTSServiceProviderValues.NEW_SERVICE, 'New Service')

// 实现服务类
export class NewTtsService {
    async synthesize(text: string, config?: any) {
        // 实现语音合成逻辑
        // ...

        return {
            audioBlob: new Blob(),
            audioUrl: 'audio-url',
            audioElement: new Audio()
        }
    }
    
    async play(text: string, config?: any) {
        const result = await this.synthesize(text, config)
        await result.audioElement.play()
    }
}

// 创建并导出单例实例
export const newTtsService = new NewTtsService()
export default newTtsService
```

### 3. 在主入口文件中导出服务

在 [index.ts](file:///F:/webProject/breadj-client-web/src/services/tts/index.ts) 文件中导出新服务：

```typescript
export * from './gbase'
export * from './dui'
export * from './edge'
// 添加新服务导出
export * from './newService'
```

### 4. 在 GlobalTTSService 类中添加处理逻辑

在 [index.ts](file:///F:/webProject/breadj-client-web/src/services/tts/index.ts) 文件的 `GlobalTTSService` 类中添加对应的服务处理逻辑：

```typescript
class GlobalTTSService {
    // ... 其他代码

    private newService = new NewTtsService()

    async synthesize(
        options: GlobalTTSOptions,
        provider: string | null = null
    ): Promise<TTSResult> {
        // ... 其他代码

        switch (actualProvider) {
            // ... 其他case

            case TTSServiceProviderValues.NEW_SERVICE: {
                // 处理新服务
                return this.newService.synthesize(options.text, {
                    // 传递配置参数
                })
            }

            // ... 其他case
        }
    }
}
```

完成以上步骤后，新服务将自动出现在服务选择列表中，无需手动更新 UI 组件。

## 配置默认服务

可以通过修改 [types.ts](file:///F:/webProject/breadj-client-web/src/services/tts/types.ts) 文件中的 `DEFAULT_TTS_PROVIDER` 常量来更改默认服务：

```typescript
// 将默认服务更改为新服务
export const DEFAULT_TTS_PROVIDER = TTSServiceProviderValues.NEW_SERVICE
```

## 配置 Edge TTS 服务地址

Edge TTS 服务的基础 URL 现在从系统 store 中获取，用户可以在设置面板中配置。

## API 参考

### globalTtsService.synthesize(options, provider)

生成语音但不播放

**参数:**

-   `options`: TTS 选项
    -   `text`: 要转换的文本
    -   `lang`: 语言代码（默认: 'zh'）
-   `provider`: TTS 服务提供者（默认: GBASE）

**返回:**
Promise<TTSResult> 对象包含:

-   `audioBlob`: 音频 Blob 对象
-   `audioUrl`: 音频 URL
-   `audioElement`: HTMLAudioElement 对象

### globalTtsService.play(options, provider)

生成并播放语音

**参数:**

-   `options`: TTS 选项
-   `provider`: TTS 服务提供者

### globalTtsService.download(options, filename, provider)

生成并下载语音

**参数:**

-   `options`: TTS 选项
-   `filename`: 下载文件名
-   `provider`: TTS 服务提供者

### globalTtsService.retry(fn, retryOptions)

手动重试方法

**参数:**

-   `fn`: 要执行和重试的函数
-   `retryOptions`: 重试选项
    -   `maxRetries`: 最大重试次数（默认: 3）
    -   `delay`: 初始延迟毫秒数（默认: 1000）

**返回:**
传递函数的返回结果