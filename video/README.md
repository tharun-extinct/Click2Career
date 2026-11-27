# Moon tidal-locking — Remotion composition

An explainer rendered at 1920×1080, 30 fps, 66 seconds. It uses a single, visibly tilted orbital plane for the Earth, Moon, and tidal axis, plus textured planetary surfaces and four narrated visual beats. Narration is synthesized with the local, open-source Kokoro `af_heart` voice during CI, with deliberate 1.35-second chapter pauses.

```powershell
npm install
npm run studio
# or render an MP4
npm run render
```

The render command uses `--gl=angle`, which Remotion recommends for desktop Three.js renders.
