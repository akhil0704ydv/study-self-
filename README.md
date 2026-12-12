# Study Shelf

A browser-based PDF organizer for college students. Keep all your notes, assignments, past papers and textbooks sorted **subject by subject**, shown as a shelf of books, with an Iron Man / Jarvis-style HUD.

Built by **Akhil**, B.Tech CSE (1st year), ABES Institute of Technology, Ghaziabad. Built with the help of Claude (Anthropic).

## Screenshots

| Home shelf | PDF viewer |
|:---:|:---:|
| ![Home shelf](home.png) | ![PDF viewer](viewer.png) |

| Themes | Class timetable |
|:---:|:---:|
| ![Themes](themes.png) | ![Class timetable](timetable.png) |

## Features

- Organize PDFs by subject and semester, with colour-coded subject books
- Tag files by type: Notes, Assignment, Past paper, Textbook, Slides, Lab
- Built-in PDF viewer (powered by PDF.js), star favourites, filter by semester
- Class timetable: today's classes, next class, and one-click creation of class subjects
- Focus timer for study sessions
- Student tools: SGPA/CGPA calculator, attendance planner, marks target planner, scratchpad
- More tools: word counter, text cleaner, JSON formatter, Base64, hash and password generators, image compressor, unit converter, PDF to images, PDF to text, page numbers and watermark, QR code maker, PDF compressor
- Tool search with pinned favourites, so any tool is one tap away
- Edit PDF: add text, draw, highlight and white-out on any page, then save
- PDF tools: merge, extract/delete pages, rotate, images to PDF, text to PDF (all in your browser)
- Deadlines and exams tracker with day countdown
- Installable on your phone (PWA) and works offline after the first visit
- Voice commands and spoken replies (browser speech APIs)
- Multiple superhero-style themes, animated arc reactor, sound effects
- Export / import backup as a JSON file
- Works offline-first: all PDFs are stored **in your own browser** (IndexedDB). Nothing is uploaded to any server.

## Run it

No build step needed.

1. Download or clone this repository
2. Open `index.html` in Chrome (or any modern browser)

Or serve it locally:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

## Host it free (GitHub Pages)

1. Push this folder to a GitHub repository
2. Go to **Settings -> Pages**
3. Under **Branch**, choose `main` and `/ (root)`, then Save
4. Your app will be live at `https://<your-username>.github.io/<repo-name>/`

## Tech stack

- HTML, CSS, vanilla JavaScript (no framework)
- [PDF.js](https://mozilla.github.io/pdf.js/) for PDF rendering
- IndexedDB and localStorage for storage
- Web Speech and Web Audio APIs for voice and sound

## Project structure

```
study-shelf/
├── index.html
├── style.css
├── app.js
├── extras.js
├── tools.js
├── pdftools.js
├── editpdf.js
├── moretools.js
├── qr.js
├── home.js
├── SECURITY.md
├── sw.js
├── manifest.json
├── README.md
├── LICENSE
└── home.png, viewer.png, themes.png, timetable.png (screenshots)
```

## Security and privacy

- Your PDFs and data stay in your own browser. Nothing is sent to a server.
- A Content Security Policy limits which scripts, fonts and files the page may load.
- Backup files are checked and cleaned before import, so a bad backup cannot inject code.
- Libraries load from cdnjs at fixed versions. Voice commands use your browser's speech service, which may send audio to your browser vendor.
- Do not put passwords, API keys or private documents in this repository.
- See [SECURITY.md](SECURITY.md) to report a problem.

## Notes

- Your PDFs live only in the browser you used to add them. Use **Export backup** to move them to another device.
- The "Ask Claude about a PDF" button only appears when the app runs inside Claude. On GitHub Pages it stays hidden.

## Roadmap

- Edit the timetable inside the app
- Search inside PDFs
- Add your own AI question-answering using your own API key

## License

MIT, see [LICENSE](LICENSE).
