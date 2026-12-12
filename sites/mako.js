(self.CBProviders = self.CBProviders || []).push({
  name: "mako",
  hosts: ["mako.co.il", "n12.co.il"],
  lang: "he",
  articleSelector: 'a[href*="/Article-"]',
  isArticlePage: (loc) => /\/Article-[0-9a-f]+\.htm/i.test(loc.pathname),
  titleSelector: "h1, h2, h3, .title"
});
