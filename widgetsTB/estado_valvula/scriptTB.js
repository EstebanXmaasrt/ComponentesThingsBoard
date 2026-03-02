function lastValue(ds) {
  if (!ds?.data?.length) return undefined;
  return ds.data[ds.data.length - 1][1];
}

function getRoot() {
  if (self?.ctx?.$container?.[0]) return self.ctx.$container[0];
  if (self?.ctx?.container) return self.ctx.container;
  return null;
}

function q(selector) {
  const root = getRoot();
  return root ? root.querySelector(selector) : null;
}

function isOpen(state) {
  return (
    state === true ||
    state === "true" ||
    state === 1 ||
    state === "1" ||
    (typeof state === "string" && state.toLowerCase() === "on")
  );
}

function setStatus(selector, state) {
  const status = q(selector);
  if (!status) return;

  if (isOpen(state)) {
    status.innerHTML = "Abierta";
    status.style.border = "1px solid rgb(37, 163, 85)";
    status.style.color = "rgb(37, 163, 85)";
    status.style.backgroundColor = "rgba(37, 163, 85, 0.3)";
  } else {
    status.innerHTML = "Cerrada";
    status.style.border = "1px solid rgb(218, 28, 28)";
    status.style.color = "rgb(218, 28, 28)";
    status.style.backgroundColor = "rgba(218, 28, 28, 0.3)";
  }
}

self.onInit = function () {
  self.onDataUpdated();
};

self.onDataUpdated = function () {
  const data = self.ctx.data || [];
  const state_value = lastValue(data[0]);
  setStatus("#valvula", state_value);
};

self.onDestroy = function () {};