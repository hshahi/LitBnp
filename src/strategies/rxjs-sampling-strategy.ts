import { Subject, Subscription } from 'rxjs';
import { bufferTime, filter, map } from 'rxjs/operators';
import type { StockTick, StockUpdate } from '../models/stock.js';
import { BaseStrategy } from './base-strategy.js';

export class RxjsSamplingStrategy extends BaseStrategy {
  readonly name = 'RxJS Sampling (bufferTime)';

  private readonly input$ = new Subject<StockUpdate>();
  private subscription: Subscription | null = null;
  private static readonly SAMPLE_MS = 16;

  constructor() {
    super();
    this.startPipeline();
  }

  process(updates: StockUpdate[]): void {
    for (const update of updates) {
      this.input$.next(update);
    }
  }

  reset(): void {
    super.reset();
    this.stopPipeline();
    this.startPipeline();
  }

  destroy(): void {
    this.stopPipeline();
    this.input$.complete();
  }

  private startPipeline(): void {
    this.subscription = this.input$.pipe(
      bufferTime(RxjsSamplingStrategy.SAMPLE_MS),
      filter(batch => batch.length > 0),
      map(batch => {
        const latest = new Map<string, StockTick>();
        for (const update of batch) {
          latest.set(update.symbol, update.tick);
        }
        return latest;
      }),
    ).subscribe(snapshot => {
      this.emitRender(snapshot);
    });
  }

  private stopPipeline(): void {
    if (this.subscription) {
      this.subscription.unsubscribe();
      this.subscription = null;
    }
  }
}
