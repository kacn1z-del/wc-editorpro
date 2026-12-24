# Las apps de WC Legal

Las dos llevan adentro la misma página que se publica en la web (`index.html` y `lib/`), así que **todo se sigue cambiando en `legal/src/`**. `preparar.js` la copia antes de compilar. Un cambio llega a las apps cuando se compila una versión nueva: subí el número en su `package.json` (y en `app.json`).

## Windows (`apps/windows`)
Actions → **App de Windows (.exe)** → Run workflow. Al terminar, el instalador y la versión portable se bajan de **Artifacts**.
- En una computadora: `npm install` y `npm start`. `node prueba.js` la abre y la revisa.
- Sin certificado de firma, Windows avisa "editor desconocido" al instalar.
- `WC-Legal-Tienda` es el paquete de la Microsoft Store (`.appx`). Se sube tal cual, sin firmar: lo firma Microsoft. La identidad (`appx` en `package.json`) sale de Partner Center y no se cambia. **Cada envío necesita un número de `version` mayor.**
- **No cambiar el puerto 47322**: los documentos quedan ligados a él.

## iPhone y Android (`apps/movil`, Expo)
**Para probar en un Android, sin computadora ni Expo:** Actions → **App de Android para probar (APK)** → Run workflow, y bajar `WC-Legal-Android` de Artifacts. Lleva firma de prueba: no sirve para la tienda.

Para la tienda y para iPhone:
1. En expo.dev, cuenta → Access tokens: crear uno. En GitHub, Settings → Secrets and variables → Actions: guardarlo como `EXPO_TOKEN`.
2. La primera vez, desde una computadora: `cd apps/movil && npm install && npx eas-cli build -p android --profile preview`. Crea la firma de Android y la guarda en Expo. Para iPhone hace falta la cuenta de Apple Developer.
3. Después alcanza con Actions → **App de iPhone y Android (EAS)**.

- `preview` da un APK para probar; `production`, lo que piden las tiendas.
- **No cambiar** `BASE` en `App.js`, ni el identificador `com.kenychinchilla.wclegal` después de publicar.
- En las apps de teléfono no salen precios, pagos ni "Crear cuenta": Apple y Google no permiten vender por fuera de su tienda. Quien ya tiene Pro entra con su cuenta y lo usa.
