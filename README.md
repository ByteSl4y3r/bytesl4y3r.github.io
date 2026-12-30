# [ByteSlayer](https://bytesl4y3r.github.io/)

Amr Khaled’s personal site for digital forensics, blue team investigations and CTF writeups.

## Authoring

Run `npm ci` once with Node 22, then `npm run studio`. Open [ByteSlayer Studio](http://localhost:3000). Use **New article**, edit in Studio or Obsidian, preview and confirm the GitHub release. See the [author guide](studio/Start%20here.md) for templates, media, revision history and article updates.

The default vault is `D:\ByteSlayer Vault` on WSL with a mounted D drive, or `~/ByteSlayer Vault` elsewhere. Open it as a folder in Obsidian once. To use another existing private folder, set `BYTESLAYER_VAULT` before starting Studio. Keep it outside this repository. Studio imports published articles once, then preserves local edits. Back up the vault separately.

The server binds to loopback. It uses the local Git credentials for this repository. The public Pages site only serves `docs/`. Each release checks the reviewed version and the Git remote, builds in a temporary worktree and pushes the approved public snapshot to `main`. Keep the checkout clean. Studio never force-pushes. The publication date controls ordering and is not a scheduler.

## Preview the public site

Run `python3 -m http.server 8000 --bind 127.0.0.1 --directory docs` and open http://127.0.0.1:8000 in a browser.

## Edit the site

Use Node.js 22 and run `npm ci` once. Edit the page templates, styles and animations in `src/`. Run `npm run build` to regenerate the site in `docs/`.

`posts/` and `posts.json` are public snapshots managed by Studio. Use the vault to edit articles. Run `npm test` to exercise the workflow in a disposable vault and a local Git remote. This test never pushes to GitHub.

### Code in writeups

Use backticks for short snippets. For longer examples, use a fenced Markdown block with the language after the opening three backticks. Use a Prism language such as `python`, `powershell`, `bash`, `javascript`, `json`, `http` or `regex`. The site also recognizes `wireshark`, `teamviewer`, `usn`, `path`, `registry`, `files`, `extension`, `message`, `hash`, `expression`, `flag` and `questions`. Unlabelled blocks use plain text.

The build highlights the code. Readers can tap inline snippets or use the Copy button on blocks. Wrapping long lines only changes how the code is displayed.

## Publish

GitHub Pages serves the `docs/` directory on the main branch. Commit the sources and regenerated pages together. Font and icon notices are in `docs/credits.txt`.
