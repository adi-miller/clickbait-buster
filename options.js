const $ = (id) => document.getElementById(id);
const status = (t) => ($("status").textContent = t);

chrome.storage.local.get({ provider: "openai", baseUrl: "", apiKey: "", model: "" }).then((c) => {
  for (const k of Object.keys(c)) $(k).value = c[k];
});

function current() {
  return { provider: $("provider").value, baseUrl: $("baseUrl").value.trim(), apiKey: $("apiKey").value.trim(), model: $("model").value.trim() };
}

async function ensureOrigin(baseUrl) {
  if (!baseUrl) return true;
  const origin = new URL(baseUrl).origin + "/*";
  return chrome.permissions.request({ origins: [origin] });
}

$("load").onclick = async () => {
  status("Loading models...");
  const cfg = current();
  try {
    if (!(await ensureOrigin(cfg.baseUrl))) return status("Permission for that host was denied.");
  } catch (e) {
    return status("Invalid base URL.");
  }
  await chrome.storage.local.set(cfg); // background reads the key from storage
  const r = await chrome.runtime.sendMessage({ type: "listModels", override: cfg });
  if (!r.ok) return status("Error: " + r.error);
  $("models").replaceChildren(...r.models.map((m) => Object.assign(document.createElement("option"), { value: m })));
  status(`${r.models.length} models loaded. Pick one in the Model field.`);
};

$("save").onclick = async () => {
  const cfg = current();
  try {
    if (!(await ensureOrigin(cfg.baseUrl))) return status("Permission for that host was denied.");
  } catch (e) {
    return status("Invalid base URL.");
  }
  await chrome.storage.local.set(cfg);
  status("Saved.");
};
