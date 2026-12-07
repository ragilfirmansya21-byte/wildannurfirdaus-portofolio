# Portfolio

Portofolio Public Health dengan empat halaman Home, Resume, Work, dan Contact. Situs memakai HTML, CSS, dan JavaScript tanpa dependensi runtime. Nama, foto, PDF CV, email, dan LinkedIn dapat diisi saat datanya tersedia.

## Preview lokal

Jalankan dari root workspace dengan Node.js 22+.

```powershell
node tests/server.mjs
```

Buka [http://127.0.0.1:4173](http://127.0.0.1:4173). Tautan langsung memakai hash seperti [Work](http://127.0.0.1:4173/#work). Jalankan `node tests/server.mjs 4180` jika port 4173 terpakai.

## Edit konten

| Yang diedit | Lokasi |
| --- | --- |
| Nama, peran, deskripsi, kontak, dan media sosial | `profile` di `data/portfolio.js`. Teks logo mengikuti `brand` jika diisi. Isi `profile.email` dan `profile.linkedin` untuk mengaktifkan tautan kontak. |
| Foto profil | Simpan gambar di `assets/images/`, lalu set `profile.image` dan `profile.imageAlt`. Gunakan foto persegi supaya pemotongan tetap konsisten. |
| Kartu What I Do | Tambah atau edit entri `services` dengan `title`, `description`, dan `icon`. |
| Proyek | Tambah entri `projects` dengan `title`, `category`, `type` sebagai subjudul, serta `image` dan `imageAlt` untuk cover. Modal mendukung `detailSections`, `gallery`, dan `tags`. Isi `liveUrl` dan `sourceUrl` dengan tautan HTTPS jika tersedia. |
| Urutan filter | Edit `projectCategories`. Filter hanya menampilkan kategori yang punya proyek. |
| Pendidikan, pengalaman, dan organisasi | Tambah entri di `education`, `work`, `internships`, atau `organizations`. Isi `title`, `subtitle`, `period`, dan `description` sesuai kebutuhan. |
| Keahlian | Edit `skills.technical`, `skills.software`, dan `skills.soft`. Keahlian teknis dan perangkat lunak tampil dalam Work Skills. |
| Sertifikasi dan pencapaian | Tambah entri di `certifications` atau `achievements`. Isi `url` dengan tautan HTTPS jika ada. Bagian opsional muncul setelah diisi. |
| Resume | Simpan PDF di `assets/documents/`, lalu isi `cv.file` dengan path seperti `assets/documents/cv.pdf`. Selama PDF kosong, tombol View Resume membuka tab Resume. |
| Teks pembuka Contact | Edit `contact.intro`. |
| Warna dan font | Edit `css/variables.css`. Variabel `--gradient`, `--warm`, dan `--cool` mengendalikan aksen utama. |

## Urutan foto

Simpan dokumentasi di `assets/images/` dan isi path relatif di `data/portfolio.js`. Slot yang kosong menampilkan ikon pada kartu, sedangkan foto yang belum diisi dilewati di dalam modal.

1. **Home** memakai foto formal dari CV pada `profile.image`.
2. **Dinas Kesehatan Kota Tangerang** memakai foto bersama tim magang di Resume dan Work.
3. **Puskesmas Kecamatan Petogogan** memakai foto penyuluhan sebagai cover dan menampilkan dokumentasi inspeksi depot di galeri. Properti `image` di proyek bisa diisi dengan foto banner hipertensi jika tersedia.
4. **Merdeka Belajar Kampus Merdeka Batch 4** memakai foto di kampus pada kartu Work dan foto tim Symphony Sriwijaya di Resume.
5. **Public Health Research** memakai dokumentasi penelitian atau skripsi pada `image`.
6. **Sixandcobox.studio** memakai foto cetakan photobooth di Resume dan Work.

## Pengujian

```powershell
node tests/portfolio.mjs
```

Skrip menjalankan server lokal dan menguji halaman dengan Chromium melalui Chrome DevTools Protocol. Set `PORTFOLIO_CHROME` ke lokasi browser jika deteksi otomatis tidak menemukannya. Pengujian mencakup navigasi, fokus keyboard, mode gelap, kartu proyek, filter, modal dan urutan galeri, data kosong, foto gagal dimuat, unduhan PDF, tautan kontak, kesalahan browser, serta layout pada 320, 360, 390, 430, 768, 1024, 1440, 1920, dan 2560 piksel. Screenshot empat halaman pada lebar 390, 768, 1440, dan 1920 piksel tersimpan di `tests/screenshots/`.

## Publikasi

Saat konten pribadi siap, perbarui title, description, Open Graph, Twitter Card, dan structured data statis di `index.html`. Isi URL absolut produksi pada canonical, `og:url`, `og:image`, dan `twitter:image`. Ganti domain contoh di `sitemap.xml` dan tambahkan URL sitemap di `robots.txt`. Hapus `noindex` jika situs siap diindeks. Gunakan berkas situs `index.html`, `assets/`, `css/`, `data/`, `js/`, `robots.txt`, dan `sitemap.xml` sebagai isi folder publik.

- **GitHub Pages**. Push situs ke repositori, lalu pilih *Settings → Pages → Deploy from a branch*. Pilih branch dan folder yang berisi `index.html`. [Dokumentasi GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
- **Netlify**. Unggah folder publik melalui Netlify Drop, atau sambungkan repositori dengan folder publik sebagai *Publish directory* tanpa *Build command*. [Dokumentasi Netlify](https://docs.netlify.com/deploy/create-deploys/)
- **Vercel**. Impor repositori, gunakan preset *Other*, lalu set *Output Directory* ke folder publik jika folder tersebut berbeda dari root. Situs tidak membutuhkan *Build command*. [Dokumentasi Vercel](https://vercel.com/docs/deployments)
