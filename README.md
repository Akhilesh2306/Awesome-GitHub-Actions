# Learning GitHub Actions

This repository documents my journey learning GitHub Actions following the instructor's guide.

I generally maintain a `ci.yml` file in `.github/workflows` to learn about current modules, test them in GitHub Actions, then move the contents to the module's folder and clear `ci.yml` for the next module.

---

## Module Structure

The learning path follows this sequence:

| Module | Topic | Status |
|--------|-------|--------|
| [01 - Basics](/01-basics) | CI fundamentals: contexts, events, runners | Complete |
| [02 - Actions](/02-actions) | Docker CI workflows: build, push, run containers | Complete |
| [03 - Filters, Variables, Expressions, Contexts](/03-filters-variables-expressions-contexts) | Trigger filtering, expressions, variable substitution | Complete |
| [04 - Functions](/04-functions) | Conditional job execution, dynamic image tags | Complete |
| [05 - Inputs](/05-inputs) | Workflow inputs, reusable workflows with parameters | Complete |
| [06 - Outputs](/06-outputs) | Job outputs, reusable workflows with outputs | Complete |
| [07 - Artifacts and Caching](/07-artifacts-and-caching) | Docker builds, artifacts, smoke testing, caching | Complete |
| [08 - Matrix Strategy](/08-matrix-strategy) | Matrix strategy testing across Python versions and OS | Complete |
| [09 - Environments](/09-environments) | GitHub Environments, branch-protected deployments | Complete |
| [10 - Custom Composite Actions](/10-custom-composite-actions) | Reusable composite actions for Docker build/push and build information | Complete |

---

## Current Workflow: ci.yml Cleared

The `.github/workflows/ci.yml` file has been cleared per the module completion pattern. 
Completed workflows are migrated to their module-specific folders (e.g., `07-artifacts-and-caching/`).

- **Previous content**: Artifacts demo workflow (moved to `07-artifacts-and-caching/workflows/01-artifacts-demo.yml`)
- **Current state**: Empty (`ci.yml` cleared for next module)

### Workflow Evolution Pattern
1. **Learn** - Create `ci.yml` to test new GitHub Actions features
2. **Implement** - Move completed workflow contents to module folder
3. **Clear** - Clear `ci.yml` for the next module
4. **Document** - Update README.md with new learnings

This approach allows iterative learning without cluttering the root workflow file.

---

## Workflow Patterns Observed

### 1. Basic CI Workflow (`01-basics/workflows/01-ci-events.yaml`)
- **Triggers**: `workflow_dispatch`, `push`, `pull_request`, `schedule` (cron `*/7 * * * *`)
- **Purpose**: Demonstrates how GitHub Actions can be triggered by various events - manual dispatch, push commits, pull requests, and scheduled cron runs. Shows the flexibility of configuring multiple trigger types in a single workflow.
- **Key takeaway**: Multiple triggers can be listed; cron syntax (`*/7 * * * *`) runs every 7 minutes. Useful for understanding event-driven automation.

### 2. Multi-runner Workflow (`01-basics/workflows/03-ci-runners.yaml`)
- **Runners**: `ubuntu-latest`, `windows-latest`
- **Runner context variables**: `RUNNER_NAME`, `RUNNER_OS`, `RUNNER_ARCH`, `RUNNER_ENVIRONMENT`
- **Purpose**: Demonstrates how to target different operating systems for job execution and how to access runner environment variables. Shows that workflows can run on different OS platforms depending on requirements.
- **Key takeaway**: Use `runs-on` to specify the runner OS (`ubuntu-latest`, `windows-latest`, `macos-latest`). Runner context variables like `RUNNER_OS`, `RUNNER_ARCH` are available for use in steps. Essential for cross-platform testing.

### 3. Filtered Workflow (`03-filters-variables-expressions-contexts/workflows/01-filter-types.yml`)
- **Branch filtering**: `develop`, `feature/*`
- **Path filtering**: `03-filters-variables-expressions-contexts/**`
- **Pull request type filtering**: `opened`, `synchronize`, `reopened`, `closed`, `ready_for_review`
- **Purpose**: Controls when a workflow should execute based on specific conditions such as which branches were modified, which file paths changed, or what type of pull request activity occurred. Helps reduce unnecessary workflow runs and focus on relevant changes.
- **Key takeaway**: Use `branches` and `paths` filters to limit workflow execution to relevant events. PR type filtering (`types:`) further narrows when the workflow runs. Critical for large repositories where running on every PR would be resource-intensive.

