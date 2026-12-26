// File: src/patients.js
export const METABOLISM_LABELS = Object.freeze({
  slow: "この薬の代謝酵素活性：低め",
  normal: "この薬の代謝酵素活性：基準",
  fast: "この薬の代謝酵素活性：高め",
});

export const PATIENTS = [
  {
    id: "reference",
    label: "患者A：基準条件",
    ageYears: 30,
    weightKg: 60,
    kidneyFactor: 1,
    liverFactor: 1,
    metabolismType: "normal",
  },
  {
    id: "light",
    label: "患者B：体重が軽い",
    ageYears: 30,
    weightKg: 40,
    kidneyFactor: 1,
    liverFactor: 1,
    metabolismType: "normal",
  },
  {
    id: "kidney",
    label: "患者C：腎機能係数が低い",
    ageYears: 78,
    weightKg: 60,
    kidneyFactor: 0.35,
    liverFactor: 1,
    metabolismType: "normal",
  },
  {
    id: "liver",
    label: "患者D：肝機能係数が低い",
    ageYears: 55,
    weightKg: 60,
    kidneyFactor: 1,
    liverFactor: 0.4,
    metabolismType: "normal",
  },
  {
    id: "slow",
    label: "患者E：代謝酵素活性が低め",
    ageYears: 30,
    weightKg: 60,
    kidneyFactor: 1,
    liverFactor: 1,
    metabolismType: "slow",
  },
  {
    id: "fast",
    label: "患者F：代謝酵素活性が高め",
    ageYears: 30,
    weightKg: 60,
    kidneyFactor: 1,
    liverFactor: 1,
    metabolismType: "fast",
  },
];
