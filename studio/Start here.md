# Publishing with ByteSlayer Studio

[Open Studio](http://localhost:3000) and choose **New article**. Pick Writeup or Blog, enter the title, check the URL slug and choose a template. The slug is the permanent part of the link after the `#`.

Use the gem button to open the saved note in Obsidian. Studio and Obsidian edit the **same Markdown file**. You can close Studio and keep writing in Obsidian. When you return, Studio reads the file again. If both apps edit simultaneously, Studio offers a recovery download and a reload from disk.

## Write

- The title and date live in the properties at the top of each note. Use level two headings for sections and level three for questions. Both appear in the table of contents.
- Paste screenshots into the note. Keep each article's PNG, JPEG and WebP files in its own `images` folder. Use standard links such as `![Timeline](images/timeline.png)` or Obsidian embeds such as `![[timeline.png]]`.
- Add a language to code fences. For example, try `python`, `bash`, `powershell`, `http`, `wireshark`, `regex`, `teamviewer`, `usn` or `path`. Studio adds copy controls on the published site.
- Use the Markdown editor for custom Obsidian syntax. The Visual editor can reformat the Markdown after you edit it.
- To add a collapsible hint, put the following on consecutive lines.

```markdown
> [!hint]- Show hint
> The first event is the starting point.
```

## Start directly in Obsidian

Create a folder such as `writeups/my-first-lab` and a note named `my-first-lab.md` inside it. For blog posts, use `blogs/`. Use lowercase letters, digits and hyphens for the folder and file. Keep the slug unique across both sections.

Copy the following into an empty note and replace the sample values. For a blog, use `platform: Blog`. Use today's publication date. The date controls sort order. It does not schedule publication.

```markdown
---
title: My first lab
date: 2026-12-30
platform: CyberDefenders
category: DFIR
tags: [Windows, Timeline]
---

## Scenario

## Investigation

## Takeaways
```

Return to the Studio library or refresh it to find the new draft. Use **Article details** to choose the cover, add context and adjust the publication date.

## Preview and release

1. Open **Preview** and use the monitor or phone buttons. On desktop the split view button shows a live preview as you type.
2. Check all images and the full Markdown source. Remove secrets, private comments, names and any restricted CTF content. Check the event's publication rules. Automated checks only catch some mistakes.
3. Click **Publish** to review the target link and image count. Nothing goes to GitHub until you confirm the review and click the final GitHub button.
4. Wait for GitHub Pages to deploy. Your article appears at the link shown in the review. The first blog post automatically enables Blog in the navigation.

## Update and recover

Edit the note, then publish again to update the same link. The history button restores an earlier Studio save locally. Releasing an older version takes another confirmation.

**Archive draft** moves an unpublished folder under `.byteslayer/archive`. Move it back to its original section with its original folder name to restore it. **Unpublish** removes an article from the public site and leaves your local note in place. Git history and caches can retain previously published content.

Keep a private backup of this vault. Drafts, unreferenced attachments and local history are excluded from publication. GitHub only receives the site source and approved public snapshots.
