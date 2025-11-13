export interface TimerRegistryOptions {
  enabled?: boolean;
  threshold?: number;
  interval?: number;
  sample?: number;
  logger?: (message?: any, ...optionalParams: any[]) => void;
}

export interface TimerEntry {
  type: "timeout" | "interval";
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

declare const timerRegistry: TimerRegistry;
export = timerRegistry;
