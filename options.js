const $ = (id) => document.getElementById(id);
const status = (t, kind = "") => {
  $("status").textContent = t;
  $("status").className = kind;
};

const HINTS = {
 openrouter: "Sign in with Google or GitHub, add credits, create a key. Model ids look like anthropic/claude-sonnet-4.",
  azure: "Base URL: https://RESOURCE.openai.azure.com/openai/v1. Model = your deployment name.",
  openai: "Uses https://api.openai.com/v1 unless you set a Base URL.",
  anthropic: "Uses https://api.anthropic.com/v1 unless you set a Base URL.",
  custom: "Any OpenAI-compatible endpoint. Base URL is required; the key may be empty (e.g. Ollama)."
};
const LINKS = {
 openrouter: ["Get a key", "https://openrouter.ai/keys"],
  openai: ["Get a key", "https://platform.openai.com/api-keys"],
  anthropic: ["Get a key", "https://console.anthropic.com/settings/keys"]
};
const showHint = () => {
  const p = $("provider").value;
  $("providerHint").textContent = HINTS[p] || "";
  const l = LINKS[p];
  $("keyLink").textContent = l ? l[0] + " ↗" : "";
  if (l) $("keyLink").href = l[1]; else $("keyLink").removeAttribute("href");
};
$("provider").onchange = showHint;

function fillModels(list) {
  $("models").replaceChildren(...list.map((m) => Object.assign(document.createElement("option"), { value: m })));
}

chrome.storage.local.get({ provider: "openai", baseUrl: "", apiKey: "", model: "", models: [] }).then((c) => {
  for (const k of ["provider", "baseUrl", "apiKey", "model"]) $(k).value = c[k];
  fillModels(c.models);
  showHint();
});

$("reveal").onclick = () => {
  const show = $("apiKey").type === "password";
  $("apiKey").type = show ? "text" : "password";
  $("reveal").textContent = show ? "Hide" : "Show";
};

function current() {
  return { provider: $("provider").value, baseUrl: $("baseUrl").value.trim(), apiKey: $("apiKey").value.trim(), model: $("model").value.trim() };
}

async function ensureOrigin(baseUrl) {
  if (!baseUrl) return true;
  const origin = new URL(baseUrl).origin + "/*";
  return chrome.permissions.request({ origins: [origin] });
}

async function prepare() {
  const cfg = current();
  try {
    if (!(await ensureOrigin(cfg.baseUrl))) {
      status("Permission for that host was denied.", "err");
      return null;
    }
  } catch (e) {
    status("Invalid base URL.", "err");
    return null;
  }
  return cfg;
}

async function fetchModels(cfg) {
  const r = await chrome.runtime.sendMessage({ type: "listModels", override: cfg });
  if (!r.ok) throw new Error(r.error);
  fillModels(r.models);
  // Settings are saved only once the provider accepted them.
  await chrome.storage.local.set({ ...cfg, models: r.models });
  return r.models;
}

$("load").onclick = async () => {
  status("Loading models...");
  const cfg = await prepare();
  if (!cfg) return;
  try {
    const m = await fetchModels(cfg);
    status(`${m.length} models loaded. Pick one in the Model field.`, "ok");
  } catch (e) {
    status("Error: " + e.message, "err");
  }
};

$("test").onclick = async () => {
  status("Testing...");
  const cfg = await prepare();
  if (!cfg) return;
  try {
    const m = await fetchModels(cfg);
    status(`Connected. ${m.length} models available.`, "ok");
  } catch (e) {
    status("Connection failed: " + e.message, "err");
  }
};

$("save").onclick = async () => {
  const cfg = await prepare();
  if (!cfg) return;
  await chrome.storage.local.set(cfg);
  status("Saved.", "ok");
};
