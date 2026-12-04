import { FEATURE_FLAGS } from '../config/featureFlags'
import { Lock } from 'lucide-react'

/**
 * <PremiumGate />
 * Renders `children` directly when `PAYMENTS_ENABLED` is false (free beta) or `isPremium` is false.
 * When `PAYMENTS_ENABLED` is flipped to true later, blocks `isPremium` content unless `userHasPro` is true.
 */
export default function PremiumGate({
  isPremium = false,
  userHasPro = false,
  title = 'Pro Content Locked',
  children,
}) {
  if (!FEATURE_FLAGS.PAYMENTS_ENABLED || !isPremium || userHasPro) {
    return children
  }

  return (
    <div className="rounded-2xl bg-[#1E293B]/70 border-2 border-dashed border-[#F59E0B]/50 p-4 text-center space-y-1.5">
      <Lock className="w-5 h-5 text-[#F59E0B] mx-auto" />
      <p className="text-xs font-extrabold text-[#FBBF24]">{title}</p>
      <p className="text-[11px] text-[#94A3B8]">Available with SellGym Pro.</p>
    </div>
  )
}
