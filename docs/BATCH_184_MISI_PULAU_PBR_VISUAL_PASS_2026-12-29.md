# Batch #184 — Misi Pulau PBR-inspired visual pass

Tanggal: 29 Desember 2026

## Tujuan visual
Menaikkan kualitas dunia Misi Pulau menjadi pulau tropis yang lebih kaya detail, hangat, dan hidup tanpa mengganti loop eksplorasi, kontrol kamera, aktivitas, atau alur soal.

## Implementasi
- Procedural noise tile dibuat lokal melalui CanvasTexture; tidak menambah unduhan aset atau dependensi eksternal.
- Meadow memakai base-color noise dan bump detail ringan; roughness map dipakai untuk variasi respons cahaya.
- Warm key light + hemisphere fill, ACES filmic tone mapping, dan exponential distance fog.
- Soft contact-shadow decals di bawah pohon untuk memberi grounding tanpa mengaktifkan shadow-map real-time yang mahal.
- Water glint tipis bergerak perlahan sebagai refleksi semu ringan; bukan planar reflection fisik.
- Crowd/remote avatar animation yang sudah ada tetap dipertahankan.
- Pixel ratio dibatasi 1.25 untuk menahan beban GPU perangkat mobile.

## Breakdown spesifikasi yang diminta
| Fitur | Status | Catatan |
|---|---|---|
| Detail Model | Parsial | Bentuk pohon dan pulau masih procedural low-poly; foliage pass lanjutan |
| Procedural Noise | Aktif | Canvas-generated, tanpa network asset |
| Normal Map | Aproksimasi bump | Bukan tangent-space normal texture; dipilih untuk ringan |
| Base Color | Aktif | Noise pada meadow |
| Roughness Map | Aktif | Map grayscale dipakai pada material |
| Ambient Occlusion | Contact decals | Belum screen-space AO |
| Soft Shadow | Contact decals | Bukan shadow map dinamis |
| Planar Reflection | Belum | Water glint sebagai fallback ringan |
| Warm Lighting | Aktif | Directional warm + hemisphere |
| Crowd Animation | Dipertahankan | Remote avatar interpolation/idle animation yang sudah ada |
| Distance Fog | Aktif | FogExp2 |
| Bloom | Belum | Emissive highlight ringan; belum post-processing bloom |
| Post Processing | Parsial | ACES tone mapping; belum EffectComposer pipeline |

## Rationale dan batasan
Three.js MeshStandardMaterial mendukung PBR map channels; roughness map dan AO/normal maps memakai data linear/non-color. Bloom membutuhkan render-target/post-processing pass; planar reflection memerlukan render target tambahan. Keduanya ditahan dari mobile default untuk menghindari biaya GPU/memori yang tidak sepadan sebelum profiling perangkat. Tidak menambahkan external asset dependency.

## Regression dan verifikasi CI
- Regression assertions mencakup procedural texture, base-color, bump, roughness, fog, warm light, contact shadow, water glint, dan pixel ratio cap.
- PR #184 merged ke main, merge commit: `35a99a88865650161cb8f1717ea76240123ded6d`.
- PR CI #1390 / run [52508562801](https://github.com/heins14/grisan-universe/actions/runs/52508562801) SUCCESS: Content Pack 4/4; game/core/room/regression 426/426; TypeScript dan Production build lulus.
- Main CI #1391 / run [52508726747](https://github.com/heins14/grisan-universe/actions/runs/52508726747) SUCCESS: seluruh job selesai sukses, termasuk Content Pack, game/regression, validator, TypeScript, dan Production build.

## Arsip kode
- Code Archive #1966 / run [52508726749](https://github.com/heins14/grisan-universe/actions/runs/52508726749) SUCCESS.
- Artifact ID: `18139670762`; ukuran 1.047.465 byte.
- SHA-256: `ce59b2772a343d0994f4d554fde1e12aa25f405eb11a77366a30e4ea4f4330f0`.
- Retensi sampai 29 Maret 2027. Arsip ini mencakup merge commit #184 dan dokumen batch sebelum status final CI/deployment diperbarui.

## Verifikasi lapangan dan batas klaim
- Tes otomatis dan production build lulus; ini memverifikasi kontrak kode dan build, bukan rendering WebGL pada perangkat fisik.
- QA browser/WebGL desktop dan HP fisik belum dilakukan.
- Planar reflection, SSAO penuh, bloom, normal map tangent-space, dan detail foliage/model tambahan tetap pekerjaan lanjutan; tidak diklaim selesai pada batch ini.
