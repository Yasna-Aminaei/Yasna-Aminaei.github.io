# Content update guide

This site is intentionally lightweight: content is stored in the page files and the photo gallery is data-driven.

## Photos

1. Copy the image into `images/photos/`.
2. Add one object to `photos.json`:

```json
{
  "src": "images/photos/conference-2026.jpg",
  "alt": "Yasna presenting research at a conference",
  "label": "08 / CONFERENCE",
  "title": "Conference presentation",
  "description": "Sharing current work with the research community."
}
```

The photo grid, counter, carousel, zoom, save, and print controls update automatically. No HTML change is needed.

## Publications

Open `publications.html` and duplicate one `<article class="publication-item">` block inside `#publication-list`. Update:

- `data-type`: use `paper`, `talk`, or `essay`.
- `data-search`: lowercase search words for the title, authors, and venue.
- `.publication-meta`: year, type, and venue.
- The heading and author/description paragraph.

Example:

```html
<article class="publication-item" data-type="paper" data-search="new research title venue">
  <span class="publication-meta">2026 · Paper · Journal Name</span>
  <h2>New research title</h2>
  <p>Yasna &amp; Coauthor</p>
</article>
```

## Teaching, talks, and reading

- `teaching.html`: duplicate a `.course` block and update the course title, term, and description.
- `talks.html`: duplicate a `.talk-list-item` and update the year, type, venue, title, description, topic, and link URL. Use `target="_blank"` and `rel="noopener noreferrer"` for external links.
- `reading.html`: duplicate a `.reading-card`, update its type/search keywords, tag, source, title, note, and status. The Books/Papers/Essays filters and search use `data-reading-type` and `data-reading-search`.
- `contact.html`: update the visible contact details and FAQ entries directly.

## Safe publishing workflow

1. Edit the source files in `YASNA PROJECT`.
2. Keep image filenames lowercase, short, and descriptive.
3. Use meaningful alt text for every image.
4. Run the site locally with `npm start` and check the affected page.
5. Deploy the changed files through GitHub, Netlify, Vercel, or your hosting file manager.

`yasna1.html` and `yasna1.css` are compatibility copies of the homepage stylesheet. Make homepage changes in `index.html` and `styles.css` first.
