(self.CBProviders = self.CBProviders || []).push({
  name: "haaretz",
  hosts: ["haaretz.co.il"],
  lang: "he",
  articleSelector: 'a[href*="/ty-article"]',
  isArticlePage: (loc) => /\/ty-article/.test(loc.pathname),
  titleSelector: "h1, h2, h3, .title"
});
