import { getCloudflareContext } from "@opennextjs/cloudflare";

export async function getDB() {
  try {
    const { env } = await getCloudflareContext() as any;
    if (!env || !env.DB) {
      // In some builds/contexts or if local binding hasn't loaded fully yet, try process.env
      return (process.env as any).DB;
    }
    return env.DB;
  } catch {
    // Edge case fallback
    return (process.env as any).DB;
  }
}
