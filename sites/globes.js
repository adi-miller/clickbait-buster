(self.CBProviders = self.CBProviders || []).push({
  name: "globes",
  hosts: ["globes.co.il"],
  lang: "he",
  articleSelector: 'a[href*="article.aspx?did="], a[href*="sparticle.aspx?did="]',
  // The article id is in the query string.
  keepQuery: ["did"],
  isArticlePage: (loc) => /\/(sp)?article\.aspx$/i.test(loc.pathname) && /[?&]did=/.test(loc.search),
  titleSelector: "h1, h2, h3, .title"
});
