# Privacy Policy

**Clickbait Buster** (the "extension") is a browser extension for Microsoft Edge and Google Chrome. Last updated: December 2026.

In short: the extension has no server of its own. It collects no analytics or telemetry and never sends your data to its developer. Everything it does happens in your browser, and the only external service that receives article content is the LLM provider **you** configure.

## What the extension does with data

| Data | What happens to it | Where it goes |
|---|---|---|
| **Article text, title and URL** of an article you open from the ✨ charm | Fetched by the extension, then sent with your questions to generate a summary and answers | Only the LLM provider and endpoint you configured (for example OpenAI, Anthropic, OpenRouter, Azure OpenAI, or a local server) |
| **Your questions and the conversation** | Sent to the same provider for follow-up answers. Conversations are kept in memory only and are lost when you close or reload the tab | Your configured LLM provider |
| **Provider settings** (provider, base URL, API key, selected model, list of models) | Stored locally in `chrome.storage.local`. The API key is only readable by the extension's own background and settings pages, not by web pages or content scripts. Removing the extension deletes it | Stays on your device. The key is sent only to the provider endpoint you configured, as an authentication header |
| **Cookies for the news site** | When you open an article, the extension fetches the article page with your browser's cookies for that site, so articles you subscribe to are read in full. Cookies are not stored, read, or forwarded by the extension | Sent only to the news site you are already reading, as in normal browsing |
| **Feedback (👍/👎)** | Nothing is sent automatically. The extension opens a pre-filled GitHub issue in a new tab, in your own signed-in GitHub account. You choose what to include (provider, model, article link, the model's last response, your comment) and press Submit yourself. Issues are public | GitHub, only if you submit the issue |
| **Feedback comment** | If you write a comment, it is also sent to your configured LLM provider to generate a short issue title | Your configured LLM provider |

## What the extension does not do

- It does not collect, log, sell or share personal data, browsing history or page content with the developer or any third party.
- It does not use analytics, advertising, tracking or remote code.
- It does not read pages outside the supported news sites. It activates only on the news sites listed in the extension's permissions.
- It does not store article text, conversations or your questions on disk.

## Your LLM provider

Article content and your questions are processed by the provider you choose. That provider's own terms and privacy policy apply to that data, and the extension has no control over it. Choose a provider you trust, or run a local model if you want the data to stay on your machine.

## Permissions

The extension requests only the permissions it needs. See [STORE.md](STORE.md#permission-justifications) for the full list and the reason for each.

## Children

The extension is not directed at children and collects no data from anyone.

## Changes to this policy

Changes will be published in this file in the project repository. The version history is available at <https://github.com/adi-miller/clickbait-buster/commits/main/PRIVACY.md>.

## Contact

Questions or requests: open an issue at <https://github.com/adi-miller/clickbait-buster/issues>.
