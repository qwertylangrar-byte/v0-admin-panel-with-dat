import { getPlans, buildPriceMap } from '@/lib/plans'
import PaymentClient from './payment-client'

export const dynamic = 'force-dynamic'

export default async function PaymentPage() {
  const plans = await getPlans()
  const initialPrices = buildPriceMap(plans)
  return <PaymentClient initialPrices={initialPrices} />
}
