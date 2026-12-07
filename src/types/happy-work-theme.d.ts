declare module '@antdv-next/happy-work-theme' {
    import type { ComputedRef, DefineComponent, InjectionKey } from 'vue'
    import type { GlobalToken } from 'antdv-next'

    export const HAPPY_MODE_KEY: InjectionKey<() => boolean>
    export function useHappyMode(): () => boolean

    export interface HappyProviderProps {
        enabled?: boolean
    }

    export type HappyWaveEffect = (
        target: HTMLElement,
        info: {
            className: string
            token: GlobalToken
            component?: string
            event: MouseEvent
            hashId: string
        }
    ) => void

    export const HappyProvider: DefineComponent<HappyProviderProps> & {
        new (): {
            $slots: {
                default?: (props: {
                    wave: { showEffect: HappyWaveEffect } | undefined
                }) => any
            }
            showEffect: HappyWaveEffect
            wave: ComputedRef<{ showEffect: HappyWaveEffect } | undefined>
        }
    }
}
