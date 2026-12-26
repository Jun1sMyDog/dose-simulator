// File: src/chart.js
import { SETTINGS } from "./model.js";

export function drawChart(canvas, state) {
  const width = Math.max(280, canvas.clientWidth);
  const height = 320;
  const scale = Math.min(window.devicePixelRatio || 1, 2);

  const pixelWidth = Math.round(width * scale);
  const pixelHeight = Math.round(height * scale);

  if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
    canvas.width = pixelWidth;
    canvas.height = pixelHeight;
  }

  const ctx = canvas.getContext("2d");

  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.clearRect(0, 0, width, height);

  const left = 54;
  const right = 16;
  const top = 30;
  const bottom = 46;
  const plotWidth = width - left - right;
  const plotHeight = height - top - bottom;

  const yMax = Math.max(
    20,
    SETTINGS.targetMax + 5,
    Math.ceil(state.peak / 5) * 5,
  );

  const x = (hours) => {
    return left + (hours / SETTINGS.durationHours) * plotWidth;
  };

  const y = (concentration) => {
    return top + plotHeight - (concentration / yMax) * plotHeight;
  };

  ctx.fillStyle = "#dcfce7";
  ctx.fillRect(
    left,
    y(SETTINGS.targetMax),
    plotWidth,
    y(SETTINGS.targetMin) - y(SETTINGS.targetMax),
  );

  ctx.font = "12px system-ui, sans-serif";
  ctx.lineWidth = 1;

  for (let i = 0; i <= 4; i += 1) {
    const value = (yMax * i) / 4;
    const position = y(value);

    ctx.strokeStyle = "#e2e8f0";
    ctx.beginPath();
    ctx.moveTo(left, position);
    ctx.lineTo(width - right, position);
    ctx.stroke();

    ctx.fillStyle = "#526176";
    ctx.textAlign = "right";
    ctx.fillText(value.toFixed(1), left - 8, position + 4);
  }

  for (let i = 0; i <= 6; i += 1) {
    const hours = (SETTINGS.durationHours * i) / 6;
    const position = x(hours);

    ctx.fillStyle = "#526176";
    ctx.textAlign = "center";
    ctx.fillText(hours.toFixed(0), position, height - bottom + 22);
  }

  ctx.strokeStyle = "#16a34a";
  ctx.setLineDash([5, 4]);

  for (const limit of [SETTINGS.targetMin, SETTINGS.targetMax]) {
    ctx.beginPath();
    ctx.moveTo(left, y(limit));
    ctx.lineTo(width - right, y(limit));
    ctx.stroke();
  }

  ctx.setLineDash([]);

  ctx.strokeStyle = "#94a3b8";
  ctx.beginPath();
  ctx.moveTo(left, top);
  ctx.lineTo(left, height - bottom);
  ctx.lineTo(width - right, height - bottom);
  ctx.stroke();

  ctx.strokeStyle = "#2563eb";
  ctx.lineWidth = 2.5;
  ctx.beginPath();

  state.history.forEach((point, index) => {
    const px = x(point.time);
    const py = y(point.concentration);

    if (index === 0) {
      ctx.moveTo(px, py);
    } else {
      ctx.lineTo(px, py);
    }
  });

  ctx.stroke();

  ctx.fillStyle = "#2563eb";
  ctx.beginPath();
  ctx.arc(x(state.time), y(state.concentration), 4, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#526176";
  ctx.textAlign = "left";
  ctx.fillText("濃度（mg/L）", 4, 16);

  ctx.textAlign = "center";
  ctx.fillText("時間（h）", left + plotWidth / 2, height - 5);
}
