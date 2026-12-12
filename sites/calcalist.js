(self.CBProviders = self.CBProviders || []).push({
  name: "calcalist",
  hosts: ["calcalist.co.il"],
  lang: "he",
  articleSelector: 'a[href*="/article/"]',
  isArticlePage: (loc) => /\/article\//.test(loc.pathname),
  titleSelector: "h1, h2, h3, .title"
});
