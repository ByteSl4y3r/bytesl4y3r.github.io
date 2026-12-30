# [ByteSlayer](https://bytesl4y3r.github.io/)

Amr Khaled’s personal site for digital forensics, blue team investigations and CTF writeups.

## Preview

Run `python3 -m http.server 8000 --bind 127.0.0.1 --directory docs` and open http://127.0.0.1:8000 in a browser.

## Edit the site

Use Node.js 22 and run `npm ci` once. Edit the page templates, styles and animations in `src/`. Run `npm run build` to regenerate the site in `docs/`.

To add an article, create `posts/<slug>.md` with a title on line one, attribution on line three, blank lines two and four, then the body. Add an entry to `posts.json`, newest first. Use the source value `Blog` for blog posts. The blog section appears with its first post. Put the cover in `docs/assets/<slug>.webp` and screenshots in `docs/images/`. Use paths such as `images/example.png` in Markdown. Check that the images and text are safe to publish before adding them to the repository.

### Code in writeups

Use backticks for short snippets. For longer examples, use a fenced Markdown block with the language after the opening three backticks. Use a Prism language such as `python`, `powershell`, `bash`, `javascript`, `json`, `http` or `regex`. The site also recognizes `wireshark`, `teamviewer`, `usn`, `path`, `registry`, `files`, `extension`, `message`, `hash`, `expression`, `flag` and `questions`. Unlabelled blocks use plain text.

The build highlights the code. Readers can tap inline snippets or use the Copy button on blocks. Wrapping long lines only changes how the code is displayed.

## Publish

GitHub Pages serves the `docs/` directory on the main branch. Commit the sources and regenerated pages together. Font and icon notices are in `docs/credits.txt`.
