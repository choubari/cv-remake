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

- Renders with print styles and exports the PDF.
- Fails if the content needs more than one page, and says by how many pixels.
- Adds small, even spacing between sections and entries so the bottom margin matches the top margin. It never stretches type. If the content is still too short, it says how much space is left empty. Then say what real content is missing instead of stretching the layout.
- Measures the four margins on the rendered page. Top, bottom, left and right must match within a few pixels.
- Flags a wrapped line that leaves a short last line: for a two-line bullet, the second line must fill at least half the width.
- Prints the font size of each text level, so you can confirm they are visibly different.
- Lists the links found and flags any without an underline.

## Always check by eye too

- One page, nothing cut or overlapping.
- Real selectable text, clickable links, underlined.
- Visible `[placeholders]`, not hidden or removed.
- The preview image matches the intended style.