### 4. Inputs Workflow (`05-inputs/workflows/01-inputs-demo.yml`)
- **Workflow dispatch inputs**: `environment` (choice: dev/uat/prod), `perform_smoke_test` (boolean)
- **Conditional steps**: Based on input values (`if: ${{ inputs.environment == 'uat' }}`, etc.)
- **Purpose**: Demonstrates how to create parameterized workflows that accept inputs at dispatch time, enabling the same workflow to behave differently based on provided values. Shows branching logic based on input conditions.
- **Key takeaway**: Use `workflow_dispatch.inputs` with `type: choice` for predefined options or `type: boolean` for flags. Conditional step execution via `if:` expressions allows dynamic workflow behavior. Essential for environment-specific deployments (dev/uat/prod) and feature toggles.

### 5. Reusable Workflows (`05-inputs/workflows/02-reusable-workflow-demo.yml`, `06-outputs/workflows/03-reusable-workflow-outputs.yml`)
- **`workflow_call`**: Called from other workflows using `uses: ./.github/workflows/ci.yml`
- **Inputs**: `application_name` (string, required), `run_security_scan` (boolean, required), `replicas` (number, required)
- **Outputs**: `deployment_url` (string, in module 06)
- **Purpose**: Enables workflow reuse by allowing one workflow to call and parameterize another. Centralizes common logic (like deployment) while allowing callers to specify parameters. Outputs allow data passing from the called workflow back to the caller.
- **Key takeaway**: Use `workflow_call` with defined `inputs` and `outputs` to create modular, DRY (Don't Repeat Yourself) workflows. The `needs` keyword orchestrates execution order across multiple workflows. Ideal for organizing complex CI/CD pipelines into focused, reusable components.

### 6. Artifacts & Caching Workflow (`07-artifacts-and-caching/workflows/02-caching-demo.yml`)
- **Docker Buildx setup**
- **Container build and load** (not push)
- **Smoke testing with retries**
- **Artifact upload/download between jobs**
- **Job dependencies with `needs`**
- **Purpose**: Demonstrates a complete Docker-based CI pipeline that builds a container image, runs it for smoke testing, exports logs, and persists artifacts (test reports, logs) across job boundaries. Shows how to orchestrate multi-step workflows where dependent jobs share data.

### 7. Caching Demo Workflow (`07-artifacts-and-caching/workflows/02-caching-demo.yml`)
- **Cache key strategy** - `pip-cache-${{ runner.os }}-${{ hashFiles('requirements.txt') }}` combines OS and dependency hash for intelligent invalidation
- **`restore-keys`** - Provides fallback cache keys when primary key doesn't match, improving cache hit rates across OS changes and dependency updates
- **Cache invalidation** - Hash changes when `requirements.txt` modifies, triggering fresh dependency install
- **Cross-job cache sharing** - Both `build-job` and `test-job` use identical cache key strategy for consistent dependency management
- **Pipeline efficiency** - `restore-keys` preserves unchanged dependencies from previous runs, reducing reinstall time
- **Purpose**: Demonstrates GitHub Actions caching for pip dependencies. Shows how cache keys with hash-based invalidation work, and how `restore-keys` provides fallback cache options. Illustrates the difference between caching (persists between runs) and artifacts (persists within a single run).
- **Key takeaway**: `actions/cache` persists dependencies between workflow runs on the same runner. Cache keys combine OS and dependency hash for invalidation. `restore-keys` provides backward compatibility. Critical for speeding up CI pipelines by avoiding redundant dependency installations.

### 8. Matrix Strategy Workflow (`08-matrix-strategy/workflows/02-matrix-strategy.yml`)
- **Combined matrix**: Tests 2 operating systems (ubuntu-latest, windows-latest) × 3 Python versions (3.11, 3.12, 3.13) = 6 total jobs
- **`runs-on: ${{ matrix.os }}`**: Each job runs on the OS specified in the matrix
- **`strategy.matrix.python-version`**: Python version variable referenced throughout the workflow
- **`if: ${{ runner.os == 'Linux' }}`**: Conditional step execution - Flask application only starts on Linux runners (Windows uses cmd shell, incompatible with `&` background process syntax and `kill $APP_PID`)
- **`fail-fast: false`**: Ensures all matrix runs complete even if one Python version or OS fails, helpful for learning which combination failed
- **Dependency installation**: `pip install -r 08-matrix-strategy/app/requirements.txt` installs flask, requests, pytest
- **Application execution**: Flask app started in background on Linux runners; health checked with curl retry logic
- **Pipeline output**: Debug Matrix Info step prints Runner OS and Python version for each combination
- **Purpose**: Demonstrates GitHub Actions matrix strategy for testing across multiple Python versions and operating systems in parallel. Shows how to use combined matrices, conditional step execution via `runner.os`, and `fail-fast: false` for comprehensive testing.
- **Key takeaway**: Use `strategy.matrix` to define test combinations. Reference matrix variables with `${{ matrix.variable_name }}`. Use `runner.os` for OS-specific logic. `fail-fast: false` ensures all combinations are tested. Conditional steps with `if:` expressions enable OS-specific logic. Critical for cross-platform testing and verifying behavior across different environment combinations.

### 9. Environments Workflow (`09-environments/workflows/01-environments-demo.yml`)
- **GitHub Environments**: Uses `environment: dev` / `environment: prod` to create deployment environments with protection rules and branch-based access control
- **Branch-protected deployments**: `deploy-dev-job` runs only on `dev` branch (via `if: github.ref_name == 'dev'`); `deploy-prod-job` runs only on `main` branch (via `if: github.ref_name == 'main'`)
- **`vars.*` vs `secrets.*` vs `env.*`**: `vars.*` = non-sensitive config (repo Settings > Variables); `secrets.*` = sensitive data (repo Settings > Secrets, masked in logs); `env.*` = global workflow variables (defined at workflow level, available throughout)
- **Docker build and push**: `push: true` pushes container image to Docker Hub with version tagging via `${{ env.APPLICATION_NAME }}-${{ github.sha }}` and `:latest`
- **Smoke test with retry logic**: `curl --fail --retry 5 --retry-all-errors --retry-delay 2 http://localhost:5000/health` validates container health post-deployment
- **Purpose**: Demonstrates GitHub Actions Environments for branch-protected deployments. Shows how to create dev/production environments with branch conditions, manage variable sourcing patterns (`vars.`, `secrets.`, `env.*`), and execute the full CI/CD lifecycle from build through deployment and health validation.
- **Key takeaway**: Use `environment:` keyword to associate jobs with GitHub Environments for deployment protection and history tracking. Use `github.ref_name` for branch-based deployment gating. Distinguish between `vars.*` (non-sensitive repo config), `secrets.*` (sensitive data, masked in logs), and `env.*` (global workflow variables). Essential for managing safe, auditable multi-environment CI/CD pipelines.

### 10. Custom Composite Actions (`10-custom-composite-actions/workflows/01-custom-actions-demo.yml`)
- **Composite action**: `docker-build-push` - Builds and pushes Docker images to Docker Hub with login, build, and push steps in one reusable action
- **Composite action**: `generate-build-info` - Generates build metadata information file with repository, branch, commit SHA, and run details
- **Input patterns**: Uses `vars.*` for non-sensitive config (repo Variables), `secrets.*` for sensitive data (repo Secrets), and `env.*` for global workflow variables
- **Docker build and push**: `push: true` pushes container image to Docker Hub with version tagging via `${{ vars.DOCKERHUB_USERNAME }}/${{ env.APPLICATION_NAME }}-${{ github.sha }}` and `:latest`
- **Smoke test with retry logic**: `curl --fail --retry 5 --retry-all-errors --retry-delay 2 http://localhost:5000/health` validates container health post-deployment
- **Custom composite action folder**: `10-custom-composite-actions/` contains reusable actions that can be called from other workflows using `uses: ./.github/composite-actions/`
- **Purpose**: Demonstrates GitHub Actions composite actions for code reuse and workflow modularization. Shows how to create composite actions with inputs, outputs, and step encapsulation. Essential for reducing duplication in CI/CD pipelines and creating modular, maintainable workflow architectures.
- **Key takeaway**: Use `using: composite` in action definitions to create reusable workflows. Pass inputs from workflow variables/secrets. Call composite actions from other workflows using `uses: ./.github/composite-actions/`. Modularize repetitive CI/CD logic into focused, testable actions. Critical for maintaining large CI/CD pipelines and promoting code reuse across projects.

---

## GitHub Actions Concepts Summary

### Workflow Triggers (`on:`)
- `workflow_dispatch` - Manual trigger from UI
- `push` - On git push events
- `pull_request` - On pull request events
- `schedule` - Cron-style scheduled runs
- `workflow_call` - Called from other workflows

### Job Execution
- `runs-on` - Specifies the runner OS (`ubuntu-latest`, `windows-latest`, `macos-latest`)
- `needs` - Job dependency; dependent job waits for completion
- `if:` - Conditional step execution using expressions

### Contexts and Expressions
- `github.event_name` - Current event name
- `github.ref` - Git reference (branch/tag)
- `github.sha` - Commit SHA
- `github.workflow` - Workflow name
- `github.repository` - Repository name
- `runner.os` - Operating system of the runner
- `steps.X.outputs` - Output from a previous step
- `needs.X.outputs` - Output from a dependent job

### Artifacts
- `actions/upload-artifact` - Upload files as artifacts
- `actions/download-artifact` - Download previously uploaded artifacts
- Artifacts persist for 90 days by default

### Docker Integration
- `docker/setup-buildx-action` - Set up Buildx builder
- `docker/build-push-action` - Build and push Docker images
- `docker/login-action` - Login to Docker Hub
- `docker run` - Run containers
- `docker logs` - Capture container logs

---

## Best Practices Observed

1. **Use environment variables** for reusable configuration (APP_NAME, DOCKERHUB_USERNAME, etc.)
2. **Implement retry logic** for external calls (curl with `--retry` flags)
3. **Use `needs` for job dependencies** to ensure proper execution order
4. **Upload/download artifacts** for data persistence between jobs
5. **Conditional steps with `if:`** to handle different scenarios
6. **Use Buildx for multi-platform builds** (though current workflows build locally)
7. ** Smoke testing with retries** makes workflows more robust against timing issues

---

## Local Development

- **Python version**: Managed via `.python-version`
- **Dependencies**: `pyproject.toml`, `uv.lock`
- **Test runner**: Configured in project setup

---

## Workflow Evolution

The `ci.yml` file in `.github/workflows/` follows this pattern:
1. **Learn** - Create `ci.yml` to test new GitHub Actions features
2. **Implement** - Move completed workflow contents to module folder (e.g., `07-artifacts-and-caching/`)
3. **Clear** - Clear `ci.yml` for the next module
4. **Document** - Update README.md with new learnings

This approach allows iterative learning without cluttering the root workflow file.

### Caching Workflow Evolution
- **Previous**: `.github/workflows/ci.yml` held the caching demo (before moving to module folder)
- **Current**: `07-artifacts-and-caching/workflows/02-caching-demo.yml` now holds the caching workflow
- **Pattern**: Caching key strategies (`hashFiles` + `restore-keys`) and cache invalidation logic have been documented in the module-specific workflow for reuse and reference

### Composite Actions Workflow Evolution
- **Previous**: `.github/actions/` held the composite action definitions (before moving to module folder)
- **Current**: `.github/composite-actions/` and `10-custom-composite-actions/` now hold the composite action definitions
- **Pattern**: Composite action definitions and their consuming workflows have been migrated to module-specific folders for reuse and reference

This evolution ensures the root `.github/actions/` and `10-custom-actions/` remain clean templates for new module experimentation, while completed patterns migrate to their dedicated learning folders.

---

## Additional Resources

- [GitHub Actions Documentation](https://docs.github.com/en/actions)
- [GitHub Marketplace Actions](https://github.com/marketplace?type=actions)
- [Docker Actions](https://github.com/docker-actions)
- [Workflow Syntax for GitHub Actions](https://docs.github.com/en/actions/using-workflows/workflow-syntax-for-github-actions)

---

*This README is updated after completing each module. Last updated: 2026-12-23*