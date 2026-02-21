import { LitElement, html, css } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { repeat } from 'lit/directives/repeat.js';
import { guard } from 'lit/directives/guard.js';
import type { StockTick } from '../models/stock.js';
import { themeStyles } from '../styles/shared-styles.js';

// Ensure stock-row is registered
import './stock-row.js';

@customElement('stock-ticker-table')
export class StockTickerTable extends LitElement {
  @property({ type: Object })
  stocks: Map<string, StockTick> = new Map();

  static styles = [
    themeStyles,
    css`
      :host {
        display: block;
        overflow-y: auto;
        max-height: calc(100vh - 500px);
        border: 1px solid var(--color-border);
        border-radius: var(--radius);
        background: var(--color-surface);
      }

      table {
        width: 100%;
        border-collapse: collapse;
        table-layout: fixed;
      }

      thead {
        position: sticky;
        top: 0;
        z-index: 1;
        background: var(--color-bg);
      }

      th {
        padding: 8px 10px;
        font-family: var(--font-sans);
        font-size: 0.75rem;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.05em;
        color: var(--color-text-muted);
        border-bottom: 2px solid var(--color-border);
        text-align: right;
        white-space: nowrap;
        user-select: none;
      }

      th:first-child {
        text-align: left;
      }

      /* Column widths */
      .col-symbol { width: 80px; text-align: left; }
      .col-price { width: 100px; }
      .col-change { width: 80px; }
      .col-pct { width: 80px; }
      .col-volume { width: 80px; }
      .col-bid { width: 80px; }
      .col-ask { width: 80px; }
      .col-high { width: 80px; }
      .col-low { width: 80px; }

      /* Empty state */
      .empty {
        padding: 40px;
        text-align: center;
        color: var(--color-text-muted);
        font-family: var(--font-sans);
      }

      .empty p {
        margin: 8px 0;
      }

      .empty .icon {
        font-size: 2rem;
        margin-bottom: 8px;
      }
    `,
  ];

  render() {
    return html`
      <table>
        <!-- guard directive: the header never changes, so we guard it with
             an empty dependency array. It renders exactly ONCE and is then
             cached — saving work on every subsequent frame. -->
        ${guard([], () => html`
          <thead>
            <tr>
              <th class="col-symbol">Symbol</th>
              <th class="col-price">Price</th>
              <th class="col-change">Change</th>
              <th class="col-pct">%</th>
              <th class="col-volume">Volume</th>
              <th class="col-bid">Bid</th>
              <th class="col-ask">Ask</th>
              <th class="col-high">High</th>
              <th class="col-low">Low</th>
            </tr>
          </thead>
        `)}
        <tbody>
          ${this.stocks.size === 0
            ? html`
              <tr>
                <td colspan="9">
                  <div class="empty">
                    <div class="icon">📊</div>
                    <p>No stock data yet</p>
                    <p>Press <strong>Start</strong> to begin streaming</p>
                  </div>
                </td>
              </tr>
            `
            : html`
              <!--                   
                   repeat ensures Lit reuses existing <stock-row> DOM nodes
                   for symbols that already exist. Only the .data property
                   is updated, not the entire DOM subtree. -->
              ${repeat(
                Array.from(this.stocks.values()),
                (tick) => tick.symbol,
                (tick) => html`
                  <stock-row .data=${tick}></stock-row>
                `
              )}
            `
          }
        </tbody>
      </table>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'stock-ticker-table': StockTickerTable;
  }
}
