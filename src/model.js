// File: src/model.js
import { PATIENTS } from "./patients.js";

export const SETTINGS = Object.freeze({
  durationHours: 24,
  doseMg: 80,
  targetMin: 5,
  targetMax: 15,
  hoursPerSecond: 0.4,
});

// 実在の薬を表したものではない、教育用の架空設定。
export const DRUG = Object.freeze({
  name: "架空薬A",
  referenceWeightKg: 60,
  referenceVolumeLiters: 10,
  referenceHalfLifeHours: 4,
  clearanceWeightExponent: 0.75,
  renalFraction: 0.6,
  hepaticFraction: 0.3,
  otherFraction: 0.1,
  metabolismFactors: Object.freeze({
    slow: 0.6,
    normal: 1,
    fast: 1.4,
  }),
});

function validatePatient(patient) {
  if (!Number.isFinite(patient.weightKg) || patient.weightKg <= 0) {
    throw new Error("患者の体重は、0より大きい数値にしてください。");
  }

  for (const key of ["kidneyFactor", "liverFactor"]) {
    const value = patient[key];

    if (!Number.isFinite(value) || value < 0 || value > 1) {
      throw new Error(`${key} は0〜1の数値にしてください。`);
    }
  }

  const metabolismFactor = DRUG.metabolismFactors[patient.metabolismType];

  if (!Number.isFinite(metabolismFactor)) {
    throw new Error("代謝型はslow、normal、fastのいずれかにしてください。");
  }
}

export function calculatePatientPK(patient) {
  validatePatient(patient);

  const weightRatio = patient.weightKg / DRUG.referenceWeightKg;

  const volumeLiters = DRUG.referenceVolumeLiters * weightRatio;

  const referenceClearance =
    (Math.log(2) * DRUG.referenceVolumeLiters) / DRUG.referenceHalfLifeHours;

  const sizeFactor = weightRatio ** DRUG.clearanceWeightExponent;

  const metabolismFactor = DRUG.metabolismFactors[patient.metabolismType];

  const organFactor =
    DRUG.renalFraction * patient.kidneyFactor +
    DRUG.hepaticFraction * patient.liverFactor * metabolismFactor +
    DRUG.otherFraction;

  const clearanceLitersPerHour = referenceClearance * sizeFactor * organFactor;

  const eliminationRatePerHour = clearanceLitersPerHour / volumeLiters;

  const halfLifeHours = Math.log(2) / eliminationRatePerHour;

  return {
    volumeLiters,
    clearanceLitersPerHour,
    eliminationRatePerHour,
    halfLifeHours,
  };
}

export function createState(patient = PATIENTS[0]) {
  // プレイ途中で元の患者データが変わっても影響しないよう、
  // 開始時のデータをコピーして保持する。
  const patientSnapshot = Object.freeze({
    ...patient,
  });

  return {
    patient: patientSnapshot,
    pk: calculatePatientPK(patientSnapshot),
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
  const concentrationRise = SETTINGS.doseMg / state.pk.volumeLiters;

  state.concentration += concentrationRise;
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
  const eliminationRate = state.pk.eliminationRatePerHour;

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
