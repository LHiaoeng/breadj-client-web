import assert from 'node:assert/strict'
import { test } from 'node:test'

const { installAnalyticsTracking } = await import(
    new URL('./analyticsTracking.ts', import.meta.url)
)

const uuid = (suffix) => `00000000-0000-4000-8000-${String(suffix).padStart(12, '0')}`

function fixture(storage) {
    let hook = () => undefined
    let nextId = 1
    const events = []
    installAnalyticsTracking(
        {
            afterEach: (callback) => {
                hook = callback
            }
        },
        {
            getStorage: () => storage,
            createId: () => {
                const id = uuid(nextId)
                nextId += 1
                return id
            },
            send: (event) => events.push(event)
        }
    )
    return { hook: (...args) => hook(...args), events }
}

test('successful transitions into registered pages send one event per page entry', () => {
    const values = new Map()
    const storage = {
        getItem: (key) => values.get(key) ?? null,
        setItem: (key, value) => values.set(key, value)
    }
    const { hook, events } = fixture(storage)

    hook({ name: 'Home', meta: { analyticsPage: 'home' } }, { name: undefined, meta: {} })
    hook(
        { name: 'Home', meta: { analyticsPage: 'home' } },
        { name: 'Home', meta: { analyticsPage: 'home' } }
    )
    hook(
        { name: 'LolMythicShop', meta: { analyticsPage: 'lol_mythic_shop' } },
        { name: 'Home', meta: {} }
    )
    hook({ name: 'Unknown', meta: {} }, { name: 'LolMythicShop', meta: {} })
    hook({ name: 'Home', meta: { analyticsPage: 'home' } }, { name: 'Unknown', meta: {} })
    hook(
        { name: 'LolPrestigeChromaHub', meta: { analyticsPage: 'lol_prestige_chroma_hub' } },
        { name: 'Unknown', meta: {} },
        new Error('navigation failed')
    )

    assert.deepEqual(events, [
        {
            eventId: uuid(2),
            clientId: 'breadj_web',
            pageId: 'home',
            instanceId: uuid(1)
        },
        {
            eventId: uuid(3),
            clientId: 'breadj_web',
            pageId: 'lol_mythic_shop',
            instanceId: uuid(1)
        },
        {
            eventId: uuid(4),
            clientId: 'breadj_web',
            pageId: 'home',
            instanceId: uuid(1)
        }
    ])
})

test('unavailable browser storage does not block navigation or send an unidentifiable visit', () => {
    const storage = {
        getItem: () => {
            throw new Error('storage unavailable')
        },
        setItem: () => {
            throw new Error('storage unavailable')
        }
    }
    const { hook, events } = fixture(storage)

    assert.doesNotThrow(() =>
        hook({ name: 'Home', meta: { analyticsPage: 'home' } }, { name: undefined, meta: {} })
    )
    assert.equal(events.length, 0)
})

test('collector exceptions do not interrupt a completed route transition', () => {
    let hook = () => undefined
    const values = new Map()
    installAnalyticsTracking(
        {
            afterEach: (callback) => {
                hook = callback
            }
        },
        {
            getStorage: () => ({
                getItem: (key) => values.get(key) ?? null,
                setItem: (key, value) => values.set(key, value)
            }),
            createId: () => uuid(1),
            send: () => {
                throw new Error('collector unavailable')
            }
        }
    )

    assert.doesNotThrow(() =>
        hook({ name: 'Home', meta: { analyticsPage: 'home' } }, { name: undefined, meta: {} })
    )
})
