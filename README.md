# whoisben.dev

My résumé/portfolio site.

The site is static: one HTML page, one stylesheet, and two scripts. `script.js` handles the theme, section navigation, and the TalkToBen widget. `talktoben-links.js` builds the TalkToBen URLs from `?for=`, `?backend=`, `?frontend=`, and the page theme. `?frontend=next` is https://talktoben.ai, which is also the default. `?frontend=angular` is https://angular.talktoben.ai. Any other name stays on Next.js. `?frontend=http://localhost:<port>` or `http://127.0.0.1:<port>` embeds a frontend running on your computer. Dark is the default theme. `?theme=light|dark` wins on load (TalkToBen’s whoisben.dev link passes it); otherwise light mode comes from `whoisben-theme` in the browser.

## View it locally

Serve the repository root with any static file server, then open its local URL in a browser. Opening `index.html` directly as a file blocks the module script, so the menus and theme buttons will not work.

## Repository layout

| Path | Purpose |
| --- | --- |
| `index.html` | Page structure and résumé content |
| `styles.css` | Layout and both themes |
| `script.js` | Theme, section navigation, section rules, and the TalkToBen widget |
| `talktoben-links.js` | TalkToBen URL helpers (`?for=`, `?backend=`, `?frontend=`, and theme) |
| `talktoben-links.test.js` | Node tests for those helpers. Not published to S3 |
| `website-inventory.txt` | Paths the deploy publishes and the stale-object cleanup compares |
| `favicon.png` | Browser tab icon |
| `images/portraits/` | Portrait |
| `images/logos/` | Company and school marks |
| `files/` | Downloadable PDF and Word résumé |
| `.github/workflows/deploy.yml` | Deployment to S3 and CloudFront |
| `.github/workflows/cleanup-stale-s3.yml` | Manual removal of S3 objects missing from the inventory |

## Changing the site

`main` only accepts pull requests. Use a branch named `type/short-description`, such as `docs/add-readme` or `fix/header-divider`. The project skills in `.cursor/skills/` record the branch, pull request, and page conventions.

## Deployment

Merging a pull request into `main` runs the **Deploy website** workflow, unless the push only changes Markdown or `.cursor/`. It can also be run manually from the Actions tab, and only runs from `main`. The workflow:

1. Checks that every path in `website-inventory.txt` exists and is non-empty.
2. Checks that `script.js` and `talktoben-links.js` parse, then runs `talktoben-links.test.js` at 100% line, function, and branch coverage.
3. Connects to AWS with GitHub OIDC. No AWS credentials are stored in this repository. The role, region, bucket, and CloudFront distribution come from the `AWS_ROLE_ARN`, `AWS_REGION`, `S3_BUCKET`, and `CLOUDFRONT_DISTRIBUTION_ID` repository variables.
4. Uploads only the staged website files to S3. Repository files such as this README, `.cursor/`, `.github/`, and `*.test.js` are not published.
5. Publishes `index.html` last, invalidates the CloudFront cache, waits for that to finish, and checks that https://whoisben.dev/ responds.

Deleting a file from Git does not delete its previously published copy in S3, because the upload does not use `--delete`. Remove those objects with the **Cleanup stale S3 objects** workflow. It runs only from `main`, requires the confirmation text `delete-stale`, and deletes bucket keys that are not listed in `website-inventory.txt`.
