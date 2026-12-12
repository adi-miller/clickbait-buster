const $ = (id) => document.getElementById(id);
const NAMES = { openrouter: "OpenRouter", azure: "Azure OpenAI", openai: "OpenAI", anthropic: "Anthropic", custom: "Custom" };

async function render() {
  const c = await chrome.storage.local.get({ provider: "openai", apiKey: "", model: "", models: [] });
  const ready = !!c.model && (!!c.apiKey || c.provider === "custom");
  $("state").innerHTML = "";
  const dot = Object.assign(document.createElement("span"), { className: "dot" + (ready ? " ok" : "") });
  $("state").append(dot, ready ? `${NAMES[c.provider] || c.provider} · ${c.model}` : "Not set up yet");

  const list = [...new Set([c.model, ...c.models].filter(Boolean))];
  $("modelWrap").hidden = list.length < 2;
  $("model").replaceChildren(...list.map((m) => Object.assign(document.createElement("option"), { value: m, textContent: m, selected: m === c.model })));
}

$("model").onchange = async () => {
  await chrome.storage.local.set({ model: $("model").value });
  render();
};
$("settings").onclick = () => {
  chrome.runtime.openOptionsPage();
  window.close();
};
render();
