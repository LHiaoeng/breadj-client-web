export {}

declare global {
    interface Window {
        baiduSug: (data: any) => void
        bingSug: (data: any) => void
        googleSug: (data: any) => void
    }
}
