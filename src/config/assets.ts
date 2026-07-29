export type AssetDefinition = {
  symbol: string;
  name: string;
};

export const INITIAL_ASSETS: AssetDefinition[] = [
  { symbol: "AAPL", name: "Apple Inc." },
  { symbol: "MSFT", name: "Microsoft Corporation" },
  { symbol: "NVDA", name: "NVIDIA Corporation" },
  { symbol: "AMZN", name: "Amazon.com, Inc." },
  { symbol: "META", name: "Meta Platforms, Inc." },
  { symbol: "GOOGL", name: "Alphabet Inc. Class A" },
  { symbol: "AVGO", name: "Broadcom Inc." },
  { symbol: "TSLA", name: "Tesla, Inc." },
  { symbol: "COST", name: "Costco Wholesale Corporation" },
  { symbol: "NFLX", name: "Netflix, Inc." },
  { symbol: "AMD", name: "Advanced Micro Devices, Inc." },
  { symbol: "ADBE", name: "Adobe Inc." },
  { symbol: "QCOM", name: "QUALCOMM Incorporated" },
  { symbol: "CSCO", name: "Cisco Systems, Inc." },
  { symbol: "INTC", name: "Intel Corporation" },
];

export const MINIMUM_SELECTION = 15;
