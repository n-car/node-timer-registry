declare const timerRegistry: timerRegistry.TimerRegistry;

declare namespace timerRegistry {
  export interface TimerRegistryOptions {
    enabled?: boolean;
    threshold?: number;
    interval?: number;
    sample?: number;
    logger?: (message?: unknown, ...optionalParams: unknown[]) => void;
  }

  export interface TimerEntry {
    type: 'timeout' | 'interval';
    createdAt: number;
    stack: string[];
    diagId: number;
  }

  export interface TimerRegistry {
    enable(options?: TimerRegistryOptions): void;
    disable(): void;
    snapshot(sampleSize?: number): TimerEntry[];
    clearAll(): void;
  }
}

export = timerRegistry;
