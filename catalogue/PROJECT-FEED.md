# BEACON project feed

The production build writes `dist/api/v1/projects.json`. Its public URL is [https://neonshamanstudio.com/api/v1/projects.json](https://neonshamanstudio.com/api/v1/projects.json) once that build is deployed.

## Version 1

The envelope contains `schemaVersion` (integer `1`), `studioId` (string `neon-shaman-studios`), `projectCount` (integer) and `projects` (array). The count equals the array length. The feed has no generated timestamp, so rebuilding identical content produces identical JSON.

This example shows the envelope with a single project.

```json
{
  "schemaVersion": 1,
  "studioId": "neon-shaman-studios",
  "projectCount": 1,
  "projects": [
    {
      "id": "am-i-ok",
      "slug": "am-i-ok",
      "title": "AM I OK?",
      "summary": "A local-first journal and daily check-in app with optional AI-assisted reflections.",
      "category": "AI & Digital Products",
      "tags": ["Journaling", "Offline-first"],
      "developmentStatus": "Prototype",
      "archive": false,
      "cover": {
        "type": "image",
        "src": "https://neonshamanstudio.com/lab-media/am-i-ok-app-icon.png",
        "alt": "AM I OK? app icon",
        "caption": "App icon"
      },
      "canonicalUrl": "https://neonshamanstudio.com/lab/am-i-ok/",
      "featured": true,
      "displayOrder": 13
    }
  ]
}
```

| Fields | Type and meaning |
| --- | --- |
| `id`, `slug` | Unique strings. Use `id` as the persistent identity and `slug` as the studio route segment. |
| `title`, `summary` | Display strings. |
| `overview`, `experiment`, `approach` | Optional plain-text description sections. |
| `category`, `tags`, `technologies` | Category string, array of tag strings, optional array of technology strings. Category values are Games & Interactive Experiences, AI & Digital Products, Creative Technology & Tools, and Experimental R&D. |
| `developmentStatus`, `archive` | Development status string and archive boolean. Status is Concept, Experimental, Prototype, In Development, Released or Archived. The archive flag matches the studio's archive placement. |
| `cover`, `media` | Optional media item and optional array of media items. |
| `links` | Optional array of objects with `label`, absolute HTTPS `url` and optional boolean `primary`. |
| `canonicalUrl` | Absolute HTTPS URL of the corresponding studio project page. |
| `featured`, `displayOrder` | Boolean feature flag and integer sort position. The feed is sorted by ascending display order, with title as the tie-breaker. |
| `portfolioSummary`, `portfolioNarrative` | Optional plain-text overrides. Use `summary` and `overview` respectively when absent. |
| `lastUpdated` | Optional catalogue edit date in `YYYY-MM-DD` format. |

Optional fields are omitted when unset. A media item has a `type` and may have a `caption`.

| Media type | Fields |
| --- | --- |
| `image` | `src` and `alt`. An empty `alt` marks a decorative cover. |
| `video` | Direct-file `src` with optional `poster` and WebVTT `captions` URLs. |
| `comparison` | `before` and `after` image objects, each with `src` and `alt`. |

The build resolves studio paths under `/images/` and `/lab-media/` against the canonical origin from `index.html`. Existing external public HTTPS URLs are kept verbatim. Availability and cross-origin policies for external media depend on their hosts.

## Authoring and publishing

Save changes to `catalogue/projects.json` through the local editor or directly. Run `npm run build` and run `npm run verify:feed` to check the generated output. The build regenerates the feed from the same validated catalogue snapshot as the Lab pages. Inclusion requires both `publicationStatus: "published"` and `showInPortfolio: true`. The same condition applies to archived projects. The master catalogue, drafts and editorial metadata are excluded from the feed output.

## Hosting and Phase 03

Serve `/api/v1/projects.json` directly as a static file before any SPA fallback. The build ships a feed-scoped `api/v1/.htaccess` for Apache-compatible hosting with per-directory overrides and `mod_headers` enabled. Verify these response headers on the deployed URL.

```http
Content-Type: application/json
Access-Control-Allow-Origin: *
Cache-Control: public, max-age=300, must-revalidate
```

The wildcard supports the public feed from the production portfolio and preview origins. Use a credential-free GET. A host that uses an explicit origin allowlist instead must allow `https://jodyc.co.uk` and whichever preview origins need the feed, and send `Vary: Origin` when the header is selected per request. The five-minute cache policy is a deployment setting. If the portfolio uses CORS-enabled media requests or timed text tracks, configure cross-origin access on the relevant studio-hosted assets too.

For Phase 03, fetch the published URL with `credentials: 'omit'`, require `schemaVersion === 1` and `studioId === 'neon-shaman-studios'`, and use `id` for stable identity. Use the supplied absolute media and project URLs, archive flag, ordering and optional portfolio copy. Verify an ordinary browser fetch from the deployed portfolio origin before enabling it for visitors. Portfolio-side cache and fallback behaviour belong to Phase 03.

## Hostinger deployment

The [production workflow](../.github/workflows/deploy.yml) builds and verifies `dist/` on pushes to `main`. A manual run must select `main` as well. The workflow serializes production runs and uses explicit FTPS on port 21 with strict certificate verification.

1. In Hostinger, attach `neonshamanstudio.com` to the intended website, configure DNS using hPanel's instructions and confirm HTTPS is provisioned. Confirm the FTP account can connect with **Require explicit FTP over TLS** on port 21 and that its starting directory contains this site's `public_html/`. If the account starts inside the document root, change `server-dir` to `./` before release so the action targets the correct directory.
2. In GitHub under **Settings → Secrets and variables → Actions**, add repository secrets `FTP_SERVER`, `FTP_USERNAME` and `FTP_PASSWORD`. The supplied FTP endpoint is `141.136.43.16`. Use Hostinger's certificate-matching FTP hostname for that endpoint if the certificate does not cover the IP address. If valid explicit FTPS is unavailable, resolve the issue with Hostinger before release.
3. Back up the document root and check existing files at paths owned by the build, including `api/v1/.htaccess`. An existing configuration at that path needs to be reconciled before the first upload. Publish the approved changes to `main` in GitHub Desktop. That push triggers the first deployment. For a later rerun, use **Actions → Deploy studio to Hostinger → Run workflow** on `main`.
4. After deployment, verify the homepage, a Lab detail page, the contact form and the feed. Confirm a 200 response with JSON, a wildcard CORS header and the five-minute cache policy.

```sh
curl -i -H "Origin: https://jodyc.co.uk" https://neonshamanstudio.com/api/v1/projects.json
```

The action uploads the contents of `dist/` directly to `public_html/`. It can replace files at matching paths and remove obsolete files tracked in `.nss-ftp-deploy-state.json`. Files from older manual uploads or a lost sync state can remain, including stale project pages and assets. Review and remove obsolete files individually. The workflow disables clean-slate deletion.
