# DocInsight: document workspace prototype

A design case study. DocInsight is a workspace that classifies PDFs, extracts structured data, and answers
questions with sources. **All companies, people, amounts and documents are fictional.**

## Run
    npm install
    npm run dev        # http://localhost:5173
    npm run build

Sign in with anything, or choose "Explore without signing in". There is no backend; data lives in `src/data.js`.
Add `#app` to the URL to skip the login screen while developing.

## Design decisions
- **One workspace, no page hopping.** v1 spread the flow over five pages. DocInsight keeps one: views on the left,
  documents in the middle, and the open document or the AI chat on the right.
- **Upload is a sheet, not a page.** Drop, progress and review happen in one overlay, then the documents land in Recents.
- **Review in place.** Uncertain fields are flagged. Open one to see where it was found, correct it, or use *Confirm all*.
- **Ask from anywhere.** Tick up to 5 documents (or none, to use the open one) and ask. Answers cite their sources,
  and a source opens the document in a floating window.
- **Keyboard friendly.** `/` focuses search; arrow keys move through the list; space ticks a document.

## Sample PDFs
`public/pdfs` is generated from the same data the app uses, so the files and the extracted fields always agree:

    npm run pdfs       # needs Google Chrome; set CHROME=/path/to/chrome to override
