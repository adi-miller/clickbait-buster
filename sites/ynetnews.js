(self.CBProviders = self.CBProviders || []).push({
  name: "ynetnews",
  hosts: ["ynetnews.com"],
  lang: "en",
  articleSelector: 'a[href*="/article/"]',
  isArticlePage: (loc) => /\/article\//.test(loc.pathname),
  titleSelector: "h1, h2, h3, .slotTitle, .title"
});
