# Mission: PR Quality Checker CLI

CLI alat koji analizira GitHub Pull Request-ove i provjerava:
- Da li PR ima opis i template
- Da li CI prolazi
- Da li ima dovoljno test coverage-a
- Da li su uključene nepotrebne fajlove (.DS_Store, node_modules, debug logovi)
- Da li commit poruke prate Conventional Commits format

Izlaz: JSON report koji se može koristiti u GitHub Actions kao quality gate.
