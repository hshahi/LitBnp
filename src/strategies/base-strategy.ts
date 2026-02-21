import type { StockTick, StockUpdate } from '../models/stock.js';

export type RenderCallback = (updates: Map<string, StockTick>) => void;

export abstract class BaseStrategy {
  abstract readonly name: string;

  protected onRender: RenderCallback | null = null;

  public renderCount = 0;

  setRenderCallback(callback: RenderCallback): void {
    this.onRender = callback;
  }

  abstract process(updates: StockUpdate[]): void;

  reset(): void {
    this.renderCount = 0;
  }

  abstract destroy(): void;

  protected emitRender(updates: Map<string, StockTick>): void {
    if (this.onRender && updates.size > 0) {
      this.renderCount++;
      this.onRender(updates);
    }
  }
}
