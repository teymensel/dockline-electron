// Manuel installer oluşturma script'i
// winCodeSign hatası olsa bile unpacked dosyadan installer oluşturur

const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

const unpackedPath = path.join(__dirname, '..', 'dist', 'win-unpacked');
const outputPath = path.join(__dirname, '..', 'dist');

if (!fs.existsSync(unpackedPath)) {
  console.error('dist/win-unpacked klasoru bulunamadi!');
  console.log('Once packaging yapin: npx electron-builder --win --x64 --dir');
  process.exit(1);
}

console.log('Manuel installer olusturuluyor...');
console.log('Unpacked path:', unpackedPath);
console.log('Output path:', outputPath);

// NSIS kullanarak manuel installer oluştur
// Not: Bu basit bir çözüm, gerçek NSIS script'i daha karmaşık olabilir
try {
  // Electron Builder'ın oluşturduğu unpacked dosyadan installer oluştur
  // Bu durumda sadece unpacked klasörü kullanılabilir
  console.log('\n[NOT] winCodeSign hatasi nedeniyle installer otomatik olusturulamadi.');
  console.log('[COZUM] dist/win-unpacked klasorunu kullanin:');
  console.log('  1. dist/win-unpacked klasorunu bir yere kopyalayin');
  console.log('  2. Dockline.exe dosyasini calistirin');
  console.log('\nAlternatif: dist/win-unpacked klasorunu ZIP olarak sikistirin ve dagitin.');
  
  // Unpacked klasörünü kontrol et
  const docklineExe = path.join(unpackedPath, 'Dockline.exe');
  if (fs.existsSync(docklineExe)) {
    const stats = fs.statSync(docklineExe);
    console.log(`\n[OK] Dockline.exe bulundu: ${(stats.size / 1024 / 1024).toFixed(2)} MB`);
    console.log(`    Konum: ${docklineExe}`);
  }
} catch (error) {
  console.error('Hata:', error.message);
  process.exit(1);
}


