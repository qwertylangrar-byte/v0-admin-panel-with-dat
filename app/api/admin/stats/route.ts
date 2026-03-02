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
      revenueData,
      registrationsByDay,
      recentUsers,
      topBalance,
      keysUsedToday,
      totalRevenue,
    ] = await Promise.all([
      sql`SELECT COUNT(*) AS count FROM users`,
      sql`SELECT COUNT(*) AS count FROM users WHERE subscription_type IS NOT NULL AND subscription_expires_at > NOW()`,
      sql`SELECT COUNT(*) AS count FROM users WHERE partnership_type IS NOT NULL AND partnership_expires_at > NOW()`,
      sql`SELECT COUNT(*) AS count FROM activation_keys WHERE is_used = FALSE`,
      sql`SELECT action, details, created_at FROM activity_log ORDER BY created_at DESC LIMIT 20`,
      sql`
        SELECT pp.name, pp.price, pp.category,
               COUNT(u.id) AS user_count
        FROM plan_prices pp
        LEFT JOIN users u ON u.subscription_type = pp.plan_id
          AND u.subscription_expires_at > NOW()
        GROUP BY pp.id, pp.name, pp.price, pp.category
        ORDER BY pp.category, pp.price ASC
      `,
      sql`
        SELECT DATE(created_at) AS day, COUNT(*) AS count
        FROM users
        WHERE created_at > NOW() - INTERVAL '14 days'
        GROUP BY DATE(created_at)
        ORDER BY day ASC
      `,
      sql`SELECT id, username, email, created_at, subscription_type FROM users ORDER BY created_at DESC LIMIT 5`,
      sql`SELECT id, username, balance FROM users WHERE balance > 0 ORDER BY balance DESC LIMIT 5`,
      sql`SELECT COUNT(*) AS count FROM activation_keys WHERE is_used = TRUE AND used_at > NOW() - INTERVAL '24 hours'`,
      sql`
        SELECT COALESCE(SUM(pp.price), 0) AS total
        FROM users u
        JOIN plan_prices pp ON pp.plan_id = u.subscription_type
        WHERE u.subscription_type IS NOT NULL
          AND u.subscription_expires_at > NOW()
      `,
    ])

    return NextResponse.json({
      totalUsers: Number(usersResult[0].count),
      activeSubscriptions: Number(activeSubsResult[0].count),
      activePartners: Number(activePartnersResult[0].count),
      unusedKeys: Number(unusedKeysResult[0].count),
      recentActivity: activityResult,
      revenueByPlan: revenueData,
      registrationsByDay,
      recentUsers,
      topBalance,
      keysUsedToday: Number(keysUsedToday[0].count),
      totalRevenue: Number(totalRevenue[0].total),
    })
  } catch {
    return NextResponse.json({ error: 'Failed to fetch stats' }, { status: 500 })
  }
}
