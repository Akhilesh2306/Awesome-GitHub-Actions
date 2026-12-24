# Building a Custom JavaScript Action with `@actions/core` and `@actions/github`

## Before you start

- **Both packages only support `import`.** `@actions/core` 3.x and `@actions/github` 9.x can't be loaded with `require(...)`, so many older tutorials won't work as written. Use `import` and `"type": "module"`.
- **Use `node24` as the runtime.** That's the value GitHub's docs give for `runs.using` in JavaScript actions.
- **The root `.gitignore` blocks two folders you need.** It ignores `dist/` and `node_modules/`. GitHub doesn't run `npm install` for an action, so the action has to be committed already built (step 6).
- **Workflows only run from `.github/workflows/`.** Workflows stored in this lesson folder must be copied there to run.

---

## Step 1: Give each action its own folder

Following the same layout as `.github/actions/composite-actions/<name>/`:

```
.github/actions/javascript-actions/
└── hello-greeter/
    ├── action.yml      # metadata: inputs, outputs, runtime
    ├── package.json
    ├── index.js        # source code
    └── dist/index.js   # bundled file the runner executes (committed)
11-javascript-docker-actions/
└── workflows/01-javascript-action-demo.yml
```

## Step 2: Set up `package.json`

Run this from `.github/actions/javascript-actions/hello-greeter/`:

```bash
npm init -y
npm install @actions/core @actions/github
npm install --save-dev @vercel/ncc
```

Then edit `package.json`:

```json
{
  "name": "hello-greeter",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "main": "dist/index.js",
  "scripts": {
    "build": "ncc build index.js -o dist --license licenses.txt"
  },
  "dependencies": {
    "@actions/core": "^3.0.1",
    "@actions/github": "^9.1.1"
  },
  "devDependencies": {
    "@vercel/ncc": "^0.45.1"
  }
}
```

- `"type": "module"` is required for `import` to work.
- `ncc` bundles your code and all of `node_modules` into one file, `dist/index.js`. That's why you don't need to commit `node_modules`.

## Step 3: Write `action.yml`

```yaml
name: Hello Greeter
description: Greets someone and reports repository details using the GitHub API

inputs:
  who-to-greet:
    description: Name of the person to greet
    required: true
  github-token:
    description: Token used to call the GitHub API
    required: false
    default: ${{ github.token }}

outputs:
  greeting:
    description: The greeting message that was generated
  repo-stars:
    description: Star count of the current repository

runs:
  using: node24
  main: dist/index.js
```

- `main` must point to the **bundled** file, not `index.js`.
- `required: true` doesn't make GitHub fail the step when the input is missing. You enforce it in code with `getInput(..., { required: true })`.
- Defaulting the token to `${{ github.token }}` means callers don't have to pass a token.

## Step 4: Use `@actions/core` (inputs, outputs, logs, failures)

`@actions/core` is how your code talks to the runner:

| API | Purpose |
| --- | --- |
| `core.getInput(name, { required })` | Read a `with:` input. Always returns a string; `''` if not set |
| `core.getBooleanInput(name)` | Parse `true`/`false` inputs; throws on any other value |
| `core.setOutput(name, value)` | Set a step output, read later via `steps.<id>.outputs.<name>` |
| `core.info` / `warning` / `error` / `debug` | Logging (`debug` shows only when debug logging is on) |
| `core.setSecret(value)` | Hide a value as `***` in logs |
| `core.setFailed(message)` | Log an error and set exit code 1, which fails the step |
| `core.exportVariable(name, value)` | Set an environment variable for later steps |
| `core.group(name, asyncFn)` | Collapsible section in the log |
| `core.summary` | Write Markdown to the job summary page |

## Step 5: Use `@actions/github` (run details and the GitHub API)

- **`github.context`** holds details about the current run. It includes `context.repo` (`{ owner, repo }`), `context.eventName`, `context.sha`, `context.ref`, `context.actor`, `context.runNumber` and `context.payload` (the full event data, e.g. `payload.pull_request`).
- **`github.getOctokit(token)`** returns a signed-in API client. Call REST endpoints through `octokit.rest.*`.

Full `index.js`:

