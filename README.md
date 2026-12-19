# Learning GitHub Actions

This repository documents my journey learning GitHub Actions following the instructor's guide.

I generally maintain a `ci.yml` file in `.github/workflows` to learn about current modules, test them in GitHub Actions, then move the contents to the module's folder and clear `ci.yml` for the next module.

---

## Module Structure

The learning path follows this sequence:

| Module | Topic | Key Workflows | Status |
|--------|-------|--------------|--------|
| [01 - Basics](/01-basics) | CI fundamentals: contexts, events, runners | `01-ci-contexts.yaml`, `02-ci-events.yaml`, `03-ci-runners.yaml` | Complete |
| [02 - Actions](/02-actions) | Docker CI workflows: build, push, run containers | `demo-1.yml`, `demo-2.yml` | Complete |
| [03 - Filters, Variables, Expressions, Contexts](/03-filters-variables-expressions-contexts) | Trigger filtering, expressions, variable substitution | `01-filter-types.yml`, `02-expressions-vars-contexts.yml` | Complete |
| [04 - Functions](/04-functions) | Conditional job execution, dynamic image tags | `01-functions-demo.yml` | Complete |
| [05 - Inputs](/05-inputs) | Workflow inputs, reusable workflows with parameters | `01-inputs-demo.yml`, `02-reusable-workflow-demo.yml`, `03-calling-workflow-deploy-service.yml` | Complete |
| [06 - Outputs](/06-outputs) | Job outputs, reusable workflows with outputs | `01-step-outputs-demo.yml`, `02-job-outputs-demo.yml`, `03-reusable-workflow-outputs.yml`, `04-calling-workflow-outputs.yml` | Complete |
| [07 - Artifacts and Caching](/07-artifacts-and-caching) | Docker builds, artifacts, smoke testing, caching | `02-caching-demo.yml` | Complete |

---

## Current Workflow: 01 - Artifacts Demo

**File:** `.github/workflows/ci.yml`

This workflow demonstrates a complete Docker-based CI pipeline for a Flask application, including building, running, smoke testing, logging, and artifact management.

### Workflow Triggers
- `workflow_dispatch` - Manual trigger only (no automatic triggers)

### Environment Variables
| Variable | Value | Description |
|----------|-------|-------------|
| `APPLICATION_NAME` | `humpylabs-flask-app` | Application identifier |
| `DOCKERHUB_USERNAME` | `humpylabs` | Docker Hub account username |
| `DOCKERHUB_REPOSITORY_NAME` | `devops-playground` | Repository name in Docker Hub |
| `IMAGE_TAG` | `v1.0.2` | Version tag for the Docker image |

### Jobs

#### `app-ci-job` (runs on `ubuntu-latest`)
1. **Checkout Repository** - Uses `actions/checkout@v6` to download the repo source code
2. **Setup Docker Buildx** - Uses `docker/setup-buildx-action@v4` to set up Docker Buildx for multi-platform builds
3. **Build Container Image** - Uses `docker/build-push-action@v7` to build the Docker image
   - Context: `./07-artifacts-and-caching/app` (the Flask app directory)
   - `push: false` - Image is not pushed to Docker Hub
   - `load: true` - Image is loaded into the local Docker daemon
   - Tags: `humpylabs/devops-playground:humpylabs-flask-app-v1.0.2`
4. **Run Container** - Starts the Flask container in detached mode (`-d`), mapping port 5000:5000
5. **Generate Smoke Test Report** - Waits 5 seconds, then curls the app endpoints (`/` and `/health`) with retry logic (10 retries, 2s delay) to capture health check results
6. **Export Container Logs** - Captures Docker container logs using `docker logs` command
7. **Upload Artifacts** - Uses `actions/upload-artifact@v7` to package the smoke test report and container logs
   - Artifact name: `humpylabs-flask-ci-artifacts`
   - Files: `smoke-test-report.txt`, `container-logs.txt`

#### `review-job` (runs on `ubuntu-latest`, depends on `app-ci-job`)
1. **Download Artifacts** - Uses `actions/download-artifact@v8` to download the `humpylabs-flask-ci-artifacts` artifact
2. **Review Downloaded Artifacts** - Displays the smoke test report and container logs using `cat` commands

### Key Concepts Learned
- **Docker Buildx setup** - Enables multi-architecture image building
- **Container build and load** - Build locally, don't push to registry (useful for testing)
- **Running containers in workflows** - Starting and managing Docker containers
- **Health checks with retry logic** - Robust testing with `--fail --retry` flags
- **Artifact upload/download** - Persisting data between jobs
- **Job dependencies with `needs`** - Sequential job execution (`review-job` runs after `app-ci-job`)

### Caching-Specific Concepts Learned
- **Cache key strategy** - `pip-cache-${{ runner.os }}-${{ hashFiles('requirements.txt') }}` combines OS and dependency hash for intelligent invalidation
- **`restore-keys`** - Provides fallback cache keys when primary key doesn't match, improving cache hit rates across OS changes and dependency updates
- **Cache invalidation** - Hash changes when `requirements.txt` modifies, triggering fresh dependency install
- **Cross-job cache sharing** - Both `build-job` and `test-job` use identical cache key strategy for consistent dependency management
- **Pipeline efficiency** - `restore-keys` preserves unchanged dependencies from previous runs, reducing reinstall time

### Secrets Used (not stored in workflow file)
- `DOCKERHUB_SECRET` - Docker Hub authentication password (used in other workflows)
- Stored in GitHub Repository Settings > Secrets and variables > Actions

---

## Workflow Patterns Observed

