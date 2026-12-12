# Store submission notes

Reference for publishing to the Microsoft Edge Add-ons store (the Chrome Web Store takes the same package). Not part of the extension.

## Privacy policy URL

<https://github.com/adi-miller/clickbait-buster/blob/main/PRIVACY.md>

## Package

Zip the runtime files with `manifest.json` at the zip root (run from the repo root):

```powershell
Compress-Archive -Force -DestinationPath clickbait-buster.zip -Path manifest.json,background.js,content.js,i18n.js,ui.css,options.html,options.js,popup.html,popup.js,icons\*.png,sites
```

Store logo: `icons/icon300.png` (or `icons/icon128.png`). Screenshots (1280×800) are taken separately.

## Listing

**Name:** Clickbait Buster

**Short description (EN):** Ask questions about news articles and get quick, no-bait summaries using your own LLM provider.

**Short description (HE):** סיכומים בלי פיתיון ושאלות על כתבות חדשות, עם ספק ה-LLM שלך.

**Long description (EN):**
Clickbait Buster adds a ✨ to article cards on supported Israeli news sites. Click it to get a short, sassy, spoiler-first summary of the full article, a few follow-up questions, and a chat grounded in the article text.

- Bring your own LLM: OpenAI, Anthropic, OpenRouter, Azure OpenAI, or any OpenAI-compatible endpoint, including local servers.
- No backend, no analytics, no account. Your API key stays in your browser.
- Works in Hebrew and English.
- Optional 👍/👎 feedback opens a pre-filled GitHub issue that you review and submit yourself.

You need an API key for an LLM provider. The extension does not include one.

**Long description (HE):**
Clickbait Buster מוסיף ✨ לכרטיסי כתבות באתרי חדשות ישראליים נתמכים. לחיצה עליו מציגה סיכום קצר, שנון וחושף-ספוילרים של הכתבה המלאה, כמה שאלות המשך, ושיחה שמבוססת על טקסט הכתבה.

- ספק ה-LLM שלך: OpenAI, ‏Anthropic, ‏OpenRouter, ‏Azure OpenAI או כל נקודת קצה תואמת OpenAI, כולל שרתים מקומיים.
- בלי שרת, בלי אנליטיקס ובלי חשבון. מפתח ה-API נשאר בדפדפן שלך.
- עובד בעברית ובאנגלית.
- משוב 👍/👎 אופציונלי פותח Issue מוכן ב-GitHub שאתה בודק ושולח בעצמך.

נדרש מפתח API של ספק LLM. התוסף לא כולל מפתח.

**Category:** Productivity (or News & Weather)

**Support URL:** <https://github.com/adi-miller/clickbait-buster/issues>

**Website:** <https://github.com/adi-miller/clickbait-buster>

## Single purpose

Summarize news articles and answer questions about them, using the LLM provider the user configures.

## Permission justifications

| Permission | Why |
|---|---|
| `storage` | Saves the user's provider, base URL, API key and chosen model locally (`chrome.storage.local`). |
| Host permissions for news sites (`*.ynet.co.il`, `*.calcalist.co.il`, `*.ynetnews.com`, `*.walla.co.il`, `*.maariv.co.il`, `*.israelhayom.co.il`, `*.mako.co.il`, `*.n12.co.il`, `*.13tv.co.il`, `*.icar.co.il`, `*.timesofisrael.com`, `*.jpost.com`, `*.haaretz.co.il`, `*.kan.org.il`, `*.globes.co.il`, `*.themarker.com`) | Content scripts add the ✨ button next to article links on these sites. The background worker fetches the full text of the article the user clicked, including pages on other subdomains. Requests use the user's own cookies so subscribers can read paywalled articles in full. |
| `https://api.openai.com/*`, `https://api.anthropic.com/*`, `https://openrouter.ai/*` | Calls to the LLM provider the user picked in settings. |
| Optional: `https://*/*`, `http://localhost/*`, `http://127.0.0.1/*` | Requested at runtime, only for the exact host the user types as a custom, Azure or local LLM endpoint. The user sees the browser's permission prompt. Nothing is requested unless the user configures such an endpoint. |

No remote code is loaded. All scripts are bundled in the package.

## Notes for certification testers

The extension needs an LLM API key to produce summaries. Without one, clicking ✨ shows a setup message that links to the settings page.

To test:

1. Open the extension's settings, choose a provider (for example OpenAI), paste an API key, press **Load models**, pick a model, and press **Save**.
2. Open <https://www.ynet.co.il/> and hover over an article card. A ✨ appears. Click it.
3. A panel opens, streams a summary, shows question pills, and accepts follow-up questions.
4. 👍/👎 opens a consent card, then a pre-filled GitHub issue in a new tab (nothing is sent without the user clicking through).

A test API key can be provided on request through the certification notes field.

## Data disclosures (store questionnaire)

- **Collects user data:** No data is collected by the developer. Website content (article text and URL) is sent by the extension to the user's own configured LLM provider to fulfil the single purpose. Authentication information (API key) is stored locally on the device.
- **Sold or transferred to third parties:** No, except as described above to the user-configured provider.
- **Used for unrelated purposes or creditworthiness:** No.
- **Remote code:** No.
