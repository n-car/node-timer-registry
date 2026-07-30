import timerRegistry = require('node-timer-registry');

timerRegistry.enable({ enabled: false });
timerRegistry.snapshot();
timerRegistry.disable();
