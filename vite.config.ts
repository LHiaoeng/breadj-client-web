import { defineConfig, loadEnv, PluginOption } from 'vite'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'node:path'
import viteCompression from 'vite-plugin-compression'
import Components from 'unplugin-vue-components/vite'
import { AntDesignVueResolver } from 'unplugin-vue-components/resolvers'
import { visualizer } from 'rollup-plugin-visualizer'

// https://vitejs.dev/config/
export default defineConfig(({ mode, command }) => {
    // 等同 import.meta.env
    // eslint-disable-next-line no-unused-vars
    const env = loadEnv(mode, process.cwd())
    const serverAddress = 'http://127.0.0.1:8080'

    let plugins: (PluginOption | PluginOption[])[] = [
        vue(),
        visualizer({ open: true }),
        Components({
            resolvers: [
                AntDesignVueResolver({
                    importStyle: false // css in js
                })
            ]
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
        envDir: resolve(__dirname, 'env'),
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
                    // target: 'http://localhost:8080',
                    target: 'https://www.breadj.com',
                    changeOrigin: true
                    // secure: false
                    // rewrite: (path) => path.replace(/^\/api/, '')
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
