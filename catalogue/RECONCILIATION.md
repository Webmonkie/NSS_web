# Project Nexus Phase 01 reconciliation

The Neon Shaman Studios checkout previously had 12 public homepage cards in `src/App.tsx`. The cards had no individual routes, separate publication state or editor. The existing React, Vite and Tailwind site now reads one versioned catalogue, `catalogue/projects.json`. The build includes 26 public projects (14 current and 12 archive) and omits 16 drafts.

## Source inventory and disposition

The current sibling `Jody_Portfolio` catalogue, `portfolio-content/repository.json`, contains 49 projects, including **22** entries with the Laboratory presentation. The brief describes an earlier set of **29**. Its four groups account for 5 of 7 games, 5 of 5 tools, 3 of 3 AI products and 9 of 14 archive records in the current snapshot. All 22 actual Laboratory records are represented below.

Every Portfolio Lab used the same default cover and had no project-specific gallery, video, source or demo link. Portfolio Studio and the historical studio overview provided substantial prose. Other records used generic inventory descriptions. Source order, stable IDs and slugs were retained where they existed. Tags were normalised for display, and substantive studio or verified brief copy replaced generic descriptions on public pages.

| Portfolio Lab record and stable ID | Portfolio state | Studio disposition |
| --- | --- | --- |
| Snakebreaker (`snakebreaker`) | Public, featured | Imported, published with brief-supplied research scope |
| Little Computer (`little-computer`) | Public | Imported, published as AI & Digital Products research |
| Citybreaker (`citybreaker`) | Public | Imported, published as an arcade experiment |
| Project Fusion (`project-fusion`) | Public, featured | Imported, published with the current catalogue title |
| Project 1-Up (`project-1-up`) | Public | Imported as draft with its original short description |
| Project Harmonic (`project-harmonic`) | Public | Imported, published as a procedural audio experiment |
| Project Phosphor (`project-phosphor`) | Public | Imported as draft |
| Pixel Forge (`pixel-forge`) | Public | Imported as draft |
| PRISM (`prism`) | Public | Imported as draft |
| Portfolio Studio (`portfolio-studio`) | Public, featured | Imported, published with verified short description and approach |
| AM I OK? (`am-i-ok`) | Public | Imported, published with implementation evidence and app icon from `AMIOK-_APP` |
| Astrologist (`astrologist`) | Public | Imported as draft |
| FORGE & RADAR (`forge-and-radar`) | Public | Imported as draft |
| Neon Shaman Studios & Labs (`neon-shaman-studios-and-labs`) | Private draft, archived | Imported as private archive draft |
| MayMagic (`maymagic`) | Public | Matched studio card, published in archive |
| CineSpark (`cinespark`) | Public | Matched studio card, published in archive |
| Musicmaster (`musicmaster`) | Public | Matched studio card, published in archive |
| Brandmaster (`brandmaster`) | Public | Matched studio card, published in archive |
| Hoi An Companion (`hoi-an-companion`) | Public | Matched studio card, published in archive |
| Hoi An Flood (`hoi-an-flood`) | Public | Imported, published in archive with conservative mapping description |
| Liminal Lost Media Library (`liminal-lost-media-library`) | Public | Matched studio card, published in archive |
| Bánh Mì Master (`banh-mi-master`) | Public | Matched studio card, published in archive |

The other five original studio records are Vietnam Driving Simulator, Doors / Infinite Timelines, Chaos Roguelike, Retro Game Lab and Star Noir Visual System. The first four remain accessible in the archive. Star Noir Visual System appears in current work.

Six additional projects are published. The local `lost_media_fps` checkout verifies Lost Media FPS. The Phase 01 brief supplies the research scope for Arcanum 81, Poker Battle, Infinite Trumps, Layer//Replay and PIXEL — Sprite Studio. Their pages describe experiments without claiming release or availability.

The remaining nine additions are drafts. These are NOIR Watch, RG35XX Cyberdeck, Interaction Study 001 — Pause, Accident Alert, Cat Translator, Chakra OS, SIN, Long Wrong Way Round and archaeology-related game experiments. The brief also identifies possible procedural, generative-media and interaction-design work without a discrete record to reconcile.

## Relationships for editorial review

| Records | Evidence and action |
| --- | --- |
| Project Fusion / Driving Fusion / Vietnam Driving Simulator | The brief pairs the first two names. The current portfolio uses Project Fusion. Vietnam Driving Simulator has a separate studio card and cover. Kept two records. |
| Lost Media / Liminal Lost Media Library | The FPS checkout describes a procedural exploration and combat game. The studio card describes a media archive concept. Kept both. |
| Project Harmonic / Snakebreaker / Citybreaker | Harmonic is a standalone portfolio record and Snakebreaker references procedural audio in the brief. Integration and the relationship between the two arcade titles remain unverified. |
| Arcanum 81 / Chaos Roguelike | Both explore tactical magic. The studio record and brief differ in scope, and neither establishes a rename. |
| Flood / Hoi An Flood | Hoi An Flood is the verified identity. There is no distinct Flood source record in either catalogue. |
| PIXEL — Sprite Studio / Pixel Forge | Portfolio copy for Pixel Forge is generic. The titles alone do not establish an alias. |
| Citybreaker / SHATTER | The sibling `Destruction_Ball_Game` checkout identifies its Breakout-style voxel city game as SHATTER. The source does not establish a rename, so its name, assets and implementation were not attributed to Citybreaker. |
| Little Computer / Project 1-Up / Retro Game Lab | The portfolio notes possible links to Retro Game Lab. The available records do not document a shared product or implementation. |

## Media and demonstrations

CineSpark, Hoi An Companion, Liminal Lost Media Library, Vietnam Driving Simulator, Bánh Mì Master and Star Noir Visual System retain their local studio covers. AM I OK? uses its checked-in app icon. MayMagic, Musicmaster, Brandmaster, Doors / Infinite Timelines, Chaos Roguelike and Retro Game Lab retain their existing illustrative stock photography, identified as such when displayed on the detail page. Thirteen other public records use the portfolio's existing default artwork on cards and omit the detail media panel.

No audited record supplied a verified public demonstration URL, project video or comparison pair. The renderer and editor support original-aspect images, direct video with optional captions, and comparison pairs. Project 1-Up has only a generic source description and the default cover. The homepage video file referenced by the old site was absent from the checkout. The homepage uses the existing hero still when the video file is absent.

## Editing and Phase 02

Run `npm run dev`, open a Lab detail page and choose **Edit project**, or open [the local catalogue editor](http://127.0.0.1:3000/lab/editor/). Open `catalogue/projects.json` in the file picker. The editor can preview, save and change publication, archive placement or portfolio visibility. Chrome and Edge can write to the file selected in the picker. Other browsers can export the edited file to replace the source manually. Add verified media under `public/lab-media/`, then enter its `/lab-media/` path. Add entirely new records directly in the JSON. Keep record IDs and slugs stable.

Future feed work can read the validated catalogue and select published records with `showInPortfolio` enabled. The source already carries portable media paths, publication and development statuses, ordering, portfolio copy overrides and a last-edited date. Source drafts and private editorial notes are absent from the production bundle.
