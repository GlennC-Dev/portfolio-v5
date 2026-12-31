# Unused marks

Convention: anything not shown on any page is marked first, then deleted in a later sweep.

- Code: `grep -rn "UNUSED-MARK" src`
- Assets and CSS (can't carry a comment): listed here.

## Assets to delete with the code above (unreferenced by any live page)

- `public/funnels/` and `public/samples/` (template funnels and sample sites; only `src/data/funnels.ts` points at them)
- `public/home/funnels-placeholder-funnel-*.jpeg` and `public/home/samples-placeholder-site-*.jpeg`
- `public/placeholders/app-*.jpg`, `public/placeholders/extension-*.jpg`, `public/placeholders/sample-plan.html`
- `public/icons/` logos nothing uses: `ai/cloudflare`, `ai/codex`, `ai/docker`, `ai/elevenlabs`, `ai/fireflies`, `ai/googlechrome`, `ai/googleplay`, `ai/hermes`, `ai/namecheap`, `ai/nodedotjs`, `ai/postgresql`, `ai/qwen`, `ai/slack-color`, `ai/sqlite`, `ai/tailwindcss`, `ai/zapier`, `ai/zhipu`, `anthropic`, `claude-code-logo`, `codex`, `discord`, `facebook`, `gohighlevel`, `intercom`, `lightspeed`, `nousresearch`, `openai`, `vscode`, `zendesk`

## CSS to remove with the code above

Find with: `grep -n "autopilot\|funnel" src/styles/*.css` (extensions.css, home.css, projects-grid.css, sections.css). Also the chat styles in `extensions.css` and `.tabbar__popout` / `.tabbar__popbtn` in `mobile-app.css`.

## Not shown yet, decide before deleting (probably your own screenshots)

- `public/project-photos/projects_casetechwriting_1_lssgb_*.png` (Lean Six Sigma Green Belt)
- `public/project-photos/projects_workflowautomation_n8npa_*.png` (n8n personal assistant)
- `public/project-photos/thumbs/projects_reel_*` (completion rate, home and lss reels)

## Deliberately kept (hidden, not dead)

- `/showcase` and `/testimonials` views and their components (`ShowcaseGrid`, `Flagship`, `TestimonialsGrid`): hidden through `src/data/hiddenViews.ts` on purpose.
