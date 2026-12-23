/* Word (.docx) de lectura y escritura, sin conexión. Conserva control de cambios y comentarios. */
const Docx = (() => {
  const W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main', R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
  const e = s => Modelo.esc(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '');
  const CAB = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
  const NS = `xmlns:w="${W}" xmlns:r="${R}" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office"`;
  const PAPEL = { carta: [8.5, 11], oficio: [8.5, 13], legal: [8.5, 14], a4: [8.27, 11.69] };
  const medidas = a => { const p = PAPEL[a.papel] || PAPEL.carta; return a.horiz ? [p[1], p[0]] : p; };
  /* Márgenes en pulgadas: arriba, derecha, abajo, izquierda */
  const margenes = a => Array.isArray(a.mar) && a.mar.length === 4 ? a.mar : Array(4).fill(a.margen ?? 1);
  const EST0 = { h1: { tam: 16, align: 'center', b: true, an: 12, de: 6 }, h2: { tam: 13, align: '', b: true, an: 12, de: 6 }, h3: { tam: 12, align: '', b: true, an: 12, de: 6 } }, estilo = (a, k) => (a.est && a.est[k]) || EST0[k];
  const EST = { h1: 'Heading1', h2: 'Heading2', h3: 'Heading3', cita: 'Quote' }, AL = { left: 'left', center: 'center', right: 'right', justify: 'both' };

  const LADOS = { caja: ['top', 'left', 'bottom', 'right'], izq: ['left'], sup: ['top'], inf: ['bottom'], aye: ['top', 'bottom'] };

  async function escribir(bloques, op) {
    const z = new JSZip(), autor = e(op.autor || 'Autor'), fecha = new Date().toISOString().slice(0, 19) + 'Z';
    let id = 100; const nums = new Map(), medios = [], enl = [], notas = [], finales = [], cms = new Map(), vistos = new Set();
    { let k = 0; (op.comentarios || []).forEach(c => cms.set(c.id, { ...c, n: k++, r: (Array.isArray(c.r) ? c.r : []).filter(q => q && typeof q.texto === 'string').map(q => ({ ...q, n: k++ })) })); }
    const tc = () => `w:id="${id++}" w:author="${autor}" w:date="${fecha}"`;
    const ultimo = {}; const cuenta = bs => bs.forEach(b => b.t === 'p' ? b.runs.forEach(r => { if (r.cm) ultimo[r.cm] = r; }) : b.filas.forEach(f => f.forEach(c => cuenta(c.bloques)))); cuenta(bloques);
    const rpr = r => { // orden exigido por el esquema
      const p = (r.fuente ? `<w:rFonts w:ascii="${e(r.fuente)}" w:hAnsi="${e(r.fuente)}" w:cs="${e(r.fuente)}"/>` : '') + (r.b ? '<w:b/>' : '') + (r.i ? '<w:i/>' : '') + (r.cap ? `<w:${r.cap === 'may' ? 'caps' : 'smallCaps'}/>` : '') + (r.s ? '<w:strike/>' : '') + (r.color ? `<w:color w:val="${r.color}"/>` : '') + (r.tam ? `<w:sz w:val="${Math.round(r.tam * 2)}"/>` : '') + (r.u ? '<w:u w:val="single"/>' : '') + (r.fondo ? `<w:shd w:val="clear" w:color="auto" w:fill="${r.fondo}"/>` : '') + (r.va ? `<w:vertAlign w:val="${r.va === 'sup' ? 'superscript' : 'subscript'}"/>` : '');
      const v = r.fm && !r.tc && op.cambios ? `<w:rPrChange ${tc()}>${rpr(JSON.parse(r.fm)) || '<w:rPr/>'}</w:rPrChange>` : '';
      return p || v ? `<w:rPr>${p}${v}</w:rPr>` : '';
    };
    const run = r => {
      let h;
      if (r.nota) { const l = r.fin ? finales : notas; l.push(r.nota); h = `<w:r><w:rPr><w:vertAlign w:val="superscript"/></w:rPr><w:${r.fin ? 'end' : 'foot'}noteReference w:id="${l.length}"/></w:r>`; }
      else if (r.mk) return `<w:bookmarkStart w:id="${id}" w:name="${e(r.mk)}"/><w:bookmarkEnd w:id="${id++}"/>`;
      else if (r.img) {
        const m = /^data:image\/(png|jpe?g|gif);base64,(.+)$/.exec(r.img); if (!m) return '';
        const n = medios.length + 1, ext = m[1] === 'jpg' ? 'jpeg' : m[1]; medios.push({ n, ext }); z.file(`word/media/img${n}.${ext}`, m[2], { base64: true });
        const k = Math.min(1, 600 / r.w), x = Math.round(r.w * k * 9525), y = Math.round(r.h * k * 9525);
        const gra = `<a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="${n}" name="img${n}"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="rImg${n}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${x}" cy="${y}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic>`; h = r.fl ? `<w:r><w:drawing><wp:anchor distT="0" distB="57150" distL="${r.fl === 'r' ? 133350 : 0}" distR="${r.fl === 'r' ? 0 : 133350}" simplePos="0" relativeHeight="${251658240 + n}" behindDoc="0" locked="0" layoutInCell="1" allowOverlap="0"><wp:simplePos x="0" y="0"/><wp:positionH relativeFrom="column"><wp:align>${r.fl === 'r' ? 'right' : 'left'}</wp:align></wp:positionH><wp:positionV relativeFrom="paragraph"><wp:posOffset>0</wp:posOffset></wp:positionV><wp:extent cx="${x}" cy="${y}"/><wp:effectExtent l="0" t="0" r="0" b="0"/><wp:wrapSquare wrapText="bothSides"/><wp:docPr id="${n}" name="Imagen ${n}"/><wp:cNvGraphicFramePr/>${gra}</wp:anchor></w:drawing></w:r>` : `<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${x}" cy="${y}"/><wp:docPr id="${n}" name="Imagen ${n}"/>${gra}</wp:inline></w:drawing></w:r>`;
      } else {
        const T = r.tc === 'del' ? 'delText' : 't';
        const P = rpr(r), cam = (c, x) => `<w:r>${P}<w:fldChar w:fldCharType="begin"/></w:r><w:r>${P}<w:instrText xml:space="preserve"> ${e(c)} </w:instrText></w:r><w:r>${P}<w:fldChar w:fldCharType="separate"/></w:r><w:r>${P}<w:${T}>${e(x)}</w:${T}></w:r><w:r>${P}<w:fldChar w:fldCharType="end"/></w:r>`, cp = r.cp && /^(.*?)(\d+)$/.exec(r.x);
        if (cp) { const [n, i] = r.cp.split(':'), q = id++; h = `<w:bookmarkStart w:id="${q}" w:name="${e(i)}"/><w:r>${P}<w:${T} xml:space="preserve">${e(cp[1])}</w:${T}></w:r>${cam(`SEQ ${n} \\* ARABIC`, cp[2])}<w:bookmarkEnd w:id="${q}"/>`; }
        else if (r.rf) h = cam(`${/\|p$/.test(r.rf) ? 'PAGEREF' : 'REF'} ${r.rf.replace(/\|p$/, '')} \\h`, r.x);
        else h = `<w:r>${rpr(r.link ? { ...r, u: true, color: r.color || '0563c1' } : r)}${r.x.split('\n').map(l => l.split('\t').map(x => x ? `<w:${T} xml:space="preserve">${e(x)}</w:${T}>` : '').join('<w:tab/>')).join('<w:br/>')}</w:r>`;
      }
      if (r.fo) { const q = id++; h = `<w:bookmarkStart w:id="${q}" w:name="wcsuma_${r.fo}_${q}"/>${h}<w:bookmarkEnd w:id="${q}"/>`; } /* el número va fijo: una fórmula de Word no entiende ₡ y podría imprimir 0 */
      if (r.tc) h = `<w:${r.tc} ${tc()}>${h}</w:${r.tc}>`;
      if (r.link && r.link[0] === '#') h = `<w:hyperlink w:anchor="${e(r.link.slice(1))}" w:history="1">${h}</w:hyperlink>`;
      else if (r.link) { enl.push(r.link); h = `<w:hyperlink r:id="rL${enl.length}">${h}</w:hyperlink>`; }
      const c = r.cm && cms.get(r.cm);
      if (c) { if (!vistos.has(r.cm)) { vistos.add(r.cm); h = [c, ...c.r].map(q => `<w:commentRangeStart w:id="${q.n}"/>`).join('') + h; } if (ultimo[r.cm] === r) h += [c, ...c.r].map(q => `<w:commentRangeEnd w:id="${q.n}"/><w:r><w:commentReference w:id="${q.n}"/></w:r>`).join(''); }
      return h;
    };
    const fmtP = b => {
      let p = EST[b.estilo] ? `<w:pStyle w:val="${EST[b.estilo]}"/>` : '';
      if (b.sig) p += '<w:keepNext/>'; if (b.jun) p += '<w:keepLines/>'; if (b.salto) p += '<w:pageBreakBefore/>';
      if (b.lista) { const k = b.lista.tipo + b.lista.id, l = Math.min(b.lista.nivel, 8); if (!nums.has(k)) nums.set(k, { n: nums.size + 1, ol: b.lista.tipo === 'ol', f: {}, i: {} }); const q = nums.get(k); if (!(l in q.f)) { q.f[l] = b.lista.f || ''; q.i[l] = b.lista.ini || 1; } p += `<w:numPr><w:ilvl w:val="${Math.min(b.lista.nivel, 8)}"/><w:numId w:val="${nums.get(k).n}"/></w:numPr>`; }
      if (b.linea) p += '<w:pBdr><w:bottom w:val="single" w:sz="6" w:space="1" w:color="808080"/></w:pBdr>';
      if (b.marco) p += `<w:pBdr>${['top', 'left', 'bottom', 'right'].filter(k => LADOS[b.marco].includes(k)).map(k => `<w:${k} w:val="single" w:sz="${b.marco === 'izq' ? 18 : 6}" w:space="${k === 'top' || k === 'bottom' ? 3 : 6}" w:color="${b.marco === 'izq' ? '1F3A5F' : '808080'}"/>`).join('')}</w:pBdr>`; if (b.fondo) p += `<w:shd w:val="clear" w:color="auto" w:fill="${b.fondo}"/>`; if (b.tabs) p += `<w:tabs>${b.tabs.split(',').map(t => { const m = /^([\d.]+)(.)(.?)$/.exec(t); return `<w:tab w:val="${{ l: 'left', c: 'center', r: 'right', d: 'decimal' }[m[2]]}"${m[3] ? ` w:leader="${{ '.': 'dot', _: 'underscore', '-': 'hyphen' }[m[3]]}"` : ''} w:pos="${Math.round(m[1] * 20)}"/>`; }).join('')}</w:tabs>`;
      if (b.an != null || b.de != null || b.il) p += '<w:spacing' + (b.an != null ? ` w:before="${Math.round(b.an * 20)}"` : '') + (b.de != null ? ` w:after="${Math.round(b.de * 20)}"` : '') + (b.il ? ` w:line="${Math.round(b.il * 240)}" w:lineRule="auto"` : '') + '/>';
      if (b.sangria || b.prim) p += '<w:ind' + (b.sangria ? ` w:left="${Math.round(b.sangria * 720) + (b.lista ? 720 : 0)}"` : '') + (b.prim ? ` w:${b.prim > 0 ? 'firstLine' : 'hanging'}="${Math.round(Math.abs(b.prim) * 20)}"` : '') + '/>';
      if (AL[b.align]) p += `<w:jc w:val="${AL[b.align]}"/>`;
      return p;
    };
    const parr = b => {
      if (b.indice) {
        const l = op.indice || [], fc = t => `<w:r><w:fldChar w:fldCharType="${t}"/></w:r>`, ini = fc('begin') + '<w:r><w:instrText xml:space="preserve"> TOC \\o "1-3" \\h \\z \\u </w:instrText></w:r>' + fc('separate');
        if (!l.length) return `<w:p><w:pPr><w:pStyle w:val="TOC1"/></w:pPr>${ini}${fc('end')}</w:p>`;
        return l.map((x, i) => `<w:p><w:pPr><w:pStyle w:val="TOC${x.n}"/><w:tabs><w:tab w:val="right" w:leader="dot" w:pos="${pw - mi - mD}"/></w:tabs></w:pPr>${i ? '' : ini}<w:r><w:t xml:space="preserve">${e(x.t)}</w:t></w:r>${x.p ? `<w:r><w:tab/></w:r><w:r><w:t>${x.p}</w:t></w:r>` : ''}${i === l.length - 1 ? fc('end') : ''}</w:p>`).join('');
      }
      let p = fmtP(b);
      if (b.tc) p += `<w:rPr><w:${b.tc} ${tc()}/></w:rPr>`; if (b.sect) p += b.sect; if (b.pm && !b.tc && op.cambios) p += `<w:pPrChange ${tc()}><w:pPr>${fmtP(Modelo.ponP(b, b.pm))}</w:pPr></w:pPrChange>`;
      return `<w:p>${p ? `<w:pPr>${p}</w:pPr>` : ''}${b.runs.map(run).join('')}</w:p>`;
    };
    const [pw, ph] = medidas(op).map(x => Math.round(x * 1440)), [mA, mD, mB, mi] = margenes(op).map(x => Math.round(x * 1440));
    const cuerpo = (bs, ancho) => bs.map(b => {
      if (b.t === 'p') return parr(b);
      const RJ = Modelo.rejilla(b.filas), cols = Math.max(1, RJ.n), baja = [], nCab = b.cab ? Math.max(1, ...(b.filas[0] || []).map(c => c.rs || 1)) : 0, sum = b.cols && b.cols.length === cols ? b.cols.reduce((x, y) => x + y, 0) : 0, an = Array.from({ length: cols }, (_, i) => Math.floor(sum ? ancho * b.cols[i] / sum : ancho / cols));
      const bd = ['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map(x => `<w:${x} w:val="${b.borde ? 'single' : 'nil'}" w:sz="4" w:space="0" w:color="808080"/>`).join('');
      return `<w:tbl><w:tblPr><w:tblW w:w="${an.reduce((x, y) => x + y, 0)}" w:type="dxa"/><w:tblBorders>${bd}</w:tblBorders>${sum ? '<w:tblLayout w:type="fixed"/>' : ''}</w:tblPr><w:tblGrid>${an.map(w => `<w:gridCol w:w="${w}"/>`).join('')}</w:tblGrid>` + b.filas.map((f, y) => {
        const ancho = (de, n) => an.slice(de, de + n).reduce((x, y) => x + y, 0), sigue = j => { let h = ''; while (baja[j] && baja[j].n > 0) { const q = baja[j]; q.n--; h += `<w:tc><w:tcPr><w:tcW w:w="${ancho(j, q.cs)}" w:type="dxa"/>${q.cs > 1 ? `<w:gridSpan w:val="${q.cs}"/>` : ''}<w:vMerge/>${q.fondo ? `<w:shd w:val="clear" w:color="auto" w:fill="${q.fondo}"/>` : ''}</w:tcPr><w:p/></w:tc>`; j += q.cs; } return h; };
        let h = `<w:tr><w:trPr><w:cantSplit/>${y < nCab ? '<w:tblHeader/>' : ''}${b.tc ? `<w:${b.tc} ${tc()}/>` : ''}</w:trPr>`, fin = 0; const nuevas = [];
        f.forEach((c, i) => { const de = RJ.pos[y][i], cs = c.cs || 1, w = ancho(de, cs); if (de > fin) h += sigue(fin); fin = de + cs; if (c.rs > 1) nuevas.push([de, { n: c.rs - 1, cs, fondo: c.fondo }]); const q = c.bloques.map(x => b.tc && x.t === 'p' ? { ...x, runs: x.runs.map(r => ({ ...r, tc: b.tc })) } : x), u = q[q.length - 1]; if (c.fo && q[0] && q[0].t === 'p') { const k = q[0].runs.findIndex(r => r.x && r.x.trim()); if (k >= 0) q[0] = { ...q[0], runs: q[0].runs.map((r, i) => i === k ? { ...r, fo: c.fo } : r) }; } h += `<w:tc><w:tcPr><w:tcW w:w="${w}" w:type="dxa"/>${cs > 1 ? `<w:gridSpan w:val="${cs}"/>` : ''}${c.rs > 1 ? '<w:vMerge w:val="restart"/>' : ''}${c.fondo ? `<w:shd w:val="clear" w:color="auto" w:fill="${c.fondo}"/>` : ''}${c.va ? `<w:vAlign w:val="${c.va === 'middle' ? 'center' : 'bottom'}"/>` : ''}</w:tcPr>${cuerpo(q, w)}${!u || u.t !== 'p' ? '<w:p/>' : ''}</w:tc>`; });
        h += sigue(fin); nuevas.forEach(([j, q]) => baja[j] = q); return h + '</w:tr>';
      }).join('') + '</w:tbl>';
    }).join('');
    // Word une dos tablas contiguas: se separan con un párrafo
    /* Cada cambio de número de columnas es una sección continua: sus datos van en el último párrafo de la sección */
    const memb = !!(op.logo || op.el || op.eb || op.ea && op.ea !== 'c' || /\n/.test(op.encabezado || '')), hc = !!(op.encabezado || op.marca || op.logo || op.el), hp = !!(op.pie || op.numerar), acost = o => o ? o === 'h' : !!op.horiz, sectP = (nc, prim, cont, o) => { const gi = acost(o) !== !!op.horiz; return `<w:sectPr>${hc ? '<w:headerReference w:type="default" r:id="rH"/>' : ''}${hp ? '<w:footerReference w:type="default" r:id="rF"/>' : ''}${cont ? '<w:type w:val="continuous"/>' : ''}<w:pgSz w:w="${gi ? ph : pw}" w:h="${gi ? pw : ph}"${acost(o) ? ' w:orient="landscape"' : ''}/><w:pgMar w:top="${mA}" w:right="${mD}" w:bottom="${mB}" w:left="${mi}" w:header="${memb ? Math.min(570, Math.round(mA / 2)) : Math.min(708, Math.round(mA / 2))}" w:footer="${Math.min(708, Math.round(mB / 2))}" w:gutter="0"/>${op.borde ? `<w:pgBorders w:offsetFrom="page">${['top', 'left', 'bottom', 'right'].map(k => `<w:${k} w:val="${op.borde === 'thick' ? 'single' : e(op.borde)}" w:sz="${op.borde === 'thick' ? 24 : 6}" w:space="24" w:color="${e(op.bcol || '1f3a5f')}"/>`).join('')}</w:pgBorders>` : ''}${op.renglones ? '<w:lnNumType w:countBy="1" w:restart="newPage"/>' : ''}${op.n1 > 1 && prim ? `<w:pgNumType w:start="${op.n1}"/>` : ''}${nc ? `<w:cols w:num="${nc}" w:space="480"/>` : ''}${op.sinPrim && prim ? '<w:titlePg/>' : ''}</w:sectPr>`; };
    const segs = []; for (const b of bloques) { const u = segs[segs.length - 1]; if (!u || u.nc !== (b.nc || 0) || acost(u.or) !== acost(b.or)) segs.push({ nc: b.nc || 0, or: b.or, l: [b] }); else u.l.push(b); } if (!segs.length) segs.push({ nc: 0, l: [] });
    segs.slice(0, -1).forEach((s, i) => { const x = sectP(s.nc, !i, i > 0 && acost(segs[i - 1].or) === acost(s.or), s.or), u = s.l[s.l.length - 1]; if (u.t === 'p' && !u.indice) s.l[s.l.length - 1] = { ...u, sect: x }; else s.l.push({ t: 'p', estilo: 'normal', align: '', sangria: 0, runs: [], an: 0, de: 0, il: .5, sect: x }); });
    let doc = segs.map(s => { const W = (acost(s.or) !== !!op.horiz ? ph : pw) - mi - mD; return cuerpo(s.l, s.nc ? Math.floor((W - 480 * (s.nc - 1)) / s.nc) : W); }).join('').replace(/<\/w:tbl>(?=<w:tbl>)/g, '</w:tbl><w:p/>'); if (/<\/w:tbl>$/.test(doc)) doc += '<w:p/>';
    const campo = c => `<w:r><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:instrText xml:space="preserve"> ${c} </w:instrText></w:r><w:r><w:fldChar w:fldCharType="separate"/></w:r><w:r><w:t>1</w:t></w:r><w:r><w:fldChar w:fldCharType="end"/></w:r>`;
    const JC = { l: 'left', c: 'center', r: 'right' }, lin = s => String(s || '').split('\n').map(x => x.trim()).filter(Boolean).slice(0, 6), pr = (al, dentro, raya, z = 18, b = false) => `<w:p><w:pPr>${raya ? '<w:pBdr><w:bottom w:val="single" w:sz="8" w:space="4" w:color="1F3A5F"/></w:pBdr>' : ''}<w:spacing w:before="0" w:after="0" w:line="240" w:lineRule="auto"/><w:jc w:val="${JC[al]}"/><w:rPr><w:sz w:val="${z}"/></w:rPr></w:pPr>${dentro.replace(/<w:r>/g, `<w:r><w:rPr>${b ? '<w:b/>' : ''}<w:color w:val="${b ? '1F3A5F' : '4B5563'}"/><w:sz w:val="${z}"/></w:rPr>`)}</w:p>`, te = s => `<w:r><w:t xml:space="preserve">${e(s)}</w:t></w:r>`;
    const np = op.np || (op.n1 > 1 ? 'p' : ''), pie = lin(op.pie).map(x => pr(op.pa || 'c', te(x))).join('') + (op.numerar ? pr(op.na || 'r', np === 'n' ? campo('PAGE') : np === 'g' ? te('– ') + campo('PAGE') + te(' –') : np === 'p' ? te('Página ') + campo('PAGE') : te('Página ') + campo('PAGE') + te(' de ') + campo('NUMPAGES')) : '');
    const mLogo = /^data:image\/(png|jpeg);base64,(.+)$/.exec(op.logo || ''), membrete = () => {
      const L = lin(op.encabezado), raya = !!op.el, h = op.lh || 60, w = Math.round(h * (op.lr || 1)), T = r => L.map((x, i) => pr(op.ea || 'c', te(x), r && i === L.length - 1, op.eb && !i ? 24 : 18, !!op.eb && !i)).join(''); if (!mLogo) return L.length ? T(raya) : raya ? pr('c', '', true) : '';
      z.file(`word/media/logo.${mLogo[1]}`, mLogo[2], { base64: true }); z.file('word/_rels/header1.xml.rels', `${CAB}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rLogo" Type="${R}/image" Target="media/logo.${mLogo[1]}"/></Relationships>`); const cx = Math.round(w * 9525), cy = Math.round(h * 9525), im = `<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${cx}" cy="${cy}"/><wp:docPr id="9001" name="Logo"/><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="9001" name="logo"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="rLogo"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>`, lp = op.lp || 'l';
      if (lp === 'c' || !L.length) return pr(lp, im, raya && !L.length) + T(raya); const an = pw - mi - mD, wl = Math.min(Math.round(an / 2), w * 15 + 210), cel = (q, x) => `<w:tc><w:tcPr><w:tcW w:w="${q}" w:type="dxa"/><w:vAlign w:val="center"/></w:tcPr>${x}</w:tc>`, A = cel(wl, pr(lp, im)), B = cel(an - wl, T(false)), g = lp === 'l' ? [wl, an - wl] : [an - wl, wl];
      return `<w:tbl><w:tblPr><w:tblW w:w="${an}" w:type="dxa"/><w:tblLayout w:type="fixed"/><w:tblCellMar><w:left w:w="0" w:type="dxa"/><w:right w:w="0" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>${g.map(q => `<w:gridCol w:w="${q}"/>`).join('')}</w:tblGrid><w:tr>${lp === 'l' ? A + B : B + A}</w:tr></w:tbl>${pr('c', '', raya, 4)}`;
    };
    // Marca de agua: texto girado detrás del contenido, igual a la que crea Word
    const agua = t => { const an = Math.min(460, Math.max(200, t.length * 44)), al = Math.round(an / Math.max(3, t.length) * 1.7); return `<w:p><w:r><w:pict><v:shapetype id="_x0000_t136" coordsize="21600,21600" o:spt="136" adj="10800" path="m@7,l@8,m@5,21600l@6,21600e"><v:formulas><v:f eqn="sum #0 0 10800"/><v:f eqn="prod #0 2 1"/><v:f eqn="sum 21600 0 @1"/><v:f eqn="sum 0 0 @2"/><v:f eqn="sum 21600 0 @3"/><v:f eqn="if @0 @3 0"/><v:f eqn="if @0 21600 @1"/><v:f eqn="if @0 0 @2"/><v:f eqn="if @0 @4 21600"/></v:formulas><v:path textpathok="t" o:connecttype="rect"/><v:textpath on="t" fitshape="t"/></v:shapetype><v:shape id="PowerPlusWaterMarkObject1" o:spid="_x0000_s2049" type="#_x0000_t136" style="position:absolute;margin-left:0;margin-top:0;width:${an}pt;height:${al}pt;rotation:315;z-index:-251658752;mso-position-horizontal:center;mso-position-horizontal-relative:margin;mso-position-vertical:center;mso-position-vertical-relative:margin" o:allowincell="f" fillcolor="silver" stroked="f"><v:fill opacity=".5"/><v:textpath style="font-family:&quot;Arial&quot;;font-size:1pt" string="${e(t)}"/></v:shape></w:pict></w:r></w:p>`; }, cabeza = (op.marca ? agua(op.marca) : '') + membrete();
    if (cabeza) z.file('word/header1.xml', `${CAB}<w:hdr ${NS}>${cabeza}</w:hdr>`);
    for (const [l, k] of [[notas, 'foot'], [finales, 'end']]) if (l.length) { const S = '<w:pPr><w:spacing w:after="0" w:line="240" w:lineRule="auto"/></w:pPr>', sep = (i, t) => `<w:${k}note w:type="${t}" w:id="${i}"><w:p>${S}<w:r><w:${t}/></w:r></w:p></w:${k}note>`; z.file(`word/${k}notes.xml`, `${CAB}<w:${k}notes ${NS}>${sep(-1, 'separator')}${sep(0, 'continuationSeparator')}${l.map((t, i) => `<w:${k}note w:id="${i + 1}"><w:p>${S}<w:r><w:rPr><w:sz w:val="20"/><w:vertAlign w:val="superscript"/></w:rPr><w:${k}noteRef/></w:r><w:r><w:rPr><w:sz w:val="20"/></w:rPr>${(' ' + t).split('\n').map(x => `<w:t xml:space="preserve">${e(x)}</w:t>`).join('<w:br/>')}</w:r></w:p></w:${k}note>`).join('')}</w:${k}notes>`); }
    if (pie) z.file('word/footer1.xml', `${CAB}<w:ftr ${NS}>${pie}</w:ftr>`);
    z.file('word/document.xml', `${CAB}<w:document ${NS}>${op.fondo ? `<w:background w:color="${e(op.fondo)}"/>` : ''}<w:body>${doc}${sectP(segs[segs.length - 1].nc, segs.length < 2, segs.length > 1 && acost(segs[segs.length - 2].or) === acost(segs[segs.length - 1].or), segs[segs.length - 1].or)}</w:body></w:document>`);
    const usados = [...cms.values()].filter(c => vistos.has(c.id));
    const pid = n => (0x10000001 + n * 7919).toString(16).toUpperCase().padStart(8, '0'), todosC = usados.flatMap(c => [c, ...c.r]), W14 = 'xmlns:mc="http://schemas.openxmlformats.org/markup-compatibility/2006" xmlns:w14="http://schemas.microsoft.com/office/word/2010/wordml" xmlns:w15="http://schemas.microsoft.com/office/word/2012/wordml" mc:Ignorable="w14 w15"';
    if (usados.length) { z.file('word/comments.xml', `${CAB}<w:comments ${NS} ${W14}>${todosC.map(c => `<w:comment w:id="${c.n}" w:author="${e(c.autor || 'Autor')}" w:date="${(c.fecha || fecha).slice(0, 19)}Z" w:initials="${e((c.autor || 'A')[0])}">${String(c.texto).split('\n').map((x, i, l) => `<w:p${i === l.length - 1 ? ` w14:paraId="${pid(c.n)}"` : ''}><w:r><w:t xml:space="preserve">${e(x)}</w:t></w:r></w:p>`).join('')}</w:comment>`).join('')}</w:comments>`);
      z.file('word/commentsExtended.xml', `${CAB}<w15:commentsEx ${W14}>${usados.map(c => [`<w15:commentEx w15:paraId="${pid(c.n)}" w15:done="${c.ok ? 1 : 0}"/>`, ...c.r.map(q => `<w15:commentEx w15:paraId="${pid(q.n)}" w15:paraIdParent="${pid(c.n)}" w15:done="${c.ok ? 1 : 0}"/>`)].join('')).join('')}</w15:commentsEx>`); }
    const FMT = { '': ['decimal', 'lowerLetter', 'lowerRoman'], '1p': 'decimal', a: 'lowerLetter', ap: 'lowerLetter', A: 'upperLetter', i: 'lowerRoman', I: 'upperRoman', m: 'decimal' };
    const lvl = (q, i) => { const f = q.f[i] || (q.f[0] === 'm' ? 'm' : ''), F = f ? FMT[f] : FMT[''][i % 3], t = f === 'm' ? Array.from({ length: i + 1 }, (_, x) => '%' + (x + 1)).join('.') + '.' : '%' + (i + 1) + (/p$/.test(f) ? ')' : '.'); return `<w:lvl w:ilvl="${i}"><w:start w:val="${q.i[i] || 1}"/><w:numFmt w:val="${q.ol ? F : 'bullet'}"/><w:lvlText w:val="${q.ol ? t : Modelo.VIN[q.f[i]] || '•'}"/><w:lvlJc w:val="left"/><w:pPr><w:ind w:left="${720 * (i + 1)}" w:hanging="${f === 'm' && i ? 560 : 360}"/></w:pPr></w:lvl>`; };
    z.file('word/numbering.xml', `${CAB}<w:numbering ${NS}>${[...nums.values()].map(q => `<w:abstractNum w:abstractNumId="${q.n}"><w:multiLevelType w:val="multilevel"/>${Array.from({ length: 9 }, (_, i) => lvl(q, i)).join('')}</w:abstractNum>`).join('')}${[...nums.values()].map(q => `<w:num w:numId="${q.n}"><w:abstractNumId w:val="${q.n}"/></w:num>`).join('')}</w:numbering>`);
    const F = e(op.fuente || 'Times New Roman'), hs = n => { const o = estilo(op, 'h' + n), f = o.fuente && e(o.fuente); return `<w:style w:type="paragraph" w:styleId="Heading${n}"><w:name w:val="heading ${n}"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:spacing w:before="${Math.round(o.an * 20)}" w:after="${Math.round(o.de * 20)}"/>${AL[o.align] ? `<w:jc w:val="${AL[o.align]}"/>` : ''}<w:outlineLvl w:val="${n - 1}"/></w:pPr><w:rPr>${f ? `<w:rFonts w:ascii="${f}" w:hAnsi="${f}" w:cs="${f}"/>` : ''}${o.b ? '<w:b/>' : ''}${o.i ? '<w:i/>' : ''}${o.may ? '<w:caps/>' : ''}${o.color ? `<w:color w:val="${e(o.color)}"/>` : ''}<w:sz w:val="${Math.round(o.tam * 2)}"/></w:rPr></w:style>`; };
    z.file('word/styles.xml', `${CAB}<w:styles ${NS}><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="${F}" w:hAnsi="${F}" w:cs="${F}" w:eastAsia="${F}"/><w:sz w:val="${(op.tam || 12) * 2}"/><w:lang w:val="es-CR"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="160" w:line="${Math.round((op.interlineado || 1.5) * 240)}" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style>${hs(1)}${hs(2)}${hs(3)}<w:style w:type="paragraph" w:styleId="Quote"><w:name w:val="Quote"/><w:basedOn w:val="Normal"/><w:qFormat/><w:pPr><w:ind w:left="720" w:right="720"/></w:pPr><w:rPr><w:i/></w:rPr></w:style>${[1, 2, 3].map(n => `<w:style w:type="paragraph" w:styleId="TOC${n}"><w:name w:val="toc ${n}"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:pPr><w:spacing w:after="60"/><w:ind w:left="${(n - 1) * 240}"/></w:pPr></w:style>`).join('')}</w:styles>`);
    const CT = 'application/vnd.openxmlformats-officedocument.wordprocessingml.', partes = [['document', 'document.main'], ['styles', 'styles'], ['numbering', 'numbering']]; if (op.fondo) { partes.push(['settings', 'settings']); z.file('word/settings.xml', `${CAB}<w:settings ${NS}><w:displayBackgroundShape/><w:compat><w:compatSetting w:name="compatibilityMode" w:uri="http://schemas.microsoft.com/office/word" w:val="15"/></w:compat></w:settings>`); }
    if (usados.length) partes.push(['comments', 'comments'], ['commentsExtended', 'commentsExtended']); if (notas.length) partes.push(['footnotes', 'footnotes']); if (finales.length) partes.push(['endnotes', 'endnotes']); if (cabeza) partes.push(['header1', 'header']); if (pie) partes.push(['footer1', 'footer']);
    z.file('[Content_Types].xml', `${CAB}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>${['png', 'jpeg', 'gif'].map(x => `<Default Extension="${x}" ContentType="image/${x}"/>`).join('')}${partes.map(([f, t]) => `<Override PartName="/word/${f}.xml" ContentType="${CT}${t}+xml"/>`).join('')}</Types>`);
    z.file('_rels/.rels', `${CAB}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="r1" Type="${R}/officeDocument" Target="word/document.xml"/></Relationships>`);
    const rel = (i, t, f) => `<Relationship Id="${i}" Type="${R}/${t}" Target="${f}"/>`;
    z.file('word/_rels/document.xml.rels', `${CAB}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${rel('rS', 'styles', 'styles.xml')}${rel('rN', 'numbering', 'numbering.xml')}${op.fondo ? rel('rT', 'settings', 'settings.xml') : ''}${usados.length ? rel('rC', 'comments', 'comments.xml') + '<Relationship Id="rCx" Type="http://schemas.microsoft.com/office/2011/relationships/commentsExtended" Target="commentsExtended.xml"/>' : ''}${notas.length ? rel('rO', 'footnotes', 'footnotes.xml') : ''}${finales.length ? rel('rE', 'endnotes', 'endnotes.xml') : ''}${enl.map((u, i) => `<Relationship Id="rL${i + 1}" Type="${R}/hyperlink" Target="${e(u)}" TargetMode="External"/>`).join('')}${cabeza ? rel('rH', 'header', 'header1.xml') : ''}${pie ? rel('rF', 'footer', 'footer1.xml') : ''}${medios.map(m => rel('rImg' + m.n, 'image', `media/img${m.n}.${m.ext}`)).join('')}</Relationships>`);
    return z.generateAsync({ type: 'base64', compression: 'DEFLATE' });
  }

  async function leer(datos, op) {
    const z = await JSZip.loadAsync(datos, op);
    const xml = async f => { const a = z.file(f); return a ? new DOMParser().parseFromString(await a.async('string'), 'text/xml') : null; };
    const hijos = (n, t) => n ? [...n.childNodes].filter(k => k.nodeType === 1 && (!t || k.localName === t)) : [], uno = (n, t) => hijos(n, t)[0];
    const v = (n, a = 'val') => n ? n.getAttributeNS(W, a) || n.getAttribute('w:' + a) : null;
    const si = n => !!n && !/^(0|false|off|none)$/.test(v(n) || '');
    const doc = await xml('word/document.xml'); if (!doc) throw new Error('El archivo no es un Word .docx válido');
    const rels = {}; const rx = await xml('word/_rels/document.xml.rels'); rx && [...rx.getElementsByTagName('Relationship')].forEach(r => rels[r.getAttribute('Id')] = r.getAttribute('Target'));
    const ruta = t => t[0] === '/' ? t.slice(1) : 'word/' + t;
    const est = {}; const sx = await xml('word/styles.xml');
    sx && [...sx.getElementsByTagNameNS(W, 'style')].forEach(s => est[v(s, 'styleId')] = { nombre: (v(uno(s, 'name')) || '').toLowerCase(), ppr: uno(s, 'pPr'), rpr: uno(s, 'rPr'), base: v(uno(s, 'basedOn')) });
    const cadena = i => { const c = []; for (let k = 0; i && est[i] && k < 12; k++) { c.unshift(est[i]); i = est[i].base; } return c; };
    const num = {}, abs = {}; const nx = await xml('word/numbering.xml');
    if (nx) { [...nx.getElementsByTagNameNS(W, 'abstractNum')].forEach(a => abs[v(a, 'abstractNumId')] = hijos(a, 'lvl').map(l => ({ f: v(uno(l, 'numFmt')), t: v(uno(l, 'lvlText')) || '', i: +v(uno(l, 'start')) || 1 }))); [...nx.getElementsByTagNameNS(W, 'num')].forEach(n => { const l = (abs[v(uno(n, 'abstractNumId'))] || []).map(x => ({ ...x })); hijos(n, 'lvlOverride').forEach(o => { const x = l[+v(o, 'ilvl')], s = v(uno(o, 'startOverride')); if (x && s) x.i = +s || 1; }); num[v(n, 'numId')] = l; }); }
    const comentarios = [], cmId = {}; const cx = await xml('word/comments.xml');
    const cxe = cx && await xml('word/commentsExtended.xml'), ext = {}, w15 = (n, a) => [...n.attributes].filter(q => q.localName === a).map(q => q.value)[0]; cxe && [...cxe.getElementsByTagName('*')].filter(n => n.localName === 'commentEx').forEach(n => ext[w15(n, 'paraId')] = { p: w15(n, 'paraIdParent'), ok: /^(1|true)$/.test(w15(n, 'done') || '') });
    if (cx) { const L = [...cx.getElementsByTagNameNS(W, 'comment')].map(c => { const ps = hijos(c, 'p'), k = ps.length ? w15(ps[ps.length - 1], 'paraId') : ''; return { n: v(c, 'id'), k, x: ext[k] || {}, d: { autor: v(c, 'author') || '', fecha: v(c, 'date') || '', texto: ps.map(p => [...p.getElementsByTagNameNS(W, 't')].map(t => t.textContent).join('')).join('\n') } }; }), por = new Map(L.map(q => [q.k, q])), raiz = q => { for (let i = 0; i < 20 && q.x.p && por.get(q.x.p); i++) q = por.get(q.x.p); return q; };
      for (const q of L) if (raiz(q) === q) { const i = Modelo.nid(); cmId[q.n] = i; q.c = { id: i, ...q.d, ...(q.x.ok ? { ok: true } : {}) }; comentarios.push(q.c); } for (const q of L) { const r = raiz(q); if (r !== q) { cmId[q.n] = r.c.id; (r.c.r = r.c.r || []).push(q.d); } } }
    const notas = {}; for (const t of ['footnote', 'endnote']) { const d = await xml(`word/${t}s.xml`); d && [...d.getElementsByTagNameNS(W, t)].forEach(n => { if (!v(n, 'type')) notas[t + v(n, 'id')] = hijos(n, 'p').map(p => [...p.getElementsByTagNameNS(W, '*')].map(x => x.localName === 't' ? x.textContent : x.localName === 'br' ? '\n' : '').join('')).join('\n').trim(); }); }
    /* Imagen con el texto alrededor: de qué lado está */
    const ladoI = m => { const l = [...m.getElementsByTagName('*')], a = l.find(q => q.localName === 'anchor'); if (!a || !l.some(q => /^wrap(Square|Tight|Through)$/.test(q.localName))) return {}; const p = l.find(q => q.localName === 'positionH'), al = p && [...p.children].find(q => q.localName === 'align'), of = p && [...p.children].find(q => q.localName === 'posOffset'), x = l.find(q => q.localName === 'extent'); if (al) return { fl: /right|outside/.test(al.textContent) ? 'r' : 'l' }; return { fl: of && +of.textContent + (x ? +x.getAttribute('cx') / 2 : 0) > 2971800 ? 'r' : 'l' }; };
    const HL = { yellow: 'ffff00', green: '00ff00', cyan: '00ffff', magenta: 'ff00ff', red: 'ff0000', blue: '0000ff', lightGray: 'd3d3d3', darkGray: 'a9a9a9', darkYellow: '808000' };
    const fmt = (p, f) => {
      if (!p) return f; const g = { ...f }, q = t => uno(p, t);
      if (q('b')) g.b = si(q('b')) || undefined; if (q('i')) g.i = si(q('i')) || undefined; if (q('u')) g.u = si(q('u')) || undefined; if (q('strike')) g.s = si(q('strike')) || undefined;
      if (q('sz')) g.tam = +v(q('sz')) / 2; const ff = v(q('rFonts'), 'ascii'); if (ff) g.fuente = ff;
      const c = v(q('color')); if (c) g.color = /^[0-9a-f]{6}$/i.test(c) && c !== '000000' ? c.toLowerCase() : undefined;
      const h = v(q('highlight')), sh = v(q('shd'), 'fill'); if (h) g.fondo = HL[h]; else if (sh && /^[0-9a-f]{6}$/i.test(sh) && !/^f{6}$/i.test(sh)) g.fondo = sh.toLowerCase();
      const va = v(q('vertAlign')); if (va) g.va = { superscript: 'sup', subscript: 'sub' }[va];
      if (q('caps')) g.caps = si(q('caps')); if (q('smallCaps')) g.cap = si(q('smallCaps')) ? 'ver' : undefined; return g;
    };
    const dd = sx && sx.getElementsByTagNameNS(W, 'rPrDefault')[0], base = fmt(dd && uno(dd, 'rPr'), {}), n0 = Object.keys(est).find(k => est[k].nombre === 'normal'), nor = fmt(n0 && est[n0].rpr, base);
    const def = { fuente: nor.fuente, tam: nor.tam };
    /* Espaciado efectivo: valores por defecto, estilo y párrafo, en ese orden */
    const esp = (p, g, tam) => { const s = uno(p, 'spacing'), i = uno(p, 'ind'), x = { ...g }; if (s) { const l = +v(s, 'line'), R = v(s, 'lineRule'); if (v(s, 'before') !== null) x.an = +v(s, 'before') / 20; if (v(s, 'after') !== null) x.de = +v(s, 'after') / 20; if (l > 0) x.il = Math.round((R === 'exact' || R === 'atLeast' ? Math.max(R === 'exact' ? .5 : 1, l / 20 / (tam || 12) / 1.15) : l / 240) * 100) / 100; } if (i) { const f = v(i, 'firstLine'), h = v(i, 'hanging'); if (f !== null || h !== null) x.prim = h !== null ? -h / 20 : f / 20; } return x; };
    const pd = sx && sx.getElementsByTagNameNS(W, 'pPrDefault')[0], e0 = esp(pd && uno(pd, 'pPr'), { an: 0, de: 0, il: 1, prim: 0 }), eN = esp(n0 && est[n0].ppr, e0, nor.tam);
    const estT = {}; for (const k of ['h1', 'h2', 'h3']) { const i = Object.keys(est).find(x => est[x].nombre === 'heading ' + k[1]); if (!i) { estT[k] = EST0[k]; continue; } const c = cadena(i), f = c.reduce((g, s) => fmt(s.rpr, g), base), s = c.reduce((g, x) => esp(x.ppr, g, nor.tam), e0), jc = c.reduce((g, x) => v(uno(x.ppr, 'jc')) || g, ''); estT[k] = { tam: f.tam || nor.tam || 12, align: { both: 'justify', center: 'center', right: 'right', end: 'right' }[jc] || '', b: !!f.b, ...(f.i ? { i: true } : {}), an: s.an, de: s.de, ...(f.caps ? { may: true } : {}), ...(f.fuente && f.fuente !== def.fuente ? { fuente: f.fuente } : {}), ...(f.color ? { color: f.color } : {}) }; }
    let abiertos = [];
    const ponCampo = (r, [, k, n]) => { if (k === 'SEQ') r._s = n; else if (Modelo.ID.test(n)) r.rf = n + (k === 'PAGEREF' ? '|p' : ''); };
    /* 'Figura ' + campo SEQ: se juntan en un solo número con su marcador */
    const figuras = l => { for (let i = 0; i < l.length; i++) { const r = l[i]; if (!r._s) continue; const n = r._s.replace(/_/g, ' '); delete r._s; const a = l[i - 1]; if (!/^\d+$/.test(r.x) || !/^[\p{L} ]{1,20}$/u.test(n) || !a || !a.x || !a.x.replace(/\u00a0/g, ' ').toLowerCase().endsWith(n.toLowerCase() + ' ')) continue; const w = a.x.slice(-n.length - 1); let m = ''; a.x = a.x.slice(0, -n.length - 1); if (!a.x) { l.splice(i - 1, 1); i--; if (l[i - 1] && l[i - 1].mk) { m = l[i - 1].mk; l.splice(i - 1, 1); i--; } } r.x = w + r.x; r.cp = `${n}:${m || Modelo.nid()}`; } l.forEach(r => delete r._b); return l; };
    async function runsDe(n, f, tc, sal) {
      let campo = 0, ins = ''; const pila = [], actual = () => { for (let i = pila.length - 1; i >= 0; i--) { const m = /^\s*(SEQ|REF|PAGEREF)\s+(\S+)/.exec(pila[i]); if (m) return m; } };
      for (const k of hijos(n)) {
        const L = k.localName;
        if (L === 'ins' || L === 'moveTo') await runsDe(k, f, 'ins', sal);
        else if (L === 'del' || L === 'moveFrom') await runsDe(k, f, 'del', sal);
        else if (L === 'hyperlink') { const an = v(k, 'anchor'), u = Modelo.enlace(rels[k.getAttributeNS(R, 'id')] || (an && !/^_Toc/.test(an) ? '#' + an : '')), l = []; await runsDe(k, f, tc, l); l.forEach(x => { if (u && x.x) { x.link = u; delete x.u; if (/^(0563c1|0000ff|467886)$/.test(x.color)) delete x.color; } sal.push(x); }); }
        else if (L === 'fldSimple') { const m = /^\s*(SEQ|REF|PAGEREF)\s+(\S+)/.exec(v(k, 'instr') || ''), l = []; await runsDe(k, f, tc, l); l.forEach(x => { if (m && x.x) ponCampo(x, m); sal.push(x); }); }
        else if (L === 'bookmarkStart') { const n = v(k, 'name'); if (Modelo.ID.test(n || '') && !/^(_(GoBack|Toc)|wcsuma_)/.test(n)) sal.push({ mk: n, _b: v(k, 'id'), ...(tc ? { tc } : {}) }); }
        else if (L === 'smartTag') await runsDe(k, f, tc, sal);
        else if (L === 'sdt') await runsDe(uno(k, 'sdtContent'), f, tc, sal);
        else if (L === 'commentRangeStart') abiertos.push(cmId[v(k, 'id')]);
        else if (L === 'commentRangeEnd') abiertos = abiertos.filter(x => x !== cmId[v(k, 'id')]);
        else if (L === 'r') {
          const rp = uno(k, 'rPr'); let g = f; cadena(v(uno(rp, 'rStyle'))).forEach(s => g = fmt(s.rpr, g)); g = { ...fmt(rp, g) };
          if (g.caps) g.cap = 'may'; delete g.caps; if (g.fuente === def.fuente) delete g.fuente; if (g.tam === def.tam) delete g.tam;
          if (tc) g.tc = tc; const rc = uno(rp, 'rPrChange'); if (rc && !tc) { const o = { ...fmt(uno(rc, 'rPr'), f) }; if (o.caps) o.cap = 'may'; if (o.fuente === def.fuente) delete o.fuente; if (o.tam === def.tam) delete o.tam; const q = Modelo.pinta(o); if (q !== Modelo.pinta(g)) g.fm = q; } const cm = abiertos[abiertos.length - 1]; if (cm) g.cm = cm;
          for (const m of hijos(k)) {
            const T = m.localName;
            if (T === 'fldChar') { const y = v(m, 'fldCharType'); if (y === 'begin') { campo = 1; ins = ''; } else if (y === 'separate') { campo = 0; pila.push(ins); } else { if (campo) campo = 0; else pila.pop(); } }
            else if (T === 'instrText') ins += m.textContent;
            else if (T === 't' || T === 'delText') { if (!campo) { const q = { x: m.textContent, ...g }, a = actual(); if (a) ponCampo(q, a); sal.push(q); } }
            else if (T === 'footnoteReference' || T === 'endnoteReference') { const t = notas[T.replace('Reference', '') + v(m, 'id')]; if (t) sal.push({ nota: t, ...(T[0] === 'e' ? { fin: 1 } : {}), ...(g.tc ? { tc: g.tc } : {}), ...(g.cm ? { cm: g.cm } : {}) }); }
            else if (T === 'tab' || T === 'ptab') sal.push({ x: '\t', ...g });
            else if (T === 'noBreakHyphen') sal.push({ x: '-', ...g });
            else if (T === 'br' || T === 'cr') sal.push(v(m, 'type') === 'page' ? { pagina: true } : { x: '\n', ...g });
            else if (T === 'drawing') {
              const bl = m.getElementsByTagNameNS('http://schemas.openxmlformats.org/drawingml/2006/main', 'blip')[0], t = bl && rels[bl.getAttributeNS(R, 'embed')], a = t && z.file(ruta(t)), x = m.getElementsByTagName('wp:extent')[0], ex = t && t.split('.').pop().toLowerCase().replace('jpg', 'jpeg');
              if (a && /^(png|jpeg|gif)$/.test(ex)) sal.push({ img: `data:image/${ex};base64,` + await a.async('base64'), w: x ? x.getAttribute('cx') / 9525 : 200, h: x ? x.getAttribute('cy') / 9525 : 150, ...ladoI(m) });
            }
          }
        }
      }
    }
    let titS = false; const secs = [];
    async function bloquesDe(n) {
      const out = []; let sig = false, s0 = 0, sc = null;
      /* Fin de una sección: columnas de sus párrafos y si empezaba en hoja nueva */
      const cierraS = q => { if (!s0 && si(uno(q, 'titlePg'))) titS = true; const l = out.slice(s0), z = uno(q, 'pgSz'), hz = +v(z, 'w') > +v(z, 'h'), gira = secs.length && secs[secs.length - 1].h !== hz; secs.push({ h: hz, l }); const c = +v(uno(q, 'cols'), 'num'); if (c > 1) l.forEach(b => b.nc = Math.min(3, c)); if (s0 && !gira && l[0] && l[0].t === 'p' && !/continuous|nextColumn/.test(v(uno(q, 'type')) || '')) l[0].salto = true; s0 = out.length; };
      for (const k of [...hijos(n), null]) {
        if (sc) { cierraS(sc); const u = out[s0 - 1]; if (u && u.vacio) { out.pop(); s0--; } sc = null; } if (!k) break; if (n.localName === 'body') { if (k.localName === 'p') sc = uno(uno(k, 'pPr'), 'sectPr') || null; else if (k.localName === 'sectPr') { cierraS(k); continue; } }
        if (k.localName === 'sdt') { out.push(...await bloquesDe(uno(k, 'sdtContent'))); continue; }
        if (k.localName === 'p') {
          const pp = uno(k, 'pPr'), arma = pp => {
          const sid = v(uno(pp, 'pStyle')), cs = cadena(sid || n0), nom = cs.map(s => s.nombre).join('|');
          const b = { t: 'p', estilo: /heading 1|^title$|\|title$/.test(nom) ? 'h1' : /heading 2/.test(nom) ? 'h2' : /heading [3-6]/.test(nom) ? 'h3' : /quote/.test(nom) ? 'cita' : 'normal', align: '', sangria: 0, runs: [] };
          let f = base, np = null, jc = null, ind = null;
          cs.forEach(s => { f = fmt(s.rpr, f); if (uno(s.ppr, 'numPr')) np = uno(s.ppr, 'numPr'); jc = v(uno(s.ppr, 'jc')) || jc; });
          if (b.estilo !== 'normal') { f = { ...f }; const o = estT[b.estilo], t = f.tam, tt = /(^|\|)title$/.test(nom); ['b', 'tam', 'fuente', 'color', 'i', 'caps', 'cap'].forEach(q => delete f[q]); if (tt && o && t && t !== o.tam) f.tam = t; }
          np = uno(pp, 'numPr') || np; jc = v(uno(pp, 'jc')) || jc; ind = uno(pp, 'ind');
          b.align = { both: 'justify', center: 'center', right: 'right', end: 'right' }[jc] || ''; if (/^h/.test(b.estilo)) { const o = estT[b.estilo].align; b.align = b.align === o ? '' : b.align || 'left'; }
          const ni = v(uno(np, 'numId')); if (np && ni && ni !== '0') { const l = +(v(uno(np, 'ilvl')) || 0); const q = (num[ni] || [])[l] || {}, p = /\)\s*$/.test(q.t || ''), ff = /%\d.*%\d/.test(q.t || '') || !l && q.f === 'decimal' && /%1.*%2/.test(((num[ni] || [])[1] || {}).t || '') ? 'm' : { decimal: p ? '1p' : '', lowerLetter: p ? 'ap' : 'a', upperLetter: 'A', lowerRoman: 'i', upperRoman: 'I' }[q.f] || '', pre = l % 3 === 1 ? /^ap?$/.test(ff) && 'a' : l % 3 === 2 ? ff === 'i' && 'i' : 0; b.lista = { tipo: q.f === 'bullet' ? 'ul' : 'ol', nivel: l, id: +ni }; if (ff && !pre && q.f !== 'bullet') b.lista.f = ff; if (q.f === 'bullet') { const y = Object.keys(Modelo.VIN).find(k => Modelo.VIN[k].replace(/\ufe0f/g, '') === (q.t || '').replace(/\ufe0f/g, '')); if (y) b.lista.f = y; } if (q.i > 1 && q.f !== 'bullet') b.lista.ini = q.i; }
          else if (ind && b.estilo !== 'cita') b.sangria = Math.max(0, Math.round((+(v(ind, 'left') || v(ind, 'start')) || 0) / 36) / 20);
          const es = esp(pp, cs.reduce((g, s) => esp(s.ppr, g, nor.tam), e0), nor.tam), tit = /^h/.test(b.estilo); if (es.il !== eN.il) b.il = es.il; if (es.an !== (tit ? estT[b.estilo].an : 0)) b.an = es.an; if (es.de !== (tit ? estT[b.estilo].de : 8)) b.de = es.de; if (es.prim && !b.lista) b.prim = es.prim;
          const tb = new Map(); for (const q of [...cs.map(s => s.ppr), pp]) for (const t of hijos(uno(q, 'tabs'), 'tab')) { const x = Math.round(v(t, 'pos') / 10) / 2, a = { left: 'l', start: 'l', num: 'l', center: 'c', right: 'r', end: 'r', decimal: 'd' }[v(t)], l = { dot: '.', middleDot: '.', underscore: '_', heavy: '_', hyphen: '-' }[v(t, 'leader')] || ''; if (v(t) === 'clear') tb.delete(x); else if (a && x > 0 && x < 9999) tb.set(x, x + a + l); } if (tb.size) b.tabs = [...tb].sort((p, q) => p[0] - q[0]).slice(0, 12).map(x => x[1]).join(); if (si(uno(pp, 'keepNext'))) b.sig = true; if (si(uno(pp, 'keepLines'))) b.jun = true; const sh = v(uno(pp, 'shd'), 'fill'), pb = uno(pp, 'pBdr'), L = pb ? ['top', 'left', 'bottom', 'right'].filter(x => { const q = uno(pb, x); return q && !/^(nil|none)$/.test(v(q) || ''); }) : []; if (sh && /^[0-9a-f]{6}$/i.test(sh) && !/^f{6}$/i.test(sh)) b.fondo = sh.toLowerCase(); if (L.length) b.marco = L.length > 2 ? 'caja' : L.includes('top') && L.includes('bottom') ? 'aye' : L.includes('top') ? 'sup' : L.includes('bottom') ? 'inf' : 'izq';
          return { b, f, nom }; }, { b, f, nom } = arma(pp);
          if (/(^|\|)toc \d/.test(nom)) { if (!(out.length && out[out.length - 1].indice)) out.push({ t: 'p', estilo: 'normal', align: '', sangria: 0, runs: [], indice: true }); continue; }
          if (si(uno(pp, 'pageBreakBefore')) || sig) b.salto = true; sig = false;
          const mk = uno(pp, 'rPr'); if (uno(mk, 'ins')) b.tc = 'ins'; if (uno(mk, 'del')) b.tc = 'del';
          await runsDe(k, f, null, b.runs); figuras(b.runs);
          if (b.tc && b.runs.some(r => r.tc !== b.tc)) delete b.tc; const vj = uno(pp, 'pPrChange'); if (vj && !b.tc) { const a = Modelo.pintaP(arma(uno(vj, 'pPr')).b); if (a !== Modelo.pintaP(b)) b.pm = a; }
          const pb = uno(pp, 'pBdr'); if (!b.runs.length && pb && uno(pb, 'bottom') && !uno(pb, 'top')) { out.push({ t: 'p', estilo: 'normal', align: '', sangria: 0, runs: [], linea: true }); continue; }
          const i = b.runs.findIndex(r => r.pagina); if (i >= 0) { if (i === 0) b.salto = true; else sig = true; b.runs = b.runs.filter(r => !r.pagina); if (sig && !b.runs.length) continue; }
          const q = []; for (const r of b.runs) { const u = q[q.length - 1]; if (u && u.x != null && r.x != null && Modelo.mismo(u, r)) u.x += r.x; else q.push(r); } b.runs = q; if (sc && !q.length) b.vacio = true;
          out.push(b);
        } else if (k.localName === 'tbl') {
          const bd = uno(uno(k, 'tblPr'), 'tblBorders'), filas = []; let tcT = null;
          const vm = []; let cab = false;
          for (const tr of hijos(k, 'tr')) { const tp = uno(tr, 'trPr'); if (uno(tp, 'ins')) tcT = 'ins'; if (uno(tp, 'del')) tcT = 'del'; if (!filas.length && si(uno(tp, 'tblHeader'))) cab = true; const f = []; let col = +(v(uno(tp, 'gridBefore')) || 0);
            for (const c of hijos(tr, 'tc').concat(hijos(tr, 'sdt').flatMap(s => hijos(uno(s, 'sdtContent'), 'tc')))) { const q = uno(c, 'tcPr'), sh = v(uno(q, 'shd'), 'fill'), cs = +(v(uno(q, 'gridSpan')) || 1), m = uno(q, 'vMerge'), va = { center: 'middle', bottom: 'bottom' }[v(uno(q, 'vAlign'))], c0 = col; col += cs; if (m && v(m) !== 'restart' && vm[c0]) { vm[c0].rs = (vm[c0].rs || 1) + 1; continue; } const n = { bloques: await bloquesDe(c), cs, ...(va ? { va } : {}), ...(sh && /^[0-9a-f]{6}$/i.test(sh) && !/^f{6}$/i.test(sh) ? { fondo: sh.toLowerCase() } : {}) }; const mf = [...c.getElementsByTagNameNS(W, 'bookmarkStart')].map(q => /^wcsuma_([si])_\d+$/.exec(v(q, 'name') || '')).find(Boolean); if (mf && !c.getElementsByTagNameNS(W, 'tbl').length) n.fo = mf[1]; for (let x = c0; x < col; x++) vm[x] = null; if (m) vm[c0] = n; f.push(n); } filas.push(f); }
          const gr = hijos(uno(k, 'tblGrid'), 'gridCol').map(x => +v(x, 'w') || 0), sm = gr.reduce((x, y) => x + y, 0), pc = sm ? gr.map(x => Math.round(x / sm * 1000) / 10) : [];
          out.push({ t: 'tabla', ...(pc.length > 1 && pc.every(x => x > 0) && Math.max(...pc) - Math.min(...pc) > 1 ? { cols: pc } : {}), borde: !(bd && hijos(bd).every(x => /nil|none/.test(v(x)))), filas, ...(cab ? { cab } : {}), ...(tcT ? { tc: tcT } : {}) });
        }
      }
      return out;
    }
    const body = uno(doc.documentElement, 'body'), bloques = await bloquesDe(body), sp = uno(body, 'sectPr'), aj = {};
    if (sp) {
      let w = v(uno(sp, 'pgSz'), 'w') / 1440, h = v(uno(sp, 'pgSz'), 'h') / 1440; let m = 1e9; if (w > h) [w, h] = [h, w];
      /* La posición del documento es la que tiene más contenido; las demás secciones se marcan */
      const nh = secs.reduce((t, s) => t + (s.h ? 1 : -1) * Math.max(1, s.l.length), 0), hz = nh > 0; if (hz) aj.horiz = true; secs.forEach(s => { if (s.h !== hz) s.l.forEach(b => b.or = s.h ? 'h' : 'v'); });
      if (w && h) for (const k in PAPEL) { const d = Math.abs(PAPEL[k][0] - w) + Math.abs(PAPEL[k][1] - h); if (d < m) { m = d; aj.papel = k; } }
      if (titS || si(uno(sp, 'titlePg'))) aj.sinPrim = true; if (uno(sp, 'lnNumType')) aj.renglones = true; const pg = [...doc.getElementsByTagNameNS(W, 'pgNumType')].map(q => +v(q, 'start')).find(q => q > 1); if (pg) aj.n1 = pg;
      const bo = uno(sp, 'pgBorders'), bt = bo && uno(bo, 'top'), bv = bt && v(bt, 'val'); if (bv && !/^(nil|none)$/.test(bv)) { aj.borde = bv === 'double' ? 'double' : /dash|dot/i.test(bv) ? 'dashed' : +v(bt, 'sz') >= 18 ? 'thick' : 'single'; const c = v(bt, 'color'); if (/^[0-9a-f]{6}$/i.test(c)) aj.bcol = c; }
      const pm = uno(sp, 'pgMar'), l = v(pm, 'left'); if (l) { aj.margen = Math.round(l / 1.44) / 1000; const q = ['top', 'right', 'bottom', 'left'].map(k => Math.round(Math.abs(v(pm, k) ?? l) / 1.44) / 1000); if (q.some(x => x !== q[3])) aj.mar = q; }
      for (const [t, k] of [['headerReference', 'encabezado'], ['footerReference', 'pie']]) for (const r of hijos(sp, t)) {
        if (v(r, 'type') && v(r, 'type') !== 'default') continue; const x = rels[r.getAttributeNS(R, 'id')], d = x && await xml(ruta(x)); if (!d) continue;
        const wm = [...d.getElementsByTagNameNS('urn:schemas-microsoft-com:vml', 'textpath')].map(x => x.getAttribute('string')).find(Boolean); if (wm) aj.marca = wm.slice(0, 40);
        const ps = [...d.getElementsByTagNameNS(W, 'p')], esN = p => /\bPAGE\b/.test([...p.getElementsByTagNameNS(W, 'instrText')].map(i => i.textContent).join('') + [...p.getElementsByTagNameNS(W, 'fldSimple')].map(i => v(i, 'instr')).join(''));
        const tx = p => [...p.getElementsByTagNameNS(W, '*')].filter(q => q.localName === 't' && q.namespaceURI === W).map(q => q.textContent).join(''), JL = { left: 'l', start: 'l', both: 'l', center: 'c', right: 'r', end: 'r' }, jc = p => JL[v(uno(uno(p, 'pPr'), 'jc')) || 'left'] || 'l', N = ps.find(esN), P = ps.filter(p => !esN(p) && tx(p).trim());
        if (N) { aj.numerar = true; const t = tx(N), I = [...N.getElementsByTagNameNS(W, 'instrText')].map(q => q.textContent).join(' ') + [...N.getElementsByTagNameNS(W, 'fldSimple')].map(q => v(q, 'instr')).join(' '); if (!/NUMPAGES/.test(I)) aj.np = /p[áa]g/i.test(t) ? 'p' : /[–—-]/.test(t) ? 'g' : 'n'; const l = jc(N); if (l !== 'r') aj.na = l; }
        aj[k] = P.map(tx).map(t => t.trim()).slice(0, 6).join('\n'); if (P.length) { const l = jc(P[0]); if (l !== 'c') aj[k === 'pie' ? 'pa' : 'ea'] = l; }
        if (k === 'encabezado') { if ([...d.getElementsByTagNameNS(W, 'pBdr')].some(q => uno(q, 'bottom') && v(uno(q, 'bottom')) !== 'nil' && v(uno(q, 'bottom')) !== 'none')) aj.el = true; const r1 = P[0] && [...P[0].getElementsByTagNameNS(W, 'r')].find(q => uno(q, 't')); if (r1 && P.length > 1 && si(uno(uno(r1, 'rPr'), 'b'))) aj.eb = true;
          const bl = [...d.getElementsByTagName('*')].find(q => q.localName === 'blip'), rh = bl && await xml(ruta(x).replace(/([^/]+)$/, '_rels/$1.rels')), t = rh && [...rh.getElementsByTagName('Relationship')].find(q => q.getAttribute('Id') === bl.getAttributeNS(R, 'embed')), f = t && z.file(ruta(t.getAttribute('Target'))), xt = t && t.getAttribute('Target').split('.').pop().toLowerCase().replace('jpg', 'jpeg'), ex = [...d.getElementsByTagName('*')].find(q => q.localName === 'extent');
          if (f && /^(png|jpeg)$/.test(xt) && ex && +ex.getAttribute('cy') > 0) { aj.logo = `data:image/${xt};base64,` + await f.async('base64'); aj.lr = Math.round(ex.getAttribute('cx') / ex.getAttribute('cy') * 1000) / 1000; aj.lh = Math.min(160, Math.max(20, Math.round(ex.getAttribute('cy') / 9525))); let q = bl; while (q && q.localName !== 'tc') q = q.parentNode; let pp = bl; while (pp && !(pp.localName === 'p' && pp.namespaceURI === W)) pp = pp.parentNode; aj.lp = q && q.localName === 'tc' ? (hijos(q.parentNode, 'tc')[0] === q ? 'l' : 'r') : pp ? jc(pp) : 'c'; } }
      }
    }
    const fo = uno(doc.documentElement, 'background'), fc = fo && v(fo, 'color'); if (/^[0-9a-f]{6}$/i.test(fc || '') && !/^f{6}$/i.test(fc)) aj.fondo = fc;
    if (def.fuente) aj.fuente = def.fuente; if (def.tam) aj.tam = def.tam; aj.interlineado = eN.il;
    for (const k in estT) if (JSON.stringify(estT[k]) !== JSON.stringify(EST0[k])) (aj.est = aj.est || {})[k] = estT[k];
    return { bloques, comentarios, ajustes: aj };
  }
  return { escribir, leer, PAPEL, medidas, margenes, estilo };
})();
