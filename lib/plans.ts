import { unstable_noStore as noStore } from 'next/cache'
import { sql } from '@/lib/db'

export interface PlanPrice {
  id: number
  plan_id: string
  name: string
  description: string
  price: number
  duration_days: number
  category: string
  is_active: boolean
}

/** Fetch all active plan prices from the DB (server-side only). Always fresh, no caching. */
export async function getPlans(): Promise<PlanPrice[]> {
  noStore()
  try {
    const rows = await sql`
      SELECT id, plan_id, name, description, price, duration_days, category, is_active
      FROM plan_prices
      WHERE is_active = TRUE
      ORDER BY category, price ASC
    `
    return rows as PlanPrice[]
  } catch {
    return []
  }
}

/** Convert a plans array into a plan_id → price lookup map. */
export function buildPriceMap(plans: PlanPrice[]): Record<string, number> {
  const map: Record<string, number> = {}
  for (const p of plans) map[p.plan_id] = Number(p.price)
  return map
}
