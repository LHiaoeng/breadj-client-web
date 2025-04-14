import request from '@/utils/request'
import { Wallpaper } from '@/store/modules/BackgroundStore'

export interface WallpaperPageRequest {
    id?: number
    page?: number
    size?: number
    title?: string
    type?: number
    source?: number
    status?: number
    launchTimeStart?: string
    launchTimeEnd?: string
    typeList?: number[]
    sourceList?: string
}

export interface WallpaperPageResponse {
    records?: Wallpaper[]
    total?: number
}
export async function getWallpaperPage(req: WallpaperPageRequest): Promise<any> {
    return request.get('/wallpaper/page', req)
}

export async function getRandomWallpaper(req: WallpaperPageRequest): Promise<any> {
    return request.get('/wallpaper/getRandomWallpaper', req)
}

export async function incrementUsage(wallpaperId: number) {
    return request.patch(`/wallpaper/incrementUsage/${wallpaperId}`)
}

export async function getNextWallpaper(req: WallpaperPageRequest): Promise<any> {
    return request.get('/wallpaper/getNextWallpaper', req)
}

export async function getPreviousWallpaper(req: WallpaperPageRequest): Promise<any> {
    return request.get('/wallpaper/getPreviousWallpaper', req)
}
