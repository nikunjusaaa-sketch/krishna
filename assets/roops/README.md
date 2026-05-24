# Roop assets

The seven roops each expect two assets here. Filenames are referenced by
`lib/roops.config.ts` (`backgroundLoop`, `silhouetteAsset`).

| Roop | Loop (mp4) | Silhouette (png) |
|---|---|---|
| Sakha | `roop_sakha_loop.mp4` | `roop_sakha_sil.png` |
| Rakshak | `roop_rakshak_loop.mp4` | `roop_rakshak_sil.png` |
| Margdarshak | `roop_margdarshak_loop.mp4` | `roop_margdarshak_sil.png` |
| Sarthi | `roop_sarthi_loop.mp4` | `roop_sarthi_sil.png` |
| Laddu Gopal | `roop_laddugopal_loop.mp4` | `roop_laddugopal_sil.png` |
| Radha-Bhaav | `roop_radhabhaav_loop.mp4` | `roop_radhabhaav_sil.png` |
| Open Path | `roop_openpath_loop.mp4` | `roop_openpath_sil.png` |

Until assets land, the app falls back gracefully:
 - `<Cosmos>` renders the per-roop animated 3-stop gradient + nebulae + stars.
 - `<KrishnaSilhouette>` is a Skia composition (aureole + flute + feather +
   particles), so silhouette PNGs are an *enhancement*, not a requirement.

When you drop assets into this folder, wire `expo-video` in `<Cosmos>`
to play the corresponding `backgroundLoop` under a dark scrim.
