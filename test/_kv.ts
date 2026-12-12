import { createStorage } from 'unstorage'
import upstash from 'unstorage/drivers/upstash'
import { startMock } from '../scripts/bench/mock-upstash.mjs'

export async function kvSetup(globals: Record<string, unknown> = {}) {
  const mock = await startMock(0, 0)
  const url = `http://127.0.0.1:${mock.port}`
  process.env.KV_REST_API_URL = url
  process.env.KV_REST_API_TOKEN = 'x'
  const storage = createStorage({ driver: upstash({ url, token: 'x', scanCount: 1000 }) })
  Object.assign(globalThis, {
    useStorage: () => storage,
    useRuntimeConfig: () => ({}),
    createError: (o: any) => Object.assign(new Error(o.message), o),
    ...globals,
  })
  return { mock, storage }
}
