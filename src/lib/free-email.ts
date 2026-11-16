// Email providers anyone can sign up for. An address at one of these proves
// someone can open that inbox, but says nothing about where they study or
// work, so it does not earn the "@school-or-company" verified badge and does
// not count as being "in the same network" as other users.
const FREE_EMAIL_DOMAINS = new Set([
  "gmail.com",
  "googlemail.com",
  "icloud.com",
  "me.com",
  "mac.com",
  "aol.com",
  "msn.com",
  "proton.me",
  "protonmail.com",
  "pm.me",
  "tutanota.com",
  "tuta.io",
  "fastmail.com",
  "zoho.com",
  "yandex.com",
  "mail.com",
  "gmx.com",
  "gmx.net",
  "hey.com",
  "qq.com",
  "163.com",
  "126.com",
  "naver.com",
  "daum.net",
]);

// Providers that run under many country domains (yahoo.co.uk, hotmail.fr, ...).
const FREE_EMAIL_FAMILY = /^(yahoo|ymail|rocketmail|hotmail|outlook|live)\.(com?\.)?[a-z]{2,3}$/;

export function isPersonalEmailDomain(domain: string | null | undefined): boolean {
  if (!domain) return false;
  const d = domain.toLowerCase().trim();
  return FREE_EMAIL_DOMAINS.has(d) || FREE_EMAIL_FAMILY.test(d);
}
