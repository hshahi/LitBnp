import type { StockTick, StockUpdate, StockSeed, PriceDirection } from '../models/stock.js';
import type { WorkerCommand, WorkerMessage } from '../models/config.js';

//Stock Universe 

const STOCK_SEEDS: StockSeed[] = [
  { symbol: 'AAPL', basePrice: 185.50, volatility: 0.015 },
  { symbol: 'GOOGL', basePrice: 141.80, volatility: 0.018 },
  { symbol: 'MSFT', basePrice: 378.90, volatility: 0.012 },
  { symbol: 'AMZN', basePrice: 178.25, volatility: 0.020 },
  { symbol: 'TSLA', basePrice: 248.30, volatility: 0.035 },
  { symbol: 'META', basePrice: 485.60, volatility: 0.022 },
  { symbol: 'NVDA', basePrice: 721.40, volatility: 0.028 },
  { symbol: 'JPM', basePrice: 183.20, volatility: 0.010 },
  { symbol: 'V', basePrice: 275.80, volatility: 0.008 },
  { symbol: 'JNJ', basePrice: 156.40, volatility: 0.006 },
  { symbol: 'WMT', basePrice: 165.30, volatility: 0.007 },
  { symbol: 'PG', basePrice: 148.90, volatility: 0.005 },
  { symbol: 'MA', basePrice: 452.10, volatility: 0.009 },
  { symbol: 'UNH', basePrice: 527.60, volatility: 0.011 },
  { symbol: 'HD', basePrice: 345.20, volatility: 0.010 },
  { symbol: 'DIS', basePrice: 95.40, volatility: 0.025 },
  { symbol: 'BAC', basePrice: 33.80, volatility: 0.014 },
  { symbol: 'XOM', basePrice: 104.50, volatility: 0.016 },
  { symbol: 'PFE', basePrice: 28.60, volatility: 0.012 },
  { symbol: 'CSCO', basePrice: 50.20, volatility: 0.009 },
  { symbol: 'NFLX', basePrice: 605.30, volatility: 0.024 },
  { symbol: 'ADBE', basePrice: 570.80, volatility: 0.020 },
  { symbol: 'CRM', basePrice: 272.40, volatility: 0.018 },
  { symbol: 'INTC', basePrice: 43.60, volatility: 0.022 },
  { symbol: 'AMD', basePrice: 168.90, volatility: 0.030 },
  { symbol: 'ORCL', basePrice: 118.50, volatility: 0.014 },
  { symbol: 'QCOM', basePrice: 155.70, volatility: 0.020 },
  { symbol: 'T', basePrice: 17.20, volatility: 0.008 },
  { symbol: 'VZ', basePrice: 38.90, volatility: 0.007 },
  { symbol: 'KO', basePrice: 59.80, volatility: 0.005 },
  { symbol: 'PEP', basePrice: 172.30, volatility: 0.006 },
  { symbol: 'MRK', basePrice: 120.40, volatility: 0.010 },
  { symbol: 'ABT', basePrice: 112.60, volatility: 0.009 },
  { symbol: 'TMO', basePrice: 565.20, volatility: 0.013 },
  { symbol: 'COST', basePrice: 685.40, volatility: 0.008 },
  { symbol: 'NKE', basePrice: 108.30, volatility: 0.016 },
  { symbol: 'LLY', basePrice: 620.50, volatility: 0.019 },
  { symbol: 'DHR', basePrice: 245.80, volatility: 0.011 },
  { symbol: 'AVGO', basePrice: 890.20, volatility: 0.022 },
  { symbol: 'TXN', basePrice: 168.40, volatility: 0.012 },
  { symbol: 'BMY', basePrice: 51.30, volatility: 0.013 },
  { symbol: 'UPS', basePrice: 152.70, volatility: 0.011 },
  { symbol: 'RTX', basePrice: 92.40, volatility: 0.010 },
  { symbol: 'SPGI', basePrice: 438.60, volatility: 0.009 },
  { symbol: 'LOW', basePrice: 225.30, volatility: 0.012 },
  { symbol: 'CAT', basePrice: 285.40, volatility: 0.014 },
  { symbol: 'GS', basePrice: 385.20, volatility: 0.016 },
  { symbol: 'BLK', basePrice: 785.60, volatility: 0.012 },
  { symbol: 'ISRG', basePrice: 372.80, volatility: 0.018 },
  { symbol: 'AXP', basePrice: 195.40, volatility: 0.013 },
];

// State 

interface StockState {
  seed: StockSeed;
  price: number;
  previousPrice: number;
  high: number;
  low: number;
  volume: number;
  openPrice: number;
}

let stocks: StockState[] = [];
let intervalId: ReturnType<typeof setTimeout> | null = null;
let rate = 100; // updates per second
let isPaused = false;

// Price Generation 

