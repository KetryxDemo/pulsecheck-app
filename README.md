# PulseCheck App

Mobile SaMD application that analyzes single-lead ECG recordings from a paired
wearable and notifies the user of suspected atrial fibrillation. Demo codebase.

## Automated acceptance tests

Cucumber scenarios under `features/` are tagged with the Jira key of the
requirement they verify (`@tests:PC-n`). CI reports results to Ketryx, where
each scenario appears as a Test Case with an execution, traced to its
requirement.

```
npm install
npm test
```

Results land in `reports/cucumber-report.json`, which the Ketryx GitHub Action
uploads (workflow: `.github/workflows/tests.yml`).
