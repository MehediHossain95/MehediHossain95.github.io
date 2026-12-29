# Mehedi Hossain · Engineering portfolio

Static site for [mehedihossain95.github.io](https://mehedihossain95.github.io/). The browser needs no package manager, framework or external font service. The contact link opens a mail client. This site never collects messages.

## Local preview

Serve this directory at the root of a local HTTP server, for example with `python3 -m http.server 8080 --bind 127.0.0.1`. Open http://127.0.0.1:8080/. File URLs will not resolve root-relative assets.

## Verify changes

Use Node.js 26 and the checked-in lockfile.

```sh
npm ci --ignore-scripts
npx --no-install playwright install --with-deps chromium
npm run verify
```

The checks cover HTML, JavaScript and CSS linting, internal links, keyboard navigation, theme persistence, mobile and desktop layouts, and automated axe checks. Lighthouse checks the local home page with a 95% threshold in each category. Browser tests use a loopback server. They do not send emails or verify mail delivery.

## Publish

The quality workflow validates PRs and main. For a controlled migration from branch publishing, set the repository variable `PAGES_WORKFLOW=true` and select **GitHub Actions** as the Pages source, then dispatch the workflow from main. Until the source changes, legacy Pages builds run independently of these checks. Use only one publisher. The workflow uploads an explicit allowlist of public files and grants deployment rights only to the deploy job.

Publish the notes and case studies before updating the separate GitHub profile README. Verify the home page, project URLs and a missing route after deployment. To roll back, revert the site change through review and redeploy the previously verified revision.

## Maintenance

- Keep the original home, about, skills, projects, experience and contact anchors stable.
- Add new case studies to the home page, sitemap and browser route list. Use approved public descriptions only. Exclude patient details, credentials and private screenshots.
- Use the section on engineering notes for verifiable writing. Only add credentials with an issuer, date and verification URL.
- Keep the social preview aligned with the desktop home page. Check external links independently before release.

Geist Sans and Geist Mono 1.10.0 are served locally from the official geist npm distribution under the SIL Open Font License. See assets/fonts/LICENSE.txt.
