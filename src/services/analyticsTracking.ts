export type AnalyticsPageId = 'home' | 'lol_mythic_shop' | 'lol_prestige_chroma_hub'

export interface AnalyticsEvent {
    eventId: string
    clientId: 'breadj_web'
    pageId: AnalyticsPageId
    instanceId: string
}

interface AnalyticsRoute {
    name: unknown
    meta: { analyticsPage?: unknown }
}

interface AnalyticsRouter {
    // Callback parameter names are required by Vue Router's afterEach signature.
    // eslint-disable-next-line no-unused-vars
    afterEach(hook: (to: AnalyticsRoute, from: AnalyticsRoute, failure?: unknown) => void): unknown
}

interface AnalyticsTrackingDependencies {
    getStorage(): Pick<Storage, 'getItem' | 'setItem'>
    createId(): string
    // eslint-disable-next-line no-unused-vars
    send(event: AnalyticsEvent): void
}

const INSTANCE_ID_KEY = 'breadj/analytics/instance-id'
const pageIds = new Set<AnalyticsPageId>(['home', 'lol_mythic_shop', 'lol_prestige_chroma_hub'])
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export function installAnalyticsTracking(
    router: AnalyticsRouter,
    dependencies: AnalyticsTrackingDependencies
) {
    const getInstanceId = () => {
        try {
            const storage = dependencies.getStorage()
            const existing = storage.getItem(INSTANCE_ID_KEY)
            if (existing && uuidPattern.test(existing)) return existing

            const instanceId = dependencies.createId()
            storage.setItem(INSTANCE_ID_KEY, instanceId)
            return instanceId
        } catch {
            return undefined
        }
    }

    router.afterEach((to, from, failure) => {
        if (
            failure ||
            to.name === from.name ||
            !pageIds.has(to.meta.analyticsPage as AnalyticsPageId)
        )
            return

        const instanceId = getInstanceId()
        if (!instanceId) return

        try {
            dependencies.send({
                eventId: dependencies.createId(),
                clientId: 'breadj_web',
                pageId: to.meta.analyticsPage as AnalyticsPageId,
                instanceId
            })
        } catch {
            // Analytics collection must never interrupt route navigation.
        }
    })
}
