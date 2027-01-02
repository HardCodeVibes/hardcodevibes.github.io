# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Two groups, both developers:

1. People who use a package that nobody maintains any more, such as exceljs, and look for a maintained replacement.
2. People who want to suggest a project or work on one.

## Product Purpose

HardCodeVibes publishes new software and maintained forks of old software. The website explains in short what HardCodeVibes does and lists all projects. It works when a visitor finds a project and opens its repository, or suggests a project in the discussions.

## Positioning

HardCodeVibes builds new tools and picks up software that people still use but nobody maintains. Both count the same. Security problems come first, the forks are meant to be maintained for the long term, and the page says openly that AI agents write the code.

## Operating Context

- The code and the documentation are in the GitHub repositories. The website links there and does not repeat project details.
- Suggestions go to https://github.com/HardCodeVibes/discussions/discussions. Posting needs a GitHub account.

## Capabilities and Constraints

- Static page, built by a Node.js script without npm dependencies, published with GitHub Pages.
- The project list is built from the public repositories of the organization. The short text of a project is its GitHub description.
- The page must work without JavaScript. No tracking, no cookies, no requests to other servers for fonts.
- A project whose GitHub homepage is its page in the VS Code Marketplace gets a link to it. Other homepages are not shown.
- The card of a project with its own GitHub Pages site opens that site and has a small link to GitHub. All other cards open the repository.
- Today the list shows four repositories: our own tools vscode-aitoolbelt (AI ToolBelt) and es-builder (EmuStation Builder), exceljs, a maintained fork of exceljs/exceljs, and ai-marketplace. The fork awesome-vscode is not a project and is left out. The list must also work with many projects, long names and missing descriptions.
- Undecided: whether the site needs an Impressum.

## Brand Commitments

- Name: HardCodeVibes
- Voice: simple English, short and concrete. No slogans like "X, not Y", no dashes as punctuation, no emojis, no advertising language.
- The style follows getartcraft.com, without copying its logo, images or texts (confirmed 2026-12-25, after three other directions were rejected).
- Logo: a repair tag with an H, in the accent blue #2d81ff. Files: `site/icon.svg` and the header in `site/template.html`.

## Evidence on Hand

- exceljs fork, version 5.0.0-rc0: high and critical npm audit findings fixed, all dependencies pinned to exact versions.
- AI ToolBelt, version 1.0.0: a VS Code extension in the VS Code Marketplace, MIT license. It runs Claude Code, opencode and pi in Docker.
- EmuStation Builder: builds an EmulationStation image for the Raspberry Pi 4, with a web UI, AGPL-3.0 license. The owner ran it on a real Raspberry Pi 4: the boot, starting games, Bluetooth and Wi-Fi work.
- Not available, do not invent: users, download numbers, testimonials, a claim that a human reviews every change, claims such as "secure" or "production ready".

## Product Principles

1. Say what is true today, not what is planned.
2. Show the project first. Everything else on the page helps people get to it.
3. Be open about AI agents.
4. The list maintains itself.
