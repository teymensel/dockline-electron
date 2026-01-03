// Electron Builder'ı patch et - winCodeSign indirmesini engelle
const fs = require('fs');
const path = require('path');

const electronBuilderPath = path.join(__dirname, '..', 'node_modules', 'electron-builder');
const winPackagerPath = path.join(electronBuilderPath, 'out', 'winPackager.js');

console.log('Electron Builder patching...');

// winPackager.js dosyasını bul ve patch et
if (fs.existsSync(winPackagerPath)) {
  let content = fs.readFileSync(winPackagerPath, 'utf-8');
  
  // winCodeSign indirmesini engelle
  content = content.replace(
    /downloadWinCodeSign/g,
    'downloadWinCodeSignDisabled'
  );
  
  // signAndEditResources fonksiyonunu bypass et
  content = content.replace(
    /async signAndEditResources\(/g,
    'async signAndEditResourcesDisabled('
  );
  
  fs.writeFileSync(winPackagerPath, content, 'utf-8');
  console.log('Electron Builder patched!');
} else {
  console.log('winPackager.js bulunamadi, patch atlandi.');
}


