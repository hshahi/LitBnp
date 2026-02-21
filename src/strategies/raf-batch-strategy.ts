import type { StockTick, StockUpdate } from '../models/stock.js';
import { BaseStrategy } from './base-strategy.js';

export class RafBatchStrategy extends BaseStrategy {
  readonly name = 'RAF Batch (Frame-aligned)';

  private pending: Map<string, StockTick> = new Map();

  private rafId: number | null = null;

  private running = false;

  constructor() {
    super();
    this.startLoop();
  }

  process(updates: StockUpdate[]): void {
    for (const update of updates) {
      this.pending.set(update.symbol, update.tick);
    }
  }

  private startLoop(): void {
    this.running = true;

    const tick = (): void => {
      if (!this.running) return;

      if (this.pending.size > 0) {
        // Create a snapshot and clear the accumulator
        const snapshot = new Map(this.pending);
        this.pending.clear();
        this.emitRender(snapshot);
      }

      // Schedule the next frame
      this.rafId = requestAnimationFrame(tick);
    };

    // Start the loop
    this.rafId = requestAnimationFrame(tick);
  }

  reset(): void {
    super.reset();
    this.pending.clear();
  }

  destroy(): void {
    this.running = false;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.pending.clear();
  }
}
