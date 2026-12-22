# Dhruv & Mokshika — Wedding Invitation website

Plain HTML + CSS + JS. No build step. Open `index.html` in a browser, or upload the whole folder to any static host.

## Put it online (free)
- **Cloudflare Pages** (like the reference site): Workers & Pages → Create → Pages → *Upload assets* → drag this folder.
- **Netlify Drop**: https://app.netlify.com/drop → drag this folder.

After hosting, open `index.html` and set `og:image` to the full URL
(e.g. `https://your-site.pages.dev/assets/og-image.jpg`) so WhatsApp shows the photo preview.

## Language
Every word on the page is in Gujarati, with Gujarati numerals (also the countdown and the WhatsApp RSVP message).
Names, family lines, event names and times follow the printed kankotri.
Fonts (Google Fonts): Farsan for names and headings, Rasa for event names, Noto Serif Gujarati for text.
The only English is the D·M monogram (`assets/art/monogram.webp`, also the favicon).
The text is kept as short as the reference's: names, two family lines a side, date, time, place and one line per event.

## What the page shows (in order)
1. Painted sage envelope with a gold wax seal on marble — *Tap to open* (starts the music)
2. Monogram, names and an illustration of the couple
3. Ganesh card — Dhruv (grandparents, parents) & Mokshika (parents), 21 – 22 February 2027
4. Events from the kankotri, each with time, place and a map link:
   Ganesh Sthapana · Mandap Muhurat · Pithi · Garba · Swaruchi Bhojan · The Wedding Day (Jaan Prasthan, Hast Melap)
5. Countdown to Hast Melap (22 Feb 2027, 12:39 PM)
6. Keepsakes — Our Story photo book, kankotri PDF, our song, Venues, RSVP
7. Closing — "With warm regards, Shah Family"

## Music
A soft santoor-and-tanpura tune is generated in the browser.
To use your own song instead, save it as `assets/audio/song.mp3`.

## Files
- `index.html` — all content
- `css/style.css` — design
- `js/main.js` — envelope, music, petals, countdown, story book, venues, RSVP
- `assets/art/` — the watercolour illustrations (envelope, seal, monogram, couple scenes, event backgrounds, keepsakes)
- `assets/photos/` — web-sized pre-wedding photos (`thumb/` and `full/`)
- `assets/kankotri.pdf` — the printed card, offered as a download

## Artwork
The illustrations were made with AI image tools: Google Gemini (Nano Banana) for most pieces, and ChatGPT for the opening background and envelope.
The couple's look was described in words only; no photos were uploaded.
Full-size originals are in `../ai-art-originals/`. Older line art the page no longer uses is in `../old-site-art/`.

The RSVP form opens WhatsApp to Rakesh (98246 62603) with the reply pre-filled.
