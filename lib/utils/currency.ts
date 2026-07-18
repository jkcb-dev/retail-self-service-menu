const CURRENCY_SYMBOLS: Record<string, string> = {
  MXN: "$",
  USD: "$",
  EUR: "€",
  GBP: "£",
};

export function formatCurrency(amount: number, currencyCode: string): string {
  const rounded = amount.toFixed(2);
  const symbol = CURRENCY_SYMBOLS[currencyCode];
  return symbol ? `${symbol}${rounded}` : `${currencyCode} ${rounded}`;
}
