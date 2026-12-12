# Releasing

How a new version of `@james-tanuwidjaja/vue3-components` gets to npm. Only the maintainer releases.

Pushing a version tag such as `v0.9.1` starts [the release workflow](.github/workflows/release.yml). It checks that the tag matches `version` in `package.json` and points to a commit on `main`, runs every check, builds the library and publishes it to npm. npm trusts that workflow through [trusted publishing](https://docs.npmjs.com/trusted-publishers), so there is no npm token anywhere: not on your machine and not in the repository's secrets.

## Choose the version

While the version is 0.x:

- a breaking change (anything renamed, removed or behaving differently for users) bumps the **minor** version: `0.9.1` → `0.10.0`
- new features bump the **minor** version too
- fixes only bump the **patch** version: `0.9.0` → `0.9.1`

A version number can never be published twice, even after an unpublish.

## 1. Release pull request

```bash
git switch main
git pull
git switch -c chore/release-<version>
npm version <version> --no-git-tag-version   # updates package.json and package-lock.json only
```

In the same branch:

- `CHANGELOG.md`: rename `## Unreleased` to `## [<version>] - <YYYY-MM-DD>`.
- Nothing to change in the docs: they read the version from `package.json`, so the header label and the **Unreleased** badges (pages, examples and API rows with `since` set to this version) switch to **New in x.y** in this same pull request. Check that every `since` of an unreleased feature matches the version you are releasing.

Run every check (see [AGENTS.md](AGENTS.md#before-you-say-youre-done)), commit with `chore: release (v<version>)`, open the pull request and merge it.

## 2. Tag and push

```bash
git switch main
git pull
git tag -a v<version> -m "v<version>"
git push origin v<version>
```

The tag push starts the release workflow. Follow it in the repository's **Actions** tab.

## 3. Check the release

npm scans every new version before it can be installed, which usually takes about five minutes and sometimes 15 or more. Until then the package page and `npm view` answer 404. After that:

```bash
npm view @james-tanuwidjaja/vue3-components version
```

Then create the GitHub release from the tag:

1. On GitHub, open **Releases → Tags → `v<version>` → Create release from tag**.
2. Set the title to `v<version>` and click **Generate release notes** for the list of merged pull requests.
3. Paste the version's section from `CHANGELOG.md` above the generated list, so the release says what changed for users.
4. Keep **Latest** selected and publish.

Creating the release doesn't push a new tag, so it doesn't start the release workflow again.

Pushing to `main` also redeploys the docs site, so its header shows the new version.

## If the workflow fails

- **Before "Publish to npm":** nothing reached npm. Fix the problem in a pull request, then move the tag to the fixed commit on `main` and push it again:
  ```bash
  git tag -d v<version>
  git push origin :refs/tags/v<version>
  git tag -a v<version> -m "v<version>"
  git push origin v<version>
  ```
- **At "Publish to npm" with a 404 or "not authorized":** the trusted publisher settings on npm don't match the workflow. Check the setup below; every field must match exactly, including letter case.
- **After a successful publish:** never reuse the version. Release the fix as the next patch version.

## One-time setup

All five steps are done for this repository; 0.9.1 was the first release through the workflow.

1. An npm account with two-factor authentication (a security key; npm no longer accepts new authenticator apps).
2. The free npm organization `james-tanuwidjaja`, which owns the `@james-tanuwidjaja` scope.
3. The first version (0.9.0) published by hand with `npm publish`, because npm only lets you connect a trusted publisher to a package that already exists.
4. On npmjs.com, the package's **Settings → Trusted Publisher → GitHub Actions**:
   - Organization or user: `james-tanuwidjaja`
   - Repository: `vue3-components-library`
   - Workflow filename: `release.yml`
   - Environment name: empty
   - Allowed actions: **npm publish** ticked

   A new trusted publisher must publish successfully within 2 days, or it expires and has to be deleted and created again. If you ever create it again, do it when a release is ready to tag.
5. Once a release has gone out through the workflow, set **Publishing access** in the same settings to "Require two-factor authentication and disallow bypass 2fa tokens".
