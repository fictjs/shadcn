# Publishing Fict shadcn

The CLI and the standalone packages are versioned independently. Both use
`.github/workflows/npm-publish.yml` and npm trusted publishing. The website
uses its own GitHub Pages workflow.

## Release the CLI

1. Update the root version, installation guides, changelog and release feed tests.
   Bump each changed standalone package in its own `package.json`.
2. Run `node --test scripts/npm-release.test.mjs` and `pnpm verify:packed`.
   The latter builds all public packages and checks the installed tarballs outside
   the workspace.
3. After CI passes on the exact revision, create the matching `vX.Y.Z` tag
   and publish its GitHub release. Mark a prerelease as such on GitHub.
   This event publishes only `@fictjs/shadcn`.
4. Check the npm version, dist-tag, provenance and `gitHead` against the release.

## Release standalone packages

Each public `packages/*` name needs its own [npm trusted publisher](https://docs.npmjs.com/trusted-publishers/)
for repository `fictjs/shadcn`, workflow `npm-publish.yml`, with permission to
publish. For a new scoped name, an npm maintainer can first register it via
[staged publishing](https://docs.npmjs.com/staged-publishing/). Stage a distinct
bootstrap version, as a staged version cannot also be published by the workflow.
Never approve that bootstrap version. Configure the publisher close to release
time so the first publish can validate it before the configuration expires.

Once the stable CLI version is visible on npm, dispatch the same workflow
on its tag. For example, for CLI 0.7.0 run the following command.

```bash
gh workflow run npm-publish.yml --ref v0.7.0
```

The job verifies the published CLI commit and checks all public names before
publishing missing versions to `latest`. A missing name, an unexpected repository
for an existing version or a newer `latest` stops the batch. If a publish fails,
correct the npm configuration and rerun the job on the same tag. Already
published versions are skipped. Check each package on npm and test a clean
installation after the workflow completes.
