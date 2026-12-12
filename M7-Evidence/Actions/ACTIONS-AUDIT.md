# GitHub Actions audit

Read-only inspection with the GitHub CLI on 2026-12-11. No workflow was dispatched, re-run, or edited; no commit was pushed.

## Workflow

`.github/workflows/check.yml` - **CS 313 check**, triggered on `push` and `workflow_dispatch`.

The workflow checks out the repository, installs Node.js 22, installs packages, creates the CI database, then runs `node scripts/ci-check.js`. The step named "Use the official check from the class template" downloads the official check when the repository is a template copy; otherwise it warns and uses the repository copy.

## Latest `main` run

| Item | Value |
|---|---|
| Run number | **#58** |
| Run ID | `47479163847` |
| URL | https://github.com/dvlDweller/Bomb-Pass-api/actions/runs/47479163847 |
| Event | `push` |
| Branch | `main` |
| Head commit | `ba4b48b12c07dade8a2a1229837c2386069b63b1` |
| Created | 2026-12-05 04:32:06 UTC |
| Finished | 2026-12-05 04:32:51 UTC |
| Conclusion | **success** |
| Job | Hub Contract and set-up check - success |

## Scorecard scope

The run printed:

```
CS 313 automatic check

... A ... B ... C ... D ... E ... F ... G ...

26 passed, 0 failed. Everything passed.
```

with one warning:

```
⚠  G  Commit messages start with a type
      51 of 68, for example "feat(db): add users table"
```

**Only criteria A–G were checked.** No H, I, J, K, L, M, N, or O lines appear in the run log. The run log records:

```
Using the official check from SorSuAi/cs313-game-api-template
```

so the effective check for that run came from the class template as it existed on 2026-12-05, and it covered A–G only.

## Is there a current A–O run?

**No.** The newest run on `main` (#58) is A–G. There is no GitHub Actions run in this repository with A–O results.

The repository copy of `scripts/ci-check.js` defaults to `CHECK_WEEK = 16`, which would enable A–O. However:

- the workflow's "official check" step replaces that file at run time, and on the latest run it produced A–G;
- running the local check was **not** done in this evidence pass because `npm run check` rebuilds the database from scratch (migrations, undo, migrations, seed), which the task explicitly forbids;
- obtaining a new CI run would require a push or `workflow_dispatch`, which was also forbidden.

## Run history

58 total runs: 49 success, 9 failure. All of the 15 most recent runs succeeded. The historical failures are earlier in the project and were not re-run.

## Evidence files

- `run-47479163847-metadata.json` - run, commit, branch, job, and step metadata.
- `run-47479163847-full.log` - raw `gh run view --log` output.
- `run-47479163847-scorecard.txt` - the check step with the job/step/timestamp prefix removed.

## What the report must say

The GitHub Actions section can truthfully show run #58 as a passing A–G check on `main` at the tested commit. It must **not** label that run A–O. If the rubric requires A–O evidence, the missing evidence is a new push/run using the current official check (A–O), which cannot be produced without a push and a database rebuild.
