"""Generate the local, open-source Kokoro narration used by the composition."""
from pathlib import Path
import numpy as np
import soundfile as sf
from kokoro import KPipeline

PARAGRAPHS = [
    "We never see the far side of the Moon from Earth. But it is not dark. It receives sunlight just like the side we know.",
    "When the Moon was young, it spun much faster than it travelled around Earth. Earth's gravity pulled more strongly on the near side of the Moon than on the far side. That difference stretched the Moon into a very slight football shape. The tide was not water. It was solid rock, flexing by just a few metres.",
    "Because the Moon was rotating, the tidal bulge was carried slightly ahead of the Earth-Moon line. Gravity pulled that leading bulge backward. The pull acted as a brake, slowly transferring the Moon's spin energy into heat.",
    "Over billions of years, its rotation slowed. Eventually, one rotation took exactly as long as one orbit: about twenty-seven point three days. The bulge then stayed aligned with Earth, the braking stopped, and the same lunar hemisphere continued facing us. That is tidal locking.",
]

out = Path(__file__).resolve().parents[1] / "public" / "narration.wav"
pipeline = KPipeline(lang_code="a")
parts = []
for index, paragraph in enumerate(PARAGRAPHS):
    parts.extend(audio for _, _, audio in pipeline(paragraph, voice="af_heart", speed=0.90))
    if index < len(PARAGRAPHS) - 1:
        # Deliberate breathing room between visual chapters.
        parts.append(np.zeros(int(24_000 * 1.35), dtype=np.float32))
sf.write(out, np.concatenate(parts), 24000)
print(f"Wrote {out}")
