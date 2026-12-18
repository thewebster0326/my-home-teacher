# My Home Teacher — myhometeacher.co.za

Bilingual (English / Afrikaans) one-page website for My Home Teacher, a CAPS-aligned homeschool curriculum provider (Grades R–9) and GED Support Tutor.

- Multipage static site: Home, About, How It Works, Fees, GED, Contact.
- **Edit in `src/`** (pages, shared header/footer, sections), then run `python tools/build.py` to regenerate the root `*.html` files. Don't edit the root HTML directly.
- `styles.css`, `main.js`, `hero3d.js` (Three.js 3D scenes), `assets/` (logo + photos in `assets/img/`, free Unsplash licence)
- Language toggle (EN/AF) in the header; remembers the choice. Link straight to Afrikaans with `?lang=af`.
- **GitHub Pages**: deploys automatically on push to `main` (`.github/workflows/pages.yml`).
- **cPanel hosting (myhometeacher.co.za)**: deploys by FTP on push to `main` once the `FTP_SERVER`, `FTP_USERNAME` and `FTP_PASSWORD` repository secrets are set (`.github/workflows/cpanel-ftp.yml`). Or upload the files manually into `public_html` with cPanel File Manager.

Local preview: `python -m http.server 5541`
