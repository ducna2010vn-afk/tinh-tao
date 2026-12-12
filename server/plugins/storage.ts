import upstash from 'unstorage/drivers/upstash'

export default defineNitroPlugin(() => {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN
  if (!url || !token) return
  const storage = useStorage()
  void storage.unmount('data', false)
  storage.mount('data', upstash({ url, token, scanCount: 1000 }))
})
