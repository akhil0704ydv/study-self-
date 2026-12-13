# Study Shelf

**A futuristic, offline-first study workspace for organizing PDFs, managing classes, tracking deadlines, and using built-in student tools.**

<p align="center">
  <a href="https://akhil0704ydv.github.io/study-self-/">
    <img src="https://img.shields.io/badge/Open%20Study%20Shelf-Live%20App-1687ff?style=for-the-badge" alt="Open Study Shelf" />
  </a>
  <a href="https://github.com/akhil0704ydv/study-self-">
    <img src="https://img.shields.io/badge/View%20Source-GitHub-24292f?style=for-the-badge&logo=github" alt="View source on GitHub" />
  </a>
  <a href="https://akhil0704ydv.github.io">
    <img src="https://img.shields.io/badge/Developer-Portfolio-0ea5a4?style=for-the-badge" alt="Developer portfolio" />
  </a>
</p>

Study Shelf helps students keep notes, assignments, past papers, and textbooks organized by subject. Its bookshelf-inspired interface is paired with a futuristic HUD, multiple themes, and an animated arc reactor.

Built by **Akhil Yadav** as a student project.

## 📸 App screenshots

These screenshots are captured directly from the Study Shelf app.

<p align="center">
  <img src="./Screenshot_2026-12-14-00-14-09-87_40deb401b9ffe8e1df2f1cc5ba480b12.jpg" alt="Study Shelf app screenshot 1" width="48%" />
  <img src="./Screenshot_2026-12-14-00-14-15-87_40deb401b9ffe8e1df2f1cc5ba480b12.jpg" alt="Study Shelf app screenshot 2" width="48%" />
</p>
<p align="center">
  <img src="./Screenshot_2026-12-14-00-14-26-12_40deb401b9ffe8e1df2f1cc5ba480b12.jpg" alt="Study Shelf app screenshot 3" width="48%" />
  <img src="./Screenshot_2026-12-14-00-14-39-88_40deb401b9ffe8e1df2f1cc5ba480b12.jpg" alt="Study Shelf app screenshot 4" width="48%" />
</p>

---

## ✨ Features

### 📚 Study library
- Organize PDFs by subject and semester with colour-coded subject books.
- Tag files as Notes, Assignments, Past Papers, Textbooks, Slides, or Lab work.
- Preview PDFs in the built-in PDF viewer, mark favourites, and filter by semester.
- Export and import your library backup as a JSON file.

### 🗓️ Planning and focus
- Class timetable with today's classes and next-class information.
- Focus timer for study sessions.
- Deadlines and exam tracker with countdowns.

### 🎓 Student tools
- SGPA/CGPA calculator.
- Attendance planner and marks target planner.
- Scratchpad and other quick productivity utilities.

### 🧰 PDF and utility tools
- Edit PDFs with text, drawing, highlighting, and white-out tools.
- Merge, extract, delete, and rotate PDF pages.
- Convert images or text to PDF; convert PDF pages to images or text.
- Additional utilities including a word counter, text cleaner, JSON formatter, image compressor, unit converter, QR code maker, and more.
- Search tools and pin favourites for quick access.

### ⚡ Experience
- Installable Progressive Web App (PWA).
- Offline-first use after the first visit.
- Multiple superhero-inspired themes, animated arc reactor, and sound effects.
- Voice commands and spoken replies using browser speech features.

## 🔒 Privacy

- PDFs and library data are stored in your browser using IndexedDB; they are not uploaded to a Study Shelf server.
- Your library is local to the browser and device where you added it. Use **Export backup** to move it to another device.
- Voice features use browser speech services; audio handling may depend on your browser and its provider.
- A Content Security Policy restricts which resources the app can load.
- Imported backups are checked before their data is used.
- Do not commit passwords, API keys, or private documents to this repository.
- See [SECURITY.md](SECURITY.md) for security reporting information.

## 🚀 Run locally

No build step is required.

1. Clone or download this repository.
2. Open `index.html` in a modern browser.

Or start a local server:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## 🌐 Deploy with GitHub Pages

1. Open the repository's **Settings → Pages**.
2. Under **Build and deployment**, select **Deploy from a branch**.
3. Select the `main` branch and `/(root)` folder, then save.
4. GitHub Pages will show the published site URL in the Pages settings.

## 🛠️ Tech stack

- HTML, CSS, and vanilla JavaScript.
- [PDF.js](https://mozilla.github.io/pdf.js/) for PDF rendering.
- IndexedDB and localStorage for browser-side data.
- Web Speech and Web Audio APIs for voice and sound features.
- Service worker and web app manifest for PWA support.

## 📁 Project structure

Main application files:

```text
study-self-/
├── index.html
├── style.css
├── app.js
├── editpdf.js
├── extras.js
├── home.js
├── moretools.js
├── pdftools.js
├── qr.js
├── tools.js
├── sw.js
├── manifest.json
├── icon-192.png
├── icon-512.png
├── SECURITY.md
├── LICENSE
└── README.md
```

The repository also contains supporting files and folders for the project.

## 🧭 Roadmap

Ideas being explored:
- Edit the timetable inside the app.
- Search within PDFs.
- Optional AI-powered question answering configured with the user's own API key.

## 📄 License

Released under the [MIT License](LICENSE).
