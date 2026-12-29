# Batch #180 — Misi Pulau: regresi integrasi gesture kamera dan joystick (29 Desember 2026)

## Tujuan
Memperkuat tes sumber untuk memastikan gesture kamera dua jari tidak mengambil alih kontrol joystick secara permanen, tidak meneruskan input ketika gameplay dinonaktifkan, dan dibersihkan saat pointer dibatalkan atau world dilepas.

## Cakupan tes
- Camera pointer hanya menerima sentuhan; gesture dua jari membatalkan tap-to-move dan held-key.
- Zoom dan orbit hanya diperbarui selama dua pointer aktif.
- Pointer up/cancel menghapus pointer dan menghitung ulang baseline gesture.
- Joystick tetap menolak input saat disabled dan melepas pointer saat selesai.
- Pause/overlay disabled membersihkan input yang tertahan.
- Cleanup menghapus listener pointer camera/joystick dan membersihkan pointer map.

## Batas
Batch ini menambah regression source tests; tidak mengubah runtime gameplay atau backend. Tes otomatis bukan pengganti pengujian browser/WebGL dan HP fisik. CI serta arsip final menunggu PR.
