# Moon tidal-locking — Remotion composition

An explainer rendered at 1920×1080, 30 fps, 57 seconds. It uses `@remotion/three` with textured Earth and lunar surfaces, 3D lighting, an exaggerated rock-tide bulge, a fixed near-side marker, and four narrated visual beats. Narration is synthesized with the local, open-source Kokoro `af_heart` voice during CI.

```powershell
npm install
npm run studio
# or render an MP4
npm run render
```

The render command uses `--gl=angle`, which Remotion recommends for desktop Three.js renders.
