---
name: implement
description: Implement an approved specification or well-scoped change in the existing repository using small, tested, reviewable edits.
---

# Implement

## When to use
Use after requirements and design are clear, or for a small change whose scope is already unambiguous.

## Preconditions
- Locate and read the relevant specification and design, if they exist.
- Confirm the user has approved implementation when the work requires an explicit approval stage.
- Inspect the repository and check `git status --short`.
- Identify pre-existing user changes and avoid modifying them.
- Identify test, lint, type-check, and build commands from project files or documentation.
- Use `technical-research` for current or version-sensitive APIs and dependencies.

## Process
1. Summarize the implementation plan and files expected to change.
2. Check whether the proposed change satisfies all relevant acceptance criteria.
3. Implement in small, coherent increments.
4. Follow established architecture and conventions; avoid unrelated refactoring.
5. Add or update tests with the behavior change.
6. Handle validation, errors, logging, security, and edge cases deliberately.
7. Avoid new dependencies unless necessary; explain and verify any proposed addition.
8. Do not change secrets, credentials, deployment targets, production resources, or external systems without explicit approval.
9. Run focused tests as the implementation progresses when practical.
10. Inspect the final diff for unintended changes and scope creep.

## Boundaries
- Do not delete or overwrite files merely to make a test pass without understanding their purpose.
- Do not silently change public APIs, schemas, migrations, environment variables, or deployment behavior.
- Do not claim the implementation is complete until the `verify` skill has been applied or the verification limitation is clearly stated.
- If implementation reveals a conflict with the specification, stop and report the conflict rather than silently redefining requirements.

## Completion report
Provide:
- Summary of behavior implemented.
- Files changed and why.
- Acceptance criteria addressed.
- Tests run and actual results.
- Checks not run and why.
- Remaining risks, assumptions, and follow-up work.
