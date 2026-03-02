function lastValue(ds) {
    let ans = null;
    if (!ds?.data?.length) ans = undefined;
    else ans = ds.data[ds.data.length - 1][1];
    return ans;
}

function setValue(id, value) {
    const element = document.getElementById(id);
    if (element) element.textContent = value;
}

function setTitle(id, text) {
    const titleElement = document.getElementById(id);
    if (titleElement) titleElement.textContent = text;
}

self.onDataUpdated = function () {
    const data =  self.ctx.data || [];
    const map = {};

    const key = data[0]?.dataKey?.name;
    map[key] = lastValue(data[0]);
    
    const title = key
    const value = map[key];

    setTitle("title", title);
    setValue("value", value);
};

self.onInit = function () {
    self.onDataUpdated();
};