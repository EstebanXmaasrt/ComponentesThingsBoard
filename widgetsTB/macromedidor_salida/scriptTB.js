function lastValue(item) {
  if (!item?.data?.length) return undefined;
  return item.data[item.data.length - 1][1];
}

function toNumber(v) {
  const n = Number(v);
  return Number.isFinite(n) ? n : undefined;
}

function porcentage(caudal, CAUDAL_MIN, CAUDAL_MAX) {
  const c = Number(caudal);
  if (!Number.isFinite(c)) return 0;
  let ans = ((c - CAUDAL_MIN) / (CAUDAL_MAX - CAUDAL_MIN)) * 100;
  return ans;
}

function widthFromPorcentage(pct) {
  const p = Number(pct);
  if (!Number.isFinite(p)) return "0%";
  return `${Math.max(0, Math.min(100, p))}%`;
}

function fmt(n, dec = 2) {
  const num = Number(n);
  if (!Number.isFinite(num)) return "-";
  return num.toFixed(dec);
}

function isCaudalKey(key) {
  return String(key).toLowerCase().includes("caudal");
}

function isTotalizerKey(key) {
  return String(key).toLowerCase().includes("totalizador");
}

function createCaudalBlock(caudalIndex, caudalValue, CAUDAL_MIN, CAUDAL_MAX) {
  const block = document.createElement("div");
  block.classList.add("mm-caudal-block");

  const pct = porcentage(caudalValue, CAUDAL_MIN, CAUDAL_MAX);
  const width = widthFromPorcentage(pct);

  block.innerHTML = `
    <div class="mm-caudal-header">
      Caudal ${caudalIndex}: <span class="mm-flow">${fmt(caudalValue)} L/s</span>
    </div>

    <div class="mm-progress-labels">
      <span>0%</span>
      <span class="mm-mid-label">${fmt(pct)}%</span>
      <span>100%</span>
    </div>

    <div class="mm-progress-track">
      <div class="mm-progress-bar" style="width:${width}"></div>
    </div>

    <div class="mm-grid" id="grid_caudal_2_${caudalIndex}"></div>
  `;

  return block;
}

function addTotalizerToGrid(gridEl, totalIndex, value) {
  const totalizerDiv = document.createElement("div");
  totalizerDiv.classList.add("mm-mini-card");

  totalizerDiv.innerHTML = `
    <div class="mm-mini-head">
      <span class="material-symbols-outlined mm-mini-icon">analytics</span>
      <p class="mm-mini-label">Totalizador ${totalIndex}</p>
    </div>
    <p class="mm-mini-value">${fmt(value)}<span class="mm-unit">m³</span></p>
  `;

  gridEl.appendChild(totalizerDiv);
}

function renderMacromedidor(items, CAUDAL_MIN, CAUDAL_MAX) {
  const container = document.getElementById("groupsContainer2");
  if (!container) return;

  container.innerHTML = "";

  let caudalIndex = 0;
  let totalIndex = 0;
  let currentGrid = null;

  for (let i = 0; i < items.length; i++) {
    const { key, value } = items[i];

    if (isCaudalKey(key)) {
      caudalIndex++;
      totalIndex = 0;

      const block = createCaudalBlock(caudalIndex, value, CAUDAL_MIN, CAUDAL_MAX);
      container.appendChild(block);

      currentGrid = document.getElementById(`grid_caudal_2_${caudalIndex}`);
      continue;
    }

    if (isTotalizerKey(key) && currentGrid) {
      totalIndex++;
      addTotalizerToGrid(currentGrid, totalIndex, value);
    }
  }
}

self.onInit = function () {
};

self.onDataUpdated = function () {
    
  const CAUDAL_MIN = parseFloat(self.ctx.settings.caudalMin || 2);
  const CAUDAL_MAX = parseFloat(self.ctx.settings.caudalMax || 7);
  
  const data = self.ctx.data || [];

  const items = data.map(item => {
    const key = item?.dataKey?.name || "";
    const value = toNumber(lastValue(item));
    return { key, value };
  });

  renderMacromedidor(items, CAUDAL_MIN, CAUDAL_MAX);
};