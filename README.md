# SoftBridge-Solutions

Statik site, derleme gerekmez. `index.html` dosyasını aç ya da klasörü Vercel/Netlify'a yükle.

- `js/products.js`: ürünler, fiyatlar, renkler, watt önerileri
- `js/models.js`: 3D ürün modelleri (kodla kuruluyor)
- `js/scene.js`: giriş sahnesi, kablo fiziği, soyulan kablo
- `js/shop.js`: filtre, ürün penceresi, sepet (localStorage)
- `js/store.js`: ürünler sayfası (`#magaza`), arama, sıralama ve kablo geçişi
- `js/scroll.js`: GSAP ScrollTrigger ve Lenis

Kütüphaneler: three 0.170, GSAP 3.12, Motion 11 (Framer Motion'ın JS sürümü), Lenis 1.1.

Yayına almadan önce: ödeme (iyzico/PayTR) bağlantısı, gerçek ürün/fiyat/iletişim bilgileri, mesafeli satış ve KVKK metinleri.
