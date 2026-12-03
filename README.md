# brandenm.us

Portfolio site for Branden Maurin. Plain HTML, CSS and JavaScript: no build step, no dependencies.

```
index.html              Home: hero + Brief, Path, Per Aspera, Fit sections
resume/index.html       Resume / Portfolio, with tabs (Summary, Experience, Education, Knowledge, Clearance)
assets/css/site.css     All styles
assets/js/site.js       Motion, contact menu, tabs, page transitions
assets/img/             Graded portrait (AVIF + JPEG), share image, icons
assets/docs/            The four resume PDFs, linked as downloads
favicon.ico             Icon for browsers that don't use the SVG one
CNAME                   www.brandenm.us (local only until the domain is live; see below)
```

## Preview on your Mac

Run this inside this folder, then open http://localhost:8000:

```bash
python3 -m http.server 8000
```

(Opening `index.html` straight from Finder mostly works, but the Resume link shows a folder listing there; the local server behaves like the real host.)

## Where it lives

- Repo: https://github.com/MVBrandenM/brandenm.us (public; GitHub Pages deploys `main` from the root folder)
- Live now: https://mvbrandenm.github.io/brandenm.us/
- `CNAME` is kept in this local folder but **not** in the repo yet. Adding it before the domain works would redirect the site to an address that doesn't load.
- Share previews and search hints (`canonical`, `og:url`, `og:image`, `twitter:image`, the JSON-LD block, `sitemap.xml`, `robots.txt`) point at `https://mvbrandenm.github.io/brandenm.us/` for now, so link previews work today.

To change the site, edit files here and upload the changed ones on GitHub (repo → the file's folder → **Add file → Upload files**). Pages redeploys in about a minute.

## Connect www.brandenm.us

As of 3 Dec 2026, `brandenm.us` returned no WHOIS record and no nameservers, so it looks unregistered.

1. Buy `brandenm.us` at any registrar (Cloudflare, Porkbun, Namecheap, etc.). `.us` domains require a U.S. connection, which you have.
2. At the registrar, add these DNS records:

| Type  | Host  | Value                   |
|-------|-------|-------------------------|
| CNAME | `www` | `mvbrandenm.github.io`  |
| A     | `@`   | `185.199.108.153`       |
| A     | `@`   | `185.199.109.153`       |
| A     | `@`   | `185.199.110.153`       |
| A     | `@`   | `185.199.111.153`       |

3. In the repo: **Settings → Pages → Custom domain**, enter `www.brandenm.us`, save, then tick **Enforce HTTPS** once GitHub offers it (it can take up to a day while DNS settles). The A records make `brandenm.us` without `www` redirect to `www.brandenm.us`.
4. Upload `CNAME`, then replace `https://mvbrandenm.github.io/brandenm.us/` with `https://www.brandenm.us/` in both `index.html` files, `sitemap.xml` and `robots.txt`, and upload those.

## Common edits

- **Text**: everything is in the two `index.html` files. The resume text matches `Branden Maurin - Complete CV Portfolio 07.01.2026.pdf`.
- **New PDFs**: replace the files in `assets/docs/` and keep the same file names.
- **Contact details / links**: search both HTML files for `maurinventures.com`, `8179378407`, `MVBrandenM`, `brandenmaurin` or `calendar.notion.so`.
- **Byline font ("Dallas Sans")**: no font is published under exactly that name, so the byline uses Barlow Semi Condensed for now. To use a licensed font, save its `.woff2` as `assets/fonts/dallas-sans.woff2` and un-comment the `@font-face` block at the top of `assets/css/site.css`.
- **Headline font**: Archivo (Google Fonts) at 112% width, chosen to match the reference.
