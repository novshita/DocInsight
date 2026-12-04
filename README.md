<p align="center">
  <img src="docs/logo.svg" alt="DocInsight" width="260">
</p>

<p align="center">
  <b>A document workspace that classifies PDFs, extracts structured data, and answers questions with sources.</b>
</p>

<p align="center">
  <a href="https://doc-insight-inky.vercel.app"><b>▶ Live demo: doc-insight-inky.vercel.app</b></a>
</p>

<p align="center">
  <img alt="React 18" src="https://img.shields.io/badge/React-18-2b64c1?logo=react&logoColor=white">
  <img alt="Vite 5" src="https://img.shields.io/badge/Vite-5-183d79?logo=vite&logoColor=white">
  <img alt="Prototype" src="https://img.shields.io/badge/status-design%20prototype-5e90e6">
  <img alt="No backend" src="https://img.shields.io/badge/backend-none-8fb0f5">
</p>

DocInsight is a design case study. It shows how one workspace can take a document from **upload** to **extracted
fields** to **cited answers** without sending people through page after page.

> **All companies, people, amounts and documents are fictional.** There is no backend and no real data.

<p align="center">
  <img src="docs/demo.gif" alt="DocInsight demo: upload documents, review the extracted table and JSON, then ask a question and get a cited answer" width="860">
</p>

<p align="center"><sub>Upload → extract → review the table or JSON → ask a question. About 20 seconds, start to finish.</sub></p>

![DocInsight sign-in page](docs/sign-in.png)

## Screenshots

| Library and document review | Ask your documents |
| --- | --- |
| ![Workspace with the document list and the extracted fields](docs/workspace.png) | ![Chat answer with a cited source](docs/chat.png) |

## Features

- **Classify and extract.** Each PDF is sorted by type (invoice, bank statement, report, contract, NDA) and its key
  fields are pulled out with a confidence score.
- **Review in place.** Fields under the confidence threshold are flagged at the top of the document. Open one to see
  where it was found, correct it, or use *Confirm all*.
- **Ask across documents.** Tick up to 5 documents (or none, to use the open one) and ask a question. Answers cite
  their sources, and a source opens the document in a floating window.
- **Upload as a sheet.** Drop, progress and review happen in one overlay, then the documents land in Recents.
- **Export.** Download the extracted data as JSON, CSV or Excel.
- **Keyboard friendly.** `/` focuses search, arrow keys move through the list, space ticks a document.
- **Light and dark themes**, and reduced-motion support on the animated sign-in screen.

## Getting started

You need [Node.js](https://nodejs.org) 18 or newer.

```bash
git clone https://github.com/novshita/DocInsight.git
cd DocInsight
npm install
npm run dev
```

Vite serves the app at **http://localhost:5173** and opens it in your browser. If that port is busy, Vite picks the
next free one and prints the address in the terminal.

Sign in with any email and password, or choose **Explore without signing in**.
Add `#app` to the URL (`http://localhost:5173/#app`) to skip the sign-in screen while developing.

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server with hot reload |
| `npm run build` | Create a production build in `dist/` |
| `npm test` | Run the unit tests (Vitest) |
| `npm run pdfs` | Regenerate the sample PDFs (needs Google Chrome) |

## Design decisions

- **One workspace, no page hopping.** The first version spread the flow over five pages. DocInsight keeps one: views
  on the left, documents in the middle, and the open document or the AI chat on the right.
- **Attention first.** The detail panel puts fields that need a decision at the top, then key details, then the rest.
- **Upload is a sheet, not a page.** Users stay where they were.
- **Ask from anywhere.** Chat is always one click away and always shows what it is answering from.
- **Accessible by default.** Text and controls meet WCAG AA contrast, hit targets are enlarged, and motion respects
  `prefers-reduced-motion`.

## Project structure

```
src/
  App.jsx, Shell.jsx      app shell, sign-in gate, top bar
  Login.jsx, ShinyText.*  sign-in page and its animated product preview
  Workspace.jsx           three-column layout
  DocList.jsx, Detail.jsx document list and the extracted-field panel
  Chat.jsx, ChatPage.jsx  question answering with sources
  UploadSheet.jsx         upload overlay
  Viewer.jsx, Paper.jsx   floating document viewer and paper renderer
  data.js, lib.js         mock data and helpers (the only "backend")
  styles.css              all styling
public/pdfs/              sample PDFs, generated from the same data as the app
scripts/make-pdfs.mjs     regenerates the sample PDFs with headless Chrome
docs/                     logo and README images
```

## Sample PDFs

`public/pdfs` is generated from the same data the app uses, so the files and the extracted fields always agree:

```bash
npm run pdfs       # needs Google Chrome; set CHROME=/path/to/chrome to override
```

## Tech stack

[React 18](https://react.dev), [Vite 5](https://vitejs.dev) and [Vitest](https://vitest.dev). No UI library, no
backend, no database.
