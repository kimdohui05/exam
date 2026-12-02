---
name: create-feature-superpowers
description: Drive a repository feature from gap-report proposal through product planning, implementation, verification, and checked-off status updates.
metadata:
  short-description: Run the full gap-report feature workflow
---

# Gap Report Feature Workflow

Use this skill when the user asks what to build next from `docs/gap-report.md`, or asks to take a remaining feature through planning, development, verification, and completion tracking.

This workflow is specific to this repository. Preserve the repository's `AGENTS.md` rules, use the existing Expo/React Native/Supabase stack, and do not treat a schema entry as proof that an app feature is implemented.

## Outcome

By the end, one selected feature has:

- a clear product decision and approved design;
- a development plan with testable tasks;
- an implemented and verified code change;
- a validation record under `docs/features/<feature-name>/`;
- the matching item in `docs/gap-report.md` moved through `[ ]` (not started), `[-]` (planning or implementation in progress), and `[o]` (implemented and verified);
- a task name in the form `Fxx.<기능이름>`.

## Required workflow

### 1. Discover and propose

Read `AGENTS.md`, `docs/gap-report.md`, and the files referenced by the report. Inspect the current implementation before asking questions. Propose exactly three still-unimplemented features, ranked by value and dependency order. For each proposal include:

- the gap-report ID and current status;
- what user-visible behavior it adds;
- why it should be built now;
- its main dependency or risk.

Do not silently choose among the three. Ask the user to select one unless they explicitly supplied the feature.

### Gap status transition: planning start

As soon as the user selects a feature and the feature brainstorming begins, update the exact matching item in `docs/gap-report.md` from `[ ]` to `[-]`. If the item has no marker yet, normalize its status line to `상태: 미구현 [ ]` before changing it to `상태: 기획·구현 중 [-]`. Keep the gap ID and completion conditions unchanged. Record the transition in the feature ledger or planning artifact.

### 2. Product brainstorming

Use `superpowers:brainstorming` for the selected feature. Establish intent, target user flow, goals, non-goals, failure conditions, and constraints. If scope is materially ambiguous, ask one focused question at a time; use a short choice menu when the user is deciding among concrete scopes.

Before writing the design, present two or three viable implementation approaches, their trade-offs, and a recommendation. Wait for the user's approach choice.

Write the approved design to `docs/features/<feature-name>/<YYYY-MM-DD>-<feature-name>-design.md`. Do not implement code before the design is approved.

### 3. Development plan

Use `superpowers:writing-plans` after design approval. The plan must identify exact files, interfaces, test cases, verification commands, and the gap-report completion conditions. Save it beside the design in `docs/features/<feature-name>/`.

Do not start implementation until the user has approved the plan or explicitly asked to execute it.

### 4. Implementation

Use `superpowers:executing-plans` and `superpowers:test-driven-development` when implementation is authorized.

- Work task by task and keep a progress ledger.
- Write a failing test before production code for each testable behavior.
- Reuse existing utilities and design tokens before adding new dependencies.
- Keep feature-specific artifacts under `docs/features/<feature-name>/`.
- Record a ruling whenever the plan and repository reality conflict; include the decision, reason, and cost if wrong.
- Do not modify unrelated dirty-worktree changes.

### 5. Verification

Run the repository's available automated checks, at minimum `npm test` and `npx tsc --noEmit` when applicable. Also perform the affected Android/iOS or web manual flow described by the feature. For Supabase features, verify the relevant RLS and Storage behavior with authenticated test users when the environment permits.

Create `docs/features/<feature-name>/<YYYY-MM-DD>-<feature-name>-validation.md` containing:

- commands and results;
- manual test cases and platform;
- remote Supabase checks or explicit verification blockers;
- remaining known limitations.

Never mark a feature complete based only on a passing typecheck or a local mock.

### 6. Update the gap report after completion

After implementation and verification, locate the exact matching feature entry in `docs/gap-report.md`. Change its marker from `[-]` to `[o]` and update its status to `구현됨` only if every listed completion condition is met. If a condition is unverified or blocked, keep `[-]`, add the limitation to the validation record, and do not claim completion. Do not jump directly from `[ ]` to `[o]`.

If the work is intentionally abandoned before implementation, revert `[-]` to `[ ]` and preserve the design/plan as an unimplemented proposal. If it is blocked after meaningful work has started, keep `[-]` and record the blocker and next action.

Update the report's recommendation/order only when the implemented feature changes the next dependency order. Preserve the report's Korean terminology and existing formatting.

### 7. Rename the task

Only after code, validation artifacts, and the gap-report update are complete, inspect existing task titles for the highest `Fxx` number. Use the next number, or `F01` if none exists, and rename the current task with `set_thread_title` to `Fxx.<기능이름>`. Use a short Korean feature name, for example `F03.홈타임라인`.

## Stopping conditions

Stop and ask the user when:

- selecting one feature would materially change the product direction and no choice was supplied;
- the design or plan has not been approved;
- implementation requires a destructive operation, production mutation, secret, or external publication;
- the completion conditions cannot be verified and no safe local alternative exists.

Do not stop merely because the remote Supabase project is unavailable: finish safe local tests and clearly record the remote blocker.

## Final response

Report the completed feature, files changed, verification results, gap-report status, task title, and any unverified conditions. Link all feature artifacts with absolute local file links. If work is incomplete, say exactly which gate stopped it and leave the gap item unchecked.
