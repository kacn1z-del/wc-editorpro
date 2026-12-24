/* ---------- mudanza a la dirección nueva ----------
   Lo guardado queda ligado a la dirección de la página. La vieja (GitHub) abre la nueva con #mudanza y le pasa todo de ventana a ventana, dentro del
   mismo aparato: no sube nada. Cada lado comprueba que el otro sea quien dice ser. La unión con Matriz solo existe en la vieja. */
const VIEJA_M = 'https://kacn1z-del.github.io', NUEVA_M = 'https://legal.kenychinchilla.com', enVieja = () => !APP && !nativo() && location.origin === VIEJA_M, TROZO_M = 500000;
async function mudate() {
  cierraInicio(); const libros = hayMx() ? (await librosMx().catch(() => [])).length : 0, c = panel('WC Legal tiene dirección nueva', `<p>Ahora está en <b>legal.kenychinchilla.com</b>. Este botón la abre y le pasa tus documentos, casos y todo lo demás, sin salir de este aparato.</p>${libros ? '<div class="res"><b>Usás Matriz Contable en este navegador.</b> Pasar tablas y abrir tus libros desde WC Legal todavía funciona solo en esta dirección. Podés tener las dos.</div>' : ''}<button class="ppal" data-v="ir" style="margin-top:12px">Abrir y pasar mis documentos</button><button class="sec" data-v="re" style="margin-top:8px">Prefiero un respaldo en archivo</button><p class="nota" style="margin-top:12px">Lo de aquí no se borra. Después de pasarte, seguí trabajando solo en la nueva: los cambios de una no llegan a la otra.</p>`);
  c.querySelector('[data-v=re]').onclick = () => { cerrar(); A.respaldo(); };
  c.querySelector('[data-v=ir]').onclick = () => {
    const w = window.open(NUEVA_M + '/#mudanza', '_blank'); if (!w) return avisa('El navegador no dejó abrir la página nueva. Usá el respaldo en archivo.'); const p = panel('Pasando tus documentos', '<p class="res" role="status" id="mud">Esperando a la página nueva…</p>'), dice = t => { const e = $('#mud'); if (e) e.innerHTML = t; }; let va = false;
    const t = setTimeout(() => { if (!va) { quita(); dice('La página nueva no respondió. Puede ser porque esta se abrió desde el ícono de la pantalla de inicio. Hacé un <b>respaldo en archivo</b> y restauralo allá.'); } }, 60000), quita = () => { removeEventListener('message', oye); clearTimeout(t); };
    const oye = async e => { if (e.origin !== NUEVA_M || e.source !== w || !e.data) return; if (e.data.wcm === 'listo' && !va) { va = true; try { const s = await todoResp(), n = Math.max(1, Math.ceil(s.length / TROZO_M)); for (let i = 0; i < n; i++) { w.postMessage({ wcm: 'parte', i, n, d: s.slice(i * TROZO_M, (i + 1) * TROZO_M) }, NUEVA_M); if (i % 8 === 7) await new Promise(r => setTimeout(r, 0)); } dice('Enviados. Confirmá en la página nueva.'); } catch (x) { quita(); dice('No se pudo: ' + esc(x.message)); } } else if (e.data.wcm === 'hecho') { quita(); gusto.mudo = 1; conf(); dice('<b>✓ Listo.</b> Tus documentos ya están en la dirección nueva. Guardala en tus favoritos y seguí trabajando allá.'); } }; addEventListener('message', oye);
  };
}
/* Lado nuevo: recibe solo de la dirección vieja, y solo si se abrió para eso */
function llegaM() {
  if (location.hash !== '#mudanza') return false; history.replaceState(null, '', location.pathname); const v = window.opener; if (!v || location.origin !== NUEVA_M) return false; const P = []; let k = 0; cierraInicio(); panel('Bienvenida a la dirección nueva', '<p class="res" role="status">Recibiendo tus documentos…</p>');
  const oye = async e => { if (e.origin !== VIEJA_M || e.source !== v || !e.data || e.data.wcm !== 'parte') return; const { i, n, d } = e.data; if (!(n > 0 && n < 4000 && i >= 0 && i < n) || typeof d !== 'string' || P[i] !== undefined) return; P[i] = d; if (++k < n) return; removeEventListener('message', oye); try { await traeResp(P.join('')); v.postMessage({ wcm: 'hecho' }, e.origin); } catch (x) { avisa('No se pudieron traer: ' + x.message); } };
  addEventListener('message', oye); v.postMessage({ wcm: 'listo' }, VIEJA_M); return true;
}
Object.assign(A, { mudate });
