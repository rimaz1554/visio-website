# Contributing to the VISIO Website

We use feature branches and pull requests so every team member's work is reviewable and traceable.

## Working agreement

- Keep `main` stable. Do not push unfinished work directly to it.
- Pick an issue or agree on a task with the team before coding.
- Branch from the latest `main` using `feature/<topic>`, `fix/<topic>`, or `docs/<topic>`.
- Avoid overlapping edits to the same files without discussing them first.
- Never commit secrets, credentials, private datasets, or personal information.
- Declare any AI assistance as required by the coursework guidance.

## Suggested Git workflow

```bash
git checkout main
git pull origin main
git checkout -b feature/your-task
# make your changes
git add .
git commit -m "feat: describe your change"
git push -u origin feature/your-task
```

Open a pull request from your branch to `main`, include screenshots for visible UI changes, and request a teammate's review.

## Commit conventions

Use a short and meaningful commit subject:

- `docs: add project overview`
- `chore: configure repository`
- `feat: build navigation`
- `fix: improve mobile menu`

Prefer small, focused commits over one large commit containing unrelated tasks.

## Pull request checklist

- [ ] The change matches its assigned task.
- [ ] Changes have been reviewed locally.
- [ ] Responsive layout and accessibility have been considered where relevant.
- [ ] No secrets or generated build artifacts are included.
- [ ] Any required coursework/AI-use declarations are accurate.
- [ ] Screenshots or testing notes are attached where appropriate.

## Review process

At least one teammate should review changes before merging when practical. Address requested changes in the feature branch; do not rewrite shared history without team agreement.
