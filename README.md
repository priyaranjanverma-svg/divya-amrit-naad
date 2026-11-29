# Divya Amrit Naad website

Static website for the YouTube channel https://www.youtube.com/@divyaamritnaad
No build step, no frameworks, no cost.

## Files
- `index.html` – all page text (Hindi and English). Edit it in any text editor.
- `styles.css`, `app.js` – look and behaviour (weekday mantra, 108-bead jaap counter, video grid).
- `videos.json` – latest uploads shown on the page. A GitHub Action (`.github/workflows/update-videos.yml`) refreshes it every 6 hours from the channel's public RSS feed. Run it by hand from the repo's Actions tab after you upload.
- `og.jpg` – preview image shown when the link is shared on WhatsApp and social apps.
- `fonts/` – self-hosted fonts (Tiro Devanagari Hindi, Cormorant Garamond, Hind; SIL Open Font License).

## Host free on GitHub Pages
1. Repo Settings > Pages > Source: "Deploy from a branch", branch `main`, folder `/ (root)`.
2. The site appears at https://priyaranjanverma-svg.github.io/divya-amrit-naad/

If you use another host (Netlify, Cloudflare Pages) or a custom domain, replace the URL
`https://priyaranjanverma-svg.github.io/divya-amrit-naad/` in `index.html`, `robots.txt` and `sitemap.xml`.
