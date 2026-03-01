import { NextResponse } from 'next/server'
import { getAdminSession } from '@/lib/admin-auth'
import { sql } from '@/lib/db'

export async function GET() {
  const admin = await getAdminSession()
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const [
      usersResult,
      activeSubsResult,
      activePartnersResult,
      unusedKeysResult,
      activityResult,
    ] = await Promise.all([
      sql`SELECT COUNT(*) AS count FROM users`,
      sql`SELECT COUNT(*) AS count FROM users WHERE subscription_type IS NOT NULL AND subscription_expires_at > NOW()`,
      sql`SELECT COUNT(*) AS count FROM users WHERE partnership_type IS NOT NULL AND partnership_expires_at > NOW()`,
      sql`SELECT COUNT(*) AS count FROM activation_keys WHERE is_used = FALSE`,
      sql`SELECT action, details, created_at FROM activity_log ORDER BY created_at DESC LIMIT 20`,
    ])

    // Revenue by plan (use plan_prices table)
    const revenueData = await sql`
      SELECT pp.name, pp.price, pp.category,
             COUNT(u.id) AS user_count
      FROM plan_prices pp
      LEFT JOIN users u ON u.subscription_type = pp.plan_id
        AND u.subscription_expires_at > NOW()
      GROUP BY pp.id, pp.name, pp.price, pp.category
      ORDER BY pp.category, pp.price ASC
    `

    return NextResponse.json({
      totalUsers: Number(usersResult[0].count),
      activeSubscriptions: Number(activeSubsResult[0].count),
      activePartners: Number(activePartnersResult[0].count),
      unusedKeys: Number(unusedKeysResult[0].count),
      recentActivity: activityResult,
      revenueByPlan: revenueData,
    })
  } catch {
    return NextResponse.json({ error: 'Failed to fetch stats' }, { status: 500 })
  }
}
