import { createClient, SupabaseClient } from "@supabase/supabase-js";

const MAX_RETRIES = 3;
const BASE_DELAY_MS = 500;

async function fetchWithRetry(
  url: RequestInfo | URL,
  init?: RequestInit,
): Promise<Response> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      return await fetch(url, init);
    } catch (err) {
      lastError = err;
      if (attempt < MAX_RETRIES) {
        await new Promise((r) => setTimeout(r, BASE_DELAY_MS * 2 ** attempt));
      }
    }
  }
  throw lastError;
}

/**
 * Admin Supabase client using the service_role key.
 * Bypasses RLS — use only in server-side code (tRPC routers, API routes).
 *
 * Note: The Database generic is intentionally omitted to avoid `never` types
 * on relation joins (our manual types don't define Relationships yet).
 * Regenerate types with `npm run db:types` after schema changes for full safety.
 * 
 * 改为懒加载（Lazy Initialization），避免构建时因环境变量缺失而崩溃。
 */
let adminClient: SupabaseClient | null = null;

export function getSupabaseAdmin() {
   // ===== 调试日志开始 =====
  console.log('=== Supabase Admin Client Debug ===');
  console.log('1. SUPABASE_URL exists?', !!process.env.SUPABASE_URL);
  console.log('2. SUPABASE_SERVICE_ROLE_KEY exists?', !!process.env.SUPABASE_SERVICE_ROLE_KEY);
  console.log('3. SUPABASE_URL value (first 20 chars):', process.env.SUPABASE_URL?.slice(0, 20) || 'undefined');
  console.log('4. NODE_ENV:', process.env.NODE_ENV);
  console.log('5. VERCEL_ENV:', process.env.VERCEL_ENV || 'not in Vercel');
  // ===== 调试日志结束 =====
  if (!adminClient) {
    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !key) {
      throw new Error(
        "Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY environment variables"
      );
    }
    adminClient = createClient(url, key, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
      global: {
        fetch: fetchWithRetry,
      },
    });
  }
  return adminClient;
}

// 为了向后兼容，保留一个 deprecated 导出（但不再在顶层实例化）
// 建议新代码使用 getSupabaseAdmin()
export const supabaseAdmin = new Proxy({} as SupabaseClient, {
  get(_, prop) {
    const client = getSupabaseAdmin();
    const value = (client as any)[prop];
    if (typeof value === "function") {
      return value.bind(client);
    }
    return value;
  },
});