# hardcodevibes.github.io

The website of HardCodeVibes: https://hardcodevibes.github.io

## Project list

The list is built from the public repositories of the HardCodeVibes organization. The short text of a project is its description on GitHub, so change it there. Say what the project does and, for a fork, what is different from the original. Repositories that are not projects are left out with `EXCLUDE` in `scripts/build.mjs`.

If the homepage of a repository on GitHub is its page in the VS Code Marketplace, the card also links there. Other homepages are not shown.

A project with its own GitHub Pages site opens that site from its card, and the card shows GitHub as a small link. There is nothing to set up here: the build asks GitHub if Pages is on. All other cards open the repository.

Color and icon of a card come from the project name, in `scripts/look.mjs`. To give a project its own icon, add it to `ICONS` there. With `title` the card shows the product name instead of the repository name.

Archived projects come last. With more than 12 projects the cards get smaller.

## Build

You need Node.js 24 or newer. There is nothing to install.

```shell
npm test
npm run build
```

The result is in `dist/`. Page and styles are in `site/`.

## Publishing

The `Pages` workflow runs on every push to `main`, once a day, and by hand from the Actions tab. If the build fails, the old page stays online.

GitHub turns off the daily run after 60 days without activity in this repository. Turn it on again in the Actions tab.

## Fonts

Archivo, Inter and Geist Mono are licensed under the SIL Open Font License 1.1. The license texts are in `site/fonts/`.
