# Neon Shaman Studios

The studio site is a static React and TypeScript application built with Vite and Tailwind CSS. Develop on `develop` and manage Git operations through GitHub Desktop.

- Install with `npm install`. Run `npm run dev` for the loopback preview, `npm run lint` for TypeScript, `npm run test:catalogue` for catalogue checks and `npm run build` for static output.
- Maintain projects in `catalogue/projects.json`. Use the development-only Lab editor or edit the JSON directly. Keep IDs and slugs stable and keep private notes in `editorialNote`.
- Keep original studio images in `images/` and add verified catalogue media under `public/lab-media/`. Public pages are generated for published records. Keep private assets outside public directories.
- Preserve the homepage routes and visual identity. Keep project cards and detail pages on shared components.
