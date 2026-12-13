# YASNA PROJECT

A responsive academic portfolio website for Yasna, built as a lightweight static site.

## Pages

- `index.html` — AcademicPages-style About page
- `research.html` — research programme and themes
- `publications.html` — searchable and filterable work archive
- `teaching.html` — courses and mentoring principles
- `reading.html` — reading notes and questions
- `talks.html` — talks and workshops
- `photos.html` — responsive photo grid with 3-column, 2-column, and list views
- `contact.html` — contact form and FAQs
- `styles.css` — shared responsive design system
- `script.js` — mobile navigation, dark mode, filtering, search, and mailto form behavior

Open `index.html` directly in a browser. No build step is required.

## Run the synced frontend + backend

With Node.js 18 or newer installed:

```bash
npm start
```

Then open `http://localhost:3000`. The backend serves the site, exposes `/api/site` and `/api/publications`, validates `/api/contact`, limits request size, and adds baseline security headers. Contact messages are validated and logged as metadata only; connect a real mail provider before production use.

Before publishing, replace the placeholder `example.com` URLs and `hello@yasna.example` address with the owner’s real domain and contact details.

The bundled `photo-01.jpg` through `photo-07.jpg` files are local test assets used to verify equal-size responsive cropping. Replace them with the final photo set when ready.
