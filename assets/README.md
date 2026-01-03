# Assets Directory

Bu klasör uygulama ikonları ve görselleri içerir.

## Gerekli Dosyalar

- `icon.png` - Ana uygulama ikonu (256x256 veya daha büyük)
- `icon.ico` - Windows ikonu (build için)

## Icon Oluşturma

Windows için `.ico` dosyası oluşturmak için:
1. PNG formatında 256x256 veya daha büyük bir ikon hazırlayın
2. Online converter kullanın (örn: https://convertio.co/png-ico/)
3. Veya ImageMagick kullanın:
   ```bash
   convert icon.png -define icon:auto-resize=256,128,64,48,32,16 icon.ico
   ```

## Placeholder Icon

Şimdilik placeholder ikon kullanılabilir. Production build için gerçek ikonlar eklenmelidir.



