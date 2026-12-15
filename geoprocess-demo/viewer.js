"use strict";

const $ = (id) => document.getElementById(id);
const icons = {
  brand: '<path d="M3 8.5 12 3l9 5.5L12 14z"/><path d="m3 12.5 9 5.5 9-5.5M3 16.5l9 5.5 9-5.5"/><path d="m12 7 2 1.5L12 10l-2-1.5z"/>',
  layers: '<path d="m3 7 9-4 9 4-9 4zM3 12l9 4 9-4M3 17l9 4 9-4"/>',
  extent: '<path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/><path d="M8 8h8v8H8z"/>',
  expand: '<path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/>',
  collapse: '<path d="M4 9h5V4m6 0v5h5m0 6h-5v5m-6 0v-5H4"/>',
  swipe: '<path d="M12 3v18m-2-14L5 12l5 5m4-10 5 5-5 5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  reset: '<path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/><circle cx="12" cy="12" r="2"/>',
};

function setIcon(element, name) {
  element.innerHTML = `<svg class="svg-icon" viewBox="0 0 24 24" aria-hidden="true">${icons[name]}</svg>`;
  element.setAttribute("aria-hidden", "true");
}

const metadata = window.geoProcessDemo ?? {};
const originalLabel = metadata.panLabel || "原始 PAN · 正射对齐";
const fusionLabel = metadata.fusionLabel || "彩色融合 RGB";
const widthMetres = Number(metadata.sizeMetres) || 0;
const viewport = $("viewport");
const raster = $("raster");
const swipe = $("swipe");
const fullButton = $("fullscreen");
const state = {
  loaded: false,
  mode: "compare",
  split: 50,
  zoom: 1,
  offsetX: 0,
  offsetY: 0,
  frameWidth: 0,
  frameHeight: 0,
  aspect: 1,
  pan: null,
};
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const number = (value, decimals = 0) => new Intl.NumberFormat("zh-CN", {
  maximumFractionDigits: decimals, useGrouping: false,
}).format(value);
const humanLength = (metres) => metres >= 1000 ? `${number(metres / 1000, 2)} km` : `${number(metres, 1)} m`;

function detail(title, value) {
  const group = document.createElement("div");
  const heading = document.createElement("dt");
  const content = document.createElement("dd");
  heading.textContent = title;
  content.textContent = value;
  group.append(heading, content);
  $("scene-details").append(group);
}

function setupText() {
  $("pan-label").textContent = originalLabel;
  $("pan-layer").textContent = originalLabel;
  $("fused-label").textContent = fusionLabel;
  $("fused-layer").textContent = fusionLabel;
  $("pan-image").alt = originalLabel;
  $("fused-image").alt = fusionLabel;
  for (const [id, text] of [["scene-title", metadata.title], ["scene-subtitle", metadata.subtitle]]) {
    if (typeof text === "string" && text.trim()) {
      $(id).textContent = text;
      $(id).hidden = false;
    }
  }
  if (widthMetres > 0) {
    const extent = humanLength(widthMetres);
    $("scene-extent").textContent = `${extent} × ${extent}`;
    $("scene-size").hidden = false;
  }
}

function setupDimensions(width, height) {
  const dimensions = `${width} × ${height} 像元`;
  detail("预览网格", dimensions);
  if (widthMetres > 0) {
    detail("预览网格间距", `${number(widthMetres / width, 3)} 米`);
  }
  if (typeof metadata.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(metadata.date)) {
    detail("影像日期", metadata.date);
  }
}

function setSplit(percent) {
  state.split = clamp(percent, 0, 100);
  const rounded = Math.round(state.split);
  raster.style.setProperty("--swipe", `${state.split}%`);
  swipe.setAttribute("aria-valuenow", rounded);
  swipe.setAttribute("aria-valuetext", `${originalLabel} ${rounded}%，${fusionLabel} ${100 - rounded}%`);
  $("pan-label").hidden = state.mode === "fused" || (state.mode === "compare" && rounded < 17);
  $("fused-label").hidden = state.mode === "pan" || (state.mode === "compare" && rounded > 83);
}

