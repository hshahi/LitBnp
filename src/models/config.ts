import type { StockUpdate } from './stock.js';

export type RenderStrategy = 'circular' | 'raf-batch' | 'rxjs-sampling';

export interface StrategyInfo {
  readonly id: RenderStrategy;
  readonly name: string;
  readonly description: string;
  readonly industryTerm: string;
}

export const STRATEGIES: readonly StrategyInfo[] = [
  {
    id: 'circular',
    name: 'Circular Buffer',
    description: 'Fixed-size ring buffer per symbol — O(1) write, zero GC pressure',
    industryTerm: 'Ring Buffer / Sliding Window',
  },
  {
    id: 'raf-batch',
    name: 'RAF Batch',
    description: 'Collect updates between frames, flush in requestAnimationFrame',
    industryTerm: 'Frame-aligned Rendering / VSync Batching',
  },
  {
    id: 'rxjs-sampling',
    name: 'RxJS Sampling',
    description: 'Pure RxJS pipeline — bufferTime(16ms) + per-symbol dedup',
    industryTerm: 'Reactive Streams / RxJS bufferTime',
  },
] as const;

export const STOCK_COUNT_OPTIONS = [10, 50, 100, 200, 500] as const;
export type StockCount = (typeof STOCK_COUNT_OPTIONS)[number];

export interface AppConfig {
  dataRate: number;
  stockCount: StockCount;
  strategy: RenderStrategy;
  isRunning: boolean;
}

export const DEFAULT_CONFIG: Readonly<AppConfig> = {
  dataRate: 100,
  stockCount: 50,
  strategy: 'raf-batch',
  isRunning: false,
};

// Worker Message Protocol 

export type WorkerCommand =
  | { type: 'init'; stockCount: number; rate: number }
  | { type: 'set-rate'; rate: number }
  | { type: 'set-stock-count'; stockCount: number }
  | { type: 'pause' }
  | { type: 'resume' };

export type WorkerMessage =
  | { type: 'tick'; updates: StockUpdate[] }
  | { type: 'ready'; symbols: string[] };

