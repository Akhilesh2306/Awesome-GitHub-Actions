// Source code for the Workflow Summary JavaScript action
// After any change here, run `npm run build` to regenerate dist/index.js

// @actions/core   - toolkit for inputs, outputs, logging & failing the step
// @actions/github - provides the workflow run context & an authenticated Octokit client
import * as core from "@actions/core";
import * as github from "@actions/github";

async function run() {
  try {
    // 1. Read Inputs
    // Reads the `name` input from `with:`; throws if it is missing or empty
    const name = core.getInput("name", { required: true });

    // 2. Read Run Details
    // github.context is populated from the GITHUB_* environment variables set by the runner
    const { owner, repo } = github.context.repo;
    const { workflow, eventName, sha, actor, runNumber } = github.context;

    // Log the details; core.group() renders them as a collapsible section in the job log
    core.info(`Hello, ${name}`);
    await core.group("Workflow Context", async () => {
      core.info(`Repository  : ${owner}/${repo}`);
      // GITHUB_REF_NAME gives the short branch/tag name (e.g. main), unlike context.ref
      core.info(`Branch      : ${process.env.GITHUB_REF_NAME}`);
      core.info(`Workflow    : ${workflow}`);
      core.info(`Event       : ${eventName}`);
      core.info(`Actor       : ${actor}`);
      core.info(`Run Number  : ${runNumber}`);
      core.info(`SHA         : ${sha}`);
    });

    // 3. Set Outputs
    // Written to $GITHUB_OUTPUT; must match an output declared in action.yml
    const greeting = `Hello, ${name}! Greetings from ${owner}/${repo}`;
    core.setOutput("greeting", greeting);
  } catch (error) {
    // Logs the error & sets exit code 1 so the workflow step is marked as failed
    core.setFailed(error instanceof Error ? error.message : String(error));
  }
}

run();
