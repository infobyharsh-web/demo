# Dhruv & Mokshika — Shubh Vivah website

Plain HTML + CSS + JS. No build step. Open `index.html` in a browser, or upload the whole folder to any static host.

## Put it online (free)
- **Cloudflare Pages** (like the reference site): Workers & Pages → Create → Pages → *Upload assets* → drag this folder.
- **Netlify Drop**: https://app.netlify.com/drop → drag this folder.

After hosting, open `index.html` and set `og:image` to the full URL
(e.g. `https://your-site.pages.dev/assets/og-image.jpg`) so WhatsApp shows the photo preview.

## Personalised links
| Link | What it does |
|---|---|
| `…/?to=Mehta%20Parivar` | Guest's name on the envelope and in the letter (“સ્નેહી સ્વજનશ્રી”) |
| `…/?lang=gu` / `…/?lang=en` | Opens in Gujarati / English |
| `…/?host` | Shows a small tool to create and copy personalised links |

## Music
A soft santoor-and-tanpura tune is generated in the browser.
To use your own song instead, save it as `assets/audio/song.mp3`.

## Files
- `index.html` — all content (English + Gujarati side by side: `t-en` / `t-gu`)
- `css/style.css` — design
- `js/main.js` — envelope, music, petals, countdown, scratch card, gallery, RSVP, calendar
- `assets/art/` — line art taken from the printed kankotri, recoloured in gold
- `assets/photos/` — web-sized pre-wedding photos (`thumb/` and `full/`)
- `assets/kankotri.pdf` — the printed card, offered as a download

RSVP buttons open WhatsApp to Rakesh (98246 62603) or Yash (95741 25603) with the reply pre-filled.
