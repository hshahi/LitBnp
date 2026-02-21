import { LitElement, html, css, type PropertyValues } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';
import type { StockTick } from '../models/stock.js';
import { themeStyles, flashAnimations } from '../styles/shared-styles.js';

@customElement('stock-row')
export class StockRow extends LitElement {
  @property({ type: Object })
  data: StockTick | null = null;

  @state()
  private flashing = false;

  private flashTimer: ReturnType<typeof setTimeout> | null = null;

  static styles = [
    themeStyles,
    flashAnimations,
    css`
      :host {
        display: table-row;
        contain: content;
      }

      td {
        padding: 4px 10px;
        font-family: var(--font-mono);
        font-size: 0.82rem;
        border-bottom: 1px solid var(--color-border);
        white-space: nowrap;
        transition: background-color 0.15s ease;
      }

      /* Symbol column */
      .symbol {
        font-weight: 600;
        color: var(--color-text-bright);
        font-family: var(--font-sans);
      }

      /* Price column with direction arrow */
      .price {
        font-weight: 600;
        min-width: 90px;
      }

      .arrow {
        font-size: 0.7rem;
        margin-left: 4px;
      }

      /* Change columns */
      .change, .change-pct {
        min-width: 70px;
      }

      /* Numeric columns right-aligned */
      .numeric {
        text-align: right;
      }

      /*  Up state */
      :host(.up) td {
        color: var(--color-up);
      }
      :host(.up) .symbol {
        color: var(--color-up);
      }

      /* Down  */
      :host(.down) td {
        color: var(--color-down);
      }
      :host(.down) .symbol {
        color: var(--color-down);
      }

      /*  Unchanged  */
      :host(.unchanged) td {
        color: var(--color-text-muted);
      }

      /* Flash animations */
      :host(.flash-up) td {
        animation: flash-up 0.4s ease-out;
      }
      :host(.flash-down) td {
        animation: flash-down 0.4s ease-out;
      }

      /* Volume formatting */
      .volume {
        color: var(--color-text-muted);
      }
    `,
  ];

  // right before an update starts
  willUpdate(changedProperties: PropertyValues<this>): void {
    if (changedProperties.has('data') && this.data) {
      // Trigger flash animation
      this.flashing = true;
      if (this.flashTimer) clearTimeout(this.flashTimer);
      this.flashTimer = setTimeout(() => {
        this.flashing = false;
      }, 400);
    }
  }

  private formatVolume(volume: number): string {
    if (volume >= 1_000_000_000) return `${(volume / 1_000_000_000).toFixed(1)}B`;
    if (volume >= 1_000_000) return `${(volume / 1_000_000).toFixed(1)}M`;
    if (volume >= 1_000) return `${(volume / 1_000).toFixed(1)}K`;
    return volume.toString();
  }

  private formatChange(value: number): string {
    const formatted = value.toFixed(2);
    return value > 0 ? `+${formatted}` : formatted;
  }

  private formatPercent(value: number): string {
    const formatted = value.toFixed(2);
    return value > 0 ? `+${formatted}%` : `${formatted}%`;
  }

  render() {
    if (!this.data) return html``;

    const d = this.data;
    const direction = d.direction;

    // classMap directive: dynamically applies CSS classes based on the object.
    // Only classes with truthy values are applied.
    const hostClasses = {
      'up': direction === 'up',
      'down': direction === 'down',
      'unchanged': direction === 'unchanged',
      'flash-up': this.flashing && direction === 'up',
      'flash-down': this.flashing && direction === 'down',
    };

    // Apply classes to the host element
    // We need to set them on :host, so we use className on the host
    const classStr = Object.entries(hostClasses)
      .filter(([, v]) => v)
      .map(([k]) => k)
      .join(' ');
    this.className = classStr;

    const arrow = direction === 'up' ? '▲' : direction === 'down' ? '▼' : '';

    return html`
      <td class="symbol">${d.symbol}</td>
      <td class="price numeric">
        ${d.price.toFixed(2)}
        <span class="arrow">${arrow}</span>
      </td>
      <td class="change numeric">${this.formatChange(d.change)}</td>
      <td class="change-pct numeric">${this.formatPercent(d.changePercent)}</td>
      <td class="volume numeric">${this.formatVolume(d.volume)}</td>
      <td class="numeric">${d.bid.toFixed(2)}</td>
      <td class="numeric">${d.ask.toFixed(2)}</td>
      <td class="numeric">${d.high.toFixed(2)}</td>
      <td class="numeric">${d.low.toFixed(2)}</td>
    `;
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    if (this.flashTimer) {
      clearTimeout(this.flashTimer);
    }
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'stock-row': StockRow;
  }
}
