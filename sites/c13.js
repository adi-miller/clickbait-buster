(self.CBProviders = self.CBProviders || []).push({
  name: "c13",
  hosts: ["13tv.co.il"],
  lang: "he",
  articleSelector: 'a[href*="/item/"]',
  linkFilter: (a) => !/\/(clips|videos?)\//.test(new URL(a.href, location.href).pathname),
  isArticlePage: (loc) => /\/item\//.test(loc.pathname) && !/\/(clips|videos?)\//.test(loc.pathname),
  titleSelector: "h1, h2, h3, .title"
});
