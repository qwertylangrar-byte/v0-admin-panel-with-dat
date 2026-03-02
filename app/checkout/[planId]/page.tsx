import { getPlans, buildPriceMap } from '@/lib/plans'
import CheckoutClient from './checkout-client'

export default async function CheckoutPage() {
  const plans = await getPlans()
  const initialPrices = buildPriceMap(plans)
  return <CheckoutClient initialPrices={initialPrices} />
}
