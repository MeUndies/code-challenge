export function formatPrice(amount: string, currencyCode: string = 'USD'): string {
  const numericAmount = parseFloat(amount);

  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currencyCode,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(numericAmount);
}

export function formatPriceRange(
  minAmount: string,
  maxAmount: string,
  currencyCode: string = 'USD'
): string {
  const minPrice = parseFloat(minAmount);
  const maxPrice = parseFloat(maxAmount);

  if (minPrice === maxPrice) {
    return formatPrice(minAmount, currencyCode);
  }

  return `${formatPrice(minAmount, currencyCode)} - ${formatPrice(maxAmount, currencyCode)}`;
}