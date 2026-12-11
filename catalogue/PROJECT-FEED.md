# BEACON project feed

The production build writes `dist/api/v1/projects.json`. Its public URL is [https://neonshaman.studio/api/v1/projects.json](https://neonshaman.studio/api/v1/projects.json) once that build is deployed.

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
        "src": "https://neonshaman.studio/lab-media/am-i-ok-app-icon.png",
        "alt": "AM I OK? app icon",
        "caption": "App icon"
      },
      "canonicalUrl": "https://neonshaman.studio/lab/am-i-ok/",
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

Save changes to `catalogue/projects.json` through the local editor or directly. Run `npm run build` and deploy `dist/` through the existing hosting workflow. The build regenerates the feed from the same validated catalogue snapshot as the Lab pages. Inclusion requires both `publicationStatus: "published"` and `showInPortfolio: true`. The same condition applies to archived projects. The master catalogue, drafts and editorial metadata are excluded from the feed output.

## Hosting and Phase 03

Serve `/api/v1/projects.json` directly as a static file before any SPA fallback. The checkout contains no provider-specific hosting configuration. Configure these response headers at the existing host or CDN, then verify them on the deployed URL.

```http
Content-Type: application/json; charset=utf-8
Access-Control-Allow-Origin: *
Cache-Control: public, max-age=300, must-revalidate
```

The wildcard supports the public feed from the production portfolio and preview origins. Use a credential-free GET. A host that uses an explicit origin allowlist instead must allow `https://jodyc.co.uk` and whichever preview origins need the feed, and send `Vary: Origin` when the header is selected per request. The five-minute cache policy is a deployment setting. If the portfolio uses CORS-enabled media requests or timed text tracks, configure cross-origin access on the relevant studio-hosted assets too.

For Phase 03, fetch the published URL with `credentials: 'omit'`, require `schemaVersion === 1` and `studioId === 'neon-shaman-studios'`, and use `id` for stable identity. Use the supplied absolute media and project URLs, archive flag, ordering and optional portfolio copy. Verify an ordinary browser fetch from the deployed portfolio origin before enabling it for visitors. Portfolio-side cache and fallback behaviour belong to Phase 03.
