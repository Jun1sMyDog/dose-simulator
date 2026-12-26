// File: src/main.js
import {
  SETTINGS,
  createState,
  giveDose,
  advance,
  calculateScore,
} from "./model.js";

import { drawChart } from "./chart.js";

const elements = {
  chart: document.getElementById("chart"),
  status: document.getElementById("status"),
  settings: document.getElementById("settings"),
  time: document.getElementById("time"),
  concentration: document.getElementById("concentration"),
  doses: document.getElementById("doses"),
  score: document.getElementById("score"),
  result: document.getElementById("result"),
  start: document.getElementById("start"),
  dose: document.getElementById("dose"),
  pause: document.getElementById("pause"),
  reset: document.getElementById("reset"),
};

let state = createState();
let phase = "ready";
let previousFrameTime = null;

const phaseLabels = {
  ready: "待機中",
  running: "進行中",
  paused: "一時停止中",
  finished: "終了",
};

elements.settings.textContent =
  `目標範囲：${SETTINGS.targetMin}〜${SETTINGS.targetMax} mg/L ／ ` +
  `半減期：${SETTINGS.halfLifeHours}時間 ／ ` +
  `1回：${SETTINGS.doseMg} mg`;

function render() {
  const label = phaseLabels[phase];

  if (elements.status.textContent !== label) {
    elements.status.textContent = label;
  }

  elements.time.textContent = `${state.time.toFixed(1)} / ${SETTINGS.durationHours} h`;

  elements.concentration.textContent = `${state.concentration.toFixed(2)} mg/L`;

  elements.doses.textContent = `${state.doseCount}回`;

  elements.score.textContent =
    state.time > 0 ? `${calculateScore(state).toFixed(1)} %` : "—";

  elements.start.disabled = phase !== "ready";
  elements.dose.disabled = phase !== "running";
  elements.pause.disabled = phase !== "running" && phase !== "paused";

  elements.dose.textContent = `${SETTINGS.doseMg} mg 追加投与`;
  elements.pause.textContent = phase === "paused" ? "再開" : "一時停止";

  let message = "開始ボタンを押すと、初回投与とともにゲームが始まります。";

  if (phase === "running") {
    message =
      "割合は途中経過です。濃度が下がったら、追加投与を検討しましょう。";
  } else if (phase === "paused") {
    message = "時間は止まっています。「再開」で続けられます。";
  } else if (phase === "finished") {
    message =
      `最終結果：目標範囲内 ${state.inRangeHours.toFixed(2)}時間、` +
      `範囲未満 ${state.belowRangeHours.toFixed(2)}時間、` +
      `範囲超過 ${state.aboveRangeHours.toFixed(2)}時間。` +
      "リセットして、別のタイミングを試してみましょう。";
  }

  if (elements.result.textContent !== message) {
    elements.result.textContent = message;
  }

  drawChart(elements.chart, state);
}

elements.start.addEventListener("click", () => {
  if (phase !== "ready") {
    return;
  }

  giveDose(state);
  phase = "running";
  previousFrameTime = null;
  render();
});

elements.dose.addEventListener("click", () => {
  if (phase !== "running") {
    return;
  }

  giveDose(state);
  render();
});

elements.pause.addEventListener("click", () => {
  if (phase === "running") {
    phase = "paused";
  } else if (phase === "paused") {
    phase = "running";
  }

  previousFrameTime = null;
  render();
});

elements.reset.addEventListener("click", () => {
  state = createState();
  phase = "ready";
  previousFrameTime = null;
  render();
});

document.addEventListener("visibilitychange", () => {
  if (document.hidden && phase === "running") {
    phase = "paused";
    previousFrameTime = null;
    render();
  }
});

window.addEventListener("resize", render);

function frame(now) {
  if (previousFrameTime === null) {
    previousFrameTime = now;
  }

  // 長い処理停止の後に、ゲーム時間が急に飛ぶのを防ぐ。
  const elapsedSeconds = Math.min(
    Math.max((now - previousFrameTime) / 1000, 0),
    0.1,
  );

  previousFrameTime = now;

  if (phase === "running") {
    advance(state, elapsedSeconds * SETTINGS.hoursPerSecond);

    if (state.time >= SETTINGS.durationHours) {
      phase = "finished";
    }

    render();
  }

  requestAnimationFrame(frame);
}

render();
requestAnimationFrame(frame);
