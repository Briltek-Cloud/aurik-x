# Tech stack and performance budgets
| Job | Tool | Cost |
|---|---|---|
| Engine | three.js r170 (WebGL2; WebGPU later) | Free |
| Post effects | pmndrs postprocessing (SMAA, bloom, vignette, ACES) | Free |
| Physics/walking | Simple colliders now; Rapier later | Free |
| Sky light | Poly Haven HDRI (CC0) | Free |
| Textures | Procedural now; Poly Haven / ambientCG (CC0) | Free |
| Props | Fab.com / Sketchfab (licensed) + AI 3D (Higgsfield) | $0–200 |
| Character animation | Mixamo | Free |
| Baking/cleanup | Blender | Free |
| Compression | gltf-transform (Draco/Meshopt, KTX2) | Free |
| Audio | WebAudio (generative music) + ElevenLabs voice | Have |
| Hosting | Cloudflare Pages + R2 | Free tier |

## Budgets
- 60 fps mid laptops, 30 fps mid Android (Tecno/Infinix/Samsung A).
- First load < 15 MB; each stage +25–40 MB streamed.
- Phones: < 100k triangles, < 60 draw calls (instancing), 1K textures (2K desktop).
- Auto quality (low/med/high), DPR cap, drop resolution when fps < 26; 2D fallback for weak devices.
