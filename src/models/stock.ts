export type PriceDirection = 'up' | 'down' | 'unchanged';

export interface StockTick {
  readonly symbol: string;
  readonly price: number;
  readonly previousPrice: number;
  readonly change: number;
  readonly changePercent: number;
  readonly volume: number;
  readonly bid: number;
  readonly ask: number;
  readonly high: number;
  readonly low: number;
  readonly timestamp: number;
  readonly direction: PriceDirection;
}

export interface StockUpdate {
  readonly symbol: string;
  readonly tick: StockTick;
}

export interface StockSeed {
  readonly symbol: string;
  readonly basePrice: number;
  readonly volatility: number; // 0-1, how much the price can swing
}
