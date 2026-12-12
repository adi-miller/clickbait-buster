(self.CBProviders = self.CBProviders || []).push({
  name: "kan",
  hosts: ["kan.org.il"],
  lang: "he",
  articleSelector: 'a[href*="/content/kan-news/"]',
  // Articles end in a numeric id (/content/kan-news/politic/1129070/); section pages don't.
  linkFilter: (a) => /\/\d{5,}\/?$/.test(new URL(a.href, location.href).pathname),
  isArticlePage: (loc) => /^\/content\/kan-news\/.+\/\d{5,}\/?$/.test(loc.pathname),
  titleSelector: "h1, h2, h3, .title"
});
