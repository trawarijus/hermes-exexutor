# PR Quality Checker

CLI alat koji analizira GitHub Pull Request-ove i provjerava kvalitet.

## Instalacija

```bash
npm install -g pr-quality-checker
# ili lokalno:
pnpm add pr-quality-checker
```

## Korištenje

```bash
pr-check https://github.com/owner/repo/pull/123
pr-check https://github.com/owner/repo/pull/123 --json
pr-check https://github.com/owner/repo/pull/123 --config .prcheck.yml
pr-check https://github.com/owner/repo/pull/123 --wait
```

### Opcije

| Opcija | Opis |
|--------|------|
| `--json` | Ispiši rezultate u JSON formatu |
| `--config <path>` | Putanja do konfiguracijskog fajla (default: `.prcheck.yml`) |
| `--wait` | Sačekaj da pending CI checkovi završe (polling svake 2s, max 30s) |
| `--token <token>` | GitHub token (default: `GH_TOKEN` ili `GITHUB_TOKEN` env) |
| `--version` | Prikaži verziju |
| `--help` | Prikaži help |

## Checkovi

Alat pokreće 11 checkova nad svakim PR-om:

| # | Check | Opis | Asertacije |
|---|-------|------|------------|
| 1 | **PR Title Length** | Dužina naslova PR-a ne smije prelaziti 80 karaktera | PASS ≤ 80, WARNING > 80 |
| 2 | **PR Description** | PR opis mora postojati i biti ≥ 10 karaktera | PASS ≥ 10 chars, FAIL < 10 ili null |
| 3 | **PR Template** | PR opis mora odgovarati konfigurisanom regex šablonu (opciono) | PASS ako matcha ili nije konfigurisano, FAIL ako ne matcha |
| 4 | **Unwanted Files** | Provjera da PR ne sadrži neželjene fajlove (.DS_Store, .env, node_modules, itd.) | PASS ako nema, FAIL sa listom fajlova |
| 5 | **File Count** | Broj izmijenjenih fajlova ne smije prelaziti 20 | PASS ≤ 20, WARNING > 20 |
| 6 | **CI Status** (sync) | Brzi status CI-ja iz PR metadata | PASS = success, WARNING = pending, FAIL = failure |
| 7 | **CI Status Check** (async) | Detaljni CI check sa opcionim pollingom (--wait) | PASS = svi prošli, FAIL = neki pali, WARNING = pending/timeout |
| 8 | **Commit Message Convention** | Commit poruke moraju pratiti Conventional Commits format (`type(scope): description`) | PASS = svi validni, FAIL = lista invalidnih |
| 9 | **Diff Size** | Veličina diff-a ne smije prelaziti konfigurisani limit (default: 500 linija) | PASS ≤ limit, FAIL > limit |
| 10 | **Test Coverage** | Pokrivenost testovima mora biti ≥ threshold (default: 80%) | PASS ≥ threshold, FAIL < threshold, WARNING = nema podataka |
| 11 | **Custom Rules** | Korisnički definisana pravila iz `.prcheck.yml` | PASS = sva pravila zadovoljena, FAIL/WARNING po pravilu |

## Konfiguracija

Možete konfigurisati alat kroz `.prcheck.yml` fajl u korijenskom direktorijumu projekta:

```yaml
# PR Quality Checker konfiguracija

checks:
  strict: true                     # Strict mode — svi warning se tretiraju kao fail
  max-diff-lines: 500              # Maksimalan broj linija u diff-u
  coverage-threshold: 80           # Minimalna pokrivenost testovima (%)

unwantedFiles:
  - '**/.DS_Store'
  - '**/node_modules/**'
  - '**/.env'
  - '**/.env.*'
  - '**/*.log'
  - '**/dist/**'

commitTypes:
  - feat
  - fix
  - chore
  - docs
  - style
  - refactor
  - perf
  - test
  - ci
  - build

prTemplate: '^## .+'               # Regex šablon za PR opis (opciono)

waitForCi: false                   # Da li čekati na pending CI checkove

rules:                             # Custom pravila (opciono)
  - name: "Author check"
    description: "PR mora biti od odobrenog autora"
    check: "author == trusted-user"
    severity: fail
  - name: "Branch naming"
    description: "Branch treba imati opisno ime"
    check: "title contains feat"
    severity: warning
```

### Environment varijable

| Varijabla | Opis |
|-----------|------|
| `GH_TOKEN` ili `GITHUB_TOKEN` | GitHub personal access token (obavezno za privatne repoe) |

## License

MIT
