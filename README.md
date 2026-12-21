# Leslie Lauw portfolio

A static portfolio built with Astro and plain CSS. The website and the generated CV are driven by JSON files, so content updates do not require component changes.

The site is light-only: neutral paper, black ink and one cinnabar red (`#C62A1F`) for accents. Fonts are Archivo (variable, using its width axis) and IBM Plex Mono, self-hosted through `@fontsource`. The PDF uses the static Archivo cuts.

## Content

- `src/data/site.json` - name, monogram (`initials`), headline, intro, contact details, the hero fact sheet (`facts`), the "What I work on" items with their code snippet (`file`, `lang`, `label`, `code`) and the contact heading. Wrap words in `*asterisks*` in `intro` to underline them in red.
- `src/data/experience.json` - work experience, drawn on the homepage as a small git graph in file order. Roles with `"track": "platform"` run on the red branch; all others run on the main "software" line. Dates use `start` / `end` as `"2024-07"` or `"2023"`; `end: null` means present. Set `earlier: true` to show a job as a one-liner under the graph.
- `src/data/skills.json` - skill groups, used by the homepage toolbox and the CV.
- `src/data/cv.json` - CV title, profile, which companies to include (`experienceSlugs`), education, languages and interests. The first education entry is also the root of the experience graph.
- `src/content/work/*.md` - the articles. Code blocks are highlighted at build time with the theme in `src/lib/code-theme.mjs`.

`npm run cv` regenerates `public/Leslie_Lauw_Resume.pdf` from these JSON files. The build fails if the CV no longer fits on one page.

`npm run brand` re-renders the favicon, app icons and the link-preview image `public/og.png` from `scripts/brand/icon.html` and `scripts/brand/og.html`. It needs Google Chrome and ImageMagick, so it is not part of the build; run it after changing those files and commit the output.

## Development

```sh
npm install
npm run dev
```

Run `npm run build` for the production build. This regenerates the PDF, checks all Astro files and creates the static site in `dist`.
