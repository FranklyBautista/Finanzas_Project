export function logarithmicReturns(prices: number[][]): number[][] {
  if (prices.length < 2) return [];
  return prices.slice(1).map((row, rowIndex) =>
    row.map((price, assetIndex) => {
      const previous = prices[rowIndex]?.[assetIndex] ?? 0;
      if (!(price > 0) || !(previous > 0))
        throw new Error("Los precios deben ser positivos.");
      return Math.log(price / previous);
    }),
  );
}
