/* Cofre Didáctico · Mi biblioteca · Herramientas para docentes
   Se descarga solo cuando la docente abre la pestaña "Herramientas".
   · Cartelera del mes · Carteles con nombres · Ruleta de nombres · Temporizador del aula */
(() => {
  "use strict";
  const $h = (s, r = document) => r.querySelector(s), $$h = (s, r = document) => [...r.querySelectorAll(s)];
  const escH = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  const DIAS = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];
  const ST_K = "cofre-herramientas";
  const hoy = new Date();
  const base = { tool: null, mes: hoy.getDate() > 20 ? (hoy.getMonth() + 1) % 12 : hoy.getMonth(), anio: hoy.getDate() > 20 && hoy.getMonth() === 11 ? hoy.getFullYear() + 1 : hoy.getFullYear(), est: "color", may: true, pick: {}, piezas: { tit: true, cal: true, tarj: true, rot: true }, nombres: "", modelo: "banco", tema: "🌈", escuela: "", grado: "", credito: true, quitar: false, min: 5 };
  const H = Object.assign({}, base, (() => { try { return JSON.parse(localStorage.getItem(ST_K) || "{}"); } catch { return {}; } })());
  H.tool = null; if (H.anio < hoy.getFullYear() - 1) H.anio = hoy.getFullYear();
  const guardar = () => { try { const { tool, ...r } = H; localStorage.setItem(ST_K, JSON.stringify(r)); } catch {} };
  const comprador = () => { try { return Array.isArray(materiales) && materiales.length > 0; } catch { return false; } };
  const tieneMat = (id) => { try { return materiales.some((m) => m.id === id); } catch { return false; } };
  const catalogo = () => { try { return CATALOGO; } catch { return []; } };
  const avisar = (t) => { try { toast(t); } catch { alert(t); } };

  // ---------- estilos de color ----------
  const EST = {
    color: { n: "Colores", pal: ["#3B8FE0", "#F2A93B", "#E5484D", "#22A867", "#8B5CF6", "#EC4899", "#0EA5E9"], ink: "#1E2A44", suave: "#F4F7FC", papel: "#FFFFFF" },
    patrio: { n: "Celeste y blanco", pal: ["#5DA9E9", "#2F6FB5", "#F2B632", "#7CC0F0", "#3E83C8", "#E0A21F", "#4F9AD8"], ink: "#17325C", suave: "#EEF6FD", papel: "#FFFFFF" },
    pastel: { n: "Pastel", pal: ["#7FB3E8", "#F4B8C8", "#9ED8B4", "#F7D488", "#C3B1F0", "#F6B48F", "#8ED2D8"], ink: "#3B3550", suave: "#FBF8F3", papel: "#FFFFFF" },
    pintar: { n: "Para pintar", pal: ["#111111"], ink: "#111111", suave: "#FFFFFF", papel: "#FFFFFF", bn: true },
  };
  const est = () => EST[H.est] || EST.color;
  const col = (E, i) => E.pal[((i % E.pal.length) + E.pal.length) % E.pal.length];
  const osc = (hex, f = 0.62) => { const n = parseInt(hex.slice(1), 16); const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255; return "#" + [r, g, b].map((v) => Math.round(v * f).toString(16).padStart(2, "0")).join(""); };
  const U = (s) => (H.may ? String(s || "").toLocaleUpperCase("es-AR") : String(s || ""));

  // ---------- medir y escribir texto ----------
  const FT = "Outfit, 'Nunito', 'Trebuchet MS', Arial, sans-serif", FB = "Nunito, 'Trebuchet MS', Arial, sans-serif";
  const cv = document.createElement("canvas").getContext("2d");
  const medir = (t, fs, fam = FB, w = 800) => { cv.font = `${w} ${fs}px ${fam}`; return cv.measureText(t).width; };
  function cortar(t, maxW, fs, fam = FB, w = 800) { const out = []; String(t || "").split(/\n/).forEach((par) => { let l = ""; par.split(/\s+/).filter(Boolean).forEach((p) => { const k = l ? l + " " + p : p; if (medir(k, fs, fam, w) <= maxW || !l) l = k; else { out.push(l); l = p; } }); if (l) out.push(l); }); return out; }
  // ajusta el tamaño para que entre en maxL renglones y ninguna palabra se salga
  function bloque(t, x, y, maxW, fs, lh, maxL, o = {}) { const fam = o.t ? FT : FB, w = o.w || 800, r0 = lh / fs, min = o.min || 8; let L = cortar(t, maxW, fs, fam, w);
    const ancho = (A, f) => Math.max(0, ...A.map((l) => medir(l, f, fam, w)));
    while ((L.length > maxL || ancho(L, fs) > maxW) && fs > min) { fs -= 0.5; L = cortar(t, maxW, fs, fam, w); }
    lh = fs * r0; if (L.length > maxL) { L = L.slice(0, maxL); L[maxL - 1] = L[maxL - 1].replace(/\s*\S*$/, "") + "…"; }
    const anc = o.a === "m" ? "middle" : o.a === "e" ? "end" : "start";
    return { svg: L.map((l, i) => `<text x="${f2(x)}" y="${f2(y + i * lh)}" font-family="${fam}" font-weight="${w}" font-size="${f2(fs)}" fill="${o.c || "#1E2A44"}" text-anchor="${anc}"${o.ls ? ` letter-spacing="${o.ls}"` : ""}>${escH(l)}</text>`).join(""), n: L.length, fs, lh, h: (L.length - 1) * lh + fs }; }
  const f2 = (n) => Math.round(n * 10) / 10;
  const tx = (x, y, t, fs, o = {}) => `<text x="${f2(x)}" y="${f2(y)}" font-family="${o.t ? FT : FB}" font-weight="${o.w || 800}" font-size="${f2(fs)}" fill="${o.c || "#1E2A44"}" text-anchor="${o.a === "m" ? "middle" : o.a === "e" ? "end" : "start"}"${o.ls ? ` letter-spacing="${o.ls}"` : ""}${o.op ? ` opacity="${o.op}"` : ""}>${escH(t)}</text>`;
  const ajustar = (t, maxW, fs, fam = FT, w = 800) => { let f = fs; while (medir(t, f, fam, w) > maxW && f > 6) f -= 0.5; return f; };
  const svg = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${body}</svg>`;
  // emoji: en blanco y negro se ven en gris para pintar encima
  const emo = (e, cx, cy, s, E) => e === "FLAG" ? bandera(cx, cy, s * 0.95, E) : `<text x="${f2(cx)}" y="${f2(cy + s * 0.35)}" font-size="${f2(s)}" text-anchor="middle" font-family="'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',sans-serif"${E.bn ? ` style="filter:grayscale(1) contrast(1.4)" opacity=".55"` : ""}>${e}</text>`;
  function bandera(cx, cy, w, E) { const h = w * 0.64, x = cx - w / 2, y = cy - h / 2, c = E.bn ? "#fff" : "#74ACDF", st = `stroke="${E.bn ? "#111" : "#4F86BA"}" stroke-width="${E.bn ? 1.6 : 1}"`;
    return `<g><rect x="${f2(x - w * 0.05)}" y="${f2(y - h * 0.08)}" width="${f2(w * 0.035)}" height="${f2(h * 1.55)}" rx="2" fill="${E.bn ? "#fff" : "#8A6A4A"}" ${E.bn ? st : ""}/><rect x="${f2(x)}" y="${f2(y)}" width="${f2(w)}" height="${f2(h)}" fill="#fff"/><rect x="${f2(x)}" y="${f2(y)}" width="${f2(w)}" height="${f2(h / 3)}" fill="${c}"/><rect x="${f2(x)}" y="${f2(y + (2 * h) / 3)}" width="${f2(w)}" height="${f2(h / 3)}" fill="${c}"/><rect x="${f2(x)}" y="${f2(y)}" width="${f2(w)}" height="${f2(h)}" rx="${f2(w * 0.03)}" fill="none" ${st}/><circle cx="${f2(cx)}" cy="${f2(cy)}" r="${f2(h * 0.11)}" fill="${E.bn ? "#fff" : "#F6B40E"}" stroke="${E.bn ? "#111" : "#85340A"}" stroke-width="${E.bn ? 1.2 : 0.6}"/></g>`; }
  const credito = (w, h, E) => (H.credito || !comprador() ? tx(w - 22, h - 12, "Cofre Didáctico · cofredidactico.com.ar", 7.5, { a: "e", w: 700, c: E.bn ? "#888" : "#9AA3B5" }) : "");
  const marco = (w, h, E, c) => `<rect width="${w}" height="${h}" fill="${E.papel}"/><rect x="14" y="14" width="${w - 28}" height="${h - 28}" rx="24" fill="none" stroke="${E.bn ? "#111" : c}" stroke-width="5"/><rect x="24" y="24" width="${w - 48}" height="${h - 48}" rx="18" fill="none" stroke="${E.bn ? "#111" : c}" stroke-width="1.2" stroke-dasharray="5 5" opacity=".7"/>`;
  function banderines(x0, x1, y, n, E, s = 18) { const paso = (x1 - x0) / n; let o = `<path d="M${x0} ${y}Q${(x0 + x1) / 2} ${y + 10} ${x1} ${y}" stroke="${E.bn ? "#111" : "#6B7385"}" stroke-width="1.4" fill="none"/>`;
    for (let i = 0; i < n; i++) { const x = x0 + i * paso + paso * 0.1, yy = y + Math.sin((i / n) * Math.PI) * 9; o += `<path d="M${f2(x)} ${f2(yy)}L${f2(x + paso * 0.8)} ${f2(yy)}L${f2(x + paso * 0.4)} ${f2(yy + s * 1.6)}Z" fill="${E.bn ? "#fff" : col(E, i)}" ${E.bn ? `stroke="#111" stroke-width="1.2"` : ""}/>`; } return o; }

  // ---------- efemérides ----------
  let EFP = null; const efes = () => (EFP ||= fetch("bib/efemerides.json?v=2").then((r) => { if (!r.ok) throw new Error("No se pudieron cargar las efemérides."); return r.json(); }).catch((e) => { EFP = null; throw e; }));
  const domingo = (y, m, n) => { const d = new Date(y, m, 1); return new Date(y, m, 1 + ((7 - d.getDay()) % 7) + 7 * (n - 1)); };
  const PREG = { patria: "¿Qué pasó en esta fecha y por qué la recordamos?", memoria: "¿Por qué es importante recordar y cuidar la democracia?", cultura: "¿Qué tradiciones compartimos en nuestra familia?", escuela: "¿Qué nos gusta aprender y leer en la escuela?", ambiente: "¿Qué podemos hacer desde el aula para cuidar el ambiente?", salud: "¿Qué hábitos nos ayudan a crecer sanos?", derechos: "¿Cómo podemos tratarnos con respeto todos los días?", inclusion: "¿Qué podemos hacer para que todos puedan participar?", ciencia: "¿Qué nos gustaría investigar o descubrir?", america: "¿Qué sabemos de los pueblos de nuestro continente?", familia: "¿Qué momentos lindos compartimos en familia?" };
  const corto = (n) => { const s = String(n).replace(/^Día (Mundial|Internacional|Nacional) (de la |del |de los |de las |de )?/i, (m, a, b) => "Día " + (b || "de ")).replace(/ por la Verdad y la Justicia/, "").replace(/^Paso a la Inmortalidad del? /, ""); return s.length > 60 ? s.slice(0, 58).replace(/\s+\S*$/, "") + "…" : s; };
  function fechasMes(D) { const y = H.anio, m = H.mes, L = [];
    D.f.forEach((e) => { const [mm, dd] = e.k.split("-").map(Number); if (mm - 1 === m) L.push({ ...e, id: e.t + e.k + e.n.slice(0, 12), dia: dd }); });
    D.mov.forEach(([n, cat, d, mo, k, em]) => { const f = domingo(y, mo, k); if (f.getMonth() === m) L.push({ k: String(m + 1).padStart(2, "0") + "-" + String(f.getDate()).padStart(2, "0"), n, cat, d, t: "ar", em, id: "mov" + n, dia: f.getDate() }); });
    const C = catalogo();
    const STOP = new Set(["internacional", "mundial", "nacional", "plataforma", "interactiva", "general", "manuel", "conmemoracion", "aniversario", "primer", "segundo", "ciclo", "para", "desde"]), fold = (t) => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    const pal = (t) => new Set(fold(t).replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter((w) => w.length >= 4 && !STOP.has(w)).map((w) => w.slice(0, 6)));
    L.forEach((e) => { const A = pal(e.n); e.mats = C.filter((c) => c.fecha === e.k && [...pal(c.nombre)].some((w) => A.has(w))); });
    // íconos sin repetir dentro del mes
    const us = new Set(); L.sort((a, b) => a.dia - b.dia || (a.t === "ar" ? -1 : 1)).forEach((e) => { const c = [...(e.em || []), "⭐", "📌", "✨", "🌟", "🎈"]; e.ic = c.find((x) => !us.has(x)) || c[0]; us.add(e.ic); });
    return L; }
  const elegida = (e) => (H.pick[e.id] != null ? H.pick[e.id] : e.t === "ar" || e.mats.length > 0);

  // ---------- piezas de la cartelera ----------
  const P = [595, 842], Lw = [842, 595];
  function pTitulo(L, E) { const [w, h] = Lw, mes = MESES[H.mes].toUpperCase(); let s = marco(w, h, E, col(E, 0)) + banderines(40, w - 40, 30, 16, E);
    const linea = [H.escuela, H.grado].filter(Boolean).join(" · ") || "Fechas para recordar, pensar y celebrar";
    s += tx(w / 2, 214, U("Efemérides de"), ajustar(U("Efemérides de"), 420, 34, FB, 900), { a: "m", w: 900, c: E.bn ? "#111" : col(E, 1), ls: ".14em" });
    const fs = ajustar(mes, w - 220, 128, FT, 800); s += (E.bn ? "" : tx(w / 2 + 4, 344 + 5, mes, fs, { a: "m", t: 1, c: "#D7DEEA" })) + `<text x="${w / 2}" y="344" font-family="${FT}" font-weight="800" font-size="${fs}" text-anchor="middle" fill="${E.bn ? "#fff" : E.ink}" ${E.bn ? `stroke="#111" stroke-width="2.5"` : ""}>${escH(mes)}</text>`;
    s += tx(w / 2, 404, U(linea), ajustar(U(linea), w - 240, 22, FB, 800), { a: "m", c: "#4A5468" });
    const pos = [[118, 150], [w - 118, 150], [118, h - 110], [w - 118, h - 110], [w / 2 - 210, h - 86], [w / 2 + 210, h - 86]];
    pos.forEach(([x, y], i) => { const e = L[i % Math.max(1, L.length)]; s += `<circle cx="${x}" cy="${y}" r="${i > 3 ? 40 : 52}" fill="${E.bn ? "#fff" : col(E, i)}" ${E.bn ? `stroke="#111" stroke-dasharray="4 3"` : `opacity=".16"`}/>` + (e ? emo(e.ic, x, y, i > 3 ? 46 : 60, E) : ""); });
    return { w, h, n: "Título del mes", svg: svg(w, h, s + credito(w, h, E)) }; }
  function pCalendario(L, E) { const [w, h] = Lw, y = H.anio, m = H.mes, sh = (new Date(y, m, 1).getDay() + 6) % 7, nd = new Date(y, m + 1, 0).getDate(), nf = Math.ceil((sh + nd) / 7), D = {};
    L.forEach((e) => (D[e.dia] = D[e.dia] || []).push(e));
    let s = `<rect width="${w}" height="${h}" fill="${E.papel}"/><rect x="8" y="8" width="${w - 16}" height="${h - 16}" rx="22" fill="none" stroke="${E.bn ? "#111" : col(E, 0)}" stroke-width="4"/>`;
    const tit = U(`${MESES[m]} ${y}`); s += `<rect x="${w / 2 - 160}" y="22" width="320" height="46" rx="12" fill="${E.bn ? "#fff" : col(E, 0)}" ${E.bn ? `stroke="#111" stroke-width="2"` : ""}/>` + tx(w / 2, 55, tit, ajustar(tit, 290, 26, FT), { a: "m", t: 1, c: E.bn ? "#111" : "#fff" }) + tx(w / 2, 86, U("Efemérides del mes"), 11, { a: "m", w: 800, c: "#5A6478", ls: ".18em" });
    const gx = 24, gy = 98, gw = w - 48, cw = gw / 7, hh = 24, ch = (h - gy - hh - 26) / nf;
    DIAS.forEach((d, i) => { s += `<rect x="${f2(gx + i * cw + 2)}" y="${gy}" width="${f2(cw - 4)}" height="${hh - 3}" rx="7" fill="${E.bn ? "#fff" : i > 4 ? osc(col(E, 0), 0.85) : col(E, 0)}" ${E.bn ? `stroke="#111"` : ""}/>` + tx(gx + i * cw + cw / 2, gy + 15.5, U(d), ajustar(U(d), cw - 10, 10.5, FB, 900), { a: "m", w: 900, c: E.bn ? "#111" : "#fff" }); });
    for (let i = 0; i < nf * 7; i++) { const dia = i - sh + 1, x = gx + (i % 7) * cw, yy = gy + hh + Math.floor(i / 7) * ch; if (dia < 1 || dia > nd) continue;
      const Ls = D[dia] || [], fin = i % 7 > 4, c = Ls.length ? col(E, L.indexOf(Ls[0]) + 1) : null, fer = Ls.some((e) => e.fer);
      s += `<rect x="${f2(x + 2)}" y="${f2(yy + 2)}" width="${f2(cw - 4)}" height="${f2(ch - 4)}" rx="8" fill="${E.bn ? "#fff" : Ls.length ? c : fin ? E.suave : "#fff"}" ${Ls.length && !E.bn ? `fill-opacity=".14"` : ""} stroke="${E.bn ? "#111" : Ls.length ? c : "#D5DCE8"}" stroke-width="${Ls.length ? 2 : 1}"/>`;
      s += tx(x + 9, yy + 19, String(dia), 15, { t: 1, c: E.bn ? "#111" : Ls.length ? osc(c, 0.6) : fin ? "#8A94A6" : E.ink });
      if (fer) s += `<rect x="${f2(x + cw - 54)}" y="${f2(yy + 8)}" width="46" height="13" rx="6.5" fill="${E.bn ? "#fff" : "#E5484D"}" ${E.bn ? `stroke="#111" stroke-width=".8"` : ""}/>` + tx(x + cw - 31, yy + 17.6, "FERIADO", 7, { a: "m", w: 900, c: E.bn ? "#111" : "#fff" });
      if (!Ls.length) continue; const isz = Math.min(ch * 0.38, cw * 0.3);
      s += bloque(U(Ls.map((e) => corto(e.n)).join(" · ")), x + 8, yy + 33, cw - 16, 8.8, 10, Math.max(2, Math.floor((ch - 40 - isz) / 10) + 1), { w: 800, c: E.ink, min: 5.5 }).svg + emo(Ls[0].ic, x + cw - 6 - isz / 2, yy + ch - 6 - isz / 2, isz, E); }
    return { w, h, n: "Calendario del mes", svg: svg(w, h, s + credito(w, h, E)) }; }
  function tarjeta(e, i, E) { const [w, h] = P, c = col(E, i + 1), oc = E.bn ? "#111" : osc(c, 0.55), c1 = H.may; let s = `<rect width="${w}" height="${h}" fill="${E.papel}"/><rect x="16" y="16" width="${w - 32}" height="${h - 32}" rx="26" fill="none" stroke="${E.bn ? "#111" : c}" stroke-width="5"/>`;
    s += `<path d="M16 42a26 26 0 0 1 26-26h${w - 84}a26 26 0 0 1 26 26v172H16Z" fill="${E.bn ? "#fff" : c}" ${E.bn ? `stroke="#111" stroke-width="2"` : ""}/>`;
    s += `<circle cx="112" cy="116" r="74" fill="#fff" ${E.bn ? `stroke="#111" stroke-width="2"` : ""}/><circle cx="112" cy="116" r="66" fill="none" stroke="${E.bn ? "#111" : c}" stroke-width="2" stroke-dasharray="4 4"/>` + tx(112, 130, String(e.dia), 64, { a: "m", t: 1, c: oc }) + tx(112, 160, MESES[H.mes].toUpperCase(), ajustar(MESES[H.mes].toUpperCase(), 100, 15, FB, 900), { a: "m", w: 900, c: oc, ls: ".08em" });
    const chip = U(e.t === "int" ? "Día internacional" : e.cat === "patria" ? "Fecha patria" : "Efeméride"), chw = medir(chip, 9.5, FB, 900) + 24;
    s += `<rect x="208" y="50" width="${f2(chw)}" height="20" rx="10" fill="#fff" ${E.bn ? `stroke="#111"` : ""}/>` + tx(208 + chw / 2, 63.5, chip, 9.5, { a: "m", w: 900, c: oc, ls: ".06em" });
    if (e.fer) s += `<rect x="${f2(214 + chw)}" y="50" width="66" height="20" rx="10" fill="${E.bn ? "#fff" : "#E5484D"}" stroke="${E.bn ? "#111" : "#fff"}" stroke-width="1.5"/>` + tx(247 + chw, 63.5, "FERIADO", 9.5, { a: "m", w: 900, c: E.bn ? "#111" : "#fff" });
    s += bloque(U(e.n), 208, 110, 345, 30, 33, 3, { t: 1, w: 800, c: E.bn ? "#111" : "#fff", min: 15 }).svg;
    const texto = c1 ? (String(e.d).match(/[^.!?]+[.!?]+(\s|$)/g) || [e.d]).slice(0, 2).join("").trim() : e.d, preg = (e.cat === "familia" && !/padre|madre|infanc|famil|abuel|niñ/i.test(e.n)) ? "¿Cómo cuidan y ayudan estas personas a nuestra comunidad?" : PREG[e.cat] || "¿Qué aprendimos de esta fecha?";
    const dos = !!e.dato, bw = dos ? 255 : 535, bfs = c1 ? 15 : 13.5, blh = c1 ? 20 : 18.5, m0 = bloque(U(texto), 0, 0, 480, c1 ? 18 : 16, c1 ? 24.5 : 22, c1 ? 5 : 6, { w: 700, min: 11 });
    const mb = [dos ? e.dato : "", preg].map((x) => (x ? bloque(U(x), 0, 0, bw - 32, bfs, blh, 5, { w: 700, min: 9 }) : { n: 0, lh: 0 }));
    const bh = Math.max(104, 66 + Math.max(...mb.map((m) => (m.n - 1) * m.lh)) + 22), th = m0.h, libre = Math.max(0, 808 - 236 - 200 - 30 - th - 30 - bh), extra = Math.min(70, libre * 0.5), gap = (libre - extra) / 3, r = 100 + extra / 2, cy = 236 + gap * 0.6 + r, y0 = cy + r + 30 + gap, by = Math.min(808 - bh, y0 + th + 30 + gap);
    s += `<circle cx="${w / 2}" cy="${f2(cy)}" r="${f2(r)}" fill="${E.bn ? "#fff" : c}" ${E.bn ? `stroke="#111" stroke-dasharray="5 4"` : `opacity=".15"`}/>` + emo(e.ic, w / 2, cy, r * 1.25, E);
    s += bloque(U(texto), w / 2, y0 + m0.fs * 0.8, 480, c1 ? 18 : 16, c1 ? 24.5 : 22, c1 ? 5 : 6, { a: "m", w: 700, c: E.ink, min: 11 }).svg;
    const caja = (x, ic, tit, t, cc) => `<rect x="${x}" y="${f2(by)}" width="${bw}" height="${f2(bh)}" rx="18" fill="${E.bn ? "#fff" : cc}" fill-opacity="${E.bn ? 1 : 0.1}" stroke="${E.bn ? "#111" : cc}" stroke-width="2"/>` + emo(ic, x + 28, by + 26, 20, { bn: false }) + tx(x + 46, by + 31, U(tit), 12.5, { w: 900, c: E.bn ? "#111" : osc(cc, 0.6), ls: ".04em" }) + bloque(U(t), x + 16, by + 62, bw - 32, bfs, blh, 5, { w: 700, c: E.ink, min: 9 }).svg;
    s += dos ? caja(30, "💡", "¿Sabías que…?", e.dato, col(E, i + 2)) + caja(w - 30 - bw, "💭", "Pensamos juntos", preg, col(E, i + 3)) : caja(30, "💭", "Pensamos juntos", preg, col(E, i + 3));
    return s + credito(w, h, E); }
  function pTarjetas(L, E) { const out = []; for (let i = 0; i < L.length; i += 2) { const [w, h] = Lw; let s = `<rect width="${w}" height="${h}" fill="#fff"/>`;
      [L[i], L[i + 1]].forEach((e, q) => { if (e) s += `<svg x="${(q * w) / 2}" y="0" width="${w / 2}" height="${h}" viewBox="0 0 ${P[0]} ${P[1]}">${tarjeta(e, i + q, E)}</svg>`; });
      s += `<line x1="${w / 2}" y1="12" x2="${w / 2}" y2="${h - 12}" stroke="#9AA3B5" stroke-width=".8" stroke-dasharray="6 5"/>`;
      out.push({ w, h, n: `Tarjetas ${L[i].dia}${L[i + 1] ? " y " + L[i + 1].dia : ""} de ${MESES[H.mes]}`, svg: svg(w, h, s) }); } return out; }
  function pRotulos(L, E) { const [w, h] = P, out = [], cw = (w - 60) / 2, chh = (h - 70) / 4;
    for (let p = 0; p < L.length; p += 8) { let s = `<rect width="${w}" height="${h}" fill="#fff"/>`;
      L.slice(p, p + 8).forEach((e, q) => { const i = p + q, x = 30 + (q % 2) * cw, y = 35 + Math.floor(q / 2) * chh, c = col(E, i + 1), f = U(`${e.dia} de ${MESES[H.mes]}`);
        s += `<rect x="${f2(x + 8)}" y="${f2(y + 8)}" width="${f2(cw - 16)}" height="${f2(chh - 16)}" rx="18" fill="#fff" stroke="${E.bn ? "#111" : c}" stroke-width="3"/><path d="M${f2(x + 8)} ${f2(y + 26)}a18 18 0 0 1 18-18h${f2(cw - 52)}a18 18 0 0 1 18 18v32H${f2(x + 8)}Z" fill="${E.bn ? "#fff" : c}" ${E.bn ? `stroke="#111" stroke-width="1.5"` : ""}/>`;
        s += tx(x + 24, y + 47, f, ajustar(f, cw - 60, 17, FT), { t: 1, c: E.bn ? "#111" : "#fff" }) + emo(e.ic, x + cw - 56, y + chh / 2 + 22, 54, E) + bloque(U(e.n), x + 24, y + 92, cw - 120, 15, 19, 4, { t: 1, w: 800, c: E.ink, min: 9 }).svg; });
      for (let r = 1; r < 4; r++) s += `<line x1="20" y1="${f2(35 + r * chh)}" x2="${w - 20}" y2="${f2(35 + r * chh)}" stroke="#B8C1D1" stroke-width=".7" stroke-dasharray="6 5"/>`;
      s += `<line x1="${w / 2}" y1="25" x2="${w / 2}" y2="${h - 30}" stroke="#B8C1D1" stroke-width=".7" stroke-dasharray="6 5"/>`;
      out.push({ w, h, n: `Rótulos ${p / 8 + 1}`, svg: svg(w, h, s + credito(w, h, E)) }); } return out; }

  // ---------- carteles con nombres ----------
  const TEMAS = ["🌈", "⭐", "🦕", "🚀", "🌻", "⚽", "🐾", "🦋", "🐝", "🍎", "🎨", "📚"];
  const nombresLista = () => H.nombres.split(/\n|,/).map((x) => x.trim()).filter(Boolean).slice(0, 60);
  function cartelNombre(n, i, x, y, w, h, E, invertido) { const c = col(E, i), nm = U(n); let s = `<g${invertido ? ` transform="rotate(180 ${f2(x + w / 2)} ${f2(y + h / 2)})"` : ""}>`;
    s += `<rect x="${f2(x + 6)}" y="${f2(y + 6)}" width="${f2(w - 12)}" height="${f2(h - 12)}" rx="${f2(Math.min(26, h * 0.12))}" fill="${E.bn ? "#fff" : c}" fill-opacity="${E.bn ? 1 : 0.12}" stroke="${E.bn ? "#111" : c}" stroke-width="${f2(Math.max(2.5, h * 0.018))}"/>`;
    const es = Math.min(h * 0.4, w * 0.12); s += emo(H.tema, x + 16 + es * 0.6, y + h / 2, es, E) + emo(H.tema, x + w - 16 - es * 0.6, y + h / 2, es, E);
    const maxW = w - 2 * (es * 1.2 + 20), fs = ajustar(nm, maxW, h * 0.42, FT, 800);
    s += `<text x="${f2(x + w / 2)}" y="${f2(y + h / 2 + fs * 0.35)}" font-family="${FT}" font-weight="800" font-size="${f2(fs)}" text-anchor="middle" fill="${E.bn ? "#fff" : osc(c, 0.55)}" ${E.bn ? `stroke="#111" stroke-width="${f2(Math.max(1.2, fs * 0.03))}"` : ""}>${escH(nm)}</text>`;
    if (H.grado && h > 90) s += tx(x + w / 2, y + h - 16, U(H.grado), Math.min(13, h * 0.08), { a: "m", w: 800, c: "#6B7385" });
    return s + "</g>"; }
  function pNombres(E) { const L = nombresLista(); if (!L.length) return []; const out = [];
    if (H.modelo === "banco") L.forEach((n, i) => { const [w, h] = Lw; let s = `<rect width="${w}" height="${h}" fill="#fff"/>` + cartelNombre(n, i, 30, 20, w - 60, h / 2 - 34, E, true) + cartelNombre(n, i, 30, h / 2 + 14, w - 60, h / 2 - 34, E, false) + `<line x1="20" y1="${h / 2}" x2="${w - 20}" y2="${h / 2}" stroke="#9AA3B5" stroke-width=".8" stroke-dasharray="6 5"/>` + tx(w / 2, h / 2 - 4, "doblar por la línea", 7, { a: "m", w: 700, c: "#9AA3B5" }); out.push({ w, h, n: `Banco · ${n}`, svg: svg(w, h, s + credito(w, h, E)) }); });
    else { const [w, h] = P, [cols, rows] = H.modelo === "perchero" ? [1, 4] : [2, 6], cw = (w - 40) / cols, ch = (h - 50) / rows, por = cols * rows;
      for (let p = 0; p < L.length; p += por) { let s = `<rect width="${w}" height="${h}" fill="#fff"/>`; L.slice(p, p + por).forEach((n, q) => { s += cartelNombre(n, p + q, 20 + (q % cols) * cw, 20 + Math.floor(q / cols) * ch, cw, ch, E, false); }); out.push({ w, h, n: `${H.modelo === "perchero" ? "Percheros" : "Etiquetas"} ${p / por + 1}`, svg: svg(w, h, s + credito(w, h, E)) }); } }
    return out; }

  // ---------- imprimir y PDF ----------
  let fuentesP = null;
  function fuentesSvg() { return (fuentesP ||= (async () => { try { const css = await fetch("https://fonts.googleapis.com/css2?family=Outfit:wght@800&family=Nunito:wght@700;800;900&display=swap").then((r) => r.text());
      const caras = [...css.matchAll(/\/\*\s*latin\s*\*\/\s*@font-face\s*{([^}]*)}/g)].map((m) => m[1]);
      const out = await Promise.all(caras.map(async (c) => { const fam = (c.match(/font-family:\s*'([^']+)'/) || [])[1], w = (c.match(/font-weight:\s*(\d+)/) || [])[1], u = (c.match(/url\((https:[^)]+)\)/) || [])[1]; if (!fam || !u) return "";
        const b = await fetch(u).then((r) => r.arrayBuffer()); let bin = ""; const a = new Uint8Array(b); for (let i = 0; i < a.length; i += 0x8000) bin += String.fromCharCode.apply(null, a.subarray(i, i + 0x8000));
        return `@font-face{font-family:'${fam}';font-weight:${w};src:url(data:font/woff2;base64,${btoa(bin)}) format('woff2')}`; }));
      return out.join(""); } catch { return ""; } })()); }
  async function aPng(p, fcss) { const s = p.svg.replace(/^<svg([^>]*)>/, (m, a) => `<svg${a}><style>${fcss}</style>`), url = URL.createObjectURL(new Blob([s], { type: "image/svg+xml" }));
    try { const img = new Image(); img.decoding = "async"; await new Promise((ok, no) => { img.onload = ok; img.onerror = () => no(new Error("No se pudo dibujar una hoja.")); img.src = url; });
      const k = 2, c = document.createElement("canvas"); c.width = p.w * k; c.height = p.h * k; const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
      return await new Promise((ok) => c.toBlob(ok, "image/jpeg", 0.9)); } finally { URL.revokeObjectURL(url); } }
  async function descargarPdf(pags, nombre, btn) { if (!pags.length) return avisar("No hay hojas para descargar."); const t0 = btn ? btn.textContent : ""; if (btn) { btn.disabled = true; btn.textContent = "Armando el PDF…"; }
    try { await cargarScript(LIBS.pdf); const { PDFDocument } = window.PDFLib, doc = await PDFDocument.create(), fcss = await fuentesSvg();
      for (let i = 0; i < pags.length; i++) { if (btn) btn.textContent = `Armando el PDF… ${i + 1}/${pags.length}`; const b = await aPng(pags[i], fcss), im = await doc.embedJpg(await b.arrayBuffer()), pg = doc.addPage([pags[i].w, pags[i].h]); pg.drawImage(im, { x: 0, y: 0, width: pags[i].w, height: pags[i].h }); await new Promise((r) => setTimeout(r, 0)); }
      doc.setTitle(nombre); doc.setAuthor("Cofre Didáctico"); const bytes = await doc.save(), blob = new Blob([bytes], { type: "application/pdf" }), a = document.createElement("a");
      a.href = URL.createObjectURL(blob); a.download = nombre.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^\w ()-]/g, "").trim() + ".pdf"; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
      avisar("📄 PDF listo, revisá tus descargas"); }
    catch (e) { console.error(e); avisar(e.message || "No se pudo armar el PDF. Probá con Imprimir."); }
    finally { if (btn) { btn.disabled = false; btn.textContent = t0; } } }
  function imprimir(pags) { if (!pags.length) return avisar("No hay hojas para imprimir."); let box = $h("#hrPrint"); if (!box) { box = document.createElement("div"); box.id = "hrPrint"; document.body.appendChild(box); }
    box.innerHTML = pags.map((p) => `<div class="hr-hoja${p.w > p.h ? " l" : ""}">${p.svg}</div>`).join(""); document.body.classList.add("hr-imprimiendo");
    const fin = () => { document.body.classList.remove("hr-imprimiendo"); box.innerHTML = ""; removeEventListener("afterprint", fin); }; addEventListener("afterprint", fin); setTimeout(() => window.print(), 60); }

  // ---------- interfaz ----------
  const TOOLS = [["cartelera", "📌", "Cartelera del mes", "Título, calendario ilustrado, una tarjeta por fecha y rótulos, listos para imprimir."], ["nombres", "🏷️", "Carteles con nombres", "Para el banco, el perchero o las etiquetas de los cuadernos, con el nombre de cada chico."], ["ruleta", "🎡", "Ruleta de nombres", "¿A quién le toca? Para elegir al azar en el pizarrón o el proyector."], ["reloj", "⏱️", "Temporizador del aula", "Un reloj grande para las consignas con tiempo, con aviso al terminar."]];
  let root = null, pags = [];
  function pintar() { if (!root) return; const t = TOOLS.find((x) => x[0] === H.tool);
    root.innerHTML = !t ? `<div class="hr-h"><h2>🧰 Herramientas para tu aula</h2><p>Gratis para vos, todo el año. Se arman en tu celular o compu, listas para imprimir.</p></div>
      <div class="hr-grid">${TOOLS.map(([k, ic, n, d]) => `<button type="button" class="hr-card" data-hrtool="${k}"><span class="hr-ic" aria-hidden="true">${ic}</span><b>${n}</b><small>${d}</small><span class="hr-go" aria-hidden="true">Abrir →</span></button>`).join("")}</div>
      <p class="hr-pie">💡 ¿Te gustaría otra herramienta? Contanos en <button type="button" class="btn-link" data-hrideas>Elegí el próximo material</button>.</p>`
      : `<div class="hr-top"><button type="button" class="btn btn-ghost btn-sm" data-hrtool="">← Herramientas</button><h2>${t[1]} ${t[2]}</h2></div><div class="hr-body" id="hrBody"><div class="skel" style="height:220px"></div></div>`;
    if (t) ({ cartelera: uiCartelera, nombres: uiNombres, ruleta: uiRuleta, reloj: uiReloj })[t[0]](); }
  const pills = (attr, L, cur) => `<div class="hr-pills" role="group">${L.map(([k, n]) => `<button type="button" data-${attr}="${k}" aria-pressed="${String(cur) === String(k)}">${n}</button>`).join("")}</div>`;
  const estilos = () => `<div class="hr-f"><label>Estilo</label>${pills("hrest", Object.entries(EST).map(([k, v]) => [k, `<i class="hr-sw">${v.pal.slice(0, 3).map((c) => `<span style="background:${v.bn ? "#fff" : c}"></span>`).join("")}</i>${v.n}`]), H.est)}</div>`;
  const letra = () => `<div class="hr-f"><label>Letra</label>${pills("hrmay", [[1, "IMPRENTA MAYÚSCULA"], [0, "Minúscula"]], H.may ? 1 : 0)}</div>`;
  const marca = () => comprador() ? `<label class="hr-chk"><input type="checkbox" data-hrcred ${H.credito ? "" : "checked"}> Sin el crédito de Cofre Didáctico al pie <small>(beneficio por tener materiales)</small></label>` : `<p class="hr-nota">Las hojas llevan un pequeño crédito de Cofre Didáctico al pie. Con cualquier material de la tienda lo podés quitar.</p>`;
  function vista(L, nombreArch) { pags = L; const ok = L.length;
    return `<div class="hr-acts"><button type="button" class="btn btn-primary" data-hrpdf ${ok ? "" : "disabled"}>⬇ Descargar PDF</button><button type="button" class="btn btn-soft" data-hrprint ${ok ? "" : "disabled"}>🖨️ Imprimir</button><span class="hr-n">${ok} ${ok === 1 ? "hoja" : "hojas"}</span></div>
      <div class="hr-prev" data-hrarch="${escH(nombreArch)}">${L.map((p, i) => `<figure class="hr-pg${p.w > p.h ? " l" : ""}"><div class="hr-pgin" data-i="${i}"></div><figcaption>${escH(p.n)}</figcaption></figure>`).join("") || `<p class="hr-nota">Todavía no hay hojas para mostrar.</p>`}</div>`; }
  // las vistas previas se dibujan de a poco para que el celular no se trabe
  async function dibujarPrevias() { const tok = (dibujarPrevias.t = (dibujarPrevias.t || 0) + 1); for (const el of $$h(".hr-pgin", root)) { if (tok !== dibujarPrevias.t) return; const p = pags[+el.dataset.i]; if (p) el.innerHTML = p.svg; await new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0))); } }

  async function uiCartelera() { const b = $h("#hrBody"); let D; try { D = await efes(); } catch (e) { b.innerHTML = `<p class="hr-nota">⚠️ ${escH(e.message)} <button type="button" class="btn-link" data-hrtool="cartelera">Reintentar</button></p>`; return; }
    const L = fechasMes(D), on = L.filter(elegida), E = est();
    const piezas = [["tit", "Título del mes"], ["cal", "Calendario"], ["tarj", "Tarjetas (2 por hoja)"], ["rot", "Rótulos (8 por hoja)"]];
    const out = [...(H.piezas.tit ? [pTitulo(on, E)] : []), ...(H.piezas.cal ? [pCalendario(on, E)] : []), ...(H.piezas.tarj ? pTarjetas(on, E) : []), ...(H.piezas.rot ? pRotulos(on, E) : [])];
    b.innerHTML = `<div class="hr-cols"><aside class="hr-side">
      <div class="hr-f"><label>Mes</label><div class="hr-meses">${MESES.map((m, i) => `<button type="button" data-hrmes="${i}" aria-pressed="${i === H.mes}">${m.slice(0, 3)}</button>`).join("")}</div><div class="hr-anio"><button type="button" class="btn btn-ghost btn-sm" data-hranio="-1" aria-label="Año anterior">‹</button><b>${H.anio}</b><button type="button" class="btn btn-ghost btn-sm" data-hranio="1" aria-label="Año siguiente">›</button></div></div>
      <div class="hr-f"><label>Fechas de ${MESES[H.mes]} <small>${on.length} de ${L.length}</small></label><div class="hr-fechas">${L.map((e) => `<label class="hr-fe${elegida(e) ? " on" : ""}"><input type="checkbox" data-hrpick="${escH(e.id)}" ${elegida(e) ? "checked" : ""}><span class="hr-d">${e.dia}</span><span class="hr-fn"><b>${escH(e.n)}</b><small>${e.t === "ar" ? "Argentina" : "Internacional"}${e.fer ? " · feriado" : ""}</small>${e.mats.length ? (e.mats.some((m) => tieneMat(m.id)) ? `<em class="hr-tengo">📘 Tenés el material</em>` : `<a class="hr-mat" href="p/${encodeURIComponent(e.mats[0].id)}.html" target="_blank" rel="noopener">📘 Hay material de Cofre para esta fecha →</a>`) : ""}</span></label>`).join("") || `<p class="hr-nota">No hay efemérides cargadas para este mes.</p>`}</div></div>
      <div class="hr-f"><label>Qué armar</label><div class="hr-pzs">${piezas.map(([k, n]) => `<label class="hr-chk"><input type="checkbox" data-hrpz="${k}" ${H.piezas[k] ? "checked" : ""}> ${n}</label>`).join("")}</div></div>
      ${estilos()}${letra()}
      <div class="hr-f"><label>Escuela y grado <small>(opcional, va en el título)</small></label><div class="hr-2"><input class="inp" data-hrc="escuela" value="${escH(H.escuela)}" placeholder="Escuela N.º 12" maxlength="60"><input class="inp" data-hrc="grado" value="${escH(H.grado)}" placeholder="3.º A" maxlength="30"></div></div>
      ${marca()}</aside><section class="hr-main">${vista(out, `Cartelera ${MESES[H.mes]} ${H.anio}`)}</section></div>`;
    dibujarPrevias(); }
  function uiNombres() { const b = $h("#hrBody"), E = est(), out = pNombres(E), n = nombresLista().length;
    b.innerHTML = `<div class="hr-cols"><aside class="hr-side">
      <div class="hr-f"><label>Nombres <small>(uno por renglón · ${n})</small></label><textarea class="inp" rows="8" data-hrnom placeholder="Sofía&#10;Mateo&#10;Valentina">${escH(H.nombres)}</textarea><small class="hr-nota">Se guardan solo en este dispositivo. También los usa la ruleta.</small></div>
      <div class="hr-f"><label>Modelo</label>${pills("hrmod", [["banco", "Cartel de banco (se dobla)"], ["perchero", "Perchero · 4 por hoja"], ["etiqueta", "Etiquetas · 12 por hoja"]], H.modelo)}</div>
      <div class="hr-f"><label>Dibujo</label><div class="hr-temas">${TEMAS.map((t) => `<button type="button" data-hrtema="${t}" aria-pressed="${t === H.tema}">${t}</button>`).join("")}</div></div>
      ${estilos()}${letra()}
      <div class="hr-f"><label>Grado <small>(opcional)</small></label><input class="inp" data-hrc="grado" value="${escH(H.grado)}" placeholder="3.º A" maxlength="30"></div>
      ${marca()}</aside><section class="hr-main">${n ? vista(out, `Carteles con nombres`) : `<div class="hr-vacio"><span>🏷️</span><b>Escribí los nombres de tus alumnos</b><p>Uno por renglón. Podés copiarlos y pegarlos desde tu lista.</p></div>`}</section></div>`;
    if (n) dibujarPrevias(); }

  // ---------- ruleta ----------
  const RU = { ang: 0, girando: false, sacar: true, quedan: null, ult: "" };
  function uiRuleta() { const b = $h("#hrBody"), todos = nombresLista(); if (!RU.quedan || RU.quedan.some((x) => !todos.includes(x))) RU.quedan = [...todos];
    b.innerHTML = todos.length < 2 ? `<div class="hr-vacio"><span>🎡</span><b>Primero cargá los nombres</b><p>Escribí al menos 2 nombres, uno por renglón.</p><textarea class="inp" rows="6" data-hrnom placeholder="Sofía&#10;Mateo">${escH(H.nombres)}</textarea><button type="button" class="btn btn-primary" data-hrtool="ruleta">Listo</button></div>`
      : `<div class="hr-ruleta" id="hrRu"><div class="hr-ru-w"><canvas id="hrRuC" width="720" height="720" aria-label="Ruleta con ${RU.quedan.length} nombres"></canvas><span class="hr-ru-p" aria-hidden="true">▼</span></div>
        <div class="hr-ru-r" aria-live="polite"><small>Le toca a</small><b id="hrRuN">${escH(RU.ult || "¿…?")}</b></div>
        <div class="hr-acts"><button type="button" class="btn btn-primary" data-hrgirar ${RU.quedan.length ? "" : "disabled"}>🎡 Girar</button><button type="button" class="btn btn-soft" data-hrfull>⛶ Pantalla completa</button><button type="button" class="btn btn-ghost" data-hrreini>↺ Volver a empezar</button></div>
        <label class="hr-chk"><input type="checkbox" data-hrsacar ${RU.sacar ? "checked" : ""}> Sacar de la ruleta a quien ya salió <small>(quedan ${RU.quedan.length} de ${todos.length})</small></label></div>`;
    dibujarRuleta(); }
  function dibujarRuleta() { const c = $h("#hrRuC"); if (!c) return; const x = c.getContext("2d"), L = RU.quedan.length ? RU.quedan : ["¡Ya salieron todos!"], n = L.length, r = 350, E = H.est === "pintar" ? EST.color : est(); x.clearRect(0, 0, 720, 720); x.save(); x.translate(360, 360); x.rotate(RU.ang);
    L.forEach((nm, i) => { const a0 = (i / n) * 2 * Math.PI, a1 = ((i + 1) / n) * 2 * Math.PI; x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, r, a0, a1); x.closePath(); x.fillStyle = col(E, i); x.fill(); x.strokeStyle = "#fff"; x.lineWidth = 3; x.stroke();
      x.save(); x.rotate((a0 + a1) / 2); x.fillStyle = "#fff"; x.textAlign = "right"; x.textBaseline = "middle"; let fs = Math.min(40, 900 / Math.max(6, n)); x.font = `800 ${fs}px ${FT}`; const t = U(nm); while (x.measureText(t).width > r - 80 && fs > 12) { fs -= 1; x.font = `800 ${fs}px ${FT}`; } x.fillText(t, r - 24, 0); x.restore(); });
    x.restore(); x.beginPath(); x.arc(360, 360, 46, 0, 2 * Math.PI); x.fillStyle = "#fff"; x.fill(); x.font = "44px sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("⭐", 360, 362); }
  function girar() { if (RU.girando || !RU.quedan.length) return; RU.girando = true; const n = RU.quedan.length, gana = Math.floor(Math.random() * n), destino = -Math.PI / 2 - ((gana + 0.5) / n) * 2 * Math.PI, ini = RU.ang, dos = 2 * Math.PI, objetivo = ini + 6 * dos + (((destino - ini) % dos) + dos) % dos, t0 = performance.now(), dur = matchMedia("(prefers-reduced-motion: reduce)").matches ? 300 : 4200;
    const paso = (t) => { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 4); RU.ang = ini + (objetivo - ini) * e; dibujarRuleta(); if (k < 1) return requestAnimationFrame(paso);
      RU.girando = false; RU.ult = RU.quedan[gana]; const el = $h("#hrRuN"); if (el) { el.textContent = U(RU.ult); el.classList.remove("pop"); void el.offsetWidth; el.classList.add("pop"); } try { navigator.vibrate && navigator.vibrate(60); } catch {}
      if (RU.sacar) { RU.quedan.splice(gana, 1); setTimeout(() => { if (H.tool === "ruleta") uiRuleta(); }, 1600); } };
    requestAnimationFrame(paso); }

  // ---------- temporizador ----------
  const RL = { total: 0, resta: 0, t: null, fin: 0, lock: null };
  function uiReloj() { const b = $h("#hrBody"); if (!RL.total) RL.total = RL.resta = H.min * 60;
    b.innerHTML = `<div class="hr-reloj" id="hrRl"><div class="hr-rl-w"><svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="88" fill="none" stroke="var(--line)" stroke-width="12"/><circle id="hrRlA" cx="100" cy="100" r="88" fill="none" stroke="var(--primary)" stroke-width="12" stroke-linecap="round" transform="rotate(-90 100 100)" stroke-dasharray="552.9" stroke-dashoffset="0"/></svg><b id="hrRlT" aria-live="off">00:00</b></div>
      <div class="hr-pills hr-min" role="group" aria-label="Minutos">${[1, 2, 3, 5, 10, 15, 20, 30].map((m) => `<button type="button" data-hrmin="${m}" aria-pressed="${RL.total === m * 60}">${m} min</button>`).join("")}</div>
      <div class="hr-acts"><button type="button" class="btn btn-primary" data-hrplay>${RL.t ? "⏸ Pausar" : "▶ Empezar"}</button><button type="button" class="btn btn-soft" data-hrmas>+1 min</button><button type="button" class="btn btn-ghost" data-hrreset>↺ Reiniciar</button><button type="button" class="btn btn-soft" data-hrfull>⛶ Pantalla completa</button></div>
      <p class="hr-nota">Al terminar suena un aviso suave. La pantalla no se apaga mientras corre.</p></div>`;
    relojPintar(); }
  function relojPintar() { const t = $h("#hrRlT"), a = $h("#hrRlA"); if (!t) return; const s = Math.max(0, Math.ceil(RL.resta)); t.textContent = `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`; a.setAttribute("stroke-dashoffset", String(552.9 * (1 - (RL.total ? RL.resta / RL.total : 0)))); a.style.stroke = RL.resta <= 10 && RL.t ? "var(--red,#E53935)" : RL.resta <= RL.total * 0.25 ? "var(--gold,#F4A300)" : "var(--primary)"; }
  async function relojPlay() { if (RL.t) { clearInterval(RL.t); RL.t = null; try { RL.lock && RL.lock.release(); } catch {} RL.lock = null; return uiReloj(); }
    if (RL.resta <= 0) RL.resta = RL.total; RL.fin = Date.now() + RL.resta * 1000; try { RL.lock = await navigator.wakeLock.request("screen"); } catch {}
    RL.t = setInterval(() => { RL.resta = (RL.fin - Date.now()) / 1000; if (RL.resta <= 0) { RL.resta = 0; clearInterval(RL.t); RL.t = null; try { RL.lock && RL.lock.release(); } catch {} RL.lock = null; sonar(); if (H.tool === "reloj") uiReloj(); avisar("⏰ ¡Tiempo!"); } relojPintar(); }, 250); uiReloj(); }
  function sonar() { try { const ac = new (window.AudioContext || window.webkitAudioContext)(); [0, 0.35, 0.7].forEach((d, i) => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = [660, 880, 990][i]; g.gain.setValueAtTime(0.0001, ac.currentTime + d); g.gain.exponentialRampToValueAtTime(0.25, ac.currentTime + d + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + d + 0.32); o.connect(g).connect(ac.destination); o.start(ac.currentTime + d); o.stop(ac.currentTime + d + 0.35); }); navigator.vibrate && navigator.vibrate([200, 100, 200]); } catch {} }
  function pantallaCompleta(el) { try { if (document.fullscreenElement) document.exitFullscreen(); else (el.requestFullscreen || el.webkitRequestFullscreen).call(el); } catch { avisar("Tu navegador no permite pantalla completa acá."); } }

  // ---------- eventos ----------
  let tRe = null; const reArmar = (ms = 350) => { clearTimeout(tRe); tRe = setTimeout(() => { if (H.tool === "cartelera") uiCartelera(); else if (H.tool === "nombres") uiNombres(); }, ms); };
  function onClick(e) { const t = e.target, c = (s) => t.closest(s); let b;
    if ((b = c("[data-hrtool]"))) { H.tool = b.dataset.hrtool || null; pintar(); root.scrollIntoView({ block: "start", behavior: "smooth" }); return; }
    if (c("[data-hrideas]")) { try { abrirIdeas(); } catch {} return; }
    if ((b = c("[data-hrmes]"))) { H.mes = +b.dataset.hrmes; guardar(); return uiCartelera(); }
    if ((b = c("[data-hranio]"))) { H.anio += +b.dataset.hranio; guardar(); return uiCartelera(); }
    if ((b = c("[data-hrest]"))) { H.est = b.dataset.hrest; guardar(); return reArmar(0); }
    if ((b = c("[data-hrmay]"))) { H.may = b.dataset.hrmay === "1"; guardar(); return reArmar(0); }
    if ((b = c("[data-hrmod]"))) { H.modelo = b.dataset.hrmod; guardar(); return uiNombres(); }
    if ((b = c("[data-hrtema]"))) { H.tema = b.dataset.hrtema; guardar(); return uiNombres(); }
    if ((b = c("[data-hrpdf]"))) { const a = c(".hr-main") && $h(".hr-prev", root); return descargarPdf(pags, (a && a.dataset.hrarch) || "Cofre Didáctico", b); }
    if (c("[data-hrprint]")) return imprimir(pags);
    if (c("[data-hrgirar]")) return girar();
    if (c("[data-hrreini]")) { RU.quedan = null; RU.ult = ""; RU.ang = 0; return uiRuleta(); }
    if (c("[data-hrfull]")) return pantallaCompleta($h("#hrRu") || $h("#hrRl"));
    if ((b = c("[data-hrmin]"))) { clearInterval(RL.t); RL.t = null; H.min = +b.dataset.hrmin; RL.total = RL.resta = H.min * 60; guardar(); return uiReloj(); }
    if (c("[data-hrplay]")) return relojPlay();
    if (c("[data-hrmas]")) { RL.total += 60; RL.resta += 60; RL.fin += 60000; return relojPintar(); }
    if (c("[data-hrreset]")) { clearInterval(RL.t); RL.t = null; RL.resta = RL.total; return uiReloj(); } }
  function onChange(e) { const t = e.target, d = t.dataset || {};
    if (d.hrpick) { H.pick[d.hrpick] = t.checked; guardar(); return uiCartelera(); }
    if (d.hrpz) { H.piezas[d.hrpz] = t.checked; guardar(); return uiCartelera(); }
    if ("hrcred" in d) { H.credito = !t.checked; guardar(); return reArmar(0); }
    if ("hrsacar" in d) { RU.sacar = t.checked; } }
  function onInput(e) { const t = e.target, d = t.dataset || {};
    if (d.hrc) { H[d.hrc] = t.value; guardar(); return reArmar(); }
    if ("hrnom" in d) { H.nombres = t.value; guardar(); RU.quedan = null; if (H.tool === "nombres") reArmar(500); } }

  const CSS = `
  .hr{scroll-margin-top:84px}
  .hr-h{margin:6px 0 14px}.hr-h h2{font:800 1.45rem var(--f-display,inherit);margin:0 0 4px}.hr-h p{margin:0;color:var(--ink-3)}
  .hr-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:12px}
  .hr-card{position:relative;display:grid;gap:6px;text-align:left;padding:18px 18px 16px;border-radius:var(--r-lg,20px);border:1px solid var(--line);background:var(--card);color:var(--ink);font:inherit;cursor:pointer;box-shadow:var(--s-1);transition:transform .15s,box-shadow .15s,border-color .15s}
  .hr-card:hover{transform:translateY(-2px);box-shadow:var(--s-2);border-color:color-mix(in srgb,var(--primary) 40%,var(--line))}
  .hr-ic{font-size:2rem;line-height:1}.hr-card b{font-size:1.05rem}.hr-card small{color:var(--ink-3);line-height:1.4}.hr-go{margin-top:4px;color:var(--primary-dark);font-weight:800;font-size:.9rem}
  .hr-pie{margin:16px 0 0;color:var(--ink-3);font-size:.92rem}
  .hr-top{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin:4px 0 14px}.hr-top h2{margin:0;font:800 1.3rem var(--f-display,inherit)}
  .hr-cols{display:grid;grid-template-columns:minmax(260px,330px) 1fr;gap:18px;align-items:start}
  .hr-side{display:grid;gap:14px;padding:16px;border-radius:var(--r-lg,20px);border:1px solid var(--line);background:var(--card)}
  .hr-f{display:grid;gap:7px}.hr-f>label{font-weight:800;font-size:.92rem}.hr-f>label small{color:var(--ink-3);font-weight:700}
  .hr-meses{display:grid;grid-template-columns:repeat(6,1fr);gap:4px}.hr-meses button,.hr-pills button,.hr-temas button{border:1px solid var(--line);background:var(--bg-2,transparent);color:var(--ink-2);font:800 .8rem var(--f,inherit);padding:8px 6px;border-radius:10px;cursor:pointer;text-transform:capitalize}
  .hr-meses button[aria-pressed=true],.hr-pills button[aria-pressed=true],.hr-temas button[aria-pressed=true]{background:var(--primary);border-color:var(--primary);color:#fff}
  .hr-anio{display:flex;align-items:center;justify-content:center;gap:14px}.hr-anio b{min-width:44px;text-align:center}
  .hr-pills{display:flex;flex-wrap:wrap;gap:6px}.hr-pills button{text-transform:none;display:inline-flex;align-items:center;gap:6px;padding:8px 10px}
  .hr-sw{display:inline-flex}.hr-sw span{width:10px;height:10px;border-radius:50%;margin-right:-3px;border:1px solid rgba(0,0,0,.15)}
  .hr-temas{display:grid;grid-template-columns:repeat(6,1fr);gap:5px}.hr-temas button{font-size:1.25rem;padding:6px}
  .hr-fechas{display:grid;gap:6px;max-height:380px;overflow:auto;padding-right:2px}
  .hr-fe{display:grid;grid-template-columns:auto auto 1fr;gap:9px;align-items:start;padding:8px 10px;border-radius:12px;border:1px solid var(--line);background:var(--bg,transparent);opacity:.7;cursor:pointer}.hr-fe.on{opacity:1;border-color:color-mix(in srgb,var(--primary) 45%,var(--line))}
  .hr-fe input{margin-top:9px}.hr-d{width:32px;height:32px;border-radius:10px;display:grid;place-items:center;font-weight:900;color:#fff;background:var(--primary)}
  .hr-fn{display:grid;gap:2px;min-width:0}.hr-fn b{font-size:.88rem;line-height:1.25}.hr-fn small{color:var(--ink-3);font-size:.78rem}
  .hr-mat,.hr-tengo{font-size:.78rem;font-weight:800;font-style:normal;color:var(--primary-dark);text-decoration:none}.hr-tengo{color:var(--green,#2E7D32)}
  .hr-pzs{display:grid;gap:6px}.hr-chk{display:flex;gap:8px;align-items:flex-start;font-size:.9rem;font-weight:700;cursor:pointer}.hr-chk small{color:var(--ink-3);font-weight:600}
  .hr-2{display:grid;grid-template-columns:1fr 1fr;gap:8px}.hr-side .inp{width:100%}
  .hr-nota{margin:0;color:var(--ink-3);font-size:.85rem;line-height:1.45}
  .hr-acts{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:12px}.hr-n{color:var(--ink-3);font-weight:800;font-size:.9rem}
  .hr-prev{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:14px}
  .hr-pg{margin:0;display:grid;gap:6px}.hr-pg.l{grid-column:span 2}.hr-pgin{aspect-ratio:595/842;background:#fff;border-radius:6px;box-shadow:0 1px 2px rgba(0,0,0,.1),0 8px 20px -10px rgba(0,0,0,.45);overflow:hidden}.hr-pg.l .hr-pgin{aspect-ratio:842/595}
  .hr-pgin svg{width:100%;height:100%;display:block}.hr-pg figcaption{font-size:.78rem;color:var(--ink-3);font-weight:700;text-align:center}
  .hr-vacio{display:grid;justify-items:center;gap:8px;text-align:center;padding:34px 18px;border-radius:var(--r-lg,20px);border:2px dashed var(--line)}.hr-vacio span{font-size:2.6rem}.hr-vacio p{margin:0;color:var(--ink-3)}.hr-vacio textarea{width:min(320px,100%)}
  .hr-ruleta,.hr-reloj{display:grid;justify-items:center;gap:16px;padding:18px;border-radius:var(--r-lg,20px);background:var(--card);border:1px solid var(--line)}
  .hr-ruleta:fullscreen,.hr-reloj:fullscreen{background:var(--bg);justify-content:center;align-content:center}
  .hr-ru-w{position:relative;width:min(440px,86vw)}.hr-ruleta:fullscreen .hr-ru-w{width:min(70vh,90vw)}.hr-ru-w canvas{width:100%;height:auto;display:block;border-radius:50%;box-shadow:0 18px 40px -20px rgba(0,0,0,.6)}
  .hr-ru-p{position:absolute;left:50%;top:-14px;transform:translateX(-50%);font-size:2.2rem;color:var(--red,#E53935);text-shadow:0 2px 4px rgba(0,0,0,.3)}
  .hr-ru-r{text-align:center}.hr-ru-r small{display:block;color:var(--ink-3);font-weight:800;text-transform:uppercase;letter-spacing:.12em}.hr-ru-r b{font:800 clamp(1.8rem,6vw,3.2rem) var(--f-display,inherit);color:var(--primary-dark)}
  .hr-ru-r b.pop{animation:hrpop .6s cubic-bezier(.2,1.6,.4,1)}@keyframes hrpop{0%{transform:scale(.4);opacity:0}100%{transform:scale(1);opacity:1}}
  .hr-rl-w{position:relative;width:min(340px,80vw)}.hr-reloj:fullscreen .hr-rl-w{width:min(68vh,90vw)}.hr-rl-w svg{width:100%;display:block}.hr-rl-w circle{transition:stroke-dashoffset .25s linear,stroke .3s}
  .hr-rl-w b{position:absolute;inset:0;display:grid;place-items:center;font:800 clamp(2.6rem,12vw,5rem) var(--f-display,inherit);font-variant-numeric:tabular-nums}
  .hr-min{justify-content:center}
  #hrPrint{display:none}
  @media print{body.hr-imprimiendo>*:not(#hrPrint){display:none!important}body.hr-imprimiendo #hrPrint{display:block}body.hr-imprimiendo{background:#fff!important}
    .hr-hoja{width:210mm;height:297mm;page-break-after:always;break-after:page;overflow:hidden}.hr-hoja.l{width:297mm;height:210mm;page:apaisada}.hr-hoja svg{width:100%;height:100%}
    @page{size:A4;margin:0}@page apaisada{size:A4 landscape;margin:0}}
  @media (max-width:820px){.hr-cols{grid-template-columns:1fr}.hr-fechas{max-height:none}.hr-prev{grid-template-columns:repeat(2,1fr);gap:10px}.hr-pg.l{grid-column:span 2}}`;

  window.HERR = { abrir(el) { root = el; if (!$h("#hr-css")) { const st = document.createElement("style"); st.id = "hr-css"; st.textContent = CSS; document.head.appendChild(st); }
      if (!el.dataset.hrOk) { el.dataset.hrOk = "1"; el.addEventListener("click", onClick); el.addEventListener("change", onChange); el.addEventListener("input", onInput); }
      (document.fonts ? document.fonts.ready : Promise.resolve()).then(pintar); },
    refrescar() { if (root && H.tool === "cartelera") uiCartelera(); } };
})();