function generatePriceMovement(currentPrice: number, volatility: number): number {
  // Geometric Brownian motion: dS = μSdt + σSdW
  // Simplified: newPrice = price * (1 + drift + volatility * randomNormal)
  const drift = 0; // No systematic drift (fair market)
  const randomNormal = gaussianRandom();
  const change = drift + volatility * randomNormal;
  const newPrice = currentPrice * (1 + change);
  // Ensure price stays positive and reasonable
  return Math.max(0.01, Math.round(newPrice * 100) / 100);
}

// Box-Muller transform to generate normally distributed random numbers.
// More realistic than uniform random for financial data.
function gaussianRandom(): number {
  let u = 0, v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
}

function generateTick(state: StockState): StockTick {
  const previousPrice = state.price;
  const newPrice = generatePriceMovement(previousPrice, state.seed.volatility);
  
  // Update state
  state.previousPrice = previousPrice;
  state.price = newPrice;
  state.high = Math.max(state.high, newPrice);
  state.low = Math.min(state.low, newPrice);
  state.volume += Math.floor(Math.random() * 1000) + 100;

  const change = newPrice - previousPrice;
  const changePercent = (change / previousPrice) * 100;
  const spread = newPrice * 0.0002; // 2 basis point spread

  let direction: PriceDirection;
  if (change > 0.001) direction = 'up';
  else if (change < -0.001) direction = 'down';
  else direction = 'unchanged';

  return {
    symbol: state.seed.symbol,
    price: newPrice,
    previousPrice,
    change,
    changePercent,
    volume: state.volume,
    bid: Math.round((newPrice - spread) * 100) / 100,
    ask: Math.round((newPrice + spread) * 100) / 100,
    high: state.high,
    low: state.low,
    timestamp: Date.now(),
    direction,
  };
}

//  Stock Initialization 

function initializeStocks(count: number): string[] {
  stocks = [];
  
  for (let i = 0; i < count; i++) {
    let seed: StockSeed;
    
    if (i < STOCK_SEEDS.length) {
      seed = STOCK_SEEDS[i];
    } else {
      // Generate synthetic stock symbols for counts > 50
      const suffix = String(i - STOCK_SEEDS.length + 1).padStart(3, '0');
      seed = {
        symbol: `SYN${suffix}`,
        basePrice: 20 + Math.random() * 980, // $20 - $1000
        volatility: 0.005 + Math.random() * 0.035, // 0.5% - 4%
      };
    }

    stocks.push({
      seed,
      price: seed.basePrice,
      previousPrice: seed.basePrice,
      high: seed.basePrice,
      low: seed.basePrice,
      volume: Math.floor(Math.random() * 10_000_000),
      openPrice: seed.basePrice,
    });
  }

  return stocks.map(s => s.seed.symbol);
}

//Data Emission 

function emitUpdates(): void {
  if (isPaused || stocks.length === 0) return;

  // Determine batch size based on rate
  // At low rates (< 100/sec), emit 1 update per interval
  // At high rates, batch multiple updates per interval (16ms intervals)
  const batchSize = Math.max(1, Math.min(stocks.length, Math.ceil(rate / 60)));
  
  const updates: StockUpdate[] = [];
  
  for (let i = 0; i < batchSize; i++) {
    // Pick a random stock to update
    const idx = Math.floor(Math.random() * stocks.length);
    const state = stocks[idx];
    const tick = generateTick(state);
    updates.push({ symbol: tick.symbol, tick });
  }

  const message: WorkerMessage = { type: 'tick', updates };
  self.postMessage(message);
}

function startEmission(): void {
  stopEmission();
  
  if (rate <= 0) return;

  // Calculate interval: we use 16ms (60Hz) as minimum interval
  // and adjust batch size to achieve the desired rate
  const interval = Math.max(1, Math.floor(1000 / Math.min(rate, 1000)));
  
  intervalId = setInterval(emitUpdates, interval);
}

function stopEmission(): void {
  if (intervalId !== null) {
    clearInterval(intervalId);
    intervalId = null;
  }
}

//  Message Handler

self.onmessage = (event: MessageEvent<WorkerCommand>) => {
  const command = event.data;

  switch (command.type) {
    case 'init': {
      rate = command.rate;
      const symbols = initializeStocks(command.stockCount);
      const readyMsg: WorkerMessage = { type: 'ready', symbols };
      self.postMessage(readyMsg);
      isPaused = false;
      startEmission();
      break;
    }

    case 'set-rate': {
      rate = command.rate;
      if (!isPaused) {
        startEmission(); // Restart with new interval
      }
      break;
    }

    case 'set-stock-count': {
      const wasRunning = !isPaused && intervalId !== null;
      stopEmission();
      const symbols = initializeStocks(command.stockCount);
      const readyMsg: WorkerMessage = { type: 'ready', symbols };
      self.postMessage(readyMsg);
      if (wasRunning) {
        isPaused = false;
        startEmission();
      }
      break;
    }

    case 'pause': {
      isPaused = true;
      stopEmission();
      break;
    }

    case 'resume': {
      isPaused = false;
      startEmission();
      break;
    }
  }
};

console.log('[Worker] Stock data generator initialized');
