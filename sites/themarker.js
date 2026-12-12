(self.CBProviders = self.CBProviders || []).push({
  name: "themarker",
  hosts: ["themarker.com"],
  lang: "he",
  articleSelector: 'a[href*="/ty-article"]',
  isArticlePage: (loc) => /\/ty-article/.test(loc.pathname),
  titleSelector: "h1, h2, h3, .title"
});
