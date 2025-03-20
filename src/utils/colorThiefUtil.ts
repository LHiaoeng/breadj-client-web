import ColorThief from 'colorthief'

const rgbToHex = (r, g, b) =>
    `#${[r, g, b]
        .map((x) => {
            const hex = x.toString(16)
            return hex.length === 1 ? `0${hex}` : hex
        })
        .join('')}`

const getImgColorPalette = async (imageURL: string): Promise<Set<string>> => {
    return new Promise((resolve, reject) => {
        const colorThief = new ColorThief()
        const img = new Image()
        img.crossOrigin = 'Anonymous'

        const addColorToSet = (color: [number, number, number] | null, colorSet: Set<string>) => {
            if (color && Array.isArray(color) && color.length === 3) {
                colorSet.add(rgbToHex(...color))
            }
        }

        img.addEventListener('load', () => {
            const colorSet = new Set<string>()
            try {
                const dominantColor = colorThief.getColor(img)
                addColorToSet(dominantColor, colorSet)

                const palette = colorThief.getPalette(img)
                if (Array.isArray(palette)) {
                    palette.forEach((color) => addColorToSet(color, colorSet))
                }
                resolve(colorSet)
            } catch (error) {
                reject(error)
            }
        })

        img.addEventListener('error', (err) => {
            reject(new Error(`图片加载失败: ${err.message}`))
        })

        img.src = `https://img02.sogoucdn.com/v2/thumb/retype_exclude_gif/ext/auto/q/95/crop/xy/ai/t/0/?appid=122&url=${encodeURIComponent(
            imageURL
        )}`
    })
}

export { rgbToHex, getImgColorPalette }
