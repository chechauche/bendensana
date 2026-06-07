# GitHub Kurulum Notları

Bu proje statik bir dijital aşk mektubu sitesi olarak GitHub Pages, Vercel veya Netlify üzerinde yayınlanabilir.

## GitHub'a Gönderme

```bash
git status
git add .
git commit -m "Helin icin dijital mektup sitesini guncelle"
git branch -M main
git remote add origin https://github.com/KULLANICI-ADIN/repo-adin.git
git push -u origin main
```

## GitHub Pages Yayını

1. GitHub reposunda `Settings` sayfasını aç.
2. `Pages` bölümüne gir.
3. Branch olarak `main`, klasör olarak `/` seç.
4. Kaydet ve birkaç dakika bekle.

## Fotoğraf Güncelleme

Fotoğraflar `image/love-letter/` klasöründe tutulur. Metin ve fotoğraf sırası `jscp/settings.js` içindeki `LOVE_BOOK_PAGES` dizisinden düzenlenir.

## Müzik Güncelleme

Varsayılan müzik `music/zahra.mp3` dosyasından gelir. Farklı bir dosya kullanacaksan `jscp/settings.js` içindeki `music` alanını yeni yola göre güncelle.
