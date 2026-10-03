# Saksham Sharma — portfolio

A professional single-page site with a terminal built in (press `` ` `` or Ctrl+K).

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # output in dist/
```

- All content (projects, experience, publications, honors) lives in `src/data.ts`.
- The binary portrait is the brightness grid in `src/portrait.ts`, drawn by `src/components/BinaryPortrait.tsx`.
- Terminal commands and their easter eggs are in `src/components/Terminal.tsx` and `src/eggs.ts`; the ten on-page secrets are in `src/pageEggs.ts`.
- The Open source list loads live from GitHub (`src/components/OpenSource.tsx`); the list in `src/data.ts` is only the fallback.
- The small terminal animations beside each project are in `src/components/ProjectDemo.tsx`, keyed by project `id`.
- The résumé served by the "Download résumé" button is `public/Saksham-Sharma-Resume.pdf`.
