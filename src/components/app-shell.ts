import { LitElement, html, css } from 'lit';
import { customElement, state } from 'lit/decorators.js';
import { Subscription } from 'rxjs';
import type { StockTick } from '../models/stock.js';
import {
  DEFAULT_CONFIG,
  type AppConfig,
  type RenderStrategy,
  type StockCount,
} from '../models/config.js';
import { DataStreamService } from '../services/data-stream-service.js';
import { StrategyEngine } from '../services/strategy-engine.js';
import { DestroyController } from '../controllers/destroy-controller.js';
import { themeStyles } from '../styles/shared-styles.js';
import type { RateChangeEvent, StrategyChangeEvent, StockCountChangeEvent } from './control-panel.js';


import './control-panel.js';
import './stock-ticker-table.js';

@customElement('app-shell')
export class AppShell extends LitElement {

  private dataStream = new DataStreamService();
  private strategyEngine = new StrategyEngine();
  private destroyCtrl = new DestroyController(this);
  private tickSub: Subscription | null = null;


  @state()
  private config: AppConfig = { ...DEFAULT_CONFIG };

  @state()
  private stocks: Map<string, StockTick> = new Map();


  static styles = [
    themeStyles,
    css`
      :host {
        display: block;
        max-width: 1200px;
        margin: 0 auto;
        padding: 16px;
        min-height: 100vh;
      }

      /* Header */
      .header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 16px;
        padding-bottom: 12px;
        border-bottom: 1px solid var(--color-border);
      }

      .title {
        font-family: var(--font-sans);
        font-size: 1.3rem;
        font-weight: 700;
        color: var(--color-text-bright);
        display: flex;
        align-items: center;
        gap: 8px;
      }

      .title .logo {
        font-size: 1.5rem;
      }

      .title .subtitle {
        font-size: 0.75rem;
        font-weight: 400;
        color: var(--color-text-muted);
        margin-left: 8px;
      }

      /* Layout */
      .main-content {
        display: flex;
        flex-direction: column;
        gap: 0;
      }
    `,
  ];


  connectedCallback(): void {
    super.connectedCallback();

    this.strategyEngine.setRenderCallback((updates: Map<string, StockTick>) => {
      const newStocks = new Map(this.stocks);
      for (const [symbol, tick] of updates) {
        newStocks.set(symbol, tick);
      }
      this.stocks = newStocks;
    });

    this.strategyEngine.setStrategy(this.config.strategy);
    this.setAttribute('loaded', '');
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.stopStream();
    this.strategyEngine.destroy();
    this.dataStream.dispose();
  }

  private startStream(): void {
    this.tickSub = this.dataStream.tick$.pipe(
      this.destroyCtrl.takeUntilDestroyed(),
    ).subscribe((updates) => {
      this.strategyEngine.process(updates);
    });

    this.dataStream.start(this.config.stockCount, this.config.dataRate);
    this.config = { ...this.config, isRunning: true };
  }

  private stopStream(): void {
    this.dataStream.pause();
    if (this.tickSub) {
      this.tickSub.unsubscribe();
      this.tickSub = null;
    }
    this.config = { ...this.config, isRunning: false };
  }

  private resetStream(): void {
    this.stopStream();
    this.dataStream.terminate();
    this.dataStream.resetStats();
    this.strategyEngine.reset();
    this.stocks = new Map();
    this.config = { ...DEFAULT_CONFIG };
    this.strategyEngine.setStrategy(this.config.strategy);
  }

  private handleRateChange(e: CustomEvent<RateChangeEvent>): void {
    const { rate } = e.detail;
    this.config = { ...this.config, dataRate: rate };
    if (this.config.isRunning) {
      this.dataStream.setRate(rate);
    }
  }

  private handleStrategyChange(e: CustomEvent<StrategyChangeEvent>): void {
    const { strategy } = e.detail;
    this.config = { ...this.config, strategy };
    this.strategyEngine.setStrategy(strategy);
  }

  private handleStockCountChange(e: CustomEvent<StockCountChangeEvent>): void {
    const { count } = e.detail;
    this.config = { ...this.config, stockCount: count };
    if (this.config.isRunning) {
      this.stocks = new Map();
      this.dataStream.setStockCount(count);
    }
  }

  private handleStart(): void {
    if (!this.config.isRunning) {
      this.startStream();
    }
  }

  private handlePause(): void {
    if (this.config.isRunning) {
      this.stopStream();
    }
  }

  private handleReset(): void {
    this.resetStream();
  }

  render() {
    return html`
      <div class="header">
        <div class="title">
          <span class="logo">📈</span>
          LitBnp
          <span class="subtitle">Stock Ticker Performance Demo</span>
        </div>
      </div>

      <div class="main-content">
        <!-- Control Panel: slider, radio buttons, stock count, actions -->
        <control-panel
          .dataRate=${this.config.dataRate}
          .strategy=${this.config.strategy}
          .stockCount=${this.config.stockCount}
          .isRunning=${this.config.isRunning}
          @rate-change=${this.handleRateChange}
          @strategy-change=${this.handleStrategyChange}
          @stock-count-change=${this.handleStockCountChange}
          @stream-start=${this.handleStart}
          @stream-pause=${this.handlePause}
          @stream-reset=${this.handleReset}
        ></control-panel>

        <!-- Stock Ticker Table -->
        <stock-ticker-table
          .stocks=${this.stocks}
        ></stock-ticker-table>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'app-shell': AppShell;
  }
}
