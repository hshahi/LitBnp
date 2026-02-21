import { LitElement, html, css } from 'lit';
import { customElement, property, query } from 'lit/decorators.js';
import { live } from 'lit/directives/live.js';
import { classMap } from 'lit/directives/class-map.js';
import type { RenderStrategy } from '../models/config.js';
import { STRATEGIES, STOCK_COUNT_OPTIONS, type StockCount } from '../models/config.js';
import { themeStyles, buttonStyles } from '../styles/shared-styles.js';

// ─── Custom Event Types ────────────────────────────────────────────────

export interface RateChangeEvent {
  rate: number;
}

export interface StrategyChangeEvent {
  strategy: RenderStrategy;
}

export interface StockCountChangeEvent {
  count: StockCount;
}

@customElement('control-panel')
export class ControlPanel extends LitElement {
  @property({ type: Number })
  dataRate = 100;

  @property({ type: String })
  strategy: RenderStrategy = 'raf-batch';

  @property({ type: Number })
  stockCount: StockCount = 50;

  @property({ type: Boolean })
  isRunning = false;

  @query('#rate-slider')
  private rateSlider!: HTMLInputElement;

  static styles = [
    themeStyles,
    buttonStyles,
    css`
      :host {
        display: block;
        padding: 16px;
        background: var(--color-surface);
        border: 1px solid var(--color-border);
        border-radius: var(--radius);
        margin-bottom: 12px;
      }

      .panel-title {
        font-family: var(--font-sans);
        font-size: 0.75rem;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.08em;
        color: var(--color-text-muted);
        margin-bottom: 14px;
      }

      .control-row {
        display: flex;
        align-items: center;
        gap: 12px;
        margin-bottom: 12px;
        flex-wrap: wrap;
      }

      .control-row:last-child {
        margin-bottom: 0;
      }

      label {
        font-family: var(--font-sans);
        font-size: 0.8rem;
        color: var(--color-text-muted);
        min-width: 80px;
        flex-shrink: 0;
      }

      /* Slider */
      .slider-container {
        display: flex;
        align-items: center;
        gap: 10px;
        flex: 1;
      }

      input[type="range"] {
        flex: 1;
        height: 4px;
        -webkit-appearance: none;
        appearance: none;
        background: var(--color-border);
        border-radius: 2px;
        outline: none;
        cursor: pointer;
      }

      input[type="range"]::-webkit-slider-thumb {
        -webkit-appearance: none;
        appearance: none;
        width: 16px;
        height: 16px;
        border-radius: 50%;
        background: var(--color-accent);
        cursor: pointer;
        border: 2px solid var(--color-bg);
        box-shadow: 0 0 4px rgba(41, 98, 255, 0.3);
      }

      input[type="range"]::-moz-range-thumb {
        width: 16px;
        height: 16px;
        border-radius: 50%;
        background: var(--color-accent);
        cursor: pointer;
        border: 2px solid var(--color-bg);
      }

      .rate-value {
        font-family: var(--font-mono);
        font-size: 0.85rem;
        color: var(--color-accent);
        min-width: 100px;
        text-align: right;
        font-weight: 600;
      }

      /* Radio buttons */
      .strategy-group {
        display: flex;
        gap: 6px;
        flex-wrap: wrap;
      }

      .strategy-option {
        display: flex;
        align-items: center;
        gap: 6px;
        padding: 5px 12px;
        border: 1px solid var(--color-border);
        border-radius: var(--radius);
        cursor: pointer;
        transition: all var(--transition);
        user-select: none;
      }

      .strategy-option:hover {
        border-color: var(--color-accent);
        background: rgba(41, 98, 255, 0.05);
      }

      .strategy-option.selected {
        border-color: var(--color-accent);
        background: rgba(41, 98, 255, 0.15);
        color: var(--color-accent);
      }

      .strategy-option input[type="radio"] {
        accent-color: var(--color-accent);
        margin: 0;
      }

      .strategy-label {
        font-family: var(--font-sans);
        font-size: 0.78rem;
        font-weight: 500;
      }

      .strategy-term {
        font-family: var(--font-sans);
        font-size: 0.65rem;
        color: var(--color-text-muted);
        display: block;
      }

      /* Stock count buttons */
      .count-group {
        display: flex;
        gap: 4px;
      }

      /* Action buttons */
      .actions {
        display: flex;
        gap: 8px;
      }

      .btn-start {
        background: var(--color-up);
        border-color: var(--color-up);
        color: white;
      }

      .btn-start:hover {
        background: #1e8e82;
      }

      .btn-pause {
        background: #ff9800;
        border-color: #ff9800;
        color: white;
      }

      .btn-pause:hover {
        background: #e68a00;
      }

      .btn-reset {
        background: var(--color-down);
        border-color: var(--color-down);
        color: white;
      }

      .btn-reset:hover {
        background: #d32f2f;
      }
    `,
  ];

