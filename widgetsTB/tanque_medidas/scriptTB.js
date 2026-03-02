// ===== ThingsBoard (Latest Values) =====
function lastValue(ds) {
  if (!ds?.data?.length) return undefined;
  return ds.data[ds.data.length - 1][1];
}

// ===== Helpers =====
function fmt(n, dec = 0) {
  if (!isFinite(n)) return "-";
  return n.toLocaleString(undefined, {
    minimumFractionDigits: dec,
    maximumFractionDigits: dec
  });
}

function convertToPercentage(value, minValue, maxValue) {
  const ans = ((value - minValue) / (maxValue - minValue)) * 100;
  return Number.isFinite(ans) ? ans : NaN;
}

function clampPercentage(value) {
  if (!isFinite(value)) return NaN;
  if (value < 0) return 0;
  if (value > 100) return 100;
  return value;
}

function setHeight(waterLevelElement, pct) {
  if (waterLevelElement && isFinite(pct)) {
    waterLevelElement.style.height = pct + "%";
  }
}

function setText(levelElement, pct) {
  if (!levelElement) return;
  if (!isFinite(pct)) {
    levelElement.innerHTML = "-";
    return;
  }
  levelElement.innerHTML = fmt(pct, 0) + "%";
}

function setStatus(statusElement, pct) {
  if (!statusElement) return;

  if (!isFinite(pct)) {
    statusElement.innerHTML = "Sin dato";
    statusElement.style.border = "1px solid rgba(239, 249, 255, 0.25)";
    statusElement.style.color = "rgba(239, 249, 255, 0.7)";
    statusElement.style.backgroundColor = "rgba(239, 249, 255, 0.08)";
    return;
  }

  if (pct < 30) {
    statusElement.innerHTML = "Bajo";
    statusElement.style.border = "1px solid rgb(37, 163, 85)";
    statusElement.style.color = "rgb(37, 163, 85)";
    statusElement.style.backgroundColor = "rgba(37, 163, 85, 0.3)";
  } else if (pct < 70) {
    statusElement.innerHTML = "Medio";
    statusElement.style.border = "1px solid rgb(218, 180, 28)";
    statusElement.style.color = "rgb(218, 180, 28)";
    statusElement.style.backgroundColor = "rgba(218, 180, 28, 0.3)";
  } else {
    statusElement.innerHTML = "Alto";
    statusElement.style.border = "1px solid rgb(218, 28, 28)";
    statusElement.style.color = "rgb(218, 28, 28)";
    statusElement.style.backgroundColor = "rgba(218, 28, 28, 0.3)";
  }
}

// ===== Aislamiento por contenedor (para no pisar widgets) =====
function getRoot() {
  if (self?.ctx?.$container?.[0]) return self.ctx.$container[0];
  if (self?.ctx?.container) return self.ctx.container;
  return null;
}

function q(selector) {
  const root = getRoot();
  return root ? root.querySelector(selector) : null;
}

function setSimpleText(selector, value) {
  const el = q(selector);
  if (!el) return;
  el.textContent = value;
}

function setMinMax(minLevel, maxLevel, unit = "", decimals = 0) {
  const minEl = q("#tank_min");
  const maxEl = q("#tank_max");
  if (minEl) minEl.textContent = isFinite(minLevel) ? fmt(Number(minLevel), decimals) + (unit ? " " + unit : "") : "-";
  if (maxEl) maxEl.textContent = isFinite(maxLevel) ? fmt(Number(maxLevel), decimals) + (unit ? " " + unit : "") : "-";
}

function findDsByKeyName(dataArr, keyName) {
  if (!keyName) return null;
  return dataArr.find(x => x?.dataKey?.name === keyName) || null;
}

// ===== Render =====
function renderTank({
  title,
  percentSourceValue,
  minLevel,
  maxLevel,
  levelRaw,
  levelUnit,
  levelDecimals,
  volumeRaw,
  volumeUnit,
  volumeDecimals
}) {
  if (title) setSimpleText("#tank_title", title);

  setSimpleText("#tank_level_unit", levelUnit || "");
  setSimpleText("#tank_volume_unit", volumeUnit || "");

  const waterLevelElement = q("#water_level");
  const pctEl = q("#tank_level");
  const statusEl = q("#tank_status");

  const pctRaw = convertToPercentage(Number(percentSourceValue), Number(minLevel), Number(maxLevel));
  const pct = clampPercentage(pctRaw);

  setHeight(waterLevelElement, pct);
  setText(pctEl, pct);
  setStatus(statusEl, pct);

  setMinMax(minLevel, maxLevel, levelUnit || "", levelDecimals || 0);

  setSimpleText("#tank_level_raw", isFinite(Number(levelRaw)) ? fmt(Number(levelRaw), levelDecimals || 0) : "-");
  setSimpleText("#tank_volume", isFinite(Number(volumeRaw)) ? fmt(Number(volumeRaw), volumeDecimals || 0) : "-");
}

// ===== ThingsBoard (functions)=====
self.onInit = function () {
};

self.onDataUpdated = function () {
  const s = self.ctx.settings || {};
  const dataArr = self.ctx.data || [];
  const minLevel = parseFloat(s.minLevel ?? 0);
  const maxLevel = parseFloat(s.maxLevel ?? 100);
  const levelValue = lastValue(dataArr[0]);
  const volumeValue = lastValue(dataArr[1]);
  
  console.log(levelValue, volumeValue);

  renderTank({
    title: s.title || "Nivel del Tanque",
    percentSourceValue: levelValue,   
    minLevel,
    maxLevel,

    levelRaw: levelValue,             
    levelUnit: s.levelUnit ?? "",
    levelDecimals: s.levelDecimals ?? 0,                 

    volumeRaw: volumeValue,
    volumeUnit: s.volumeUnit ?? "",
    volumeDecimals: s.volumeDecimals ?? 0
  });
};

self.onDestroy = function () {};