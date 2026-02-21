import { createContext } from '@lit/context';
import type { AppConfig } from '../models/config.js';

export const appConfigContext = createContext<AppConfig>('app-config');
