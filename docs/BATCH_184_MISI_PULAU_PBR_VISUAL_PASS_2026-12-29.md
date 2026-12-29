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

## Regression
- Assert prosedural texture, base-color, bump, roughness, fog, warm light, contact shadow, water glint, dan pixel ratio cap.
- Seluruh suite Misi Pulau, game core/room protocol, validator, TypeScript, dan Production build harus lulus di CI.

## Verifikasi lapangan
Belum ada QA browser/WebGL dan HP fisik pada batch ini. Kinerja GPU dan tampilan visual harus ditinjau pada perangkat nyata sebelum menyalakan planar reflection/bloom/AO penuh.
