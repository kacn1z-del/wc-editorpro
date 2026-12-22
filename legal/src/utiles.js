/* Utilidades legales de Costa Rica: letras, fechas, montos y plazos. */
const Utiles = (() => {
  const U = ['cero','uno','dos','tres','cuatro','cinco','seis','siete','ocho','nueve','diez','once','doce','trece','catorce','quince','dieciséis','diecisiete','dieciocho','diecinueve','veinte','veintiuno','veintidós','veintitrés','veinticuatro','veinticinco','veintiséis','veintisiete','veintiocho','veintinueve'];
  const D = ['','','','treinta','cuarenta','cincuenta','sesenta','setenta','ochenta','noventa'], C = ['','ciento','doscientos','trescientos','cuatrocientos','quinientos','seiscientos','setecientos','ochocientos','novecientos'];
  const apo = s => s.replace(/veintiuno$/, 'veintiún').replace(/uno$/, 'un');
  function letras(n) {
    n = Math.floor(n);
    if (n < 30) return U[n];
    if (n < 100) return D[Math.floor(n / 10)] + (n % 10 ? ' y ' + U[n % 10] : '');
    if (n === 100) return 'cien';
    if (n < 1000) return C[Math.floor(n / 100)] + (n % 100 ? ' ' + letras(n % 100) : '');
    if (n < 1e6) { const m = Math.floor(n / 1000), r = n % 1000; return (m === 1 ? 'mil' : apo(letras(m)) + ' mil') + (r ? ' ' + letras(r) : ''); }
    if (n < 1e12) { const m = Math.floor(n / 1e6), r = n % 1e6; return (m === 1 ? 'un millón' : apo(letras(m)) + ' millones') + (r ? ' ' + letras(r) : ''); }
    throw new Error('Número demasiado grande');
  }
  function numero(s) { // acepta 350000 | 350.000,50 | 350,000.50 | ₡350 000
    s = String(s).replace(/[^\d.,]/g, ''); if (!/\d/.test(s)) return NaN;
    const m = /[.,](\d{1,2})$/.exec(s);
    return m ? +(s.slice(0, m.index).replace(/\D/g, '') || 0) + +('0.' + m[1]) : +s.replace(/\D/g, '');
  }
  const MON = { CRC: { s: '₡', u: 'colón', p: 'colones' }, USD: { s: '$', u: 'dólar', p: 'dólares' } };
  const cent = n => { const c = Math.round(n * 100); return [Math.floor(c / 100), c % 100]; };
  function monto(n, m = 'CRC') { const [e, c] = cent(n); return MON[m].s + String(e).replace(/\B(?=(\d{3})+$)/g, '.') + ',' + String(c).padStart(2, '0'); }
  function montoLetras(n, m = 'CRC') {
    const [e, c] = cent(n);
    return apo(letras(e)) + (e >= 1e6 && e % 1e6 === 0 ? ' de ' : ' ') + (e === 1 ? MON[m].u : MON[m].p) + (m === 'USD' ? (e === 1 ? ' estadounidense' : ' estadounidenses') : '') + (c ? ` con ${apo(letras(c))} ${c === 1 ? (m === 'USD' ? 'centavo' : 'céntimo') : m === 'USD' ? 'centavos' : 'céntimos'}` : ' exactos');
  }
  const MES = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','setiembre','octubre','noviembre','diciembre'], DIA = ['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];
  const fecha = d => `${d.getDate()} de ${MES[d.getMonth()]} de ${d.getFullYear()}`;
  const fechaLetras = d => `${d.getDate() === 1 ? 'primero' : letras(d.getDate())} de ${MES[d.getMonth()]} de ${letras(d.getFullYear())}`;
  const horaLetras = (h, m) => `${h === 1 ? 'la una hora' : h === 0 ? 'las cero horas' : 'las ' + letras(h).replace(/uno$/, 'una') + ' horas'}${m ? ` ${apo(letras(m)).replace(/^un$/, 'un')} minuto${m === 1 ? '' : 's'}` : ''}`;
  const digitos = s => String(s).split('').map(c => /\d/.test(c) ? U[+c] : c === '-' ? 'guion' : c).join(' ').replace(/\s+/g, ' ').trim();
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const deIso = s => { const [a, m, d] = s.split('-').map(Number); return new Date(a, m - 1, d); };
  function pascua(a) { const c = Math.floor(a / 100), g = a % 19, k = Math.floor((c - 17) / 25); let i = (c - Math.floor(c / 4) - Math.floor((c - k) / 3) + 19 * g + 15) % 30; i -= Math.floor(i / 28) * (1 - Math.floor(i / 28) * Math.floor(29 / (i + 1)) * Math.floor((21 - g) / 11)); const j = (a + Math.floor(a / 4) + i + 2 - c + Math.floor(c / 4)) % 7, l = i - j, m = 3 + Math.floor((l + 40) / 44); return new Date(a, m - 1, l + 28 - 31 * Math.floor(m / 4)); }
  function feriados(a) {
    const p = pascua(a), j = new Date(a, p.getMonth(), p.getDate() - 3), v = new Date(a, p.getMonth(), p.getDate() - 2);
    return { [`${a}-01-01`]: 'Año Nuevo', [iso(j)]: 'Jueves Santo', [iso(v)]: 'Viernes Santo', [`${a}-04-11`]: 'Juan Santamaría', [`${a}-05-01`]: 'Día del Trabajo', [`${a}-07-25`]: 'Anexión de Guanacaste', [`${a}-08-02`]: 'Virgen de los Ángeles', [`${a}-08-15`]: 'Día de la Madre', [`${a}-08-31`]: 'Día de la Persona Negra', [`${a}-09-15`]: 'Independencia', [`${a}-12-01`]: 'Abolición del Ejército', [`${a}-12-25`]: 'Navidad' };
  }
  /* El día inicial no se cuenta. extra: [{de,a}] rangos no hábiles (cierres, asuetos). */
  function plazo(inicio, n, tipo, extra = []) {
    const d = new Date(inicio), saltos = [], inhabil = x => { const k = iso(x), w = x.getDay(); if (w === 0 || w === 6) return DIA[w]; const f = feriados(x.getFullYear())[k]; if (f) return f; return extra.some(r => k >= r.de && k <= (r.a || r.de)) ? 'día no hábil agregado' : ''; };
    if (tipo === 'habiles') { for (let c = 0; c < n;) { d.setDate(d.getDate() + 1); const q = inhabil(d); if (!q) c++; else if (!/domingo|sábado/.test(q)) saltos.push([new Date(d), q]); } return { fin: d, saltos }; }
    if (tipo === 'meses') { const dia = d.getDate(); d.setDate(1); d.setMonth(d.getMonth() + n); d.setDate(Math.min(dia, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate())); }
    else d.setDate(d.getDate() + n);
    const natural = new Date(d); let q; while ((q = inhabil(d))) { saltos.push([new Date(d), q]); d.setDate(d.getDate() + 1); }
    return { fin: d, natural, saltos };
  }
  return { letras, numero, monto, montoLetras, fecha, fechaLetras, horaLetras, digitos, plazo, feriados, iso, deIso, DIA };
})();
