## Summary

<!-- Tell what the change does and why it is necessary. For a bug fix, give the symptom and the cause. -->

Closes #

## Type of change

- [ ] `fix`: repairs a bug (patch)
- [ ] `feat`: adds a feature (minor)
- [ ] Breaking change (major). Describe the effect and the migration below.
- [ ] `docs`, `refactor`, `test`, `build`, `ci` or `chore`: no release necessary

## How I tested it

<!-- Give the steps or the tests. Name the database adapter (Postgres or MongoDB). -->

## Checklist

- [ ] The commit messages follow [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/).
- [ ] `pnpm build` passes.
- [ ] `pnpm test:int` passes. For a bug fix, a regression test is in `dev/`.
- [ ] `CHANGELOG.md` has an entry for each change that users can see.
- [ ] `README.md` shows each new or changed option.
- [ ] For a schema change, a migration is in `dev/migrations/`.
