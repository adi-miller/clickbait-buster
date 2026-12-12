// Site provider. See README "Adding a site".
(self.CBProviders = self.CBProviders || []).push({
  name: "walla",
  hosts: ["walla.co.il"],
  lang: "he",
  articleSelector: 'a[href*="/news/"]',
  // Articles end in a numeric id (/news/politics/383965556); section pages (/news/politics) don't.
  linkFilter: (a) => /\/\d{6,}\/?$/.test(new URL(a.href, location.href).pathname),
  isArticlePage: (loc) => /\/\d{6,}\/?$/.test(loc.pathname),
  titleSelector: "h1, h2, h3, .title"
});
