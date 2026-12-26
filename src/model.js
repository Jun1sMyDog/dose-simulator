// File: src/model.js
export const SETTINGS = Object.freeze({
  durationHours: 24,
  halfLifeHours: 4,
  volumeLiters: 10,
  doseMg: 80,
  targetMin: 5,
  targetMax: 15,
  hoursPerSecond: 1.2,
});

const eliminationRate = Math.log(2) / SETTINGS.halfLifeHours;

export function createState() {
  return {
    time: 0,
    concentration: 0,
    doseCount: 0,
    inRangeHours: 0,
    belowRangeHours: 0,
    aboveRangeHours: 0,
    peak: 0,
    history: [
      {
        time: 0,
        concentration: 0,
      },
    ],
  };
}

export function giveDose(state) {
  state.concentration += SETTINGS.doseMg / SETTINGS.volumeLiters;
  state.doseCount += 1;
  state.peak = Math.max(state.peak, state.concentration);

  state.history.push({
    time: state.time,
    concentration: state.concentration,
  });
}

export function advance(state, requestedHours) {
  const remainingHours = SETTINGS.durationHours - state.time;
  const dt = Math.min(Math.max(requestedHours, 0), remainingHours);

  if (dt <= 0) {
    return;
  }

  const initialConcentration = state.concentration;

  // この区間で、濃度が指定した閾値より高かった時間を求める。
  function durationAbove(threshold) {
    if (initialConcentration <= threshold) {
      return 0;
    }

    const crossingTime =
      Math.log(initialConcentration / threshold) / eliminationRate;

    return Math.min(dt, Math.max(0, crossingTime));
  }

  const aboveMin = durationAbove(SETTINGS.targetMin);
  const aboveMax = durationAbove(SETTINGS.targetMax);

  state.inRangeHours += Math.max(0, aboveMin - aboveMax);
  state.belowRangeHours += Math.max(0, dt - aboveMin);
  state.aboveRangeHours += aboveMax;

  state.concentration = initialConcentration * Math.exp(-eliminationRate * dt);

  state.time = Math.min(SETTINGS.durationHours, state.time + dt);

  state.history.push({
    time: state.time,
    concentration: state.concentration,
  });
}

export function calculateScore(state) {
  if (state.time === 0) {
    return 0;
  }

  return (state.inRangeHours / state.time) * 100;
}
