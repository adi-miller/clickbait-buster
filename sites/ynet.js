// Site provider. See README "Adding a site".
(self.CBProviders = self.CBProviders || []).push({
  name: "ynet",
  hosts: ["ynet.co.il"],
  lang: "he",
  // Links that point to an article (or special-project page) the user can ask about.
  articleSelector: 'a[href*="/article/"]:not([href*="/radio/"]), a[href*="//cz.ynet.co.il/"], a[href*="//p.ynet.co.il/"], a[href*="//www.icar.co.il/"], a[href*="//icar.co.il/"]',
  // Is the current page itself an article?
  isArticlePage: (loc) => /\/article\//.test(loc.pathname) && !/\/radio\//.test(loc.pathname),
  // Element holding the real headline inside a link, so labels like "בלעדי" aren't glued to it.
  titleSelector: "h1, h2, h3, .slotTitle, .title"
});
