# Siqi Gu — Personal Homepage

Source for my personal academic homepage at [sikygu.github.io](https://sikygu.github.io), built as a plain static site — no framework, no build step.

## Structure

```
index.html          Page content (About / News / Education / Publications / Research / Honors / Contact)
css/style.css        Layout, typography and the fixed soft iris colors
css/circuit.css      Background animation and pause button
js/script.js         Navigation, publication filters and visitor counts
js/paper-previews.js Publication summaries and figures, keyed by article ID
js/paper-reader.js   Publication cards, overview and citation controls
js/pdf-viewer.js     PDF reader and IDs of papers with public PDFs
assets/papers/       Public preprints named after the article IDs
assets/profile.jpg   Profile photo
vendor/pdfjs/        PDF.js and its license
```

## Local preview

```bash
python3 -m http.server 8000
```

then open `http://localhost:8000`.

## Updating

Edit the files directly, then:

```bash
git add .
git commit -m "update"
git push
```

Changes go live at sikygu.github.io a minute or two after pushing.
