import type { StockTick, StockUpdate } from '../models/stock.js';
import { BaseStrategy } from './base-strategy.js';

// Number of ticks to store per symbol in the ring buffer
const BUFFER_CAPACITY = 64;

// Flush interval in milliseconds (~60Hz)
const FLUSH_INTERVAL_MS = 16;

class RingBuffer {
  private readonly buffer: (StockTick | null)[];
  private head = 0;
  private count = 0;
  private readonly capacity: number;
  public dirty = false;

  constructor(capacity: number = BUFFER_CAPACITY) {
    this.capacity = capacity;
    // Pre-allocate the array with null slots
    this.buffer = new Array<StockTick | null>(capacity).fill(null);
  }

  write(tick: StockTick): void {
    this.buffer[this.head] = tick;
    this.head = (this.head + 1) % this.capacity;
    if (this.count < this.capacity) this.count++;
    this.dirty = true;
  }

  latest(): StockTick | null {
    if (this.count === 0) return null;
    // Head points to the NEXT write position, so latest is at head - 1
    const idx = (this.head - 1 + this.capacity) % this.capacity;
    return this.buffer[idx];
  }

  markClean(): void {
    this.dirty = false;
  }

  get size(): number {
    return this.count;
  }
}

export class CircularBufferStrategy extends BaseStrategy {
  readonly name = 'Circular Buffer (Ring Buffer)';

  private buffers: Map<string, RingBuffer> = new Map();

  private timerId: ReturnType<typeof setInterval> | null = null;

  constructor() {
    super();
    this.startFlushing();
  }

  process(updates: StockUpdate[]): void {
    for (const update of updates) {
      let buffer = this.buffers.get(update.symbol);
      if (!buffer) {
        // First time seeing this symbol — allocate the ring buffer
        buffer = new RingBuffer(BUFFER_CAPACITY);
        this.buffers.set(update.symbol, buffer);
      }
      buffer.write(update.tick);
    }
  }

  private startFlushing(): void {
    this.timerId = setInterval(() => {
      const snapshot = new Map<string, StockTick>();

      for (const [symbol, buffer] of this.buffers) {
        if (buffer.dirty) {
          const latest = buffer.latest();
          if (latest) {
            snapshot.set(symbol, latest);
          }
          buffer.markClean();
        }
      }

      if (snapshot.size > 0) {
        this.emitRender(snapshot);
      }
    }, FLUSH_INTERVAL_MS);
  }

  reset(): void {
    super.reset();
    this.buffers.clear();
  }

  destroy(): void {
    if (this.timerId !== null) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
    this.buffers.clear();
  }
}
