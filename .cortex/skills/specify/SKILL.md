---
name: specify
description: Turn a feature request, bug report, or change request into a scoped, testable specification grounded in the existing repository, without implementing the change.
---

# Specify

## When to use
Use for new features, non-trivial bug fixes, API changes, refactors with behavioral impact, data-model changes, and work spanning multiple modules. For tiny mechanical changes, use a lightweight specification in the response rather than creating unnecessary documents.

## Rules
- This skill is a discovery and specification stage. Do not modify application source code or implement the feature.
- Inspect the repository before proposing a solution.
- Check `git status --short`; preserve all pre-existing changes.
- Ask only questions that materially affect scope, behavior, security, or compatibility. Otherwise state explicit assumptions.
- For changing or version-sensitive technologies, use `technical-research`.

## Process
1. Restate the problem and intended outcome.
2. Inspect README, architecture notes, relevant source files, interfaces, dependency manifests, tests, and configuration.
3. Trace the current behavior and identify the modules likely to change.
4. Separate functional requirements, non-functional requirements, constraints, and non-goals.
5. Identify user-visible behavior, data flows, integrations, permissions, error paths, and edge cases.
6. Define acceptance criteria that can be verified objectively.
7. Identify required tests and how each acceptance criterion will be validated.
8. Identify migration, rollout, observability, security, and backward-compatibility considerations where relevant.
9. List unresolved questions and assumptions.
10. Recommend a scope-sized implementation approach without editing source files.

## Artifact
For substantial work, create `specs/<short-id>/spec.md` only when the user has asked to save the specification or approved the workflow. Otherwise present the draft in the conversation.

Use this structure:

# <Feature or Change Name>

## Status
Draft / Reviewed / Approved

## Problem and Context

## Goals

## Non-goals

## Users and Use Cases

## Functional Requirements
Number requirements (FR-01, FR-02, ...).

## Non-functional Requirements
Include performance, reliability, accessibility, privacy, and security only where relevant.

## Constraints and Compatibility

## Acceptance Criteria
Use observable Given/When/Then or equivalent testable statements (AC-01, AC-02, ...).

## Edge Cases and Failure Modes

## Dependencies and Affected Components

## Data/API/Configuration Changes

## Test Strategy
Map each acceptance criterion to a test or verification method.

## Risks and Rollout

## Assumptions and Open Questions

## Out of Scope

## References
Use verified source URLs where research was required.

## Completion criteria
A specification is ready for design when its goals, scope, affected components, constraints, and acceptance criteria are sufficiently clear to plan implementation. Do not mark it approved on the user's behalf.
