(self.CBProviders = self.CBProviders || []).push({
  name: "jpost",
  hosts: ["jpost.com"],
  lang: "en",
  articleSelector: 'a[href*="/article-"], a[href*="/live-updates-"]',
  isArticlePage: (loc) => /\/(article|live-updates)-\d+/.test(loc.pathname),
  titleSelector: "h1, h2, h3, .title"
});
