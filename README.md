# Clickbait Buster

A Chrome / Edge extension that answers questions about news articles using **your own** LLM provider.

Hover over an article teaser on a supported news site and a ✨ charm appears next to the headline. Click it to open a small chat popup that:

- reads the full article and gives a short, no-nonsense summary that answers the headline's question straight away
- suggests up to 3 follow-up questions the article can actually answer
- lets you ask your own follow-up questions
- lets you rate the answer 👍/👎 and optionally send feedback as a GitHub issue

Currently it activates on `ynet.co.il`.

## Privacy

- There is no backend. The extension talks directly from your browser to the LLM provider you configure.
- Your API key is stored only in the browser's local extension storage (`chrome.storage.local`). Removing the extension deletes it.
- Article text is sent to your provider to generate answers. Nothing is sent anywhere else.
- Feedback is never sent automatically. 👍/👎 opens a pre-filled GitHub issue in your own signed-in account, and you choose what to share (provider, model, article link, the model's response, your comment) and click Submit yourself.

## Download

Option A, clone:

```
git clone https://github.com/adi-miller/clickbait-buster.git
```

Option B, download a zip: on the [repo page](https://github.com/adi-miller/clickbait-buster) click **Code → Download ZIP**, then extract it to a folder you will keep (the browser loads the extension from that folder).

## Install

1. Open `edge://extensions` (Edge) or `chrome://extensions` (Chrome).
2. Turn on **Developer mode**.
3. Click **Load unpacked** and select the extension folder (the one containing `manifest.json`).
4. Click the extension's puzzle-piece icon and pin **Clickbait Buster**.

To update: run `git pull` (or re-download the zip over the same folder), click the reload icon on the extension card, and refresh the news tab.

## Configure

Click the extension icon (or **Details → Extension options**) to open the settings page.

1. Choose a **provider**.
2. Fill in the **Base URL** if needed.
3. Paste your **API key**.
4. Load the model list and pick a **model**, then save.
5. The browser will ask permission to reach the provider's host. Allow it.

| Provider | Base URL | Notes |
|---|---|---|
| OpenAI | `https://api.openai.com/v1` (preset) | Model = model name, e.g. `gpt-4o-mini` |
| Anthropic | `https://api.anthropic.com/v1` (preset) | Claude models |
| GitHub Models | `https://models.github.ai/inference` (preset) | Free tier. Use a fine-grained token with **Models: read**. Model ids like `openai/gpt-4.1` |
| OpenRouter | `https://openrouter.ai/api/v1` (preset) | One key for many models, e.g. `anthropic/claude-sonnet-4` |
| Azure OpenAI | `https://<resource>.cognitiveservices.azure.com/openai/v1` | Auth uses the `api-key` header. Model = your **deployment name** |
| Custom | any OpenAI-compatible `/v1` endpoint | Must support streaming chat completions |

Tips:

- No trailing slash on the Base URL.
- Fast, non-reasoning models give the quickest summaries. For reasoning models the extension asks for minimal reasoning effort.
- "Failed to fetch" usually means a wrong Base URL, a wrong key, or a denied host permission.

## Use

1. Open a supported news site.
2. Hover over an article teaser and click the ✨ next to the headline.
3. Read the summary, tap a suggested question, or type your own.
4. Use 👍/👎 to send feedback.

## Files

- `manifest.json`: extension manifest (Manifest V3)
- `content.js`: charm, chat popup, and feedback UI
- `background.js`: provider calls, article fetching, streaming
- `options.html` / `options.js`: settings page

## Adding a site

Each site is a small "provider" file; the site is enabled automatically by its manifest entry.

1. Create `sites/<name>.js`:
   ```js
   (self.CBProviders = self.CBProviders || []).push({
     name: "example",
     hosts: ["example.com"],
     lang: "en",                                   // UI language (see i18n.js); falls back to <html lang>
     articleSelector: 'a[href*="/news/"]',          // links to articles
     isArticlePage: (loc) => /\/news\//.test(loc.pathname),
     titleSelector: "h1, h2, h3"                    // headline inside a link
   });
   ```
2. In `manifest.json` add the site to `host_permissions` (`https://*.example.com/*`) and a `content_scripts` entry with `"js": ["i18n.js", "sites/<name>.js", "content.js"]`.
3. The article-fetch allow-list is derived from `host_permissions`, so nothing else is needed.

## Languages

The UI follows the site's language (`lang` in the provider, else `<html lang>`), including right-to-left layout. Hebrew and English ship in `i18n.js`; add a block there for more (missing keys fall back to English). The model answers in the language of the article.

## Feedback and issues

Use the in-app 👍/👎, or open an [issue](https://github.com/adi-miller/clickbait-buster/issues).
