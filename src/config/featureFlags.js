// Feature flags — Payments & live AI are disabled right now.
// Keep `isPremium` on levels and `<PremiumGate />` ready so monetization & Claude AI can be flipped on cleanly.
export const FEATURE_FLAGS = {
  PAYMENTS_ENABLED: false,
  AI_ENABLED: false,
  SHOW_PREMIUM_VAULT_TEASER: false,
  UNLIMITED_HEARTS_PREMIUM: false,
}

export function isLevelPlayableByPaywall(level) {
  if (!FEATURE_FLAGS.PAYMENTS_ENABLED) return true
  return !level.isPremium
}
