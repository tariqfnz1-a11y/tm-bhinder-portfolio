# TM Bhinder – AI & Interactive Learning

Static editorial portfolio for **Tariq Mehmood (T.M. Bhinder)**.

> "Technology should serve learning, not dominate it."

Live URL: `https://tariqfnz1-a11y.github.io/tm-bhinder-portfolio/`

## Static Files for GitHub Pages

Upload only these files and folder to your GitHub Pages repository root:

- `index.html` — Complete semantic HTML5 portfolio, Open Graph / Twitter metadata, canonical URL, and verified `Person` JSON-LD structured data.
- `style.css` — Responsive CSS3 stylesheet (deep navy `#101D32`, off-white `#F5F3EE`, warm amber `#D9A441`, muted sage green, subtle textures, reduced-motion support).
- `script.js` — Lightweight vanilla JavaScript with zero external dependencies (reading progress bar, sliding navigation indicator, mobile drawer, project category filter, interactive AI showcase, expertise modal, hero artwork parallax, and scroll reveals).
- `sitemap.xml` — XML sitemap pointing to the live GitHub Pages URL.
- `robots.txt` — Crawler directive referencing `sitemap.xml`.
- `assets/` — Local assets using relative paths (`./assets/...`):
  - `favicon.svg`
  - `profile-portrait.png`
  - `leadership-seminar.jpg`
  - `og-image.jpg`

> Note: Template tooling files used only inside the AI Studio preview environment (`package.json`, `vite.config.ts`, `tsconfig.json`, `src/`, `.env.example`, `bun.lock`) are **not** required for GitHub Pages and do not need to be uploaded.

## Deploying to GitHub Pages

1. Commit and push `index.html`, `style.css`, `script.js`, `sitemap.xml`, `robots.txt`, and `assets/` to your `tm-bhinder-portfolio` repository.
2. Open **Settings → Pages** in GitHub.
3. Under **Build and deployment**, select **Deploy from a branch**, choose `main`, and set the folder to `/ (root)`.
4. Save. Wait a moment for GitHub Pages to publish, then verify the live URL.

If you later connect a custom domain, update the canonical URL, `og:url`, `og:image`, `twitter:image`, JSON-LD `url`/`image`, `sitemap.xml`, and `robots.txt`.

No build step, backend, API keys, database, login, or tracking scripts are used.
