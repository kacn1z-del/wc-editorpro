const { getDefaultConfig } = require('expo/metro-config');
const c = getDefaultConfig(__dirname);
c.resolver.assetExts.push('wcweb'); // la página y sus librerías viajan como archivos, no como código de la app
module.exports = c;
