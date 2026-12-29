# Building the PDF

Used only in the follow-up, after the person has chosen update or new design.

## Steps

1. Copy the chosen template from `assets/` to a working folder. Do not edit the files in the skill.
2. Replace the sample content with the rewrite already delivered, plus the person's answers. Keep class names and structure. See `templates.md`.
3. Run the render script:

   ```bash
   node scripts/render.mjs cv.html cv.pdf --paper letter
   ```

   Use `--paper a4` outside the US and Canada. It needs Playwright with Chromium (`npm i playwright` then `npx playwright install chromium`, unless a browser is already installed).
4. Read the report it prints, and look at the preview image it writes next to the PDF (`cv.preview.png`). Fix the HTML and run it again until every check passes.
5. Send the PDF. Say what is still a `[placeholder]`, and what real content could fill remaining space.

If there is no browser or no way to run the script, say so, and give a text mock in a code block instead.

## What the script does

- Renders with print styles and exports the PDF, plus a preview image.
- **Solves the page setup** so the page is full and all four margins are equal. One knob moves the page margin (0.40in to 0.60in, about 0.5in in the middle of the range), the text scale (body 9.5pt to 11.5pt) and the line height together: short CVs get an airier page, long ones a denser page. Then it adds up to 24px of spacing between blocks to fine-tune. Check the "page setup" line it prints.
- **Refuses** when the content needs more than one page at the tightest setup, and says by how many pixels. Cut or tighten content, never shrink below 9.5pt. Tell the person what you cut or merged, oldest and least relevant first, no fact lost that fits. Clean holds about three fewer bullets than Classic: if Clean refuses, offer Classic or a cut, and say which.
- **Says "too short"** when the page cannot be filled even at the loosest setup. Do not stretch it further. Say what real content is missing (projects, certifications, talks, volunteering, a profile line) and ask for it, or accept the empty space and tell the person.
- Measures the four margins on the rendered page. Top, bottom, left and right must match within a few pixels.
- Flags text running past the right margin, such as a long link.
- Flags a wrapped line that leaves a short last line: for a two-line bullet, the second line must fill at least half the width.
- Prints the font size of each text level, so you can confirm they are visibly different.
- Lists the links found and flags any without an underline.

## When the script flags short last lines

While `[placeholders]` remain, the flag is a warning: the wording changes when they are filled, so the wrapping is not final. Build the draft, then run the script again after the person answers, and tighten then. With no placeholders left, it is a failure.

The margin and text scale depend on the content, so wrapping changes after every edit. Run the script first, then tighten the flagged bullets: cut filler words, or add real detail the person has given. Never add a fact. Run it again, and repeat until clean. Tell the person which bullets were reworded, since the wording differs slightly from the Markdown rewrite.

## Always check by eye too

- One page, nothing cut or overlapping.
- Real selectable text, clickable links, underlined.
- Visible `[placeholders]`, not hidden or removed.
- The preview image matches the intended style.
