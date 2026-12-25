# Learning GitHub Actions

A hands-on, module-by-module record of my work learning **GitHub Actions**, from first workflow triggers to Docker CI/CD pipelines with environments, reusable workflows and custom composite, JavaScript and Docker actions.

Each module has a small Flask app, a Dockerfile where needed, and the workflows I wrote and ran on GitHub.

**Tech used:** GitHub Actions · Docker / Buildx · Docker Hub · Python 3.12 · Flask · pytest · uv · Node.js 24 · `@actions/core` / `@actions/github` · ncc

---

## Table of Contents

- [Highlights](#highlights)
- [Learning Path](#learning-path)
- [How I Work Through Each Module](#how-i-work-through-each-module)
- [Module Breakdown](#module-breakdown)
  - [01 - Basics](#01---basics)
  - [02 - Actions](#02---actions)
  - [03 - Filters, Variables, Expressions, Contexts](#03---filters-variables-expressions-contexts)
  - [04 - Functions](#04---functions)
  - [05 - Inputs](#05---inputs)
  - [06 - Outputs](#06---outputs)
  - [07 - Artifacts and Caching](#07---artifacts-and-caching)
  - [08 - Matrix Strategy](#08---matrix-strategy)
  - [09 - Environments](#09---environments)
  - [10 - Custom Composite Actions](#10---custom-composite-actions)
  - [11 - JavaScript and Docker Actions](#11---javascript-and-docker-actions)
- [Concept Cheat Sheet](#concept-cheat-sheet)
- [Best Practices Applied](#best-practices-applied)
- [Repository Structure](#repository-structure)
- [Local Development](#local-development)
- [Resources](#resources)

---

## Highlights

- Built **Docker CI pipelines** that build, push to Docker Hub, and smoke-test containers with retry logic
- Designed **reusable workflows** (`workflow_call`) with typed inputs and outputs
- Passed data between steps, jobs and workflows using `$GITHUB_OUTPUT`
- Used **matrix builds** to test across 2 operating systems × 3 Python versions
- Set up **branch-gated deployments** to `dev` and `prod` GitHub Environments
- Wrote **custom composite actions** to remove duplicated build and push logic
- Built a **JavaScript action** (Node 24, bundled with ncc) and a **Docker container action** from scratch

---

## Learning Path

```mermaid
flowchart LR
    A[01 Basics] --> B[02 Actions]
    B --> C[03 Filters & Expressions]
    C --> D[04 Functions]
    D --> E[05 Inputs]
    E --> F[06 Outputs]
    F --> G[07 Artifacts & Caching]
    G --> H[08 Matrix]
    H --> I[09 Environments]
    I --> J[10 Composite Actions]
    J --> K[11 JS & Docker Actions]
```

| # | Module | Topic | Status |
|---|---|---|---|
| 01 | [Basics](01-basics) | Contexts, events, runners | Complete |
| 02 | [Actions](02-actions) | Docker CI: build, push, run containers | Complete |
| 03 | [Filters, Variables, Expressions, Contexts](03-filters-variables-expressions-contexts) | Trigger filters, expressions, variables | Complete |
| 04 | [Functions](04-functions) | Status/string functions, conditional jobs, dynamic tags | Complete |
| 05 | [Inputs](05-inputs) | Dispatch inputs, reusable workflows with parameters | Complete |
| 06 | [Outputs](06-outputs) | Step, job and reusable-workflow outputs | Complete |
| 07 | [Artifacts and Caching](07-artifacts-and-caching) | Artifacts between jobs, pip caching | Complete |
| 08 | [Matrix Strategy](08-matrix-strategy) | Multi-OS × multi-Python testing | Complete |
| 09 | [Environments](09-environments) | GitHub Environments, branch-gated deploys | Complete |
| 10 | [Custom Composite Actions](10-custom-composite-actions) | Reusable composite actions | Complete |
| 11 | [JavaScript and Docker Actions](11-javascript-docker-actions) | Custom JavaScript (Node) and Docker container actions | In progress |

---

## How I Work Through Each Module

GitHub only runs workflows stored in `.github/workflows/`. I use `ci.yml` as a scratchpad for the current module, then archive the finished workflow in that module's folder.

```mermaid
flowchart LR
    L["Learn<br/>write ci.yml"] --> R["Run<br/>test on GitHub"]
    R --> M["Move<br/>to module/workflows/"]
    M --> C["Clear<br/>reset ci.yml"]
    C --> D["Document<br/>update README"]
    D --> L
```

> **Note:** The archived workflows in `NN-module/workflows/` are for reference. To run one again, copy it back into `.github/workflows/ci.yml`. Reusable-workflow demos call `./.github/workflows/ci.yml`, so the callee must be in that file when you run them.

---

## Module Breakdown

### 01 - Basics

| Workflow | What it shows |
|---|---|
| `01-ci-contexts.yaml` | Printing `github.*` context values |
| `02-ci-events.yaml` | Triggers: `workflow_dispatch`, `push`, `pull_request`, `schedule` (cron `*/7 * * * *`) |
| `03-ci-runners.yaml` | Running on `ubuntu-latest` and `windows-latest`; `RUNNER_OS`, `RUNNER_ARCH`, `RUNNER_NAME`, `RUNNER_ENVIRONMENT` |

**Key takeaway:** One workflow can have several triggers. `runs-on` picks the OS, and runner variables let steps adapt to it.

### 02 - Actions

| Workflow | What it shows |
|---|---|
| `demo-1.yml` | First CI for a Flask app using `actions/checkout` |
| `demo-2.yml` | Docker Hub login, Buildx setup, `docker/build-push-action`, and an `if: failure()` step |

**Key takeaway:** Marketplace actions handle the work; my workflow just connects them with inputs and secrets.

### 03 - Filters, Variables, Expressions, Contexts

| Workflow | What it shows |
|---|---|
| `01-filter-types.yml` | Branch filters (`develop`, `feature/*`), path filters, PR `types:` (`opened`, `synchronize`, `reopened`, `closed`, `ready_for_review`) |
| `02-expressions-vars-contexts.yml` | `${{ }}` expressions, `startsWith(github.ref_name, 'feature/')`, steps gated on `github.ref == 'refs/heads/main'` |

**Key takeaway:** Filters decide *whether* a workflow runs. Expressions decide *what* runs inside it.

### 04 - Functions

`01-functions-demo.yml` is a build, test and publish pipeline with:

- A **job-level `if:`** that combines event, branch and PR title checks:
  ```yaml
  if: ${{ (github.event_name == 'push' && startsWith(github.ref_name, 'feature/'))
       || (github.event_name == 'pull_request' && github.base_ref == 'main'
           && !contains(github.event.pull_request.title, 'WIP')) }}
  ```
- A **dynamic image tag** written to `$GITHUB_OUTPUT`: `v${GITHUB_RUN_NUMBER}-${GITHUB_SHA::7}`
- **Status functions** for follow-up steps: `success()`, `failure()`, `always()`

**Key takeaway:** Functions such as `contains`, `startsWith` and the status checks put branching logic directly in the workflow.

### 05 - Inputs

| Workflow | What it shows |
|---|---|
| `01-inputs-demo.yml` | `workflow_dispatch` inputs: `environment` (choice: dev/uat/prod), `perform_smoke_test` (boolean), and steps conditioned on them |
| `02-reusable-workflow-demo.yml` | Callee with `workflow_call` and typed inputs: `application_name` (string), `run_security_scan` (boolean), `replicas` (number) |
| `03-calling-workflow-deploy-service.yml` | Caller that runs the reusable workflow via `uses: ./.github/workflows/ci.yml` |

**Key takeaway:** Typed inputs let one workflow serve many environments and services.

### 06 - Outputs

```mermaid
flowchart LR
    S["Step<br/>echo key=value >> $GITHUB_OUTPUT"] --> J["Job<br/>outputs: steps.id.outputs.key"]
    J --> W["Reusable workflow<br/>on.workflow_call.outputs"]
    W --> C["Caller<br/>needs.job.outputs.key"]
```

| Workflow | What it shows |
|---|---|
| `01-step-outputs-demo.yml` | Step output via `$GITHUB_OUTPUT`, read with `steps.<id>.outputs` |
| `02-job-outputs-demo.yml` | Job `outputs:` read by another job with `needs.<job>.outputs` |
| `03-reusable-workflow-outputs.yml` | Reusable workflow exposing `deployment_url` |
| `04-calling-workflow-outputs.yml` | Caller reading the reusable workflow's output |

**Key takeaway:** Each level has to explicitly pass its outputs up to the next one.

### 07 - Artifacts and Caching

| Workflow | What it shows |
|---|---|
| `01-artifacts-demo.yml` | Build a Docker image with Buildx (load, no push), smoke test with retries, capture `docker logs`, then `upload-artifact` and `download-artifact` in a dependent job |
| `02-caching-demo.yml` | `actions/cache` for pip using key `pip-cache-${{ runner.os }}-${{ hashFiles('requirements.txt') }}` plus `restore-keys` fallbacks |

**Key takeaway:** **Artifacts** pass files between jobs *within a run*. The **cache** reuses dependencies *across runs*. Changing `requirements.txt` changes the hash, which invalidates the cache.

### 08 - Matrix Strategy

`01-matrix-strategy-demo.yml` runs **2 OS × 3 Python versions = 6 jobs**:

| | Python 3.11 | Python 3.12 | Python 3.13 |
|---|---|---|---|
| **ubuntu-latest** | ✓ | ✓ | ✓ |
| **windows-latest** | ✓ | ✓ | ✓ |

- `runs-on: ${{ matrix.os }}` and `${{ matrix.python-version }}`
- `fail-fast: false` so every combination reports its result
- `if: ${{ runner.os == 'Linux' }}` starts the Flask app and runs the curl health check only on Linux, because the background `&` and `kill $APP_PID` syntax is bash-specific

**Key takeaway:** A matrix gives cross-platform coverage from a single job definition.

### 09 - Environments

`01-environments-demo.yml`:

```mermaid
flowchart LR
    B[Build & push image] --> T[Smoke test]
    T -->|ref_name == dev| D[deploy-dev-job<br/>environment: dev]
    T -->|ref_name == main| P[deploy-prod-job<br/>environment: prod]
```

- `environment:` attaches jobs to GitHub Environments, which provides protection rules and deployment history
- `if: github.ref_name == '<branch>'` controls which branch deploys where
- Image tagged `${{ env.APPLICATION_NAME }}-${{ github.sha }}` and `:latest`
- Smoke test: `curl --fail --retry 5 --retry-all-errors --retry-delay 2 http://localhost:5000/health`

**Key takeaway:** Environments add safe, auditable, branch-aware deployments.

### 10 - Custom Composite Actions

Actions live in `.github/actions/composite-actions/`:

| Action | Purpose |
|---|---|
| `docker-build-push` | Docker Hub login, then build and push in a single `uses:` step |
| `generate-build-info` | Writes `output/build-info.txt` (repo, branch, SHA, run number, actor, build time) and exposes `build-info-path` as an output |

| Workflow | What it shows |
|---|---|
| `01-custom-actions-demo.yml` | Calls `docker-build-push` with `vars.DOCKERHUB_USERNAME` and `secrets.DOCKERHUB_SECRET` |
| `02-chain-shell-cmds.yml` | Calls `generate-build-info` and uploads the result as an artifact |

**Key takeaway:** `runs.using: composite` packages repeated steps into one action with its own inputs and outputs.

### 11 - JavaScript and Docker Actions

Two custom actions written from scratch, both stored under `.github/actions/`:

| Action | Type | What it does |
|---|---|---|
| `javascript-actions/workflow-summary` | JavaScript (`using: node24`) | Reads the `name` input, logs repository and run details in a collapsible group, and sets a `greeting` output |
| `docker-actions` | Docker (`using: docker`) | Builds an Alpine image, passes `inputs.name` to `entrypoint.sh` as `$1`, and prints a welcome message plus container details |

| Workflow | What it shows |
|---|---|
| `01-js-action-demo.yml` | `workflow_dispatch` input forwarded to the JS action, then the `greeting` output read with `steps.summary.outputs.greeting` |
| `.github/workflows/ci.yml` (current) | Docker Action Demo: checks out the repo and runs `./.github/actions/docker-actions` |

**How the JavaScript action is built** (full guide: [`build-process.md`](11-javascript-docker-actions/build-process.md)):

```mermaid
flowchart LR
    S["index.js<br/>@actions/core + @actions/github"] --> B["npm run build<br/>(ncc)"]
    B --> D["dist/index.js<br/>committed"]
    D --> R["Runner executes<br/>runs.main"]
```

- `@actions/core` reads inputs (`getInput`), sets outputs (`setOutput`), groups logs and fails the step (`setFailed`)
- `@actions/github` provides `github.context` (repo, workflow, event, actor, SHA)
- The runner doesn't run `npm install`, so `ncc` bundles all dependencies into `dist/index.js`, which is committed

**How the Docker action runs:**

```mermaid
flowchart LR
    A["action.yml<br/>image: Dockerfile"] --> I["Runner builds<br/>Alpine image"]
    I --> C["Container starts<br/>ENTRYPOINT entrypoint.sh"]
    C --> O["args → $1<br/>workspace at /github/workspace"]
```

**Key takeaway:** JavaScript actions start fast and can call the GitHub API, but need a bundled `dist/`. Docker actions can use any language or tools, but run only on Linux runners and add image build time to each job.

---

## Concept Cheat Sheet

### Triggers (`on:`)

| Event | When it fires |
|---|---|
| `workflow_dispatch` | Manually from the Actions UI or API, optionally with inputs |
| `push` | On commits; filter with `branches` / `paths` |
| `pull_request` | On PR activity; filter with `types` |
| `schedule` | Cron schedule (UTC) |
| `workflow_call` | When another workflow calls it |

### Common Contexts

| Expression | Value |
|---|---|
| `github.event_name` | Triggering event |
| `github.ref` / `github.ref_name` | Full ref (`refs/heads/main`) / short name (`main`) |
| `github.base_ref` | PR target branch |
| `github.sha` | Commit SHA |
| `github.run_number` | Incrementing run counter |
| `github.actor` | User who triggered the run |
| `runner.os` | `Linux`, `Windows`, `macOS` |
| `matrix.<key>` | Current matrix value |
| `steps.<id>.outputs.<name>` | Step output |
| `needs.<job>.outputs.<name>` | Output of an upstream job |

### `vars` vs `secrets` vs `env`

| | Defined in | Sensitive? | Masked in logs? |
|---|---|---|---|
| `vars.*` | Repo / Environment settings → Variables | No | No |
| `secrets.*` | Repo / Environment settings → Secrets | Yes | Yes |
| `env.*` | Workflow, job or step `env:` block | No | No |

### Functions

| Function | Use |
|---|---|
| `success()` / `failure()` / `always()` / `cancelled()` | Run steps based on job status |
| `contains(a, b)` / `startsWith(a, b)` / `endsWith(a, b)` | String checks |
| `hashFiles(pattern)` | Hash of files, used in cache keys |

### Artifacts vs Cache

| | Artifacts | Cache |
|---|---|---|
| Purpose | Share outputs (reports, logs, builds) | Reuse dependencies |
| Scope | Within a workflow run | Across workflow runs |
| Actions | `upload-artifact` / `download-artifact` | `actions/cache` |
| Retention | 90 days by default | Evicted after 7 days unused |

### Action Types

| | Composite | JavaScript | Docker |
|---|---|---|---|
| `runs.using` | `composite` | `node24` | `docker` |
| Entry point | `steps:` list | `main:` (bundled JS) | `image:` (Dockerfile or image) |
| Runners | All | All | Linux only |
| Startup | Fast | Fast | Slower (image build/pull) |
| Best for | Chaining existing steps | Logic + GitHub API via toolkit | Custom tools or languages |

### Docker Actions Used

| Action | Role |
|---|---|
| `docker/login-action` | Authenticate to Docker Hub |
| `docker/setup-buildx-action` | Set up the Buildx builder |
| `docker/build-push-action` | Build and optionally push or load images |

---

## Best Practices Applied

1. **Never hardcode credentials.** Use `secrets.*` for tokens and `vars.*` for non-sensitive config.
2. **Retry external checks.** Use `curl --retry` for container health checks.
3. **Order jobs explicitly** with `needs`.
4. **Gate expensive work** with `if:`, path filters and PR type filters.
5. **Tag images traceably** with the run number and short SHA.
6. **Cache dependencies** with hash-based keys and `restore-keys` fallbacks.
7. **Use `fail-fast: false`** in matrices to see every failing combination.
8. **Don't repeat yourself.** Use reusable workflows for pipelines and composite actions for repeated steps.
9. **Commit the bundle, not `node_modules`.** For JavaScript actions, `ncc` packs dependencies into `dist/index.js`.
10. **Pass user input via `env:` in `run:` steps**, not by inlining `${{ }}` into the shell, to avoid script injection.

---

## Repository Structure

```text
.
├── .github/
│   ├── workflows/ci.yml            # Active scratchpad workflow
│   └── actions/
│       ├── composite-actions/      # Custom composite actions (module 10)
│       │   ├── docker-build-push/
│       │   └── generate-build-info/
│       ├── javascript-actions/     # Custom JavaScript actions (module 11)
│       │   └── workflow-summary/   # action.yml, index.js, dist/
│       └── docker-actions/         # Docker container action (module 11)
├── 01-basics/workflows/
├── 02-actions/                     # app.py, Dockerfile, workflows/
├── 03-filters-variables-expressions-contexts/
├── 04-functions/                   # app/, workflows/
├── 05-inputs/
├── 06-outputs/
├── 07-artifacts-and-caching/
├── 08-matrix-strategy/
├── 09-environments/
├── 10-custom-composite-actions/
├── 11-javascript-docker-actions/   # build-process.md, workflows/
├── pyproject.toml
└── uv.lock
```

---

## Local Development

```bash
# Python 3.12 (see .python-version), managed with uv
uv sync

# Run a module's Flask app locally, e.g. module 08
pip install -r 08-matrix-strategy/app/requirements.txt
python 08-matrix-strategy/app/app.py
curl http://localhost:5000/health

# Rebuild the JavaScript action after editing index.js
cd .github/actions/javascript-actions/workflow-summary
npm install
npm run build   # regenerates dist/index.js; commit it
```

---

## Resources

- [GitHub Actions Documentation](https://docs.github.com/en/actions)
- [Workflow Syntax Reference](https://docs.github.com/en/actions/using-workflows/workflow-syntax-for-github-actions)
- [GitHub Marketplace: Actions](https://github.com/marketplace?type=actions)

---

*Last updated: 2026-12-25*
