# brandenm.us

Portfolio site for Branden Maurin. Plain HTML, CSS and JavaScript: no build step, no dependencies.

```
index.html              Home: hero + Brief, Path, Per Aspera, Fit sections
resume/index.html       Resume / Portfolio, with tabs (Summary, Experience, Education, Knowledge, Clearance)
assets/css/site.css     All styles
assets/js/site.js       Motion, contact menu, tabs, page transitions
assets/img/             Graded portrait (AVIF + JPEG), share image, icons
assets/docs/            The four resume PDFs, linked as downloads
CNAME                   www.brandenm.us (used by GitHub Pages)
```

## Preview on your Mac

Run this inside this folder, then open http://localhost:8000:

```bash
python3 -m http.server 8000
```

(Opening `index.html` straight from Finder mostly works, but the Resume link shows a folder listing there; the local server behaves like the real host.)

## Get the domain

As of 3 Dec 2026, `brandenm.us` returned no WHOIS record and no nameservers, so it looks unregistered. Buy it at any registrar (Cloudflare, Porkbun, Namecheap, etc.). `.us` domains require a U.S. connection, which you have.

## Publish on GitHub Pages (free)

1. On GitHub, create a new repository (for example `brandenm.us`) and upload everything in this folder, including `CNAME` and `.nojekyll`.
2. In the repo: **Settings → Pages → Build and deployment → Deploy from a branch → `main` / root**.
3. Under **Custom domain**, enter `www.brandenm.us` and save. Tick **Enforce HTTPS** once it is offered.
4. At your registrar, add these DNS records:

| Type  | Host  | Value                   |
|-------|-------|-------------------------|
| CNAME | `www` | `mvbrandenm.github.io`  |
| A     | `@`   | `185.199.108.153`       |
| A     | `@`   | `185.199.109.153`       |
| A     | `@`   | `185.199.110.153`       |
| A     | `@`   | `185.199.111.153`       |

The A records make `brandenm.us` (without `www`) redirect to `www.brandenm.us`. DNS can take up to a day to settle.

Alternative: drag this folder onto https://app.netlify.com/drop and add the domain under **Domain management**. If you go that way, delete `CNAME`.

## Common edits

- **Text**: everything is in the two `index.html` files. The resume text matches `Branden Maurin - Complete CV Portfolio 07.01.2026.pdf`.
- **New PDFs**: replace the files in `assets/docs/` and keep the same file names.
- **Contact details / links**: search both HTML files for `maurinventures.com`, `8179378407`, `MVBrandenM`, `brandenmaurin` or `calendar.notion.so`.
- **Byline font ("Dallas Sans")**: no font is published under exactly that name, so the byline uses Barlow Semi Condensed for now. To use a licensed font, save its `.woff2` as `assets/fonts/dallas-sans.woff2` and un-comment the `@font-face` block at the top of `assets/css/site.css`.
- **Headline font**: Archivo (Google Fonts) at 112% width, chosen to match the reference.