  private sliderToRate(sliderValue: number): number {
    const minLog = Math.log10(1);
    const maxLog = Math.log10(10000);
    const log = minLog + (sliderValue / 100) * (maxLog - minLog);
    return Math.round(Math.pow(10, log));
  }

  private rateToSlider(rate: number): number {
    const minLog = Math.log10(1);
    const maxLog = Math.log10(10000);
    const log = Math.log10(Math.max(1, rate));
    return Math.round(((log - minLog) / (maxLog - minLog)) * 100);
  }

  private formatRate(rate: number): string {
    if (rate >= 1000) return `${(rate / 1000).toFixed(1)}K/sec`;
    return `${rate}/sec`;
  }

  // Event Handlers

  private handleRateChange(e: Event): void {
    const slider = e.target as HTMLInputElement;
    const rate = this.sliderToRate(Number(slider.value));
    this.dispatchEvent(new CustomEvent<RateChangeEvent>('rate-change', {
      detail: { rate },
      bubbles: true,
      composed: true,
    }));
  }

  private handleStrategyChange(strategyId: RenderStrategy): void {
    this.dispatchEvent(new CustomEvent<StrategyChangeEvent>('strategy-change', {
      detail: { strategy: strategyId },
      bubbles: true,
      composed: true,
    }));
  }

  private handleStockCountChange(count: StockCount): void {
    this.dispatchEvent(new CustomEvent<StockCountChangeEvent>('stock-count-change', {
      detail: { count },
      bubbles: true,
      composed: true,
    }));
  }

  private handleStart(): void {
    this.dispatchEvent(new CustomEvent('stream-start', {
      bubbles: true,
      composed: true,
    }));
  }

  private handlePause(): void {
    this.dispatchEvent(new CustomEvent('stream-pause', {
      bubbles: true,
      composed: true,
    }));
  }

  private handleReset(): void {
    this.dispatchEvent(new CustomEvent('stream-reset', {
      bubbles: true,
      composed: true,
    }));
  }

  render() {
    const sliderValue = this.rateToSlider(this.dataRate);

    return html`
      <div class="panel-title">Controls</div>

      <!-- Data Rate Slider -->
      <div class="control-row">
        <label>Data Rate</label>
        <div class="slider-container">
          <input
            id="rate-slider"
            type="range"
            min="0"
            max="100"
            step="1"
            .value=${live(String(sliderValue))}
            @input=${this.handleRateChange}
          />
          <span class="rate-value">${this.formatRate(this.dataRate)}</span>
        </div>
      </div>

      <!-- Stock Count Selector -->
      <div class="control-row">
        <label>Stocks</label>
        <div class="count-group">
          ${STOCK_COUNT_OPTIONS.map(count => html`
            <button
              class=${classMap({ active: this.stockCount === count })}
              @click=${() => this.handleStockCountChange(count)}
            >
              ${count}
            </button>
          `)}
        </div>
      </div>

      <!-- Strategy Radio Buttons -->
      <div class="control-row">
        <label>Strategy</label>
        <div class="strategy-group">
          ${STRATEGIES.map(s => html`
            <div
              class=${classMap({
                'strategy-option': true,
                'selected': this.strategy === s.id,
              })}
              @click=${() => this.handleStrategyChange(s.id)}
            >
              <input
                type="radio"
                name="strategy"
                .checked=${live(this.strategy === s.id)}
                @change=${() => this.handleStrategyChange(s.id)}
              />
              <div>
                <span class="strategy-label">${s.name}</span>
                <span class="strategy-term">${s.industryTerm}</span>
              </div>
            </div>
          `)}
        </div>
      </div>

      <!-- Action Buttons -->
      <div class="control-row">
        <label>Actions</label>
        <div class="actions">
          ${this.isRunning
            ? html`
              <button class="btn-pause" @click=${this.handlePause}>
                ⏸ Pause
              </button>
            `
            : html`
              <button class="btn-start" @click=${this.handleStart}>
                ▶ Start
              </button>
            `
          }
          <button class="btn-reset" @click=${this.handleReset}>
            ↺ Reset
          </button>
        </div>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'control-panel': ControlPanel;
  }
}
