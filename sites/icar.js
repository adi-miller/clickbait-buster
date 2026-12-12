(self.CBProviders = self.CBProviders || []).push({
  name: "icar",
  hosts: ["icar.co.il"],
  lang: "he",
  articleSelector: 'a[href*="/news/"]',
  // Articles are /news/<id>; the /news section index is not.
  linkFilter: (a) => /^\/news\/[^/]+\/?$/.test(new URL(a.href, location.href).pathname),
  isArticlePage: (loc) => /^\/news\/[^/]+\/?$/.test(loc.pathname),
  titleSelector: "h1, h2, h3, .title"
});
