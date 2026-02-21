import type { StockTick, StockUpdate } from '../models/stock.js';
import type { RenderStrategy } from '../models/config.js';
import type { RenderCallback } from '../strategies/base-strategy.js';
import { BaseStrategy } from '../strategies/base-strategy.js';
import { CircularBufferStrategy } from '../strategies/circular-buffer-strategy.js';
import { RafBatchStrategy } from '../strategies/raf-batch-strategy.js';
import { RxjsSamplingStrategy } from '../strategies/rxjs-sampling-strategy.js';

export class StrategyEngine {

  private activeStrategy:    BaseStrategy | null = null;
  private currentStrategyId: RenderStrategy | null = null;
  private renderCallback:    RenderCallback | null = null;

  setRenderCallback(callback: RenderCallback): void {
    this.renderCallback = callback;
    if (this.activeStrategy) {
      this.activeStrategy.setRenderCallback(callback);
    }
  }

  private createStrategy(id: RenderStrategy): BaseStrategy {
    switch (id) {
      case 'circular':
        return new CircularBufferStrategy();
      case 'raf-batch':
        return new RafBatchStrategy();
      case 'rxjs-sampling':
        return new RxjsSamplingStrategy();
      default:
        throw new Error(`Unknown strategy: ${id}`);
    }
  }

  setStrategy(id: RenderStrategy): void {
    if (this.currentStrategyId === id && this.activeStrategy) {
      return; // Already using this strategy
    }

    // Destroy the old strategy
    if (this.activeStrategy) {
      this.activeStrategy.destroy();
    }

    // Create and wire the new strategy
    this.activeStrategy = this.createStrategy(id);
    this.currentStrategyId = id;

    if (this.renderCallback) {
      this.activeStrategy.setRenderCallback(this.renderCallback);
    }

    console.log(`[StrategyEngine] Switched to: ${this.activeStrategy.name}`);
  }

  process(updates: StockUpdate[]): void {
    if (this.activeStrategy) {
      this.activeStrategy.process(updates);
    }
  }

  get renderCount(): number {
    return this.activeStrategy?.renderCount ?? 0;
  }

  get currentStrategy(): RenderStrategy | null {
    return this.currentStrategyId;
  }

  reset(): void {
    if (this.activeStrategy) {
      this.activeStrategy.reset();
    }
  }

  destroy(): void {
    if (this.activeStrategy) {
      this.activeStrategy.destroy();
      this.activeStrategy = null;
    }
    this.currentStrategyId = null;
  }
}