function changeMode(mode) {
  if (!state.loaded) return;
  state.mode = mode;
  viewport.dataset.mode = mode;
  swipe.hidden = mode !== "compare";
  $("keyboard-tip").hidden = mode !== "compare";
  $("viewer-tip").textContent = mode === "compare"
    ? "拖动分界线查看两种影像"
    : mode === "pan" ? originalLabel : fusionLabel;
  for (const button of document.querySelectorAll("button[data-mode]")) {
    button.setAttribute("aria-pressed", String(button.dataset.mode === mode));
  }
  setSplit(state.split);
}

function updateScale() {
  if (!state.frameWidth || widthMetres <= 0) return;
  const pixelsPerMetre = state.frameWidth / widthMetres;
  const tile = 105 / pixelsPerMetre;
  const factor = 10 ** Math.floor(Math.log10(tile));
  const units = [1, 2, 5, 10].reduce((best, item) => Math.abs(item * factor - tile) < Math.abs(best * factor - tile) ? item : best);
  const metres = units * factor;
  $("scale-value").textContent = humanLength(metres);
  $("scale-rule").style.width = `${Math.round(metres * pixelsPerMetre)}px`;
  $("scale").hidden = false;
  $("scale").setAttribute("aria-label", `画面比例尺 ${humanLength(metres)}`);
}

function layout() {
  if (!state.loaded) return;
  const w = viewport.clientWidth;
  const h = viewport.clientHeight;
  const fitWidth = Math.max(1, Math.min(w - 20, (h - 20) * state.aspect));
  const fitHeight = fitWidth / state.aspect;
  state.frameWidth = fitWidth * state.zoom;
  state.frameHeight = fitHeight * state.zoom;
  state.offsetX = clamp(state.offsetX, -(state.frameWidth - fitWidth) / 2, (state.frameWidth - fitWidth) / 2);
  state.offsetY = clamp(state.offsetY, -(state.frameHeight - fitHeight) / 2, (state.frameHeight - fitHeight) / 2);
  const x = (w - state.frameWidth) / 2 + state.offsetX;
  const y = (h - state.frameHeight) / 2 + state.offsetY;
  raster.style.width = `${state.frameWidth}px`;
  raster.style.height = `${state.frameHeight}px`;
  raster.style.left = `${x}px`;
  raster.style.top = `${y}px`;
  raster.style.setProperty("--grip", `${clamp((h / 2 - y) / state.frameHeight, 0.02, 0.98) * 100}%`);
  const labels = $("label-bar").style;
  labels.left = `${Math.max(12, x + 12)}px`;
  labels.right = `${Math.max(12, w - x - state.frameWidth + 12)}px`;
  labels.top = `${Math.max(12, y + 12)}px`;
  viewport.classList.toggle("can-pan", state.zoom > 1);
  $("zoom-value").value = `${Math.round(state.zoom * 100)}%`;
  $("zoom-in").disabled = state.zoom >= 4;
  $("zoom-out").disabled = state.zoom <= 1;
  updateScale();
}

function zoom(next, fromX = 0, fromY = 0) {
  if (!state.loaded) return;
  const value = clamp(next, 1, 4);
  const multiplier = value / state.zoom;
  state.offsetX = fromX + (state.offsetX - fromX) * multiplier;
  state.offsetY = fromY + (state.offsetY - fromY) * multiplier;
  state.zoom = value;
  layout();
}

function getImage(image, source) {
  return new Promise((resolve, reject) => {
    image.addEventListener("load", () => resolve([image.naturalWidth, image.naturalHeight]), { once: true });
    image.addEventListener("error", reject, { once: true });
    image.src = source;
  });
}

