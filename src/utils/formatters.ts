/**
 * Utility helpers for Indian Rupee (₹) currency formatting
 * and chart data normalization.
 */

export function parsePriceToRupees(priceInput?: string | number): number {
  if (typeof priceInput === 'number') {
    return priceInput > 0 ? priceInput : 499;
  }
  if (!priceInput || typeof priceInput !== 'string') {
    return 499;
  }

  // Remove currency signs, commas, letters
  const cleaned = priceInput.replace(/[₹$,a-zA-Z/ ]/g, '').trim();
  const num = parseFloat(cleaned);

  if (isNaN(num) || num <= 0) {
    return 499;
  }

  // If user entered a typical dollar amount like 10, 29, 49, 99, convert to realistic rupee equivalent or keep as is if > 100
  if (priceInput.includes('$')) {
    if (num < 100) {
      return Math.round((num * 85) / 50) * 50; // Convert to reasonable ₹ amount
    }
  }

  return num;
}

export function formatRupee(amount: number | string): string {
  if (typeof amount === 'string') {
    if (amount.startsWith('₹')) return amount;
    // Replace dollar sign if present
    if (amount.includes('$')) {
      const parsed = parsePriceToRupees(amount);
      return `₹${parsed.toLocaleString('en-IN')}`;
    }
    const num = parseFloat(amount.replace(/[^0-9.]/g, ''));
    if (!isNaN(num)) {
      return `₹${num.toLocaleString('en-IN')}`;
    }
    return `₹${amount}`;
  }

  return `₹${amount.toLocaleString('en-IN')}`;
}

export function generatePricingTiers(priceInput?: string | number) {
  const target = parsePriceToRupees(priceInput);
  const budget = Math.max(99, Math.round((target * 0.6) / 50) * 50);
  const premium = Math.max(target + 200, Math.round((target * 1.8) / 50) * 50);

  return [
    {
      tier: 'Budget / Entry Tier',
      price: `₹${budget.toLocaleString('en-IN')}`,
      rawPrice: budget,
      volume: 42,
      note: 'Accessible entry volume'
    },
    {
      tier: 'Your Target Price',
      price: `₹${target.toLocaleString('en-IN')}`,
      rawPrice: target,
      volume: 86,
      note: 'Highest conversion sweet spot'
    },
    {
      tier: 'Premium / Pro Tier',
      price: `₹${premium.toLocaleString('en-IN')}`,
      rawPrice: premium,
      volume: 34,
      note: 'High gross-margin tier'
    }
  ];
}