### 1. Basic CI Workflow (`01-ci-events.yaml`)
- **Triggers**: `workflow_dispatch`, `push`, `pull_request`, `schedule` (cron `*/7 * * * *`)
- **Purpose**: Demonstrates how GitHub Actions can be triggered by various events - manual dispatch, push commits, pull requests, and scheduled cron runs. Shows the flexibility of configuring multiple trigger types in a single workflow.
- **Key takeaway**: Multiple triggers can be listed; cron syntax (`*/7 * * * *`) runs every 7 minutes. Useful for understanding event-driven automation.

### 2. Multi-runner Workflow (`03-ci-runners.yaml`)
- **Runners**: `ubuntu-latest`, `windows-latest`
- **Runner context variables**: `RUNNER_NAME`, `RUNNER_OS`, `RUNNER_ARCH`, `RUNNER_ENVIRONMENT`
- **Purpose**: Demonstrates how to target different operating systems for job execution and how to access runner environment variables. Shows that workflows can run on different OS platforms depending on requirements.
- **Key takeaway**: Use `runs-on` to specify the runner OS (`ubuntu-latest`, `windows-latest`, `macos-latest`). Runner context variables like `RUNNER_OS`, `RUNNER_ARCH` are available for use in steps. Essential for cross-platform testing.

### 3. Filtered Workflow (`01-filter-types.yml`)
- **Branch filtering**: `develop`, `feature/*`
- **Path filtering**: `03-filters-variables-expressions-contexts/**`
- **Pull request type filtering**: `opened`, `synchronize`, `reopened`, `closed`, `ready_for_review`
- **Purpose**: Controls when a workflow should execute based on specific conditions such as which branches were modified, which file paths changed, or what type of pull request activity occurred. Helps reduce unnecessary workflow runs and focus on relevant changes.
- **Key takeaway**: Use `branches` and `paths` filters to limit workflow execution to relevant events. PR type filtering (`types:`) further narrows when the workflow runs. Critical for large repositories where running on every PR would be resource-intensive.

### 4. Inputs Workflow (`01-inputs-demo.yml`)
- **Workflow dispatch inputs**: `environment` (choice: dev/uat/prod), `perform_smoke_test` (boolean)
- **Conditional steps**: Based on input values (`if: ${{ inputs.environment == 'uat' }}`, etc.)
- **Purpose**: Demonstrates how to create parameterized workflows that accept inputs at dispatch time, enabling the same workflow to behave differently based on provided values. Shows branching logic based on input conditions.
- **Key takeaway**: Use `workflow_dispatch.inputs` with `type: choice` for predefined options or `type: boolean` for flags. Conditional step execution via `if:` expressions allows dynamic workflow behavior. Essential for environment-specific deployments (dev/uat/prod) and feature toggles.

### 5. Reusable Workflows (`02-reusable-workflow-demo.yml`, `03-reusable-workflow-outputs.yml`)
- **`workflow_call`**: Called from other workflows using `uses: ./.github/workflows/ci.yml`
- **Inputs**: `application_name` (string, required), `run_security_scan` (boolean, required), `replicas` (number, required)
- **Outputs**: `deployment_url` (string, in module 06)
- **Purpose**: Enables workflow reuse by allowing one workflow to call and parameterize another. Centralizes common logic (like deployment) while allowing callers to specify parameters. Outputs allow data passing from the called workflow back to the caller.
- **Key takeaway**: Use `workflow_call` with defined `inputs` and `outputs` to create modular, DRY (Don't Repeat Yourself) workflows. The `needs` keyword orchestrates execution order across multiple workflows. Ideal for organizing complex CI/CD pipelines into focused, reusable components.

### 6. Artifacts & Caching Workflow (`.github/workflows/ci.yml`)
- **Docker Buildx setup**
- **Container build and load** (not push)
- **Smoke testing with retries**
- **Artifact upload/download between jobs**
- **Job dependencies with `needs`**
- **Purpose**: Demonstrates a complete Docker-based CI pipeline that builds a container image, runs it for smoke testing, exports logs, and persists artifacts (test reports, logs) across job boundaries. Shows how to orchestrate multi-step workflows where dependent jobs share data.

### 7. Caching Demo Workflow (`02-caching-demo.yml`)
- **Cache key strategy** - `pip-cache-${{ runner.os }}-${{ hashFiles('requirements.txt') }}` combines OS and dependency hash for intelligent invalidation
- **`restore-keys`** - Provides fallback cache keys when primary key doesn't match, improving cache hit rates across OS changes and dependency updates
- **Cache invalidation** - Hash changes when `requirements.txt` modifies, triggering fresh dependency install
- **Cross-job cache sharing** - Both `build-job` and `test-job` use identical cache key strategy for consistent dependency management
- **Pipeline efficiency** - `restore-keys` preserves unchanged dependencies from previous runs, reducing reinstall time
- **Purpose**: Demonstrates GitHub Actions caching for pip dependencies. Shows how cache keys with hash-based invalidation work, and how `restore-keys` provides fallback cache options. Illustrates the difference between caching (persists between runs) and artifacts (persists within a single run).
- **Key takeaway**: `actions/cache` persists dependencies between workflow runs on the same runner. Cache keys combine OS and dependency hash for invalidation. `restore-keys` provides backward compatibility. Critical for speeding up CI pipelines by avoiding redundant dependency installations.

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

This evolution ensures the root `ci.yml` remains a clean template for new module experimentation, while completed patterns migrate to their dedicated learning folders.

---

## Additional Resources

- [GitHub Actions Documentation](https://docs.github.com/en/actions)
- [GitHub Marketplace Actions](https://github.com/marketplace?type=actions)
- [Docker Actions](https://github.com/docker-actions)
- [Workflow Syntax for GitHub Actions](https://docs.github.com/en/actions/using-workflows/workflow-syntax-for-github-actions)

---

*This README is updated after completing each module. Last updated: 2026-12-19*