(self.CBProviders = self.CBProviders || []).push({
  name: "israelhayom",
  hosts: ["israelhayom.co.il"],
  lang: "he",
  articleSelector: 'a[href*="/article/"]',
  isArticlePage: (loc) => /\/article\/\d+/.test(loc.pathname),
  titleSelector: "h1, h2, h3, .title"
});
