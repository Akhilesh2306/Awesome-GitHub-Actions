---
name: verify
description: Independently verify code changes against requirements by inspecting diffs and running the repository's relevant tests and quality checks.
---

# Verify

## When to use
Use after implementation, before declaring a non-trivial change complete, and when investigating whether an existing change is safe to merge.

## Rules
- Verification is evidence gathering, not a promise that the code is correct.
- Do not modify application source code during verification unless the user explicitly asks you to fix findings. Report findings first.
- Inspect `git status --short` and the complete relevant diff.
- Do not discard or rewrite user changes.
- Never invent test commands; discover them from repository configuration and documentation.

## Process
1. Read the applicable specification and acceptance criteria.
2. Inspect the changed files and diff for scope, correctness, security, maintainability, and accidental edits.
3. Map each acceptance criterion to available test evidence.
4. Run the narrowest relevant tests first.
5. Run relevant formatting, lint, type-check, integration, and build checks when configured and feasible.
6. Check for missing tests, edge cases, error handling, dependency changes, configuration drift, and documentation gaps.
7. If tests fail, preserve the failure output and identify whether the failure is caused by the change, the environment, or an existing issue. Do not guess.
8. Re-check the final diff after all checks.

## Required report

### Verification summary
Pass / Pass with limitations / Fail / Not run

### Acceptance criteria
| Criterion | Evidence | Result |
|---|---|---|

### Checks executed
| Command/check | Result | Notes |
|---|---|---|

### Findings
Classify findings by severity and include file/line references where possible.

### Not verified
State tests, environments, external integrations, performance characteristics, or security properties that were not verified.

### Recommendation
State whether the change is ready for human review, requires fixes, or is blocked.

## Integrity rules
- Distinguish passed, failed, skipped, and not-run checks.
- A successful unit test suite does not prove all acceptance criteria.
- Never say "all tests pass" unless all relevant configured tests were actually run and passed.
