# Discovery Round 1

_Captured: 2026-06-23T..._  _Adaptations from defaults: CLI tool_

## Users & Access

**1. Ko koristi alat?**
- (a) Individualni developer na svom repo-u
- (b) CI/CD sistem (GitHub Actions)                              ← chosen
- (c) CI/CD + developer lokalno
- (d) Team sa centralizovanim review procesom

**2. Da li alat zahtijeva autentifikaciju?**
- (a) Da, GitHub token                                  ← chosen
- (b) Ne, radi sa public repo-ima
- (c) Opciono — bez tokena manje provjera
- (d) SAML/SSO

**3. Kako se autentifikuje?**
- (a) GH_TOKEN env var                                  ← chosen
- (b) gh auth login
- (c) .netrc fajl
- (d) Interaktivni login

**4. Podržava li organizacije?**
- (a) Samo personalni repo-ovi
- (b) Da, organizacioni repo-ovi                        ← chosen
- (c) Samo public repo-ovi
- (d) Enterprise

**5. Nivo kontrole?**
- (a) Samo read-only analiza
- (b) Read + postavljanje komentara na PR               ← chosen
- (c) Read + automatski merge/reject
- (d) Read + labeliranje

## Data

**6. Šta je input?**
- (a) PR URL (jedan po pozivu)                           ← chosen
- (b) Batch PR-ova
- (c) CI event payload
- (d.) Webhook

**7. Šta je output?**
- (a) JSON u stdout                                      ← chosen
- (b) Markdown fajl
- (c) GitHub Check Run
- (d) Sve navedeno

**8. Da li se keširaju rezultati?**
- (a) Ne, svaki put svježa analiza                      ← chosen
- (b) Da, u lokalnom fajlu
- (c) Da, u GitHub Artifacts
- (d) Da, u bazi

**9. Koji PR podaci su potrebni?**
- (a) Samo diff stat (fajlovi, linije)
- (b) Diff content + commit poruke                       ← chosen
- (c) Diff + review comments
- (d) Diff + CI status

**10. Maksimalna veličina PR-a?**
- (a) < 100 fajlova                                      ← chosen
- (b) 100-500 fajlova
- (c) 500+ fajlova
- (d) Neograničeno

## Interface

**11. CLI argumenti?**
- (a) `pr-check <pr-url>`                                ← chosen
- (b) `pr-check --repo owner/repo --pr 123`
- (c) `pr-check --config config.yml`
- (d) Interaktivni TUI

**12. Da li ima config fajl?**
- (a) Ne, sve kroz argumente
- (b) Da, `.prcheck.yml` u repo rootu                   ← chosen
- (c) Da, `~/.prcheck/config.yml`
- (d) Da, oba

**13. Exit code na grešku?**
- (a) 0 = pass, 1 = fail                                 ← chosen
- (b) 0 = pass, 1 = warning, 2 = fail
- (c) Samo JSON, exit kod nebitan
- (d) 0 u svakom slučaju

**14. Da li alat podržava --json flag?**
- (a) Da, uvijek JSON                                   ← chosen
- (b) Da, opciono
- (c) Ne, samo human-readable
- (d) Samo JSON

**15. Verbosity?**
- (a) Samo greške
- (b) Normal (checkovi + summary)                        ← chosen
- (c) Debug (svi API pozivi)
- (d) Tihi (samo exit code)

## Integrations

**16. GitHub API verzija?**
- (a) REST API v3                                       ← chosen
- (b) GraphQL API v4
- (c) Obje
- (d) Octokit biblioteka

**17. Da li integriše CI/CD?**
- (a) GitHub Actions direktno                            ← chosen
- (b) Samo čita CI status
- (c) Ne
- (d) Sve CI provajdere

**18. Podržava li GitHub Checks API?**
- (a) Da, kreira Check Run                              ← chosen
- (b) Ne, samo komentari
- (c) Samo čita
- (d) Planirano za kasnije

**19. Da li se integriše sa code kvalitetom?**
- (a) Čita linter output
- (b) Pokreće linter                                   ← chosen
- (c) Samo provjerava da li linter prolazi
- (d) Ne

**20. Podrška za webhookove?**
- (a) Da, sluša PR opened/synchronize
- (b) Samo CLI, bez webhooka                            ← chosen
- (c) Planirano
- (d) Putem GitHub Actions

## Deploy & Ops

**21. Kako se distribuira?**
- (a) npm paket                                          ← chosen
- (b) GitHub Release binary
- (c) Docker image
- (d) Python pip paket

**22. Runtime?**
- (a) Node.js (LTS)                                      ← chosen
- (b) Python 3
- (c) Go (single binary)
- (d) Rust

**23. Minimalna Node verzija?**
- (a) Node 18                                            ← chosen
- (b) Node 20
- (c) Node 22
- (d) Bilo koja

**24. Testiranje?**
- (a) Unit testovi                                       ← chosen
- (b) Unit + integracioni
- (c) Unit + integracioni + e2e
- (d) Samo e2e

**25. CI za sam alat?**
- (a) GitHub Actions                                     ← chosen
- (b) CircleCI
- (c) Samo lokalni testovi
- (d) Nije potrebno

## Quality & Constraints

**26. Coverage target?**
- (a) > 80%                                              ← chosen
- (b) > 90%
- (c) > 60%
- (d) Nije definisano

**27. Linter?**
- (a) ESLint + Prettier                                  ← chosen
- (b) StandardJS
- (c) Biome
- (d) Nijedan

**28. TypeScript?**
- (a) Da, strict mode                                    ← chosen
- (b) Da, ali ne strict
- (c) Običan JS
- (d) JSDoc anotacije

**29. Dokumentacija?**
- (a) README + --help                                    ← chosen
- (b) README + wiki
- (c) README + JSDoc
- (d) Samo README

**30. Semver?**
- (a) Da, strict semver                                  ← chosen
- (b) Da, ali opušteno
- (c) Ne
- (d) Kalendarsko verzionisanje
