import timerRegistry, {
  disable,
  enable,
  snapshot,
} from 'node-timer-registry';

enable({ enabled: false });
snapshot();
disable();
timerRegistry.clearAll();
