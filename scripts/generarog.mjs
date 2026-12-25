/* Cofre Didáctico — Generador de páginas por producto (SEO) + tarjetas para compartir
   -----------------------------------------------------------------------------------
   Crea una página REAL e indexable por producto en /p/{id}.html (contenido visible +
   Open Graph + datos estructurados) y regenera el sitemap.xml con todas las páginas.

   No hace falta ejecutarlo a mano: el GitHub Action lo corre solo cuando cambia
   productos.json. También: node scripts/generarog.mjs
*/
import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';

const BASE = 'https://cofredidactico.com.ar/';
const ROOT = path.resolve(process.cwd());
const OUT_DIR = path.join(ROOT, 'p');

function esc(s){
  return String(s == null ? '' : s)
    .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
    .replace(/"/g,'&quot;').replace(/'/g,'&#39;');
}
function normImg(ruta){
  if (!ruta) return 'preview.png';
  if (/^https?:\/\//i.test(ruta)) return ruta;
  return String(ruta).replace(/^\/PaginaWeb\//, '').replace(/^\//, '').split('/').map(encodeURIComponent).join('/');
}
function imgAbs(ruta){ const r = normImg(ruta); return /^https?:/i.test(r) ? r : BASE + r; }
// Imagen optimizada por CDN (para la portada visible de la landing)
function imgOpt(ruta, w){
  const abs = imgAbs(ruta); const host = abs.replace(/^https?:\/\//i,'');
  return 'https://wsrv.nl/?url=' + encodeURIComponent(host) + '&w=' + (w||900) + '&output=webp&q=82&we';
}

const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'productos.json'), 'utf8'));
const productos = (data.productos || []).filter(p => p && p.id && p.activo);

fs.mkdirSync(OUT_DIR, { recursive: true });
for (const f of fs.readdirSync(OUT_DIR)) { if (f.endsWith('.html')) fs.unlinkSync(path.join(OUT_DIR, f)); }

// «Probalo gratis»: la página lee sola el catálogo de juegos publicados
const PROBALO = `/* «Probalo gratis»: si el material tiene un pasapalabra o juegos publicados, se muestran en su ficha.
   Lee plataformas/catalogo.json, que el panel actualiza solo en cada publicación. Si no hay nada para ese material, no aparece nada. */
window.CofreProbalo=(function(){
  var pedido=null, css='.cpb{--a:#7B61FF;--b:#2196F3;display:grid;grid-template-columns:92px minmax(0,1fr);gap:14px;align-items:center;margin:0 0 22px;padding:14px;border-radius:18px;border:1.5px solid var(--a);border-color:color-mix(in srgb,var(--a) 55%,transparent);background:color-mix(in srgb,var(--a) 12%,transparent);color:inherit;text-align:left}.cpb.sin{grid-template-columns:minmax(0,1fr)}.cpb-i{display:block;width:92px;aspect-ratio:3/4;border-radius:12px;overflow:hidden;background:linear-gradient(160deg,var(--a),var(--b))}.cpb-i img{width:100%;height:100%;object-fit:cover;display:block}.cpb h3{font-size:1.06rem;line-height:1.25;margin:0 0 4px;font-weight:800;color:inherit}.cpb p{margin:0 0 11px;font-size:.92rem;line-height:1.45;opacity:.86;color:inherit}.cpb-b{display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center}.cpb-b a{display:inline-flex;align-items:center;min-height:44px;font-weight:800;font-size:.96rem;text-decoration:none;color:inherit}.cpb-b a.go{background:#6A4DF5;color:#fff;border-radius:13px;padding:0 18px}.cpb-b a.go:hover{background:#5a3de6}.cpb-b a:not(.go){text-decoration:underline;text-underline-offset:3px}.cpb a:focus-visible{outline:3px solid #6A4DF5;outline-offset:3px;border-radius:13px}@media(max-width:420px){.cpb{grid-template-columns:72px minmax(0,1fr);gap:12px;padding:12px}.cpb-i{width:72px}.cpb-b a.go{width:100%;justify-content:center}}';
  var hoy=function(){ return window.__cdHoy||Date.now(); }, dia=function(d,h){ return Date.parse(d+'T'+(h||'00:00:00')+'-03:00'); };
  function esc(t){ return String(t==null?'':t).replace(/[&<>"']/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  function url(u){ return /^https:\\/\\//i.test(u||'')?u:''; }
  function traer(base){ if(!pedido) pedido=fetch(base+'plataformas/catalogo.json?v='+Math.floor(Date.now()/60000)).then(function(r){ return r.ok?r.json():null; }).catch(function(){ return null; }); return pedido; }
  function acceso(t,a){ var g=t.gratis; if(!t.prot||(g&&g.h&&hoy()<=dia(g.h,'23:59:59')&&(!g.d||hoy()>=dia(g.d)))) return 'libre'; return a||'codigo'; }
  function igual(a,b){ var n=function(u){ return String(u||'').split(/[?#]/)[0].replace(/\\/+$/,'').toLowerCase(); }; return !!a&&!!b&&n(a)===n(b); }
  function tarjeta(t,p){
    var J=(t.juegos||[]).filter(function(j){ return url(j.u); }), pp=url(t.pp), hub=url(t.hub), aP=pp?acceso(t,t.ppa):'', libres=J.filter(function(j){ return acceso(t,j.a)!=='codigo'; }), nom=t.tema||t.t, tit, txt, u, btn, otro='';
    var jj=J.length?J.length+(J.length===1?' juego':' juegos'):'';
    if(pp&&aP!=='codigo'){ u=pp; tit='Probalo gratis: el pasapalabra de '+nom; txt=aP==='correo'?'Dejás tu correo y jugás. Sirve para conocer el tema antes de llevarte el material.':'Un rosco de la A a la Z para jugar en pantalla, sin instalar nada.'; btn='▶ Jugar gratis'; if(hub&&jj) otro='<a href="'+esc(hub)+'" data-j="hub">Ver '+(J.length===1?'el juego':'los '+jj)+'</a>'; }
    else if(libres.length){ u=hub||url(libres[0].u); tit='Probalo gratis: juegos de '+nom; txt=libres.length===J.length?jj+' para jugar en pantalla, sin instalar nada.':(libres.length===1?'Un juego':libres.length+' juegos')+' gratis de '+J.length+'. El resto se abre con el código del cuadernillo.'; btn='▶ Jugar gratis'; }
    else if(t.pr&&(pp||hub)){ u=pp||hub; tit='Probá una parte gratis'; txt='Este material viene con '+(pp&&jj?'pasapalabra y '+jj:pp?'un pasapalabra':jj)+' para jugar en pantalla. Se completa con el código del cuadernillo.'; btn='▶ Probar'; }
    else return '';
    var im=url(t.img), c=t.col||[], ok=function(x){ return /^#[0-9a-f]{3,8}$/i.test(x||''); };
    return '<section class="cpb'+(im?'':' sin')+'"'+(ok(c[0])?' style="--a:'+c[0]+';--b:'+(ok(c[1])?c[1]:c[0])+'"':'')+' aria-label="Juegos de este material">'+(im?'<a class="cpb-i" href="'+esc(u)+'" data-j="img" tabindex="-1" aria-hidden="true"><img src="'+esc(im)+'" alt="" loading="lazy" onerror="this.parentNode.parentNode.classList.add(\\'sin\\');this.parentNode.remove()"></a>':'')+'<div><h3>'+esc(tit)+'</h3><p>'+esc(txt)+'</p><div class="cpb-b"><a class="go" href="'+esc(u)+'" data-j="jugar">'+btn+'</a>'+otro+'</div></div></section>';
  }
  return function(z,p,base){ if(!z||!p) return; traer(base||'').then(function(cat){ if(!cat||!Array.isArray(cat.temas)||!z.isConnected) return;
      var h=cat.temas.filter(function(t){ return (t.prod?t.prod===p.id:igual(t.tienda,p.link)||igual(t.tienda,p.linkHotmart))&&(!t.desde||hoy()>=dia(t.desde)); }).slice(0,2).map(function(t){ return tarjeta(t,p); }).join(''); if(!h) return;
      if(!document.getElementById('cpb-css')){ var s=document.createElement('style'); s.id='cpb-css'; s.textContent=css; document.head.appendChild(s); } z.innerHTML=h;
      z.addEventListener('click',function(e){ var a=e.target.closest('a[data-j]'); if(a&&window.umami) umami.track('producto-probar-juego',{id:p.id,boton:a.dataset.j}); }); }); };
})();`;

const HOY = new Date().toISOString().slice(0,10);
let n = 0;

for (const p of productos) {
  const nombre = p.nombre || 'Material';
  const titulo = `${nombre} · Cofre Didáctico`;
  const esGratis = p.acceso === 'gratis';
  const precioTxt = esGratis ? '¡Gratis!' : '$' + Number(p.precio || 0).toLocaleString('es-AR');
  const descBase = (p.descripcion || p.subtitulo || 'Recurso educativo para el aula, hecho por una docente para docentes.')
    .replace(/\s+/g, ' ').trim();
  const metaDesc = (precioTxt + ' · ' + descBase).slice(0, 158);
  const ogLocal = `og/${p.id}.jpg`;
  const tieneOg = fs.existsSync(path.join(ROOT, ogLocal));
  const ogImg = tieneOg ? (BASE + ogLocal) : imgAbs(p.imagen);
  const url = `${BASE}p/${p.id}.html`;
  const compraUrl = p.link || (esGratis ? (p.linkGratis || '') : '') || (BASE + 'index.html#/producto/' + p.id);
  const pct = (!esGratis && p.precioTachado && p.precioTachado > p.precio) ? Math.round((1 - p.precio/p.precioTachado)*100) : 0;
  const incluye = (p.incluye || []).map(i => (i && (i.texto || i)) || '').filter(Boolean);
  const tests = (p.testimonios || []).filter(Boolean);

  // ── Datos estructurados (Product + Offer + AggregateRating) ──
  const schema = {
    "@context": "https://schema.org", "@type": "Product",
    "name": nombre, "description": descBase, "image": ogImg, "url": url,
    "brand": { "@type": "Brand", "name": "Cofre Didáctico" },
    "category": p.tematica || "Educación",
    "offers": {
      "@type": "Offer", "priceCurrency": "ARS",
      "price": esGratis ? "0" : String(p.precio || 0),
      "availability": "https://schema.org/InStock",
      "url": compraUrl,
      "seller": { "@type": "Organization", "name": "Cofre Didáctico" }
    }
  };
  // Solo opiniones reales con estrellas (las que publicás desde Mi biblioteca)
  const notas = tests.map(x => Number(x && x.estrellas)).filter(n => n >= 1 && n <= 5);
  if (notas.length){
    schema.aggregateRating = { "@type": "AggregateRating", "ratingValue": (notas.reduce((a, b) => a + b, 0) / notas.length).toFixed(1), "reviewCount": String(notas.length), "bestRating": "5", "worstRating": "1" };
  }

  // ── Página de producto (celular primero, mismos colores que la portada) ──
  const TEMA = { efemerides:'Efemérides', lengua:'Prácticas del Lenguaje', literatura:'Prácticas del Lenguaje', matematica:'Matemática', ciencias:'Ciencias', laminas:'Láminas', ambiente:'Ambientación', ingles:'Inglés', arte:'Arte', juegos:'Juegos' };
  const temaTxt = p.tematica ? (TEMA[p.tematica] || (p.tematica.charAt(0).toUpperCase() + p.tematica.slice(1))) : '';
  const tipoTxt = p.tipo === 'juego' ? 'Plataforma interactiva' : p.tipo === 'lamina' ? 'Lámina' : 'Cuadernillo';
  const fotos = [p.imagen].concat(Array.isArray(p.previews) ? p.previews : []).filter(Boolean).slice(0, 9);
  // la descripción larga de la tienda trae una lista con ✅: se separa en "Qué incluye" y en párrafos
  const sinEmoji = (t) => String(t).replace(/^[\s\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}️‍✔✓•·\-–]+/u, '').replace(/[\s\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}️‍]+$/u, '').trim();
  const items = [], parrafos = [];
  const empiezaEmoji = (l) => /^[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}✔✓•]/u.test(l) || /^-\s/.test(l);
  const norm = (t) => t.toLowerCase().replace(/[^a-z0-9áéíóúñü]+/g, ' ').trim();
  String(p.descripcionLarga || '').split(/\n+/).map(l => l.trim()).filter(Boolean).forEach(l => {
    const t = sinEmoji(l); if (!t || t.length < 3) return;
    if (/\?\s*$/.test(t) && t.length < 60) return;                         // "¿Qué vas a encontrar?"
    if (/^(qu[eé] incluye|incluye:?)$/i.test(t)) return;
    if (empiezaEmoji(l) && t.length <= 72) items.push(t.replace(/\.$/, ''));
    else if (norm(t) !== norm(descBase).slice(0, norm(t).length) || t.length < 20) parrafos.push(t);
  });
  const lista = incluye.length ? incluye : items;
  const I = {
    check:'<path d="m5 12.5 4.5 4.5L19 7.5"/>', bolt:'<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>', lock:'<rect x="4.5" y="10" width="15" height="11" rx="2.5"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>', user:'<circle cx="12" cy="8" r="4"/><path d="M4.5 21a7.5 7.5 0 0 1 15 0"/>',
    cap:'<path d="m2.5 9 9.5-5 9.5 5-9.5 5z"/><path d="M6.5 11.3V16c0 1.4 2.5 3 5.5 3s5.5-1.6 5.5-3v-4.7"/>', file:'<path d="M6 2.5h8l5 5v14H6z"/><path d="M14 2.5v5h5M9 13h6M9 17h6"/>', print:'<path d="M7 9V3.5h10V9"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M7 14h10v7H7z"/>',
    bag:'<path d="M4.5 8h15l-1.2 12.5H5.7z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/>', gift:'<rect x="3" y="8" width="18" height="5" rx="1"/><path d="M5 13v8h14v-8M12 8v13M12 8S10.5 3.5 8 4.5 8.5 8 12 8zm0 0s1.5-4.5 4-3.5-.5 3.5-4 3.5z"/>', arrow:'<path d="M5 12h14M13 6l6 6-6 6"/>', back:'<path d="M19 12H5M11 6l-6 6 6 6"/>',
    sun:'<circle cx="12" cy="12" r="4.2"/><path d="M12 2v2.2M12 19.8V22M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M2 12h2.2M19.8 12H22M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6"/>', moon:'<path d="M20 14.6A8.2 8.2 0 1 1 9.4 4a6.6 6.6 0 0 0 10.6 10.6z"/>', star:'<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3l-5.6 2.9 1.1-6.2L3 9.6l6.2-.9z"/>', game:'<rect x="2" y="7" width="20" height="11" rx="5.5"/><path d="M7.5 10.5v4M5.5 12.5h4"/>'
  };
  const ic = (k, c='') => `<svg class="ic ${c}" viewBox="0 0 24 24" aria-hidden="true">${I[k]}</svg>`;
  const precioNum = '$' + Number(p.precio || 0).toLocaleString('es-AR');
  const precioHtml = esGratis
    ? `<div class="precio"><span class="p-now gratis">¡Gratis!</span></div>`
    : `<div class="precio"><span class="p-now">${precioNum}</span>${p.precioTachado && p.precioTachado > p.precio ? `<span class="p-old">$${Number(p.precioTachado).toLocaleString('es-AR')}</span>` : ''}${pct >= 5 ? `<span class="p-off">−${pct}%</span>` : ''}</div>`;
  const meta = [];
  if (p.nivel) meta.push([ 'cap', esc(p.nivel) + (p.nivelGrupo === '1ciclo' ? ' · 1.er ciclo' : p.nivelGrupo === '2ciclo' ? ' · 2.º ciclo' : '') ]);
  if (p.paginas) meta.push([ 'file', esc(p.paginas) + ' páginas' ]);
  if (p.formato) meta.push([ p.tipo === 'juego' ? 'game' : 'print', esc(String(p.formato).replace(/-/g, ' · ')) ]);
  const galeria = `<div class="gal" data-n="${fotos.length}"><div class="gal-track" id="gal">${fotos.map((f, k) => `<figure class="gal-s" id="f${k + 1}"><img src="${esc(imgOpt(f, 900))}" alt="${esc(nombre)}${k ? ' — página ' + (k + 1) : ''}" width="800" height="1000" ${k ? 'loading="lazy"' : 'fetchpriority="high"'} decoding="async" onerror="this.onerror=null;this.src='${esc(imgAbs(f))}'"></figure>`).join('')}</div>
    ${fotos.length > 1 ? `<div class="gal-n" aria-hidden="true"><span id="galN">1</span> / ${fotos.length}</div><div class="gal-th">${fotos.map((f, k) => `<a href="#f${k + 1}" data-k="${k}" class="${k ? '' : 'on'}" aria-label="Ver página ${k + 1}"><img src="${esc(imgOpt(f, 140))}" alt="" width="56" height="70" loading="lazy" decoding="async"></a>`).join('')}</div>` : ''}</div>`;
  const incluyeHtml = lista.length ? `<section class="blk"><h2>¿Qué incluye?</h2><ul class="inc">${lista.map(t => `<li>${ic('check')}<span>${esc(t)}</span></li>`).join('')}</ul></section>` : '';
  const largaHtml = parrafos.length ? `<section class="blk"><h2>Sobre este material</h2>${parrafos.length > 2 ? `<details class="mas"><summary><p>${esc(parrafos[0])}</p><span class="vm">Ver más</span></summary>${parrafos.slice(1).map(t => `<p>${esc(t)}</p>`).join('')}</details>` : parrafos.map(t => `<p>${esc(t)}</p>`).join('')}</section>` : (!lista.length && p.descripcionLarga ? `<section class="blk"><h2>Sobre este material</h2><p>${esc(p.descripcionLarga)}</p></section>` : '');
  const testsHtml = tests.length ? `<section class="blk"><h2>Lo que dicen las seños</h2><div class="tests">${tests.slice(0, 4).map(t => `<blockquote>${Number(t.estrellas) ? `<div class="est">${Array.from({ length: 5 }, (_, k) => ic('star', k < Number(t.estrellas) ? 'llena' : '')).join('')}</div>` : ''}<p>“${esc(t.texto || t)}”</p>${t.nombre || t.ciudad ? `<cite>— ${esc([t.nombre || 'Docente', t.ciudad].filter(Boolean).join(', '))}</cite>` : ''}</blockquote>`).join('')}</div></section>` : '';
  // "Completá con…": misma fecha/mes o misma temática
  const mismaEpoca = (o) => (o.meses || []).some(m => (p.meses || []).includes(m));
  const rel = productos.filter(o => o.id !== p.id).map(o => ({ o, s: (mismaEpoca(o) ? 3 : 0) + (o.tematica === p.tematica ? 1 : 0) + (o.acceso === 'gratis' ? -1 : 0) })).filter(x => x.s > 0).sort((a, b) => b.s - a.s).slice(0, 4).map(x => x.o);
  const relHtml = rel.length ? `<section class="blk"><h2>Completá con…</h2><div class="rel">${rel.map(o => `<a class="rc" href="${esc(o.id)}.html"><span class="rc-i"><img src="${esc(imgOpt(o.imagen, 360))}" alt="" width="360" height="450" loading="lazy" decoding="async" onerror="this.onerror=null;this.src='${esc(imgAbs(o.imagen))}'"></span><b>${esc(o.nombre)}</b><span class="rc-p">${o.acceso === 'gratis' ? '¡Gratis!' : '$' + Number(o.precio || 0).toLocaleString('es-AR')}</span></a>`).join('')}</div></section>` : '';
  const ext = /^https?:/i.test(compraUrl) ? 'target="_blank" rel="noopener"' : '';
  const ctaCompra = esGratis ? `${ic('gift')} Descargar gratis` : `${ic('bag')} Comprar ahora`;

  const html = `<!doctype html>
<html lang="es" data-theme="dark">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(titulo)}</title>
<meta name="description" content="${esc(metaDesc)}">
<link rel="canonical" href="${esc(url)}">
<meta name="robots" content="index,follow">
<meta name="theme-color" content="#0f1624">
<meta property="og:site_name" content="Cofre Didáctico">
<meta property="og:type" content="product">
<meta property="og:title" content="${esc(titulo)}">
<meta property="og:description" content="${esc(metaDesc)}">
<meta property="og:image" content="${esc(ogImg)}">${tieneOg ? `
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">` : ''}
<meta property="og:image:alt" content="${esc(nombre)} — Cofre Didáctico">
<meta property="og:url" content="${esc(url)}">
<meta property="og:locale" content="es_AR">
<meta property="product:price:amount" content="${esGratis ? '0' : String(p.precio || 0)}">
<meta property="product:price:currency" content="ARS">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(titulo)}">
<meta name="twitter:description" content="${esc(metaDesc)}">
<meta name="twitter:image" content="${esc(ogImg)}">
<script type="application/ld+json">${JSON.stringify(schema)}</script>
<script>try{var t=localStorage.getItem('tema');document.documentElement.setAttribute('data-theme',t==='light'?'light':'dark')}catch(e){}</script>
<link rel="icon" href="../logo.png">
<link rel="preconnect" href="https://wsrv.nl" crossorigin>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Outfit:wght@700;800&family=Inter:wght@400;600;700&display=swap" rel="stylesheet">
<style>
  :root{--pri:#4BA3F5;--pri2:#2A86E0;--acc:#FF8A4C;--acc2:#FF6B35;--ok:#2FBF71;--bg:#0f1624;--bg2:#141d2e;--card:#18233a;--line:#26344f;--ink:#EEF3FA;--ink2:#A9B6CB;--ink3:#7D8BA3;--sh:0 24px 50px -24px rgba(0,0,0,.7)}
  [data-theme=light]{--pri:#2196F3;--pri2:#1877d2;--bg:#FBF7F0;--bg2:#F4EEE3;--card:#fff;--line:#ece4d8;--ink:#12233A;--ink2:#4C5D70;--ink3:#7a8898;--sh:0 24px 50px -24px rgba(26,39,68,.35)}
  *{box-sizing:border-box}html{scroll-behavior:smooth}
  body{margin:0;font-family:Inter,system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;background:var(--bg);color:var(--ink);line-height:1.55;-webkit-font-smoothing:antialiased}
  a{color:var(--pri);text-decoration:none}
  .ic{width:1.15em;height:1.15em;flex:none;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;vertical-align:-.2em}
  .top{position:sticky;top:0;z-index:20;display:flex;align-items:center;gap:10px;padding:10px 16px;padding-top:calc(10px + env(safe-area-inset-top,0px));background:color-mix(in srgb,var(--bg) 86%,transparent);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);border-bottom:1px solid var(--line)}
  .top .brand{display:flex;align-items:center;gap:10px;color:var(--ink);font:800 1.05rem Outfit,sans-serif}.top .brand span{color:var(--acc)}
  .top img{width:34px;height:34px;border-radius:9px;background:#fff}
  .top .sp{flex:1}
  .ib{width:40px;height:40px;display:grid;place-items:center;border-radius:12px;border:1px solid var(--line);background:var(--card);color:var(--ink);cursor:pointer}
  .ib .ic{width:20px;height:20px}
  .wrap{max-width:1040px;margin:0 auto;padding:14px 16px 120px}
  .volver{display:inline-flex;align-items:center;gap:6px;color:var(--ink2);font-weight:700;font-size:.92rem;margin:4px 0 12px}
  .prod{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:36px;align-items:start}
  .prod>*{min-width:0}
  /* galería */
  .gal{position:relative}
  .gal-track{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;border-radius:20px;background:var(--card);border:1px solid var(--line);box-shadow:var(--sh)}
  .gal-track::-webkit-scrollbar{display:none}
  .gal-s{flex:0 0 100%;margin:0;scroll-snap-align:center;aspect-ratio:4/5;max-height:62vh;width:100%;display:grid;place-items:center;padding:12px}
  .gal-s img{width:100%;height:100%;object-fit:contain;border-radius:10px}
  .gal-n{position:absolute;top:12px;right:12px;padding:4px 10px;border-radius:99px;background:rgba(0,0,0,.55);color:#fff;font-size:.78rem;font-weight:700}
  .gal-th{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;margin-top:10px;padding:2px}
  .gal-th::-webkit-scrollbar{display:none}
  .gal-th a{flex:none;width:56px;height:70px;border-radius:10px;overflow:hidden;border:2px solid transparent;opacity:.65;transition:opacity .2s,border-color .2s;background:var(--card)}
  .gal-th a.on{border-color:var(--pri);opacity:1}
  .gal-th img{width:100%;height:100%;object-fit:cover;display:block}
  /* información */
  .chips{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px}
  .chip{display:inline-flex;align-items:center;gap:5px;background:color-mix(in srgb,var(--pri) 15%,transparent);color:var(--pri);font-weight:800;font-size:.74rem;padding:5px 11px;border-radius:99px;letter-spacing:.02em}
  .chip.n{background:color-mix(in srgb,var(--acc) 18%,transparent);color:var(--acc)}
  h1{font:800 clamp(1.55rem,6vw,2.2rem)/1.12 Outfit,sans-serif;margin:.1em 0 .35em;letter-spacing:-.01em;overflow-wrap:anywhere}
  .lead{color:var(--ink2);font-size:1rem;margin:0 0 14px}
  .meta{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:16px}
  .meta span{display:inline-flex;align-items:center;gap:6px;background:var(--card);border:1px solid var(--line);border-radius:12px;padding:7px 11px;font-size:.84rem;font-weight:700;color:var(--ink2)}
  .meta .ic{color:var(--pri)}
  .precio{display:flex;align-items:baseline;flex-wrap:wrap;gap:10px;margin:4px 0 14px}
  .p-now{font:800 2.2rem/1 Outfit,sans-serif;color:var(--ink)}.p-now.gratis{color:var(--ok)}
  .p-old{color:var(--ink3);text-decoration:line-through;font-weight:700}
  .p-off{background:var(--acc2);color:#fff;font-weight:800;padding:3px 9px;border-radius:8px;font-size:.85rem}
  .btn{display:flex;align-items:center;justify-content:center;gap:9px;font-weight:800;padding:15px 20px;border-radius:16px;font-size:1.04rem;width:100%;border:0;cursor:pointer;font-family:inherit}
  .buy{background:linear-gradient(135deg,var(--acc),var(--acc2));color:#fff;box-shadow:0 14px 26px -12px rgba(255,107,53,.7)}
  .buy:active,.bar .buy:active{transform:scale(.98)}
  .ghost{margin-top:10px;background:var(--card);border:1px solid var(--line);color:var(--ink);font-size:.95rem;padding:13px}
  .trust{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:14px 0 4px}
  .trust div{display:grid;justify-items:center;gap:4px;text-align:center;padding:10px 6px;border-radius:14px;background:var(--bg2);font-size:.74rem;font-weight:700;color:var(--ink2);line-height:1.25}
  .trust .ic{width:20px;height:20px;color:var(--ok)}
  .blk{margin-top:26px}
  .blk h2{font:800 1.2rem Outfit,sans-serif;margin:0 0 12px}
  .inc{list-style:none;margin:0;padding:0;display:grid;gap:8px}
  .inc li{display:flex;gap:10px;align-items:flex-start;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:11px 13px;font-size:.94rem}
  .inc .ic{color:#fff;background:var(--ok);border-radius:50%;padding:3px;width:20px;height:20px;margin-top:1px}
  .blk p{color:var(--ink2);margin:.5em 0}
  .mas summary{list-style:none;cursor:pointer}.mas summary::-webkit-details-marker{display:none}
  .mas summary p{display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;margin-bottom:4px}
  .mas[open] summary p{display:block}.mas .vm{color:var(--pri);font-weight:800;font-size:.9rem}.mas[open] .vm{display:none}
  .tests{display:grid;gap:10px}
  .tests blockquote{margin:0;padding:14px;border-radius:16px;background:var(--card);border:1px solid var(--line)}
  .tests blockquote p{margin:4px 0;color:var(--ink)}.tests cite{color:var(--ink3);font-size:.85rem;font-style:normal;font-weight:700}
  .est .ic{width:16px;height:16px;color:#F5B301}.est .ic.llena{fill:#F5B301}
  .rel{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
  .rc{display:grid;gap:6px;color:var(--ink)}
  .rc-i{display:block;aspect-ratio:4/5;border-radius:14px;overflow:hidden;background:var(--card);border:1px solid var(--line)}
  .rc-i img{width:100%;height:100%;object-fit:cover;display:block}
  .rc b{font-size:.88rem;line-height:1.3;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
  .rc-p{font-weight:800;color:var(--pri);font-size:.92rem}
  /* barra fija para comprar */
  .bar{position:fixed;left:0;right:0;bottom:0;z-index:30;display:flex;align-items:center;gap:12px;padding:10px 16px;padding-bottom:calc(10px + env(safe-area-inset-bottom,0px));background:color-mix(in srgb,var(--bg) 92%,transparent);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);border-top:1px solid var(--line);transform:translateY(110%);transition:transform .3s cubic-bezier(.2,.8,.2,1)}
  .bar.on{transform:none}
  .bar-t{flex:1;min-width:0}.bar-t b{display:block;font-size:.86rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.bar-t span{font:800 1.15rem Outfit,sans-serif}.bar-t s{color:var(--ink3);font-size:.8rem;margin-left:6px}
  .bar .buy{width:auto;padding:13px 20px;font-size:.98rem;white-space:nowrap}
  footer{text-align:center;padding:28px 20px 110px;color:var(--ink3);font-size:.88rem;border-top:1px solid var(--line)}
  @media(max-width:760px){.prod{grid-template-columns:minmax(0,1fr);gap:18px}.wrap{padding-top:8px}}
  @media(min-width:761px){.info{position:sticky;top:84px}.bar{display:none}footer{padding-bottom:30px}}
  @media (prefers-reduced-motion:reduce){html{scroll-behavior:auto}.bar{transition:none}}
</style>
</head>
<body>
<header class="top">
  <a class="brand" href="../"><img src="../logo.png" alt="" width="34" height="34">Cofre <span>Didáctico</span></a>
  <span class="sp"></span>
  <button class="ib" type="button" id="tema" aria-label="Cambiar a modo claro u oscuro">${ic('sun')}</button>
  <a class="ib" href="../#catalogo" aria-label="Ver todos los materiales">${ic('bag')}</a>
</header>
<main class="wrap">
  <a class="volver" href="../#catalogo">${ic('back')} Ver todos los materiales</a>
  <article class="prod">
    ${galeria}
    <div class="info">
      <div class="chips">${temaTxt ? `<span class="chip">${esc(temaTxt)}</span>` : ''}<span class="chip">${esc(tipoTxt)}</span>${p.etiqueta === 'nuevo' ? '<span class="chip n">Nuevo</span>' : ''}</div>
      <h1>${esc(nombre)}</h1>
      <p class="lead">${esc(descBase)}</p>
      ${meta.length ? `<div class="meta">${meta.map(([k, t]) => `<span>${ic(k)}${t}</span>`).join('')}</div>` : ''}
      ${precioHtml}
      <a class="btn buy" id="cta" href="${esc(compraUrl)}" ${ext} data-umami-event="comprar-landing" data-umami-event-id="${esc(p.id)}">${ctaCompra}</a>
      <div id="juegos" style="margin-top:16px"></div>
      <div class="trust"><div>${ic('bolt')}Descarga inmediata</div><div>${ic('lock')}Pago seguro</div><div>${ic('user')}Hecho por docente</div></div>
      ${incluyeHtml}
      ${largaHtml}
      ${testsHtml}
      <a class="btn ghost" href="../index.html#/producto/${esc(p.id)}">Ver en la tienda ${ic('arrow')}</a>
    </div>
  </article>
  ${relHtml}
</main>
<div class="bar" id="bar" aria-hidden="true"><div class="bar-t"><b>${esc(nombre)}</b><span>${esGratis ? '¡Gratis!' : precioNum}</span>${!esGratis && p.precioTachado > p.precio ? `<s>$${Number(p.precioTachado).toLocaleString('es-AR')}</s>` : ''}</div><a class="btn buy" href="${esc(compraUrl)}" ${ext} tabindex="-1" data-umami-event="comprar-landing-barra" data-umami-event-id="${esc(p.id)}">${esGratis ? 'Descargar' : 'Comprar'}</a></div>
<footer>
  © Cofre Didáctico · Materiales educativos para docentes · <a href="../">Ver todos los materiales</a> · <a href="../arrepentimiento.html">Botón de arrepentimiento</a>
</footer>
<script>
(function(){
  var g=document.getElementById('gal'),n=document.getElementById('galN'),th=[].slice.call(document.querySelectorAll('.gal-th a'));
  if(g){ g.addEventListener('scroll',function(){ var k=Math.round(g.scrollLeft/g.clientWidth); if(n) n.textContent=k+1; th.forEach(function(a,i){ a.classList.toggle('on',i===k); }); },{passive:true});
    th.forEach(function(a){ a.addEventListener('click',function(e){ e.preventDefault(); g.scrollTo({left:g.clientWidth*(+a.dataset.k),behavior:'smooth'}); }); }); }
  var cta=document.getElementById('cta'),bar=document.getElementById('bar');
  if(cta&&bar&&'IntersectionObserver' in window){ new IntersectionObserver(function(es){ var e=es[0]; var on=!e.isIntersecting&&e.boundingClientRect.top<0; bar.classList.toggle('on',on); bar.setAttribute('aria-hidden',on?'false':'true'); }).observe(cta); }
  var b=document.getElementById('tema'),h=document.documentElement,sun=b.innerHTML,moon='${ic('moon').replace(/'/g, "\\'")}';
  function pintar(){ b.innerHTML=h.getAttribute('data-theme')==='light'?moon:sun; }
  b.addEventListener('click',function(){ var t=h.getAttribute('data-theme')==='light'?'dark':'light'; h.setAttribute('data-theme',t); try{localStorage.setItem('tema',t)}catch(e){} pintar(); }); pintar();
})();
</script>
<script>
${PROBALO}
CofreProbalo(document.getElementById('juegos'), ${JSON.stringify({ id: p.id, link: p.link || '', linkHotmart: p.linkHotmart || '' }).replace(/</g, '\\u003c')}, '../');
</script>
<script defer src="https://cloud.umami.is/script.js" data-website-id="52b78f4b-a423-415e-bea9-beb9a2424bcc"></script>
</body>
</html>
`;
  fs.writeFileSync(path.join(OUT_DIR, `${p.id}.html`), html, 'utf8');
  n++;
}

// ── Sitemap.xml (home + secciones + todas las páginas de producto) ──
const fijas = [
  { u: BASE, p: '1.0' },
  { u: BASE + 'gratis.html', p: '0.8' },
  { u: BASE + 'interactivos.html', p: '0.7' },
  { u: BASE + 'herramientas.html', p: '0.6' }
];
// Pasapalabras y juegos publicados (los escribe el panel en plataformas/catalogo.json)
let juegos = [];
try {
  const cat = JSON.parse(fs.readFileSync(path.join(ROOT, 'plataformas', 'catalogo.json'), 'utf8'));
  for (const t of cat.temas || []) for (const u of [t.pp, t.hub, ...(t.juegos || []).map(j => j.u)]) if (/^https:\/\//.test(u || '') && !juegos.some(x => x.u === u)) juegos.push({ u, f: String(t.pub || '').slice(0, 10) || HOY });
} catch {}
const urls = fijas.map(f => `  <url><loc>${f.u}</loc><lastmod>${HOY}</lastmod><changefreq>weekly</changefreq><priority>${f.p}</priority></url>`)
  .concat(productos.map(p => `  <url><loc>${BASE}p/${p.id}.html</loc><lastmod>${HOY}</lastmod><changefreq>monthly</changefreq><priority>0.8</priority></url>`))
  .concat(juegos.map(x => `  <url><loc>${esc(x.u)}</loc><lastmod>${x.f}</lastmod><changefreq>monthly</changefreq><priority>0.7</priority></url>`));
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>
`;
fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), sitemap, 'utf8');
// el guardado automático solo suma la carpeta /p: el mapa del sitio se deja listo acá para que viaje en el mismo envío
if (process.env.GITHUB_ACTIONS) { try { execSync('git add sitemap.xml', { cwd: ROOT }); } catch {} }

console.log(`Generadas ${n} páginas de producto en /p/ + sitemap.xml con ${fijas.length + productos.length + juegos.length} URLs`);
