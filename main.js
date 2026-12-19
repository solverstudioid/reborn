// Alamat file unduhan. Ganti di sini saja kalau filenya pindah.
const UNDUH = {
  windows: { alamat: 'https://github.com/solverstudioid/reborn/releases/download/v1.4/REBORN-1.4-Windows-Setup.exe' },
  mac: { alamat: 'https://github.com/solverstudioid/reborn/releases/download/v1.4/REBORN-1.4-Mac.dmg' },
  android: { alamat: 'https://github.com/solverstudioid/reborn/releases/download/v1.4/REBORN-1.4-Android.apk' },
};

const diam = matchMedia('(prefers-reduced-motion: reduce)').matches;
const semua = (s, akar = document) => [...akar.querySelectorAll(s)];
const rupiah = n => 'Rp ' + Math.round(n).toLocaleString('id-ID');

// Unduhan: satu sumber alamat, dan sistem pengunjung ditaruh di depan.
for (const a of semua('[data-unduh]')) a.href = UNDUH[a.dataset.unduh].alamat;
const android = /Android/i.test(navigator.userAgent), apel = /iPhone|iPad/i.test(navigator.userAgent);
const sistem = android ? 'android' : /Mac/i.test(navigator.platform) && !apel ? 'mac' : 'windows';
document.querySelector(`[data-sistem=${sistem}]`).classList.add('milikmu');
{
  // The visitor's own system leads; the others follow as outlined buttons.
  const wadah = document.querySelector('.pilih-unduh');
  for (const t of semua('.tombol', wadah)) t.classList.toggle('garis', t.dataset.unduh !== sistem);
  wadah.prepend(wadah.querySelector(`[data-unduh=${sistem}]`));
}
if (apel) {
  document.querySelector('.awal .catatan').textContent = 'Belum ada untuk iPhone. Gratis untuk Android, Windows, dan Mac.';
}

// Trailer: diputar sendiri oleh pengunjung (dengan suara), berhenti kalau digulir jauh.
const trailer = document.getElementById('trailer-video');
if (trailer) new IntersectionObserver(([e]) => { if (!e.isIntersecting && !trailer.paused) trailer.pause(); }, { threshold: 0.15 }).observe(trailer);

// Video: dimuat saat hampir terlihat, jalan hanya saat terlihat.
function putar(v) {
  if (v.dataset.src && !v.src) v.src = v.dataset.src;
  if (!diam) v.play().catch(() => {});
}
const lihat = new IntersectionObserver(daftar => {
  for (const { target: v, isIntersecting } of daftar) isIntersecting ? putar(v) : v.pause();
}, { rootMargin: '120px 0px' });
for (const v of semua('.latar, .layar video, .album video, .proyek video')) lihat.observe(v);
if (diam) for (const v of semua('video')) { v.removeAttribute('autoplay'); v.pause(); v.controls = true; }

// Cerita: kalimat yang lewat di tengah layar memilih gambarnya.
const adegan = semua('.panggung video'), babak = semua('.babak li');
const ganti = i => {
  adegan.forEach((v, k) => { v.classList.toggle('nyala', k === i); k === i ? putar(v) : v.pause(); });
  if (adegan[i + 1]) adegan[i + 1].src ||= adegan[i + 1].dataset.src;
  babak.forEach((b, k) => b.classList.toggle('kini', k === i));
  titik.forEach((t, k) => t.classList.toggle('lewat', k <= i));
};
const titik = semua('.penanda li');
const tengah = new IntersectionObserver(daftar => {
  for (const d of daftar) if (d.isIntersecting) ganti(babak.indexOf(d.target));
}, { rootMargin: '-55% 0px -44% 0px' });
babak.forEach(b => tengah.observe(b));
ganti(0); adegan[0].pause();

// Pekerjaan: pilih tugas, lihat klipnya, dan slip gajinya.
const SLIP = {
  'kerja-kurir': ['Kilat Kirim', 'Muat paket, antar, pilih cara serah yang benar', 170000],
  'kerja-barista': ['Bean There Café', 'Tarik espresso tepat waktu, racik sesuai pesanan', 165000],
  'kerja-kantor': ['Braga Digital', 'Susun arsip, periksa laporan, balas email', 220000],
  'kerja-fotokopi': ['Copy Corner', 'Atur kertas, jumlah, warna, lalu jilid', 150000],
  'kerja-atk': ['Copy Corner', 'Ambil pesanan dari rak, jangan salah hitung', 150000],
  'kerja-masak': ['Dapur MBG', 'Tiga kompor, angkat tepat waktu', 180000],
  'kerja-nampan': ['Dapur MBG', 'Lima kelompok makanan, perhatikan alergi', 180000],
};
const layar = document.getElementById('klip-kerja'), tab = semua('.tugas button');
function pilih(t) {
  tab.forEach(x => { x.setAttribute('aria-selected', x === t); x.tabIndex = x === t ? 0 : -1; });
  const k = t.dataset.klip, [tempat, tugas, dasar] = SLIP[k];
  layar.poster = `klip/${k}.jpg`; layar.src = layar.dataset.src = `klip/${k}.mp4`;
  putar(layar);
  const bagus = dasar * 0.2, total = Math.round((dasar + bagus) * 1.15 / 1000) * 1000;
  const isi = { tempat, tugas, dasar: rupiah(dasar), performa: '+ ' + rupiah(bagus), tunjangan: '+ ' + rupiah(total - dasar - bagus), total: rupiah(total) };
  for (const [n, v] of Object.entries(isi)) document.querySelector(`[data-slip=${n}]`).textContent = v;
}
tab.forEach((t, i) => {
  t.tabIndex = i ? -1 : 0;
  t.addEventListener('click', () => pilih(t));
  t.addEventListener('keydown', e => {
    const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!d) return;
    e.preventDefault();
    const n = tab[(i + d + tab.length) % tab.length]; n.focus(); pilih(n);
  });
});

// Sisa utang: turun setiap bagian, sampai lunas di unduhan.
const TOTAL = 108740000, batang = document.querySelector('[data-lunas]'), angka = document.querySelector('[data-utang]'), kotak = document.querySelector('.utang');
let sisa = 108740000, jalan = 0;
function bayar(tuju) {
  cancelAnimationFrame(jalan);
  const dari = sisa, mulai = performance.now();
  const langkah = t => {
    const k = diam ? 1 : Math.min(1, (t - mulai) / 900), e = 1 - (1 - k) ** 3;
    sisa = dari + (tuju - dari) * e;
    angka.textContent = sisa < 1 ? 'Lunas' : rupiah(sisa / 1000) + '.000';
    batang.style.transform = `scaleX(${1 - sisa / TOTAL})`;
    kotak.classList.toggle('lunas', sisa < 1);
    if (k < 1) jalan = requestAnimationFrame(langkah);
  };
  jalan = requestAnimationFrame(langkah);
}
const bagian = new IntersectionObserver(daftar => {
  for (const d of daftar) if (d.isIntersecting) bayar(+d.target.dataset.sisa);
}, { rootMargin: '-50% 0px -49% 0px' });
semua('[data-sisa]').forEach(b => bagian.observe(b));

// Garis di bawah tab mengikuti jalannya klip.
layar.addEventListener('timeupdate', () => {
  const t = tab.find(x => x.getAttribute('aria-selected') === 'true');
  if (layar.duration) t.style.setProperty('--maju', layar.currentTime / layar.duration);
});
