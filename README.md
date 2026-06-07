# Helin'e Küçük Bir Sürpriz

Utku'dan Helin'e hazırlanmış romantik bir dijital aşk mektubu sitesi.

## İçerik

- Açılışta kısa romantik yazı animasyonu
- Lilyum/zambak giriş sahnesi
- Müzik kontrolü
- Kapalı kitap, çevrilebilir sayfalar ve final animasyonu
- Config üzerinden değiştirilebilir ön kapak, arka kapak, müzik, metin ve fotoğraf akışı
- Mobilde okunabilir romantik kitap düzeni

## Çalıştırma

```bash
python -m http.server 8000
```

Sonra tarayıcıda şu adresi aç:

```text
http://localhost:8000
```

## Metin ve Fotoğraf Düzenleme

Ana içerik tek yerde tutulur:

```text
jscp/settings.js
```

`LOVE_BOOK_PAGES` dizisinde kitap sayfa sırası tutulur. Her sayfa `image` veya `text` tipindedir:

```javascript
{
    type: 'image',
    image: './image/love-letter/front-cover.jpg',
    alt: 'Ön kapak görseli'
}

{
    type: 'text',
    text: 'Sayfa metni buraya gelir.'
}
```

Fotoğrafları değiştirmek için `image/love-letter/` klasöründeki dosyaları güncelle veya `image` yolunu yeni dosya adına göre değiştir.

## Kapak ve Müzik Ayarları

Kapak görselleri, arka plan müziği ve final alt yazısı `jscp/settings.js` içinden tek yerden değiştirilebilir:

```javascript
const BOOK_COVER = {
    front: './image/love-letter/front-cover.jpg',
    back: './image/love-letter/back-cover.jpg'
};

const BACKGROUND_MUSIC = './music/our-song.mp3';
const FINAL_TAGLINE = 'Utku ♡ Helin';
```

## Dosya Yapısı

```text
index.html
lang.js
css/index.css
jscp/settings.js
jscp/main.js
jscp/ui.js
image/love-letter/
music/our-song.mp3
```

## Notlar

- Kitap akışı: ön kapak, 6 mektup sayfası, arka kapak ve final sahnesi. Fazla görsel sayfalar kaldırılmıştır.
- Ayar, ödeme ve şablon panelleri görünür deneyimden gizlenmiştir.
- Mevcut fotoğraflar geçici olarak korunmuştur; sonradan aynı klasörde değiştirilebilir.







