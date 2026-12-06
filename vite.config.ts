import { defineConfig, loadEnv, PluginOption } from 'vite'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'node:path'
import viteCompression from 'vite-plugin-compression'
import Components from 'unplugin-vue-components/vite'
import { AntdvNextResolver } from '@antdv-next/auto-import-resolver'
import { visualizer } from 'rollup-plugin-visualizer'

// https://vitejs.dev/config/
export default defineConfig(({ mode, command }) => {
    // 等同 import.meta.env
    // eslint-disable-next-line no-unused-vars
    const env = loadEnv(mode, process.cwd())
    const envDir = resolve(__dirname, 'env')
    const appEnv = loadEnv(mode, envDir)
    const reviewMode = appEnv.VITE_REVIEW_MODE === 'true'
    const blogTitle = '光影背景网'
    const homeTitle = reviewMode ? blogTitle : `${appEnv.VITE_APP_TITLE} - ${appEnv.VITE_APP_SLOGAN}`
    const homeDescription = reviewMode
        ? '光影背景网，记录桌面壁纸、屏幕背景和日常搭配心得。'
        : '光影导航，英雄联盟玩家自己的导航站。收集了英雄联盟所有的皮肤高清原画和动态壁纸。背景图也可设置英雄联盟手游，金铲铲之战、必应、Windows聚焦、王者荣耀,原神、阴阳师、哆啦A梦等壁纸'
    const homeLoadingText = reviewMode ? blogTitle : appEnv.VITE_APP_SLOGAN
    const serverAddress = 'http://127.0.0.1:9527'

    let plugins: (PluginOption | PluginOption[])[] = [
        vue(),
        {
            name: 'home-mode-metadata',
            transformIndexHtml(html) {
                return html
                    .replace('%HOME_TITLE%', () => homeTitle)
                    .replace('%HOME_DESCRIPTION%', () => homeDescription)
                    .replace('%HOME_LOADING_TEXT%', () => homeLoadingText)
            }
        },
        visualizer({ open: true }),
        Components({
            resolvers: [AntdvNextResolver()]
        })
    ]

    // 打包时的配置
    if (command === 'build') {
        plugins = plugins.concat([
            viteCompression({
                // 生成压缩包gz
                verbose: true,
                disable: false,
                threshold: 10240,
                algorithm: 'gzip',
                ext: '.gz'
            })
        ])
    }
    return {
        base: env.VITE_PUBLIC_PATH,
        envDir,
        plugins,
        resolve: {
            alias: {
                '@': resolve(__dirname, 'src')
            }
        },
        css: {
            // css预处理器
            preprocessorOptions: {
                scss: {
                    additionalData: `@use "@/styles/global.scss" as *;`
                }
            },
            postcss: {
                plugins: [
                    // 解决打包时报warning: "@charset" must be the first rule in the file
                    {
                        postcssPlugin: 'internal:charset-removal',
                        AtRule: {
                            charset: (atRule) => {
                                if (atRule.name === 'charset') {
                                    atRule.remove()
                                }
                            }
                        }
                    }
                ]
            }
        },
        // 开发服务器配置
        server: {
            host: '0.0.0.0',
            port: 9528,
            // 请求代理
            proxy: {
                '/rest': {
                    // target: 'http://localhost:9527',
                    target: 'https://www.breadj.com',
                    changeOrigin: true
                    // secure: false
                    // rewrite: (path) => path.replace(/^\/api/, '')
                },
                '/proxy/gtimg': {
                    target: 'https://game.gtimg.cn',
                    changeOrigin: true,
                    rewrite: (path) => path.replace(/^\/proxy\/gtimg/, '')
                },
                '^/api': {
                    target: serverAddress,
                    changeOrigin: true,
                    ws: true,
                    rewrite: (path) => {
                        return path.replace(/^\/api/, '')
                    }
                }
            }
        },
        build: {
            assetsInlineLimit: 4096, // 小于此阈值的导入或引用资源将内联为 base64 编码，以避免额外的 http 请求
            emptyOutDir: true, // Vite 会在构建时清空该目录
            // 禁用 gzip 压缩大小报告，以提升构建性能
            brotliSize: false,
            // 更新默认浏览器目标到 Vite 8 的标准
            target: 'baseline-widely-available',
            /** 配置打包问 js,css,img 分别在不同文件夹 start */
            assetsDir: 'static/img/',
            rollupOptions: {
                output: {
                    chunkFileNames: 'static/js/[name]-[hash].js',
                    entryFileNames: 'static/js/[name]-[hash].js',
                    assetFileNames: 'static/[ext]/[name]-[hash].[ext]',
                    manualChunks: (id: string) => {
                        if (id.includes('node_modules')) {
                            return id.toString().split('node_modules/')[1].split('/')[0].toString() // 拆分多个 vendors
                        }
                        return 'vendor'
                    }
                }
            }
            /** 配置打包问 js,css,img 分别在不同文件夹 end */
        }
    }
})