function handleEvents() {
  for (const button of document.querySelectorAll("button[data-mode]")) {
    button.addEventListener("click", () => changeMode(button.dataset.mode));
  }
  function swipeToClientX(clientX) {
    const { left, width } = raster.getBoundingClientRect();
    setSplit((clientX - left) / width * 100);
  }
  swipe.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) return;
    event.stopPropagation();
    swipe.setPointerCapture(event.pointerId);
    swipe.focus();
    swipeToClientX(event.clientX);
  });
  swipe.addEventListener("pointermove", (event) => {
    if (swipe.hasPointerCapture(event.pointerId)) swipeToClientX(event.clientX);
  });
  const sliderKeys = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, PageDown: -10, PageUp: 10 };
  swipe.addEventListener("keydown", (event) => {
    if (Object.hasOwn(sliderKeys, event.key)) {
      event.preventDefault();
      setSplit(state.split + sliderKeys[event.key] * (event.shiftKey ? 5 : 1));
    } else if (event.key === "Home" || event.key === "End") {
      event.preventDefault();
      setSplit(event.key === "Home" ? 0 : 100);
    }
  });
  viewport.addEventListener("pointerdown", (event) => {
    if (state.zoom <= 1 || event.button !== 0 || event.target.closest("button, .swipe")) return;
    state.pan = { x: event.clientX - state.offsetX, y: event.clientY - state.offsetY };
    viewport.setPointerCapture(event.pointerId);
    viewport.classList.add("is-panning");
  });
  viewport.addEventListener("pointermove", (event) => {
    if (!state.pan || !viewport.hasPointerCapture(event.pointerId)) return;
    state.offsetX = event.clientX - state.pan.x;
    state.offsetY = event.clientY - state.pan.y;
    layout();
  });
  viewport.addEventListener("lostpointercapture", () => {
    state.pan = null;
    viewport.classList.remove("is-panning");
  });
  viewport.addEventListener("wheel", (event) => {
    if (!state.loaded || event.target.closest("button")) return;
    event.preventDefault();
    const rect = viewport.getBoundingClientRect();
    zoom(state.zoom * Math.exp(-event.deltaY * .002), event.clientX - rect.left - rect.width / 2, event.clientY - rect.top - rect.height / 2);
  }, { passive: false });
  $("zoom-in").addEventListener("click", () => zoom(state.zoom * 1.35));
  $("zoom-out").addEventListener("click", () => zoom(state.zoom / 1.35));
  $("reset").addEventListener("click", () => {
    state.offsetX = 0;
    state.offsetY = 0;
    setSplit(50);
    zoom(1);
  });
  fullButton.hidden = !document.fullscreenEnabled;
  fullButton.addEventListener("click", async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await $("viewer").requestFullscreen();
    } catch {
      // The viewport remains usable if the host rejects fullscreen.
    }
  });
  document.addEventListener("fullscreenchange", () => {
    const active = document.fullscreenElement === $("viewer");
    const wording = active ? "退出全屏" : "全屏";
    setIcon(fullButton.querySelector("[data-icon]"), active ? "collapse" : "expand");
    $("fullscreen-label").textContent = wording;
    fullButton.title = wording;
  });
  new ResizeObserver(layout).observe(viewport);
}

async function startup() {
  for (const element of document.querySelectorAll("[data-icon]")) setIcon(element, element.dataset.icon);
  setupText();
  handleEvents();
  const modes = [...document.querySelectorAll("button[data-mode]")];
  modes.forEach((button) => { button.disabled = true; });
  try {
    const [pan, fused] = await Promise.all([
      getImage($("pan-image"), metadata.pan || "assets/pan.webp"),
      getImage($("fused-image"), metadata.fused || "assets/fused.webp"),
    ]);
    if (pan[0] !== fused[0] || pan[1] !== fused[1]) throw new Error("两幅影像的像元网格不一致");
    if (widthMetres > 0 && pan[0] !== pan[1]) throw new Error("展示影像必须使用正方形预览网格");
    setupDimensions(...pan);
    state.aspect = pan[0] / pan[1];
    state.loaded = true;
    raster.hidden = false;
    $("label-bar").hidden = false;
    $("map-tools").hidden = false;
    $("viewer-status").hidden = true;
    modes.forEach((button) => { button.disabled = false; });
    changeMode("compare");
    layout();
  } catch (error) {
    const message = error instanceof Error ? error.message : "请将页面和配套影像放在同一文件夹后重新打开";
    $("viewer-status").textContent = `无法加载对照影像。${message}。`;
  }
}

startup();
