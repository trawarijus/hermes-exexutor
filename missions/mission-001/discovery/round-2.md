# Discovery Round 2

_Captured: 2026-06-23..._  _Generated from Round 1: CLI + Node.js + REST API_

## Follow-up questions

**31. Pošto je Node.js + TypeScript + ESLint — koji test framework?**
- (a) Vitest                                              ★ ← chosen
- (b) Jest
- (c) Mocha + Chai
- (d) Node native test runner

**32. Package manager?**
- (a) npm
- (b) pnpm                                               ★ ← chosen
- (c) yarn
- (d) bun

**33. CLI framework?**
- (a) Commander.js                                        ★ ← chosen
- (b) yargs
- (c) meow/cli
- (d) Ručno parsiranje

**34. HTTP klijent za GitHub API?**
- (a) Octokit (official SDK)                              ★ ← chosen
- (b) undici/fetch
- (c) axios
- (d) got

**35. GitHub Checks API ili samo PR komentari za reporting?**
- (a) Samo PR komentari (jednostavnije)                   ★ ← chosen
- (b) Checks API (bolje za CI integraciju)
- (c) Oba
- (d) Samo JSON izlaz, bez GitHub pisanja

**36. Da li alat treba da instalira zavisnosti (linter) i pokreće ih?**
- (a) Da, automatski detektuje i pokreće                  ★ ← chosen
- (b) Ne, samo provjerava da li postoje
- (c) Samo za određene lintere
- (d) Korisnik konfiguriše komande

**37. Podrška za monorepo?**
- (a) Da, detektuje workspace-ove
- (b) Ne, single package                                ★ ← chosen
- (c) Samo ako je eksplicitno konfigurisano
- (d) Planirano

**38. Da li alat treba provjeravati i PR autore (blocklist/allowlist)?**
- (a) Da, config allowlist za autore
- (b) Ne, svi su isti                                   ★ ← chosen
- (c) Samo provjera da li je autor bot
- (d) Samo provjera DCO/Signed-off-by

**39. Kako rukovati rate limiting-om GitHub API-ja?**
- (a) Exponential backoff + retry                        ★ ← chosen
- (b) Samo javi error
- (c) Keširanje odgovora
- (d) Koristi GraphQL (manje call-ova)

**40. Da li alat treba da ima --fix flag za auto-ispravljanje?**
- (a) Ne, samo reporting                                ★ ← chosen
- (b) Da, za commit poruke
- (c) Da, za uklanjanje debug fajlova
- (d) Da, sve osim logičkih promjena

**41. Podrška za custom pravila (korisnički definisani checkovi)?**
- (a) Da, kroz config fajl                               ★ ← chosen
- (b) Ne, samo built-in checkovi
- (c) Da, kroz plugin sistem
- (d) Planirano za v2

**42. Kako da se alat ponaša kada PR nema opis?**
- (a) FAIL — označi kao blocker                          ★ ← chosen
- (b) WARNING — prođi ali upozori
- (c) PASS — nije obavezno
- (d) Zavisi od konfiguracije

**43. Kako da se alat ponaša kada test coverage < threshold?**
- (a) FAIL — ne prolazi quality gate                     ★ ← chosen
- (b) WARNING — samo upozorenje
- (c) IGNORE — nije alatova odgovornost
- (d) Samo ako postoji coverage fajl

**44. Maksimalna veličina PR diff-a (linija)?**
- (a) 500 linija                                          ★ ← chosen
- (b) 1000 linija
- (c) 250 linija
- (d) Bez ograničenja

**45. Da li alat treba da čeka da CI završi prije analize?**
- (a) Da, --wait flag                                    ★ ← chosen
- (b) Ne, analizira odmah
- (c) Opciono kroz flag
- (d) Samo ako je eksplicitno zatraženo
