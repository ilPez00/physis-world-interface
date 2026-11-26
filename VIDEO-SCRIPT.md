# Open Agentic Web — video

**Recorded:** `demo.mp4`, 68.6 s, 1280×800, H.264, no narration.

It is a real screen capture of the site running in Firefox on a virtual display:
the observed graph table (107 entities, 67 relations), scrolling through the
entity list, then the assistant mount and the About section. Nothing is
mocked and no frame is synthetic.

## What the video shows, in order

| Time | On screen |
|---|---|
| 0:00–0:12 | Page load: header, nav, "Observed by physis-next: 107 entities, 67 relations." |
| 0:12–0:35 | The entity table: real labels, kinds, and relation counts from the observation log |
| 0:35–0:50 | Scrolling through the rest of the entity list |
| 0:50–1:08 | The Relations table, the assistant mount, and the About section |

## Re-record it

```bash
# 1. serve the site
node skills/agentify-website/scripts/serve_site.mjs . --port 8096

# 2. record (deliberately decoupled from the agent's shell, or the window dies)
bash /tmp/record-agentic-web.sh
```

`record-agentic-web.sh` runs `ffmpeg -f x11grab` against `:99` with a fixed
`-t` duration so the file always finalises, launches Firefox under `timeout`
with a dedicated profile, and drives the page with `xdotool` page keys.

## Devpost requires narration

The rules say the video "should include the Entrant explaining the Project".
This recording is silent. Either record a voiceover against it, or re-record
with audio. The silent cut is still useful as the screen track.

## Screenshots

`screenshots/01-page.png` through `04-lower.png` — captured from the same
running site, not a mock.
