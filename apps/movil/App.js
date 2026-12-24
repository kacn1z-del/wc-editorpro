// WC Legal para iPhone y Android: la misma página de la web, guardada dentro de la app, con lo que el teléfono sí puede hacer.
import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, AppState, BackHandler, KeyboardAvoidingView, Linking, Platform, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { WebView } from 'react-native-webview';
import { Asset } from 'expo-asset';
import { Directory, File, Paths } from 'expo-file-system';
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import * as SplashScreen from 'expo-splash-screen';
import { version } from './package.json';

// La dirección a la que quedan ligados los documentos guardados. No cambiarla nunca: parecería que se perdieron.
const BASE = 'https://kacn1z-del.github.io/wc-editorpro/';
const LIBS = {
  'pdf-lib.min.js': require('./assets/web/pdf-lib.min.js.wcweb'),
  'pdf.min.js': require('./assets/web/pdf.min.js.wcweb'),
  'pdf.worker.min.js': require('./assets/web/pdf.worker.min.js.wcweb'),
  'orto-es.js': require('./assets/web/orto-es.js.wcweb')
};
const ANDROID = Platform.OS === 'android', TROZO = 400000, MAX = 60 * 1024 * 1024;
const limpio = n => String(n || 'Documento').replace(/[\\/:*?"<>|\u0000-\u001f]/g, ' ').trim().slice(0, 120) || 'Documento';
SplashScreen.preventAutoHideAsync().catch(() => {});

const deAsset = async m => { const a = await Asset.fromModule(m).downloadAsync(); return new File(a.localUri); };

export default function App() {
  const web = useRef(null), listo = useRef(false), cola = useRef([]), num = useRef(0), abiertos = useRef(new Set());
  const [html, setHtml] = useState(''), [error, setError] = useState(''), [vuelta, setVuelta] = useState(0);

  const corre = useCallback(js => web.current && web.current.injectJavaScript(js + ';true;'), []);
  // Los archivos pasan a la página en trozos, para no trabar el teléfono
  const pasa = useCallback((para, name, base64, mimeType = '') => {
    const id = ++num.current, n = Math.max(1, Math.ceil(base64.length / TROZO));
    for (let i = 0; i < n; i++) corre('window.WCLegal&&WCLegal.parte(' + JSON.stringify({ id, i, n, para, name, mimeType, d: base64.slice(i * TROZO, (i + 1) * TROZO) }) + ')');
  }, [corre]);
  const dice = useCallback(t => corre('window.WCLegal&&WCLegal.dice(' + JSON.stringify(t) + ')'), [corre]);

  useEffect(() => {
    (async () => {
      try {
        const t = await (await deAsset(require('./assets/web/pagina.wcweb'))).text();
        // Va adentro de la página, y no inyectado, para que esté antes que todo lo demás en los dos sistemas
        setHtml(t.replace('<head>', '<head><script>window.WCAPP=' + JSON.stringify({ so: Platform.OS, v: version }) + '</script>'));
      } catch (e) { setError('No se pudo abrir WC Legal. Cerrá la app y volvé a abrirla. Tus documentos siguen guardados.'); SplashScreen.hideAsync().catch(() => {}); }
    })();
  }, []);

  // "Abrir con WC Legal" desde Archivos, Correo, WhatsApp…
  const recibe = useCallback(async url => {
    if (!/^(file|content):/i.test(url || '')) return;
    if (!listo.current) { cola.current.push(url); return; }
    try { const f = new File(url); if (f.size > MAX) return dice('Ese archivo es demasiado grande'); let n = ''; try { n = decodeURIComponent(f.name || ''); } catch (e) { n = f.name; } if (!/\.[a-z0-9]{2,5}$/i.test(n)) n = (n && !/^\d+$/.test(n) ? n : 'Documento') + (/pdf/.test(f.type || '') ? '.pdf' : /rtf/.test(f.type || '') ? '.rtf' : /plain/.test(f.type || '') ? '.txt' : '.docx'); pasa('abrir', n, await f.base64(), f.type || ''); }
    catch (e) { dice('No se pudo abrir ese archivo'); }
  }, [dice, pasa]);
  useEffect(() => { Linking.getInitialURL().then(u => { if (u && !abiertos.current.has(u)) { abiertos.current.add(u); recibe(u); } }).catch(() => {}); const s = Linking.addEventListener('url', e => recibe(e.url)); return () => s.remove(); }, [recibe]);

  // Al salir de la app se guarda; el botón "atrás" de Android cierra lo que esté abierto
  useEffect(() => { const s = AppState.addEventListener('change', e => { if (e !== 'active') corre('window.WCLegal&&WCLegal.guarda()'); }); return () => s.remove(); }, [corre]);
  useEffect(() => { if (!ANDROID) return; const s = BackHandler.addEventListener('hardwareBackPress', () => { if (!listo.current) return false; corre("ReactNativeWebView.postMessage(JSON.stringify({type:'ATRAS',hubo:WCLegal.atras()}))"); return true; }); return () => s.remove(); }, [corre]);

  const temporal = (nombre, b64) => { const f = new File(Paths.cache, limpio(nombre)); if (f.exists) f.delete(); f.create(); f.write(b64, { encoding: 'base64' }); return f; };
  const guarda = async m => {
    const f = temporal(m.filename, m.base64), comparte = () => Sharing.shareAsync(f.uri, { mimeType: m.mimeType, dialogTitle: m.filename });
    if (!ANDROID) return comparte(); // en iPhone la misma hoja trae "Guardar en Archivos"
    Alert.alert(limpio(m.filename), '¿Qué querés hacer?', [
      { text: 'Cancelar', style: 'cancel' }, { text: 'Compartir', onPress: () => comparte().catch(() => dice('No se pudo compartir')) },
      { text: 'Guardar en el teléfono', onPress: async () => { let d; try { d = await Directory.pickDirectoryAsync(); } catch (e) { return; } try { d.createFile(limpio(m.filename), m.mimeType || 'application/octet-stream').write(m.base64, { encoding: 'base64' }); dice('Guardado'); } catch (e) { dice('No se pudo guardar en esa carpeta'); } } }
    ], { cancelable: true });
  };
  const documento = async () => { const r = await DocumentPicker.getDocumentAsync({ copyToCacheDirectory: true, multiple: false }); const a = !r.canceled && r.assets[0]; if (!a) return; if (a.size > MAX) return dice('Ese archivo es demasiado grande'); pasa('elegido', a.name, await new File(a.uri).base64(), a.mimeType || ''); };
  const foto = async camara => {
    if (camara && !(await ImagePicker.requestCameraPermissionsAsync()).granted) return dice('Para tomar la foto hay que permitir la cámara en los ajustes del teléfono');
    const o = { mediaTypes: ['images'], quality: .85, base64: true, exif: false }, r = camara ? await ImagePicker.launchCameraAsync(o) : await ImagePicker.launchImageLibraryAsync(o), a = !r.canceled && r.assets[0]; if (a && a.base64) pasa('elegido', a.fileName || 'foto.jpg', a.base64, a.mimeType || 'image/jpeg');
  };
  const alMensaje = async e => {
    let m; try { m = JSON.parse(e.nativeEvent.data); } catch (x) { return; }
    try {
      if (m.type === 'LISTO') { listo.current = true; SplashScreen.hideAsync().catch(() => {}); const l = cola.current; cola.current = []; for (const u of l) await recibe(u); }
      else if (m.type === 'SAVE_FILE') await guarda(m);
      else if (m.type === 'PRINT_FILE') await Print.printAsync({ uri: temporal(m.filename, m.base64).uri });
      else if (m.type === 'OPEN_FILE') await documento();
      else if (m.type === 'OPEN_GALLERY') Alert.alert('Agregar una imagen', '', [{ text: 'Tomar una foto', onPress: () => foto(true).catch(() => dice('No se pudo tomar la foto')) }, { text: 'Escoger de la galería', onPress: () => foto(false).catch(() => dice('No se pudo abrir la galería')) }, { text: 'Cancelar', style: 'cancel' }], { cancelable: true });
      else if (m.type === 'LIB') { if (Object.hasOwn(LIBS, m.name)) pasa('lib', m.name, await (await deAsset(LIBS[m.name])).base64()); else corre('WCLegal.sinLib(' + JSON.stringify(m.name) + ')'); }
      else if (m.type === 'ATRAS' && !m.hubo) BackHandler.exitApp();
    } catch (x) { if (m.type === 'LIB') corre('WCLegal.sinLib(' + JSON.stringify(m.name) + ')'); else if (!/cancel/i.test(String(x && x.message))) dice('No se pudo completar'); }
  };
  // Solo la página de la app se ve adentro; cualquier otro enlace va al navegador
  const puede = r => { if (r.url === 'about:blank' || r.url.split('#')[0] === BASE || r.isTopFrame === false) return true; if (/^(https?|mailto|tel|whatsapp):/i.test(r.url)) Linking.openURL(r.url).catch(() => {}); return false; };
  const revive = () => { listo.current = false; setVuelta(v => v + 1); };

  const cuerpo = error ? <View style={e.medio}><Text style={e.texto}>{error}</Text></View> : !html ? null : (
    <WebView key={vuelta} ref={web} source={{ html, baseUrl: BASE }} originWhitelist={['*']} style={e.web} onMessage={alMensaje} onShouldStartLoadWithRequest={puede}
      javaScriptEnabled domStorageEnabled setSupportMultipleWindows={false} allowsBackForwardNavigationGestures={false} bounces={false} overScrollMode="never" contentInsetAdjustmentBehavior="never" automaticallyAdjustContentInsets={false}
      keyboardDisplayRequiresUserAction={false} textZoom={100} webviewDebuggingEnabled={__DEV__} onContentProcessDidTerminate={revive} onRenderProcessGone={revive} />
  );
  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      {ANDROID ? <SafeAreaView style={e.android}><KeyboardAvoidingView style={e.web} behavior="padding">{cuerpo}</KeyboardAvoidingView></SafeAreaView> : <View style={e.web}>{cuerpo}</View>}
    </SafeAreaProvider>
  );
}
const e = StyleSheet.create({ web: { flex: 1, backgroundColor: '#fff' }, android: { flex: 1, backgroundColor: '#0084ff' }, medio: { flex: 1, justifyContent: 'center', padding: 32 }, texto: { fontSize: 17, textAlign: 'center', color: '#1a1a1a' } });
