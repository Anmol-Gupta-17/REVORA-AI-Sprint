import { ExpiryCalculation } from '../types/marketplace.types';

/**
 * Computes the dynamic expiry score and urgency level from raw dates.
 *
 * Rules:
 * score = days_left / shelf_life_days
 * score > 0.5  -> green (#10b981)
 * 0.2 - 0.5    -> amber (#f59e0b)
 * < 0.2        -> red (#ef4444)
 *
 * Never stored; computed purely at runtime.
 */
export function calculateExpiryScore(expiryDateStr: string, shelfLifeDays: number): ExpiryCalculation {
  if (!expiryDateStr || !shelfLifeDays || shelfLifeDays <= 0) {
    return {
      daysLeft: 0,
      shelfLifeDays: shelfLifeDays || 1,
      score: 0,
      urgency: 'critical',
      colorHex: '#ef4444',
      badgeLabel: 'Expired',
      percentageText: '0%',
    };
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const expiry = new Date(expiryDateStr);
  expiry.setHours(0, 0, 0, 0);

  const diffTime = expiry.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  const daysLeft = Math.max(0, diffDays);

  const rawScore = daysLeft / shelfLifeDays;
  // Normalized score between 0 and 1 for display percentage
  const clampedScore = Math.max(0, Math.min(1, rawScore));

  let urgency: 'critical' | 'amber' | 'green' = 'critical';
  let colorHex = '#ef4444'; // red
  let badgeLabel = 'Critical Urgency';

  if (rawScore > 0.5) {
    urgency = 'green';
    colorHex = '#10b981'; // emerald green
    badgeLabel = 'Healthy Buffer';
  } else if (rawScore >= 0.2) {
    urgency = 'amber';
    colorHex = '#f59e0b'; // amber
    badgeLabel = 'Expiring Soon';
  } else {
    urgency = 'critical';
    colorHex = '#ef4444'; // urgent red
    badgeLabel = daysLeft === 0 ? 'Expiring Today' : 'Critical Clearance';
  }

  return {
    daysLeft,
    shelfLifeDays,
    score: rawScore,
    urgency,
    colorHex,
    badgeLabel,
    percentageText: `${Math.round(clampedScore * 100)}%`,
  };
}

/**
 * Formats currency in INR (₹)
 */
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}