```js
import * as core from '@actions/core';
import * as github from '@actions/github';

async function run() {
  try {
    // 1. Read inputs
    const whoToGreet = core.getInput('who-to-greet', { required: true });
    const token = core.getInput('github-token', { required: true });

    // 2. Read run details
    const { owner, repo } = github.context.repo;
    const { eventName, sha, actor, runNumber } = github.context;

    core.info(`Hello, ${whoToGreet}!`);
    await core.group('Workflow context', async () => {
      core.info(`Repository : ${owner}/${repo}`);
      core.info(`Event      : ${eventName}`);
      core.info(`Commit SHA : ${sha}`);
      core.info(`Actor      : ${actor}`);
      core.info(`Run number : ${runNumber}`);
    });

    // 3. Call the GitHub API
    const octokit = github.getOctokit(token);
    const { data: repoData } = await octokit.rest.repos.get({ owner, repo });
    core.info(`Repository has ${repoData.stargazers_count} stars`);

    // 4. Set outputs
    const greeting = `Hello, ${whoToGreet}! Greetings from ${owner}/${repo}.`;
    core.setOutput('greeting', greeting);
    core.setOutput('repo-stars', String(repoData.stargazers_count));

    // 5. Write the job summary
    await core.summary
      .addHeading('Hello Greeter')
      .addTable([
        [{ data: 'Field', header: true }, { data: 'Value', header: true }],
        ['Greeting', greeting],
        ['Event', eventName],
        ['Stars', String(repoData.stargazers_count)],
      ])
      .write();
  } catch (error) {
    // Without this, a crash may not fail the step cleanly
    core.setFailed(error instanceof Error ? error.message : String(error));
  }
}

run();
```

## Step 6: Build and commit `dist/`

```bash
npm run build      # creates dist/index.js, dist/package.json, dist/licenses.txt
```

The root `.gitignore` has `dist/`, so add an exception for this path:

```gitignore
# JavaScript actions must commit their bundled output
!.github/actions/javascript-actions/*/dist/
```

Commit the whole `dist/` folder. It includes its own `package.json` with `"type": "module"`, which Node needs to load the bundle. Rebuild every time you change `index.js`, or the runner will keep running the old code.

## Step 7: Test locally before pushing

The runner passes inputs to your action as environment variables named `INPUT_<NAME>` (uppercase, hyphens kept). You can do the same locally:

```bash
touch /tmp/out.txt
env 'INPUT_WHO-TO-GREET=Akhilesh' GITHUB_REPOSITORY=me/demo \
    GITHUB_EVENT_NAME=workflow_dispatch GITHUB_OUTPUT=/tmp/out.txt \
    node dist/index.js
cat /tmp/out.txt
```

- Logging, `context.repo`, `context.eventName` and `setOutput` work locally.
- With the input left out, it prints `::error::Input required and not supplied: who-to-greet` and exits with code 1.
- The API call needs a real token, so that part only works on GitHub (or locally with your own token, which you should never hardcode).

## Step 8: The calling workflow

Save as `11-javascript-docker-actions/workflows/01-javascript-action-demo.yml`, and copy it to `.github/workflows/` to run it:

```yaml
name: JavaScript Action Demo

on:
  workflow_dispatch:
    inputs:
      name:
        description: Who should be greeted?
        default: Akhilesh

permissions:
  contents: read   # least privilege: enough for repos.get

jobs:
  greet-job:
    runs-on: ubuntu-latest
    steps:
      # Required: local actions (./...) only exist after checkout
      - name: Checkout Repository
        uses: actions/checkout@v7

      - name: Run Hello Greeter
        id: greeter
        uses: ./.github/actions/javascript-actions/hello-greeter
        with:
          who-to-greet: ${{ inputs.name }}

      - name: Use the outputs
        run: |
          echo "Greeting: ${{ steps.greeter.outputs.greeting }}"
          echo "Stars:    ${{ steps.greeter.outputs.repo-stars }}"
```

## Common errors

| Symptom | Cause |
| --- | --- |
| `Cannot find module .../dist/index.js` | `dist/` was never built or committed (often because of `.gitignore`) |
| `require() of ES Module` / `Cannot use import statement` | Missing `"type": "module"`, or using `require` |
| `Can't find 'action.yml'` | Missing checkout step, or wrong `uses:` path |
| Code changes have no effect | You forgot `npm run build` before committing |
| `Resource not accessible by integration` | The workflow's `permissions:` don't cover the API call |

---

## Optional: TypeScript

Add `typescript` as a dev dependency, write `src/index.ts`, and point the build script at it (`ncc build src/index.ts -o dist --license licenses.txt`). `ncc` compiles TypeScript directly and both packages include type definitions. Get the JS version working first.
