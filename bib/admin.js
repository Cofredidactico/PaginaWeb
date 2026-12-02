/* Cofre Didáctico · Mi biblioteca · Panel de administradora.
   Se carga solo cuando entra la administradora (las docentes no lo descargan). */
function pintarRes() {
  if (!resumen) return; admBadges();
  if ($("#pInicioR")) $("#pInicioR").innerHTML = htmlInicio(resumen);
  if ($("#pEstudio")) pintarEstudio();
  if ($("#pMatR")) { const el = $("#pMatR"), ab = new Set([...el.querySelectorAll("details[open] > summary")].map(clavesSum)); el.innerHTML = htmlMaterialesAdm(resumen); el.querySelectorAll("details > summary").forEach((x) => { if (ab.has(clavesSum(x)) || resAbiertos.has(clavesSum(x))) x.parentElement.open = true; }); }
  if ($("#pVentasOrd")) $("#pVentasOrd").innerHTML = htmlOrdenesAdm(resumen);
  if ($("#pComOp")) { $("#pComOp").innerHTML = htmlOpiniones(resumen).replace(/^<details[^>]*>\s*<summary>[\s\S]*?<\/summary>/, "").replace(/<\/details>$/, ""); const pend = (resumen.opiniones || []).filter((o) => o.estado === "pendiente").length; $("#opSum").textContent = pend ? pend + " por revisar" : (resumen.opiniones || []).length + " en total"; }
  if ($("#pSegR")) $("#pSegR").innerHTML = `<div class="cm-card"><div class="cm-ch"><h3>⚠️ Avisos de uso raro</h3><small>${(resumen.alertas || []).length ? resumen.alertas.length + " para revisar" : "todo en orden"}</small></div>${htmlAlertas(resumen).replace(/^<details[^>]*>\s*<summary>[\s\S]*?<\/summary>/, "").replace(/<\/details>$/, "")}</div>
    <div class="cm-card"><div class="cm-ch"><h3>⬇ Últimas descargas</h3><small>${resumen.ultimasDescargas.length}</small></div>${tablaDescargas(resumen)}</div>`;
}
// ---------- Centro de mando del administrador ----------
let admTab = (() => { try { return localStorage.getItem("cofre-adm-tab") || "inicio"; } catch { return "inicio"; } })(), admSerie = "desc";
const ADM_TABS = [["inicio", "🏠", "Inicio"], ["docentes", "👩‍🏫", "Docentes"], ["ventas", "💸", "Ventas"], ["materiales", "📚", "Materiales"], ["comunidad", "💬", "Comunidad"], ["seguridad", "🛡️", "Seguridad"]];
function pintarAdmin(r) {
  const box = $("#adminBox"); box.classList.remove("hide");
  const hoy = new Date();
  if (r.como) {
    box.innerHTML = `<div class="viewing"><span>👁 Estás viendo exactamente lo que ve <b>${esc(r.email)}</b></span><span class="mini"><button class="btn btn-soft btn-sm" type="button" data-fdoc="${esc(r.email)}" id="aFichaComo">📇 Su ficha</button><button class="btn btn-ghost btn-sm" id="aVolver" type="button">Volver al centro de mando</button></span></div><input type="hidden" id="aCod" />`;
    $("#aVolver").onclick = () => { verComo = null; $("#q").value = ""; cargar(); };
    $("#aFichaComo").onclick = (e) => { e.stopPropagation(); const em = r.email; verComo = null; admTab = "docentes"; cargar().then(() => abrirFichaDocente(em)); };
    return;
  }
  box.innerHTML = `<div class="cm-head"><div class="cm-t"><span class="pill-admin">🛠 Centro de mando</span><h2>Tu Cofre, de un vistazo</h2><small id="cmFecha">${esc((() => { const t = hoy.toLocaleDateString("es-AR", { weekday: "long", day: "numeric", month: "long" }); return t.charAt(0).toUpperCase() + t.slice(1); })())}</small></div>
      <form class="cm-busca" id="cmBusca" novalidate role="search"><span aria-hidden="true">🔎</span><input id="cmQ" type="search" autocomplete="off" placeholder="Buscá una docente, correo, @instagram o código CD-…" aria-label="Buscar en el centro de mando" /><kbd title="Atajo">/</kbd><div class="cm-sug hide" id="cmSug" role="listbox"></div></form>
      <div class="cm-rap"><button class="btn btn-primary btn-sm" type="button" data-tabir="ventas">💸 Registrar venta</button><button class="btn btn-ghost btn-sm" type="button" id="cmAct" title="Actualizar datos">↻</button></div></div>
    <nav class="cm-tabs" role="tablist" aria-label="Secciones del centro de mando">${ADM_TABS.map(([k, ic, n]) => `<button type="button" role="tab" data-tab="${k}" aria-selected="${k === admTab}"><span aria-hidden="true">${ic}</span>${n}<i class="cm-badge hide" data-badge="${k}"></i></button>`).join("")}</nav>
    <input type="hidden" id="aCod" /><div id="aTrack"></div>
    ${ADM_TABS.map(([k]) => `<section class="cm-p${k === admTab ? "" : " hide"}" data-p="${k}" role="tabpanel"></section>`).join("")}`;
  const q = $("#cmQ"); let tm = null;
  q.oninput = () => { clearTimeout(tm); tm = setTimeout(cmSugerir, 300); };
  q.onkeydown = (e) => { if (e.key === "Escape") { q.value = ""; $("#cmSug").classList.add("hide"); q.blur(); } };
  $("#cmBusca").onsubmit = (e) => { e.preventDefault(); cmBuscar(q.value.trim()); };
  $("#cmAct").onclick = () => { resumen = null; fichaTop = null; trLista = null; ideasAdm = null; cupAdm = null; document.querySelectorAll(".cm-p").forEach((x) => (x.dataset.ok = "")); admIr(admTab); cargarResumen(); toast("Actualizando…"); };
  box.querySelector(".cm-tabs").onclick = (e) => { const t = e.target.closest("[data-tab]"); if (t) admIr(t.dataset.tab); };
  box.querySelector(".cm-tabs").onkeydown = (e) => { if (!/Arrow(Left|Right)/.test(e.key)) return; const i = ADM_TABS.findIndex((x) => x[0] === admTab), n = ADM_TABS[(i + (e.key === "ArrowRight" ? 1 : ADM_TABS.length - 1)) % ADM_TABS.length][0]; admIr(n); box.querySelector(`[data-tab="${n}"]`).focus(); };
  admIr(admTab);
  if (!resumen) cargarResumen(); else pintarRes();
}
document.addEventListener("keydown", (e) => { if (e.key === "/" && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) && $("#cmQ") && window.__esAdmin) { e.preventDefault(); $("#cmQ").focus(); } });
function admIr(tab) {
  admTab = tab; try { localStorage.setItem("cofre-adm-tab", tab); } catch {}
  document.querySelectorAll(".cm-tabs [data-tab]").forEach((b) => b.setAttribute("aria-selected", b.dataset.tab === tab));
  document.querySelectorAll(".cm-p").forEach((p) => p.classList.toggle("hide", p.dataset.p !== tab));
  const P = document.querySelector(`.cm-p[data-p="${tab}"]`); if (!P) return;
  if (!P.dataset.ok) { P.dataset.ok = "1";
    if (tab === "inicio") P.innerHTML = '<div id="pInicioR"></div>';
    if (tab === "docentes") P.innerHTML = `<div class="cm-card"><div class="cm-ch"><h3>📇 Ficha de cada docente</h3><small>Todo lo de una clienta en un solo lugar</small></div><div id="aFichaBox" class="adm-in"></div></div>`;
    if (tab === "ventas") P.innerHTML = `<div class="cm-card"><div class="cm-ch"><h3>💸 Ventas por transferencia</h3><small id="trSum">registrá a las docentes que te compraron por Instagram</small></div><div id="aTrBox"></div></div><div class="cm-card"><div class="cm-ch"><h3>🧾 Últimas órdenes</h3><small>Empretienda y transferencias</small></div><div id="pVentasOrd"></div></div>`;
    if (tab === "materiales") P.innerHTML = '<div id="pEstudio"></div><div id="pMatR" style="margin-top:16px;display:grid;gap:16px"></div>';
    if (tab === "comunidad") P.innerHTML = `<div class="cm-card"><div class="cm-ch"><h3>💬 Opiniones</h3><small id="opSum"></small></div><div id="pComOp"></div></div><div class="cm-card"><div class="cm-ch"><h3>🗳️ Pedidos de materiales</h3><small id="ideSum">las ideas y votos de las docentes</small></div><div id="aIdeasBox" class="adm-in"></div></div><div class="cm-card"><div class="cm-ch"><h3>🎟️ Cupones automáticos</h3><small id="cupSum">cumpleaños, Día del Maestro y fechas especiales</small></div><div id="aCupBox" class="adm-in"></div></div>`;
    if (tab === "seguridad") P.innerHTML = `<div class="cm-g2"><div class="cm-card"><div class="cm-ch"><h3>👁 Ver como una docente</h3><small>Mirá su biblioteca tal cual la ve ella</small></div><form class="como" id="aComo" novalidate><input class="inp" id="aEmail" type="email" placeholder="correo de la docente" aria-label="Correo de la docente" /><button class="btn btn-soft btn-sm" type="submit">Ver su biblioteca</button></form></div>
      <div class="cm-card"><div class="cm-ch"><h3>🔍 Rastrear una copia</h3><small>El código está al pie de cada PDF</small></div><form class="como" id="aRast" novalidate><input class="inp" id="aCodV" placeholder="CD-…" aria-label="Código de copia" autocapitalize="characters" /><button class="btn btn-soft btn-sm" type="submit">Rastrear</button></form></div></div><div id="pSegR"></div>`;
  }
  if (tab === "materiales") pintarEstudio();
  if (tab === "docentes") pintarFichaBox();
  if (tab === "ventas") pintarTr();
  if (tab === "comunidad") { if (!ideasAdm || !$("#aIdeasBox").innerHTML) pintarIdeasAdm(); if (!cupAdm || !$("#aCupBox").innerHTML) pintarCupAdm(); }
  if (tab === "seguridad") {
    $("#aComo").onsubmit = (e) => { e.preventDefault(); const v = $("#aEmail").value.trim().toLowerCase(); if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return toast("Escribí un correo válido."); verComo = v; filtro = "todos"; $("#q").value = ""; cargar(); };
    $("#aRast").onsubmit = (e) => { e.preventDefault(); const v = $("#aCodV").value.trim(); if (v.length < 6) return toast("Escribí el código que figura al pie del PDF."); $("#aCod").value = v; rastrear(v); };
  }
  if (resumen) pintarRes();
}
async function cmSugerir() {
  const q = $("#cmQ").value.trim(), box = $("#cmSug"); if (!box) return;
  if (q.length < 2 || /^cd-?/i.test(q)) { box.classList.add("hide"); return; }
  try { const j = await api({ accion: "buscar_docente", token: sesion.token, q }); if ($("#cmQ").value.trim() !== q) return;
    box.innerHTML = j.resultados.length ? j.resultados.slice(0, 6).map((x) => `<button type="button" role="option" class="cm-op" data-fdoc="${esc(x.email)}"><span class="fi-av s">${esc(iniciales(x.nombre, x.email))}</span><span><b>${esc(x.nombre || x.email)}</b><small>${esc(x.email)}${x.instagram ? " · @" + esc(x.instagram) : ""}</small></span><small>${x.materiales} mat.</small></button>`).join("") : `<div class="cm-op muted">Sin resultados para “${esc(q)}”</div>`;
    box.classList.remove("hide"); } catch { box.classList.add("hide"); }
}
function cmBuscar(v) {
  $("#cmSug").classList.add("hide"); if (!v) return;
  if (/^cd-?[a-z0-9]{4,}/i.test(v)) { $("#aCod").value = v; rastrear(v); $("#aTrack").scrollIntoView({ behavior: "smooth", block: "center" }); return; }
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) { abrirFichaDocente(v.toLowerCase()); return; }
  admIr("docentes"); setTimeout(() => { const f = $("#fiQ"); if (f) { f.value = v; fichaBuscar(); } }, 50);
}
document.addEventListener("click", (e) => { const s = $("#cmSug"); if (s && !e.target.closest("#cmBusca")) s.classList.add("hide"); });




// ---- piezas del centro de mando ----
const tend = (a, b) => { if (!b && !a) return ""; if (!b) return '<span class="tn up">nuevo</span>'; const p = Math.round(((a - b) / b) * 100); return p === 0 ? '<span class="tn">= igual</span>' : `<span class="tn ${p > 0 ? "up" : "dn"}">${p > 0 ? "▲" : "▼"} ${Math.abs(p)}%</span>`; };
function sparkSvg(vals, color) { const n = vals.length, mx = Math.max(1, ...vals), w = 120, h = 30; const pts = vals.map((v, i) => `${((i / (n - 1)) * w).toFixed(1)},${(h - 2 - (v / mx) * (h - 6)).toFixed(1)}`).join(" "); return `<svg class="spark" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true"><polyline points="0,${h} ${pts} ${w},${h}" fill="${color}" fill-opacity=".14" stroke="none"/><polyline points="${pts}" fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></svg>`; }
function barrasSvg(S, campo) {
  const vals = S.map((x) => x[campo]), mx = Math.max(1, ...vals), W = innerWidth < 640 ? 340 : 600, H = innerWidth < 640 ? 150 : 170, bw = W / S.length, col = campo === "desc" ? "var(--primary)" : "var(--accent)";
  const fmt = (v) => (campo === "monto" ? plata(v) : v), lab = (d) => new Date(d + "T12:00:00").toLocaleDateString("es-AR", { day: "numeric", month: "short" });
  const guias = (mx >= 4 ? [0.5, 1] : [1]).map((f) => `<line x1="0" x2="${W}" y1="${(H - 18 - f * (H - 34)).toFixed(1)}" y2="${(H - 18 - f * (H - 34)).toFixed(1)}" class="gd"/><text x="${W}" y="${(H - 22 - f * (H - 34)).toFixed(1)}" text-anchor="end" class="gt">${fmt(Math.round(mx * f))}</text>`).join("");
  const barras = S.map((x, i) => { const v = x[campo], hh = v ? Math.max(3, (v / mx) * (H - 34)) : 0; return `<g class="bar"><rect x="${(i * bw + bw * 0.18).toFixed(1)}" y="${(H - 18 - hh).toFixed(1)}" width="${(bw * 0.64).toFixed(1)}" height="${hh.toFixed(1)}" rx="3" fill="${col}"/><rect x="${(i * bw).toFixed(1)}" y="0" width="${bw.toFixed(1)}" height="${H}" fill="transparent"><title>${lab(x.d)}: ${fmt(v)} ${campo === "desc" ? "descargas" : campo === "ventas" ? "ventas" : ""}</title></rect></g>`; }).join("");
  const ejes = (W < 400 ? [0, 14, 29] : [0, 7, 14, 21, 29]).map((i, j, A) => `<text x="${j === 0 ? 0 : j === A.length - 1 ? W : (i * bw + bw / 2).toFixed(1)}" y="${H - 3}" text-anchor="${j === 0 ? "start" : j === A.length - 1 ? "end" : "middle"}" class="gt">${lab(S[i].d)}</text>`).join("");
  return `<svg class="cm-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Gráfico de los últimos 30 días">${guias}${barras}${ejes}</svg>`;
}
function admPendientes(R) {
  const T = R.tablero || {}, L = [];
  if ((R.sinVincular || []).length) L.push(["🔗", `${R.sinVincular.length} producto${R.sinVincular.length > 1 ? "s" : ""} de Empretienda sin vincular`, "Quienes lo compran no lo ven en su biblioteca", "materiales", "alta"]);
  const sinArch = R.materiales.filter((m) => m.tipo !== "plataforma" && !m.archivos).length; if (sinArch) L.push(["📤", `${sinArch} material${sinArch > 1 ? "es" : ""} sin archivos`, "Subilos para que las docentes puedan descargarlos", "materiales", sinArch > 3 ? "alta" : "media"]);
  const op = (R.opiniones || []).filter((o) => o.estado === "pendiente").length; if (op) L.push(["⭐", `${op} opinión${op > 1 ? "es" : ""} para revisar`, "Aprobalas y usalas como testimonio en tu web", "comunidad", "media"]);
  if (T.ideasPendientes) L.push(["💡", `${T.ideasPendientes} idea${T.ideasPendientes > 1 ? "s" : ""} nueva${T.ideasPendientes > 1 ? "s" : ""} de docentes`, "Aprobalas para que el resto pueda votarlas", "comunidad", "media"]);
  if ((R.alertas || []).length) L.push(["⚠️", `${R.alertas.length} aviso${R.alertas.length > 1 ? "s" : ""} de uso raro`, "Copias que se descargan o se comparten demasiado", "seguridad", "alta"]);
  if ((T.cumplesHoy || []).length) L.push(["🎂", `${T.cumplesHoy.length} docente${T.cumplesHoy.length > 1 ? "s cumplen" : " cumple"} años hoy`, "Ya ven su cupón de regalo en la biblioteca", "comunidad", "baja"]);
  return L;
}
function admBadges() {
  const L = resumen ? admPendientes(resumen) : [], c = {}; L.forEach((x) => { if (x[3] && x[4] !== "baja") c[x[3]] = (c[x[3]] || 0) + 1; });
  document.querySelectorAll("[data-badge]").forEach((b) => { const n = c[b.dataset.badge] || 0; b.textContent = n; b.classList.toggle("hide", !n); });
}
function htmlInicio(R) {
  const T = R.tablero; if (!T) return `<div class="notice warn"><span class="ic">ℹ️</span><div>Para ver el tablero completo, actualizá la función <b>biblioteca</b> en Supabase.</div></div>${htmlResumen()}`;
  const S = T.serie, fmt = (n) => Number(n || 0).toLocaleString("es-AR");
  const kp = [["Ventas (30 días)", plata(T.monto30), tend(T.monto30, T.montoPrev), sparkSvg(S.map((x) => x.monto), "var(--accent)"), `${T.ventas30} compra${T.ventas30 === 1 ? "" : "s"}`],
    ["Docentes nuevas", fmt(T.nuevas30), tend(T.nuevas30, T.nuevasPrev), "", `${fmt(R.compradores)} en total`],
    ["Descargas (30 días)", fmt(T.desc30), tend(T.desc30, T.descPrev), sparkSvg(S.map((x) => x.desc), "var(--primary)"), `${fmt(R.copias)} copias personalizadas`],
    ["Accesos activos", fmt(R.accesos), "", "", `${fmt(R.materiales.length)} materiales en la biblioteca`]];
  const P = admPendientes(R);
  const feed = [...R.ultimasOrdenes.map((o) => ({ f: o.fecha, ic: o.metodo === "Transferencia" ? "💸" : "🛒", t: `<button class="mail" type="button" data-fdoc="${esc(o.email)}">${esc(o.email)}</button> compró ${esc((o.productos || []).slice(0, 2).join(" + "))}${(o.productos || []).length > 2 ? "…" : ""}` })),
    ...R.ultimasDescargas.map((d) => ({ f: d.fecha, ic: "⬇", t: `<button class="mail" type="button" data-fdoc="${esc(d.email)}">${esc(d.email)}</button> descargó ${esc(nombreMat(d.material_id))}` })),
    ...(R.opiniones || []).slice(0, 10).map((o) => ({ f: o.fecha, ic: "⭐", t: `<button class="mail" type="button" data-fdoc="${esc(o.email)}">${esc(o.email)}</button> calificó ${esc(nombreMat(o.material_id))} con ${o.estrellas} ★` }))]
    .sort((a, b) => String(b.f).localeCompare(String(a.f))).slice(0, 12);
  const po = R.porOrigen || {}, totO = Object.values(po).reduce((a, b) => a + b, 0) || 1, colO = { tienda: "var(--primary)", transferencia: "var(--accent)", historial: "var(--purple)", manual: "var(--green)" }, nomO = { tienda: "Empretienda", transferencia: "Transferencia", historial: "Antes de la biblioteca", manual: "A mano" };
  const maxTop = Math.max(1, ...(T.top30 || []).map((x) => x.n));
  return `<div class="cm-kpis">${kp.map(([t, v, tr, sp, sub]) => `<div class="cm-kpi"><span class="k-t">${t}</span><b>${v}</b><div class="k-f">${tr}<small>${sub}</small></div>${sp}</div>`).join("")}</div>
  <div class="cm-g2 a">
    <div class="cm-card"><div class="cm-ch"><h3>📈 Últimos 30 días</h3><div class="seg" role="group" aria-label="Qué mostrar">${[["desc", "Descargas"], ["ventas", "Ventas"], ["monto", "$"]].map(([k, n]) => `<button type="button" data-serie="${k}" aria-pressed="${admSerie === k}">${n}</button>`).join("")}</div></div><div id="cmChart">${barrasSvg(S, admSerie)}</div>
      <div class="cm-tot muted">Total histórico vendido: <b>${plata(T.montoTotal)}</b></div></div>
    <div class="cm-card"><div class="cm-ch"><h3>✅ Para hacer</h3><small>${P.length ? P.length + " pendiente" + (P.length > 1 ? "s" : "") : "todo al día"}</small></div>
      ${P.length ? `<div class="todo">${P.map(([ic, t, d, tab, nv]) => `<button type="button" class="td ${nv}" data-tabir="${tab}"><span class="td-ic">${ic}</span><span><b>${t}</b><small>${d}</small></span><span aria-hidden="true">›</span></button>`).join("")}</div>` : '<div class="vacio-ok">✨ ¡Todo al día! No hay nada pendiente.</div>'}</div>
  </div>
  <div class="cm-g3">
    <div class="cm-card"><div class="cm-ch"><h3>🔥 Más descargados</h3><small>30 días</small></div>${(T.top30 || []).length ? `<div class="top">${T.top30.map((x, i) => `<div><span class="pos">${i + 1}</span><span class="nm">${esc(x.nombre)}</span><b>${x.n}</b><i style="width:${Math.round((x.n / maxTop) * 100)}%"></i></div>`).join("")}</div>` : '<div class="muted">Todavía no hay descargas este mes.</div>'}</div>
    <div class="cm-card"><div class="cm-ch"><h3>🧭 Cómo llegaron</h3><small>${fmt(R.accesos)} accesos</small></div><div class="orig-bar">${Object.entries(po).map(([k, n]) => `<i style="width:${((n / totO) * 100).toFixed(1)}%;background:${colO[k] || "var(--ink-4)"}" title="${esc(nomO[k] || k)}: ${n}"></i>`).join("")}</div>
      <div class="orig-l">${Object.entries(po).sort((a, b) => b[1] - a[1]).map(([k, n]) => `<span><i style="background:${colO[k] || "var(--ink-4)"}"></i>${esc(nomO[k] || k)} <b>${Math.round((n / totO) * 100)}%</b></span>`).join("")}</div></div>
    <div class="cm-card"><div class="cm-ch"><h3>⚡ Actividad</h3><small>en vivo</small></div>${feed.length ? `<div class="feed">${feed.map((x) => `<div><span class="fd-ic">${x.ic}</span><span class="fd-t">${x.t}</span><small>${hace(x.f)}</small></div>`).join("")}</div>` : '<div class="muted">Sin actividad todavía.</div>'}</div>
  </div>`;
}
function htmlMaterialesAdm(R) {
  return `${htmlSinVincular(R)}<div class="aux" style="margin:0"><span>Archivos guardados en <b>${esc(R.almacen || "Supabase Storage")}</b>. El enlace de cada material para el botón Descargar de Empretienda está en su tarjeta (🔗).</span><button class="btn-link" type="button" id="aCat">🔄 Traer productos nuevos de la web</button></div>
    ${htmlRegalos(R)}`;
}
function htmlOrdenesAdm(R) {
  return R.ultimasOrdenes.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Fecha</th><th>Orden</th><th>Docente</th><th>Productos</th><th>Pago</th></tr></thead><tbody>${R.ultimasOrdenes.map((o) => `<tr><td class="muted">${fecha(o.fecha)}</td><td>#${esc(o.orden)}</td><td><button class="mail" type="button" data-fdoc="${esc(o.email)}">${esc(o.email)}</button></td><td>${esc((o.productos || []).join(" · "))}</td><td>${esc(o.estado || "")}</td></tr>`).join("")}</tbody></table></div>` : '<div class="muted">Todavía no llegaron órdenes.</div>';
}
function tablaDescargas(R) {
  return R.ultimasDescargas.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Cuándo</th><th>Docente</th><th>Material</th></tr></thead><tbody>${R.ultimasDescargas.map((d) => `<tr><td class="muted">${hace(d.fecha)}</td><td><button class="mail" type="button" data-fdoc="${esc(d.email)}">${esc(d.email)}</button></td><td>${esc(nombreMat(d.material_id))}<div class="muted">${esc(d.archivo || "")}</div></td></tr>`).join("")}</tbody></table></div>` : '<div class="muted">Todavía nadie descargó. Tus propias descargas no se cuentan.</div>';
}
$("#adminBox").addEventListener("click", (e) => {
  const t = e.target.closest("[data-tabir]"); if (t) { admIr(t.dataset.tabir); $("#adminBox").scrollIntoView({ behavior: "smooth", block: "start" }); return; }
  const sb = e.target.closest("[data-serie]"); if (sb && resumen && resumen.tablero) { admSerie = sb.dataset.serie; document.querySelectorAll("[data-serie]").forEach((b) => b.setAttribute("aria-pressed", b === sb)); $("#cmChart").innerHTML = barrasSvg(resumen.tablero.serie, admSerie); }
});
// ---------- Modo administrador: ficha de cada docente, cupones automáticos y pedidos de materiales ----------
const admAbiertos = new Set(); let fichaTop = null, fichaAct = null, cupAdm = null, ideasAdm = null;
const iniciales = (n, e) => (String(n || e || "?").trim().split(/\s+/).slice(0, 2).map((x) => x[0]).join("") || "?").toUpperCase();
const ORIGEN = { tienda: "🛒 Empretienda", transferencia: "💸 Transferencia", manual: "✋ A mano", historial: "📦 Antes de la biblioteca" };
async function pintarFichaBox() {
  const box = $("#aFichaBox"); if (!box) return;
  if (!box.dataset.ok) { box.dataset.ok = 1; box.innerHTML = `<form class="fi-busca" id="fiF" novalidate><input class="inp" id="fiQ" type="search" placeholder="Buscá por correo, nombre o @instagram…" aria-label="Buscar docente" /><button class="btn btn-soft btn-sm" type="submit">Buscar</button></form><div id="fiRes" class="fi-res"></div><div id="fiVer"></div>`;
    let tm = null; $("#fiQ").oninput = () => { clearTimeout(tm); tm = setTimeout(fichaBuscar, 350); }; $("#fiF").onsubmit = (e) => { e.preventDefault(); const v = $("#fiQ").value.trim().toLowerCase(); if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) abrirFichaDocente(v); else fichaBuscar(); }; }
  if (!fichaAct && !$("#fiQ").value) fichaTopPintar();
}
const filaDocente = (x) => `<button class="fi-r" type="button" data-fdoc="${esc(x.email)}"><span><b>${esc(x.nombre || x.email)}</b>${x.instagram ? ` <small>@${esc(x.instagram)}</small>` : ""}<br><small>${esc(x.email)}</small></span><small>${x.materiales} mat. · ${plata(x.gastado)}</small></button>`;
async function fichaTopPintar() { const r = $("#fiRes"); r.innerHTML = '<div class="muted">Cargando tus mejores clientas…</div>'; try { fichaTop = fichaTop || (await api({ accion: "ficha_top", token: sesion.token })); r.innerHTML = fichaTop.top.length ? `<div class="muted" style="font-size:.85rem">⭐ Tus mejores clientas (de ${fichaTop.total}):</div>${fichaTop.top.map(filaDocente).join("")}` : '<div class="muted">Todavía no hay docentes registradas.</div>'; } catch (e) { r.innerHTML = `<div class="notice warn"><span class="ic">⚠️</span><div>${esc(e.message)}</div></div>`; } }
async function fichaBuscar() { const q = $("#fiQ").value.trim(), r = $("#fiRes"); if (q.length < 2) { fichaTopPintar(); return; } try { const j = await api({ accion: "buscar_docente", token: sesion.token, q }); if ($("#fiQ").value.trim() !== q) return; r.innerHTML = j.resultados.length ? j.resultados.map(filaDocente).join("") : '<div class="muted">No encontré docentes con eso. Probá con el correo completo.</div>'; } catch (e) { r.innerHTML = `<div class="muted">${esc(e.message)}</div>`; } }
async function abrirFichaDocente(email) {
  $("#cmSug") && $("#cmSug").classList.add("hide"); if (admTab !== "docentes" || !$("#fiVer")) admIr("docentes"); await pintarFichaBox();
  const v = $("#fiVer"); v.innerHTML = '<div class="skel" style="height:220px"></div>'; v.scrollIntoView({ behavior: "smooth", block: "start" });
  try { fichaAct = await api({ accion: "ficha", token: sesion.token, email }); } catch (e) { v.innerHTML = `<div class="notice warn"><span class="ic">⚠️</span><div>${esc(e.message)}</div></div>`; return; }
  const F = fichaAct, fd = (x) => (x ? new Date(x).toLocaleDateString("es-AR", { day: "numeric", month: "short", year: "numeric" }) : "—");
  const dias = F.ultimaActividad ? Math.round((Date.now() - new Date(F.ultimaActividad)) / 864e5) : null;
  const tags = [F.ciudad && "📍 " + F.ciudad, F.cumple && "🎂 " + fechaDM(F.cumple), F.recordatorio && "🔔 Recibe recordatorios", F.cofres && `🎁 Abrió ${F.cofres} cofre${F.cofres > 1 ? "s" : ""}`, F.llaves && F.llaves.n && `🗝️ ${F.llaves.n}/${F.llaves.meta} llaves`, F.cupones.some((c) => c.copiado) && "🎟️ Usó un cupón", dias != null && dias > 90 && "😴 Hace más de 3 meses que no descarga"].filter(Boolean);
  const filasM = F.materiales.map((m) => `<tr${m.revocado ? ' style="opacity:.5"' : ""}><td><b>${esc(m.nombre)}</b>${m.revocado ? ' <span class="st no">sin acceso</span>' : ""}</td><td>${esc(ORIGEN[m.origen] || m.origen)}</td><td class="muted">${fd(m.fecha)}</td><td class="num">${m.descargas}</td><td class="muted">${m.ultima ? fd(m.ultima) : "—"}</td></tr>`).join("");
  const filasO = F.ordenes.map((o) => `<tr><td class="muted">${fd(o.fecha)}</td><td>${esc(o.metodo || "")}<div class="muted">#${esc(o.orden)}</div></td><td>${esc((o.productos || []).join(" · "))}${o.nota ? `<div class="muted">📝 ${esc(o.nota)}</div>` : ""}</td><td class="num">${o.total != null ? plata(o.total) : "—"}</td></tr>`).join("");
  v.innerHTML = `<div class="ficha"><div class="fi-top"><div class="fi-av"${F.avatar ? ' style="background:none"' : ""}>${F.avatar ? avatarSvg(F.avatar, { id: "f" }) : esc(iniciales(F.nombre, F.email))}</div><div style="flex:1;min-width:180px"><h3>${esc(F.nombre || F.email)}</h3><div class="muted">${esc(F.email)}${F.instagram ? ` · <a href="https://instagram.com/${encodeURIComponent(F.instagram)}" target="_blank" rel="noopener">@${esc(F.instagram)}</a>` : ""}</div></div>
      <div class="mini"><button class="btn btn-soft btn-sm" type="button" data-como="${esc(F.email)}">👁 Ver su biblioteca</button><button class="btn btn-ghost btn-sm" type="button" id="fiTr">💸 Registrar venta</button><button class="btn btn-ghost btn-sm" type="button" data-copy="${esc(F.email)}">Copiar correo</button></div></div>
    <div class="fi-kp"><div><b>${plata(F.gastado)}</b><span>gastó en total</span></div><div><b>${F.materiales.filter((m) => !m.revocado).length}</b><span>materiales</span></div><div><b>${F.compras}</b><span>compras</span></div><div><b>${F.descargas.total}</b><span>descargas</span></div><div><b>${fd(F.desde)}</b><span>clienta desde</span></div><div><b>${dias == null ? "—" : dias === 0 ? "hoy" : `hace ${dias} d`}</b><span>última descarga</span></div></div>
    ${tags.length ? `<div class="fi-tags">${tags.map((t) => `<span>${esc(t)}</span>`).join("")}</div>` : ""}
    <label style="display:grid;gap:5px;font-weight:800;font-size:.86rem">📝 Nota interna (solo la ves vos) <textarea class="inp fi-nota" id="fiNota" maxlength="1000" placeholder="Ej.: trabaja en 2.º grado, prefiere pagar por transferencia, le gustan las plataformas…">${esc(F.nota || "")}</textarea><small class="muted" id="fiNotaSt"></small></label>
    <h4>📚 Materiales</h4>${F.materiales.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Material</th><th>Cómo lo obtuvo</th><th>Desde</th><th style="text-align:right">Descargas</th><th>Última</th></tr></thead><tbody>${filasM}</tbody></table></div>` : '<div class="muted">Sin materiales.</div>'}
    <h4>🧾 Compras</h4>${F.ordenes.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Fecha</th><th>Medio</th><th>Productos</th><th style="text-align:right">Monto</th></tr></thead><tbody>${filasO}</tbody></table></div>` : '<div class="muted">Sin compras registradas (puede ser de antes de la biblioteca).</div>'}
    ${F.opiniones.length ? `<h4>💬 Opiniones</h4>${F.opiniones.map((o) => `<div><span class="stars-s">${"★".repeat(o.estrellas)}${"☆".repeat(5 - o.estrellas)}</span> <b>${esc(o.nombre)}</b>${o.texto ? ` — <span class="muted">${esc(o.texto)}</span>` : ""}</div>`).join("")}` : ""}
    ${F.votos.length || F.ideas.length ? `<h4>🗳️ Pedidos de materiales</h4><div class="fi-tags">${F.votos.map((i) => `<span>♡ ${esc(i.titulo)}</span>`).join("")}${F.ideas.map((i) => `<span>💡 ${esc(i.titulo)} (${esc(i.estado)})</span>`).join("")}</div>` : ""}
    ${F.copias.length ? `<h4>🔏 Copias personalizadas</h4><div class="fi-tags">${F.copias.map((c) => `<span>${esc(c.codigo)} · ${esc(c.nombre)} · ${c.descargas} desc.</span>`).join("")}</div>` : ""}
    ${F.descargas.recientes.length ? `<h4>⬇ Últimas descargas</h4><div class="fi-tags">${F.descargas.recientes.map((x) => `<span>${fd(x.fecha)} · ${esc(x.nombre)}</span>`).join("")}</div>` : ""}</div>`;
  const nota = $("#fiNota"); let orig = nota.value; nota.onblur = async () => { if (nota.value === orig) return; $("#fiNotaSt").textContent = "Guardando…"; try { await api({ accion: "ficha_nota", token: sesion.token, email: F.email, nota: nota.value }); orig = nota.value; $("#fiNotaSt").textContent = "✓ Guardada"; } catch (e) { $("#fiNotaSt").textContent = e.message; } };
  $("#fiTr").onclick = () => { trPre = { email: F.email, nombre: F.nombre, instagram: F.instagram }; admIr("ventas"); $("#adminBox").scrollIntoView({ behavior: "smooth", block: "start" }); };
}
// ---- cupones ----
async function pintarCupAdm() { const box = $("#aCupBox"); if (!box) return; box.innerHTML = '<div class="muted">Cargando cupones…</div>'; try { cupAdm = await api({ accion: "cupones_admin", token: sesion.token }); } catch (e) { box.innerHTML = `<div class="notice warn"><span class="ic">⚠️</span><div>${/desconocida/i.test(e.message) ? "Falta actualizar la función <b>biblioteca</b> y correr <b>biblioteca-comunidad.sql</b> en Supabase." : esc(e.message)}</div></div>`; return; } cupDibujar(); }
function cupDibujar() {
  const box = $("#aCupBox"), C = cupAdm, act = C.cupones.filter((c) => c.activo).length; const sm = $("#cupSum"); if (sm) sm.textContent = `${act} activo${act === 1 ? "" : "s"} · ${C.cumples} cumpleaños cargados`;
  const dSel = (v) => Array.from({ length: 31 }, (_, i) => { const x = String(i + 1).padStart(2, "0"); return `<option value="${x}" ${v === x ? "selected" : ""}>${i + 1}</option>`; }).join(""), mSel = (v) => MESES.map((m, i) => { const x = String(i + 1).padStart(2, "0"); return `<option value="${x}" ${v === x ? "selected" : ""}>${m}</option>`; }).join("");
  const tarjeta = (c, i) => { const [mm, dd] = (c.mmdd || "-").split("-"), fijo = ["cumple", "maestro"].includes(c.id), ic = c.id === "cumple" ? "🎂" : c.id === "maestro" ? "🍎" : "🎉";
    return `<form class="cupa${c.activo ? " on" : ""}" data-cupi="${i}" novalidate><div class="cupa-h"><span style="font-size:1.4rem">${ic}</span><input class="inp" name="titulo" maxlength="60" value="${esc(c.titulo || "")}" placeholder="Nombre del cupón" ${c.id === "cumple" ? "readonly" : ""} aria-label="Nombre del cupón" />
      <label class="sw"><input type="checkbox" name="activo" ${c.activo ? "checked" : ""} /> ${c.activo ? "Activo" : "Apagado"}</label></div>
      ${c.id ? `<span class="cupa-st">Este año: 👀 ${c.vistos || 0} lo vieron · 📋 ${c.copiados || 0} copiaron el código</span>` : ""}
      <div class="trg">${c.id === "cumple" ? '<label>Cuándo<span class="muted" style="font-weight:700">El día del cumple de cada docente</span></label>' : `<label>Día y mes<span style="display:flex;gap:6px"><select name="dd">${dSel(dd)}</select><select name="mm">${mSel(mm)}</select></span></label>`}
        <label>Código del cupón<input class="inp" name="codigo" maxlength="30" value="${esc(c.codigo || "")}" placeholder="Ej.: CUMPLECOFRE" style="text-transform:uppercase" /></label>
        <label>Descuento (%)<input class="inp" name="porcentaje" inputmode="numeric" value="${c.porcentaje ?? ""}" placeholder="Ej.: 20" /></label>
        <label>Se ve desde… días antes<input class="inp" name="dias_antes" inputmode="numeric" value="${c.dias_antes ?? 3}" /></label>
        <label>…hasta días después<input class="inp" name="dias_despues" inputmode="numeric" value="${c.dias_despues ?? 7}" /></label>
        <label class="full">Mensaje para la docente<input class="inp" name="mensaje" maxlength="240" value="${esc(c.mensaje || "")}" placeholder="¡Feliz cumple! Te regalamos un descuento…" /></label></div>
      <label class="sw" style="font-weight:700"><input type="checkbox" name="transferencia" ${c.transferencia !== false ? "checked" : ""} /> También vale si te pagan por transferencia</label>
      <div class="cupa-prev"></div>
      <div class="cupa-acts"><button class="btn btn-primary btn-sm" type="submit">Guardar</button><button class="btn btn-ghost btn-sm" type="button" data-cupprev>👁 Vista previa</button>${c.id && !fijo ? '<button class="btn-link" type="button" data-cupdel style="color:var(--danger)">Borrar</button>' : ""}<span class="muted" data-cupmsg></span></div></form>`; };
  box.innerHTML = `<div class="ad-tip">🛒 <b>Paso 1:</b> creá el cupón en Empretienda (Mi tienda → Cupones de descuento) con el <b>mismo código y porcentaje</b>. <b>Paso 2:</b> activalo acá: cada docente lo ve solo en su biblioteca, en su fecha.</div>
    ${C.cupones.map(tarjeta).join("")}<div><button class="btn btn-soft btn-sm" type="button" id="cupNuevo">➕ Agregar fecha especial</button></div>
    <h4 style="margin:6px 0 0">🎂 Cumpleaños de los próximos 30 días</h4>${C.proximos.length ? `<div class="fi-tags">${C.proximos.map((p) => `<span>${p.dias === 0 ? "🎉 Hoy" : `en ${p.dias} d`} · ${esc(fechaDM(p.cumple))} · <button class="mail" type="button" data-fdoc="${esc(p.email)}">${esc(p.nombre || p.email)}</button></span>`).join("")}</div>` : '<div class="muted">Ninguna docente cumple años en los próximos 30 días (o todavía no lo cargaron).</div>'}`;
  const datos = (f) => { const g = (n) => f.elements[n]; const i = +f.dataset.cupi, c = C.cupones[i]; return { id: c.id || "", titulo: g("titulo").value, mmdd: g("mm") ? g("mm").value + "-" + g("dd").value : null, codigo: g("codigo").value, porcentaje: g("porcentaje").value, dias_antes: g("dias_antes").value, dias_despues: g("dias_despues").value, mensaje: g("mensaje").value, transferencia: g("transferencia").checked, activo: g("activo").checked }; };
  box.querySelectorAll("form.cupa").forEach((f) => {
    f.elements.activo.onchange = () => { f.classList.toggle("on", f.elements.activo.checked); f.elements.activo.parentElement.lastChild.textContent = f.elements.activo.checked ? " Activo" : " Apagado"; };
    f.onsubmit = async (e) => { e.preventDefault(); const m = f.querySelector("[data-cupmsg]"); m.textContent = "Guardando…"; try { await api({ accion: "cupon_guardar", token: sesion.token, cupon: datos(f) }); toast("Cupón guardado ✓"); await pintarCupAdm(); } catch (err) { m.textContent = err.message; } };
    f.querySelector("[data-cupprev]").onclick = () => { const c = datos(f), mm = c.mmdd || "01-01"; const prev = { tipo: c.id === "cumple" ? "cumple" : "fecha", titulo: c.titulo, codigo: (c.codigo || "CODIGO").toUpperCase(), porcentaje: c.porcentaje, mensaje: c.mensaje, transferencia: c.transferencia, dias: 0, anio: 2000, hasta: new Date(Date.now() + (+c.dias_despues || 7) * 864e5).toISOString().slice(0, 10), id: "prev" };
      const tmp = document.createElement("div"); tmp.id = "extrasPrev"; const real = $("#extras"); const html = (() => { const save = real.innerHTML, cls = real.className; window.__extrasPrev = true; try { pintarExtras({ cupon: prev, cumple: "01-01", como: true }); } finally { window.__extrasPrev = false; } const h = real.innerHTML; real.innerHTML = save; real.className = cls; return h; })();
      f.querySelector(".cupa-prev").innerHTML = html.replace(/id="cup(Copiar|Tienda|Cod)"/g, ""); };
    const del = f.querySelector("[data-cupdel]"); if (del) del.onclick = async () => { if (del.dataset.ok !== "1") { del.dataset.ok = "1"; del.textContent = "¿Seguro? Tocá de nuevo"; return; } try { await api({ accion: "cupon_borrar", token: sesion.token, id: C.cupones[+f.dataset.cupi].id }); pintarCupAdm(); } catch (err) { toast(err.message); } };
  });
  $("#cupNuevo").onclick = () => { C.cupones.push({ id: "", titulo: "", mmdd: "09-21", codigo: "", porcentaje: 15, dias_antes: 2, dias_despues: 3, mensaje: "", transferencia: true, activo: false }); cupDibujar(); const fs = box.querySelectorAll("form.cupa"); const f = fs[fs.length - 1]; f.scrollIntoView({ behavior: "smooth", block: "center" }); f.elements.titulo.focus(); };
}
// ---- pedidos de materiales ----
async function pintarIdeasAdm() { const box = $("#aIdeasBox"); if (!box) return; if (!ideasAdm) box.innerHTML = '<div class="muted">Cargando ideas…</div>'; try { ideasAdm = await api({ accion: "ideas_admin", token: sesion.token }); } catch (e) { box.innerHTML = `<div class="notice warn"><span class="ic">⚠️</span><div>${/desconocida/i.test(e.message) ? "Falta actualizar la función <b>biblioteca</b> y correr <b>biblioteca-comunidad.sql</b> en Supabase." : esc(e.message)}</div></div>`; return; } ideasDibujar(); }
function ideasDibujar() {
  const box = $("#aIdeasBox"), L = ideasAdm.ideas, pend = L.filter((i) => i.estado === "pendiente").length, sm = $("#ideSum"); if (sm) sm.textContent = pend ? `${pend} idea${pend > 1 ? "s" : ""} nueva${pend > 1 ? "s" : ""} para revisar` : `${L.filter((i) => i.estado === "abierta").length} en votación`;
  const opts = (v) => [["pendiente", "⏳ Para revisar"], ["abierta", "🗳️ En votación"], ["en_camino", "🚧 En camino"], ["hecha", "✅ Hecha"], ["oculta", "🙈 Oculta"]].map(([k, n]) => `<option value="${k}" ${v === k ? "selected" : ""}>${n}</option>`).join("");
  const prods = (resumen && resumen.materiales) || [];
  box.innerHTML = `<div class="ad-tip">Las docentes votan hasta 3 ideas. Las que proponen ellas quedan <b>para revisar</b> hasta que las aprobás. Cuando la hagas, marcala como <b>Hecha</b> y elegí el material: les aparece el botón para verlo.</div>
    ${L.length ? L.map((i) => `<form class="ida${i.estado === "pendiente" ? " pend" : ""}" data-idea="${i.id}" novalidate><div><b>${esc(i.titulo)}</b>${i.detalle ? `<div class="muted" style="font-size:.86rem">${esc(i.detalle)}</div>` : ""}<div class="meta">${new Date(i.fecha).toLocaleDateString("es-AR")} · ${i.autor && i.autor !== "cofredidacticoo@gmail.com" ? `propuesta por <button class="mail" type="button" data-fdoc="${esc(i.autor)}">${esc(i.autor)}</button>` : "agregada por vos"}</div></div>
      <div class="votos" title="votos">${i.votos}<small style="display:block;font:700 .7rem var(--f)">votos</small></div>
      <div class="ctl" style="grid-column:1/-1">${i.estado === "pendiente" ? '<button class="btn btn-primary btn-sm" type="button" data-iest="abierta">Aprobar para votar</button><button class="btn btn-ghost btn-sm" type="button" data-iest="oculta">Ocultar</button>' : ""}
        <select name="estado" aria-label="Estado">${opts(i.estado)}</select><select name="producto" aria-label="Material" ${i.estado === "hecha" ? "" : 'style="display:none"'}><option value="">Material…</option>${prods.map((m) => `<option value="${esc(m.id)}" ${i.producto === m.id ? "selected" : ""}>${esc(m.nombre)}</option>`).join("")}</select>
        <button class="btn btn-soft btn-sm" type="submit">Guardar</button><button class="btn-link" type="button" data-idel style="color:var(--danger)">Borrar</button></div></form>`).join("") : '<div class="muted">Todavía no hay ideas. Sumá algunas para que las docentes empiecen a votar.</div>'}
    <form class="trf" id="idaNueva" novalidate><b>➕ Agregar una idea para votar</b><div class="trg"><label>Título<input class="inp" name="titulo" maxlength="90" placeholder="Ej.: Día de la Música (22/11)" /></label><label>Detalle (opcional)<input class="inp" name="detalle" maxlength="400" placeholder="Ej.: Primer ciclo, con canciones para colorear" /></label></div><div><button class="btn btn-primary btn-sm" type="submit">Agregar</button></div></form>`;
  const guardar = async (f, extra = {}) => { const id = +f.dataset.idea, i = L.find((x) => x.id === id); try { ideasAdm = await api({ accion: "idea_guardar", token: sesion.token, idea: { id, titulo: i.titulo, detalle: i.detalle, estado: f.elements.estado.value, producto: f.elements.producto.value, ...extra } }); toast("Guardado ✓"); ideasDibujar(); } catch (e) { toast(e.message); } };
  box.querySelectorAll("form.ida").forEach((f) => { f.onsubmit = (e) => { e.preventDefault(); guardar(f); }; f.elements.estado.onchange = () => { f.elements.producto.style.display = f.elements.estado.value === "hecha" ? "" : "none"; };
    f.querySelectorAll("[data-iest]").forEach((b) => (b.onclick = () => guardar(f, { estado: b.dataset.iest })));
    const d = f.querySelector("[data-idel]"); d.onclick = async () => { if (d.dataset.ok !== "1") { d.dataset.ok = "1"; d.textContent = "¿Seguro? Tocá de nuevo"; return; } try { ideasAdm = await api({ accion: "idea_borrar", token: sesion.token, id: +f.dataset.idea }); ideasDibujar(); } catch (e) { toast(e.message); } }; });
  $("#idaNueva").onsubmit = async (e) => { e.preventDefault(); const f = e.target; if (f.elements.titulo.value.trim().length < 3) { toast("Escribí un título."); return; } try { ideasAdm = await api({ accion: "idea_guardar", token: sesion.token, idea: { titulo: f.elements.titulo.value, detalle: f.elements.detalle.value, estado: "abierta" } }); toast("Idea agregada ✓"); ideasDibujar(); } catch (err) { toast(err.message); } };
}
$("#adminBox").addEventListener("click", (e) => { const b = e.target.closest("[data-fdoc]"); if (!b) return; e.preventDefault(); e.stopPropagation(); abrirFichaDocente(b.dataset.fdoc); }, true);
// ---------- Ventas por transferencia: registrar a mano a las docentes que compraron por Instagram ----------
let trPre = null, trAbierto = false, trLista = null, trPrecios = null, trSel = new Set(), trCli = null, trBorrar = null, trMontoTocado = false, trEdit = null;
async function trCargarPrecios() { if (trPrecios) return trPrecios; try { const j = await fetch("productos.json?v=" + Math.floor(Date.now() / 60000)).then((r) => r.json()); trPrecios = {}; (j.productos || []).forEach((p) => { if (p.id) trPrecios[p.id] = Number(p.precio) || 0; }); } catch { trPrecios = {}; } return trPrecios; }
const plata = (n) => "$ " + Number(n || 0).toLocaleString("es-AR", { maximumFractionDigits: 2 });
async function pintarTr() {
  const box = $("#aTrBox"); if (!box) return;
  if (!resumen) { box.innerHTML = '<div class="muted">Cargando materiales…</div>'; await cargarResumen(); if (!resumen) return; }
  await trCargarPrecios();
  const hoy = new Date(Date.now() - 3 * 3600e3).toISOString().slice(0, 10);
  box.innerHTML = `<form class="trf" id="trF" novalidate autocomplete="off">
      <div id="trEdBan" class="tr-edban hide"></div>
      <div class="trg">
        <label>Correo de la docente *<input class="inp" id="trEmail" type="email" inputmode="email" placeholder="docente@gmail.com" required /></label>
        <label>Nombre y apellido <small>(se imprime en su copia del PDF)</small><input class="inp" id="trNom" maxlength="80" placeholder="Ej.: María López" /></label>
        <label>Usuario de Instagram<input class="inp" id="trIg" maxlength="40" placeholder="@usuario" /></label>
        <label>Fecha de la compra<input class="inp" id="trFecha" type="date" value="${hoy}" max="${hoy}" /></label>
        <label>Monto total <small id="trSug"></small><input class="inp" id="trMonto" inputmode="decimal" placeholder="Ej.: 7500" /></label>
        <label class="full">Nota <small>(solo la ves vos)</small><input class="inp" id="trNota" maxlength="300" placeholder="Ej.: pagó por alias el 3/10, pidió también la versión en blanco y negro" /></label>
      </div>
      <div id="trCli" class="tr-cli hide"></div>
      <div class="trm-h"><b>Materiales que compró *</b><input class="inp" id="trBus" placeholder="Buscar material…" aria-label="Buscar material" /><span class="muted" id="trCnt"></span></div>
      <div class="trm" id="trMats"></div>
      <div id="trDesg" class="tr-desg hide"></div>
      <div class="tr-acts"><button class="btn btn-primary" type="submit" id="trGo">Registrar y darle acceso</button><button class="btn btn-ghost hide" type="button" id="trCancel">Cancelar la edición</button><label id="trMantL"><input type="checkbox" id="trMant" /> Dejar elegidos los mismos materiales para la próxima</label></div>
      <div id="trRes"></div>
    </form>
    <details class="trx" id="trX"><summary>📋 Carga masiva <small>pegá varias docentes de una vez</small></summary>
      <p class="muted">Una docente por renglón: <b>correo ; nombre ; @instagram ; monto ; fecha</b>. Solo el correo es obligatorio; si no ponés el monto, se usa la suma de los precios de sus materiales. A todas se les dan los <b>materiales marcados arriba</b>; si alguna compró otros, sumá al final una columna con sus nombres separados por «|».</p>
      <textarea class="inp" id="trxTxt" rows="6" spellcheck="false" placeholder="maria@gmail.com; María López; @seno.maria; 7500; 03/10/2026&#10;laura@hotmail.com; Laura Gómez&#10;ana@gmail.com; Ana Ruiz; ; 12000; ; Malvinas | Día de la Bandera"></textarea>
      <div class="tr-acts"><button type="button" class="btn" id="trxVer">Revisar la lista</button><button type="button" class="btn btn-primary hide" id="trxGo"></button></div>
      <div id="trxRes"></div>
    </details>
    <div id="trListaBox"></div>`;
  trMats(); trSug(); trPintarLista(); if (!trLista) trCargarLista();
  const F = $("#trF");
  $("#trBus").oninput = trMats;
  $("#trMats").onchange = (e) => { const c = e.target.closest("input[data-mat]"); if (!c) return; if (c.checked) trSel.add(c.dataset.mat); else trSel.delete(c.dataset.mat); c.closest(".trc").classList.toggle("on", c.checked); trSug(); };
  $("#trEmail").onchange = $("#trEmail").onblur = () => trBuscarCliente();
  F.onsubmit = trRegistrar;
  $("#trMonto").oninput = () => { const v = trNumero($("#trMonto").value); trMontoTocado = $("#trMonto").value.trim() !== "" && v !== trSuma(); trSug(); };
  $("#trCancel").onclick = () => trSalirEdicion(true);
  if (trEdit) trPintarEdicion();
  $("#trxVer").onclick = trxRevisar; $("#trxGo").onclick = trxRegistrar; $("#trxTxt").oninput = () => { trxFilas = null; $("#trxGo").classList.add("hide"); };
  if (trPre) { const x = trPre; trPre = null; $("#trEmail").value = x.email; if (x.nombre) $("#trNom").value = x.nombre; if (x.instagram) $("#trIg").value = "@" + x.instagram; trBuscarCliente(); setTimeout(() => $("#trBus").focus(), 400); }
}
function trMats() { if (!resumen) return;
  const box = $("#trMats"); if (!box) return; const q = ($("#trBus").value || "").trim().toLowerCase(), ya = new Set(((trCli && trCli.accesos) || []).filter((a) => !a.revocado).map((a) => a.material_id));
  const L = resumen.materiales.filter((m) => m.tipo !== "regalo").filter((m) => !q || (m.nombre + " " + m.id).toLowerCase().includes(q));
  box.innerHTML = L.length ? L.map((m) => `<label class="trc ${trSel.has(m.id) ? "on" : ""} ${ya.has(m.id) ? "ya" : ""}"><input type="checkbox" data-mat="${esc(m.id)}" ${trSel.has(m.id) ? "checked" : ""} /><span>${esc(m.nombre)}<em>${ya.has(m.id) ? "✓ ya lo tiene" : trPrecios && trPrecios[m.id] ? plata(trPrecios[m.id]) : m.tipo === "plataforma" ? "Plataforma" : ""}</em></span></label>`).join("") : '<div class="muted">No hay materiales con ese nombre.</div>';
  $("#trCnt").textContent = trSel.size ? `${trSel.size} elegido${trSel.size > 1 ? "s" : ""}` : "";
}
const trNumero = (v) => { const t = String(v || "").replace(/[^\d,.]/g, "").replace(/\.(?=\d{3}(\D|$))/g, "").replace(",", "."); return t === "" ? null : Number(t); };
const trSuma = () => [...trSel].reduce((a, id) => a + ((trPrecios && trPrecios[id]) || 0), 0);
function trSug() { const s = trSuma(), el = $("#trSug"), m = $("#trMonto"), dg = $("#trDesg"); if (m && !trMontoTocado) m.value = s ? String(s) : "";
  if (el) el.textContent = s ? (trMontoTocado ? `(lista: ${plata(s)})` : "(suma de los materiales)") : "";
  if (dg) { const L = [...trSel].map((id) => { const mt = (resumen && resumen.materiales || []).find((x) => x.id === id); return { n: mt ? mt.nombre : id, p: (trPrecios && trPrecios[id]) || 0 }; }), sin = L.filter((x) => !x.p), cob = trNumero(m && m.value), dif = cob != null ? cob - s : 0;
    dg.classList.toggle("hide", !L.length);
    dg.innerHTML = L.length ? `<div class="tr-dl">${L.map((x) => `<span>${esc(x.n)}<b>${x.p ? plata(x.p) : "sin precio"}</b></span>`).join("")}</div><div class="tr-dt"><span>Suma de los materiales</span><b>${plata(s)}</b></div>${trMontoTocado && cob != null && dif ? `<div class="tr-dd ${dif < 0 ? "desc" : ""}">${dif < 0 ? `Descuento de ${plata(-dif)}${s ? ` (${Math.round(-dif / s * 100)}%)` : ""}` : `${plata(dif)} más que la lista`} · <button type="button" class="btn-link" id="trUsarSuma">Usar la suma</button></div>` : ""}${sin.length ? `<div class="tr-dd">⚠️ ${sin.length === 1 ? "Un material no tiene" : sin.length + " materiales no tienen"} precio en la web: sumalo a mano en el monto.</div>` : ""}` : "";
    const us = $("#trUsarSuma"); if (us) us.onclick = () => { trMontoTocado = false; trSug(); }; }
  const c = $("#trCnt"); if (c) c.textContent = trSel.size ? `${trSel.size} elegido${trSel.size > 1 ? "s" : ""}` : ""; }
async function trBuscarCliente() {
  const v = $("#trEmail").value.trim().toLowerCase(), box = $("#trCli"); if (!box) return;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) { trCli = null; box.classList.add("hide"); trMats(); return; }
  if (trCli && trCli.email === v) return;
  try { trCli = await api({ accion: "cliente", token: sesion.token, email: v }); } catch (e) { trCli = null; box.classList.add("hide"); return; }
  if ($("#trEmail").value.trim().toLowerCase() !== v) return;
  const act = trCli.accesos.filter((a) => !a.revocado);
  if (!$("#trNom").value && trCli.nombre) $("#trNom").value = trCli.nombre;
  if (!$("#trIg").value && trCli.instagram) $("#trIg").value = "@" + trCli.instagram;
  const origen = { tienda: "Empretienda", transferencia: "transferencia", manual: "a mano", historial: "historial" };
  box.innerHTML = act.length ? `👤 <b>${esc(trCli.nombre || v)}</b> ya tiene ${act.length} ${act.length === 1 ? "material" : "materiales"} en su biblioteca: ${act.map((a) => `${esc(a.nombre)} <span class="muted">(${esc(origen[a.origen] || a.origen)})</span>`).join(" · ")}. Están marcados abajo con “✓ ya lo tiene”.` : `🆕 <b>${esc(v)}</b> todavía no tiene materiales en la biblioteca. Revisá que el correo esté bien escrito: es con el que va a entrar.`;
  box.classList.remove("hide"); trMats();
}
async function trRegistrar(e) {
  e.preventDefault(); if (trEdit) return trGuardarEdicion(); const email = $("#trEmail").value.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { toast("Escribí un correo válido."); $("#trEmail").focus(); return; }
  if (!trSel.size) { toast("Elegí al menos un material."); return; }
  const monto = $("#trMonto").value.replace(/[^\d,.]/g, "").replace(/\.(?=\d{3}(\D|$))/g, "").replace(",", ".");
  const b = $("#trGo"); b.disabled = true; b.textContent = "Registrando…";
  try {
    const r = await api({ accion: "registrar", token: sesion.token, email, nombre: $("#trNom").value, instagram: $("#trIg").value, fecha: $("#trFecha").value, total: monto === "" ? null : Number(monto), nota: $("#trNota").value, materiales: [...trSel] });
    $("#trRes").innerHTML = `<div class="tr-ok">✅ Listo: <b>${esc(r.email)}</b> ya tiene ${esc(r.materiales.join(", "))} en su biblioteca.${r.yaTenia && r.yaTenia.length ? ` <span class="muted">(${esc(r.yaTenia.join(", "))} ya lo tenía)</span>` : ""} Cuando entre con ese correo lo va a ver.<br><button type="button" class="btn trx-bv" data-bv="${esc(JSON.stringify({ e: r.email, n: $("#trNom").value.trim(), m: [...(r.materiales || []), ...(r.yaTenia || [])] }))}">📋 Copiar mensaje de bienvenida</button></div>`;
    toast("Venta registrada ✓");
    ["#trEmail", "#trNom", "#trIg", "#trMonto", "#trNota"].forEach((id) => ($(id).value = "")); trCli = null; $("#trCli").classList.add("hide");
    if (!$("#trMant").checked) trSel.clear(); trMontoTocado = false; trMats(); trSug(); $("#trEmail").focus();
    trLista = null; await trCargarLista(); cargarResumen();
  } catch (err) { toast(err.message); $("#trRes").innerHTML = `<div class="notice warn"><span class="ic">⚠️</span><div>${esc(err.message)}</div></div>`; }
  b.disabled = false; b.textContent = "Registrar y darle acceso";
}
// ---------- Carga masiva y mensaje de bienvenida ----------
let trxFilas = null, trxBusy = false;
const trxFold = (t) => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
function trBienvenida(email, nombre, mats) { const n = String(nombre || "").trim().split(" ")[0];
  return `¡Hola${n ? " " + n : ""}! 💛 Ya tenés tus materiales de Cofre Didáctico en *Mi biblioteca*, para descargarlos cuando quieras:\n\n${(mats || []).map((m) => "📚 " + m).join("\n")}\n\n1️⃣ Entrá a https://cofredidactico.com.ar/biblioteca.html\n2️⃣ Escribí tu correo: ${email}\n3️⃣ Te llega un código de 6 números (mirá también en Spam o Promociones). Lo ponés y listo: no hace falta contraseña.\n\nCualquier duda me escribís 😊`; }
document.addEventListener("click", async (e) => { const b = e.target.closest("[data-bv]"); if (!b) return; e.preventDefault(); try { const d = JSON.parse(b.dataset.bv); await navigator.clipboard.writeText(trBienvenida(d.e, d.n, d.m)); toast("Mensaje de bienvenida copiado ✓"); } catch { toast("No se pudo copiar el mensaje."); } });
function trxParse(txt) { const hoy = new Date(Date.now() - 3 * 3600e3).toISOString().slice(0, 10), mats = resumen.materiales.filter((m) => m.tipo !== "regalo"), vistos = new Set();
  return String(txt || "").split(/\n+/).map((l) => l.trim()).filter(Boolean).map((l) => { const c = (/[;\t]/.test(l) ? l.split(/[;\t]/) : l.split(",")).map((x) => x.trim());
    const f = { email: (c[0] || "").toLowerCase(), nombre: c[1] || "", instagram: (c[2] || "").replace(/^@/, ""), total: null, fecha: hoy, materiales: [...trSel], nombres: [], err: "" };
    if (c[3]) { const n = Number(c[3].replace(/[^\d,.]/g, "").replace(/\.(?=\d{3}(\D|$))/g, "").replace(",", ".")); if (c[3].replace(/\D/g, "") && !isNaN(n)) f.total = n; }
    if (c[4]) { const m = /^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})$/.exec(c[4]), i = /^(\d{4})-(\d{2})-(\d{2})$/.exec(c[4]); if (m) f.fecha = `${m[3].length === 2 ? "20" + m[3] : m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}`; else if (i) f.fecha = c[4]; else f.err = "fecha no reconocida (usá día/mes/año)"; if (!f.err && f.fecha > hoy) f.err = "la fecha es futura"; }
    if (c[5]) { const ids = [], sin = []; c[5].split("|").map((x) => x.trim()).filter(Boolean).forEach((q) => { const k = trxFold(q), L = mats.filter((m) => trxFold(m.nombre).includes(k) || trxFold(m.id) === k); if (L.length === 1) ids.push(L[0].id); else sin.push(q + (L.length > 1 ? " (coincide con " + L.length + ")" : "")); }); f.materiales = [...new Set(ids)]; if (sin.length) f.err = "no encontré el material: " + sin.join(", "); }
    f.nombres = f.materiales.map((id) => (mats.find((m) => m.id === id) || {}).nombre || id);
    if (f.total == null) { const sm = f.materiales.reduce((a, id) => a + ((trPrecios && trPrecios[id]) || 0), 0); if (sm) { f.total = sm; f.auto = true; } }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) f.err = "correo no válido"; else if (vistos.has(f.email)) f.err = "correo repetido en la lista"; else if (!f.materiales.length && !f.err) f.err = "sin materiales: marcalos arriba o sumá la columna"; vistos.add(f.email); return f; }); }
function trxPintar() { const box = $("#trxRes"), L = trxFilas || [], ok = L.filter((f) => !f.err && !f.hecho), go = $("#trxGo");
  box.innerHTML = L.length ? `<div class="trx-t">${L.map((f) => `<div class="trx-r ${f.err ? "mal" : f.hecho ? "ok" : ""}"><b>${esc(f.email || "(sin correo)")}</b><span>${esc([f.nombre, f.instagram ? "@" + f.instagram : "", f.total != null ? plata(f.total) + (f.auto ? " (suma de lista)" : "") : "", f.fecha.split("-").reverse().join("/")].filter(Boolean).join(" · "))}</span><span class="muted">${esc(f.nombres.join(", "))}</span><em>${f.err ? "⚠️ " + esc(f.err) : f.hecho ? "✅ " + esc(f.hecho) + ` <button type="button" class="btn trx-bv" data-bv="${esc(JSON.stringify({ e: f.email, n: f.nombre, m: f.nombres }))}">📋 Bienvenida</button>` : f.estado || "Lista para registrar"}</em></div>`).join("")}</div>` : '<div class="muted">Pegá la lista y tocá “Revisar la lista”.</div>';
  go.classList.toggle("hide", !ok.length); go.disabled = trxBusy; go.textContent = trxBusy ? "Registrando…" : `Registrar ${ok.length} docente${ok.length === 1 ? "" : "s"} y darles acceso`; }
function trxRevisar() { if (!resumen) return; trxFilas = trxParse($("#trxTxt").value); if (!trxFilas.length) toast("Pegá al menos un renglón."); trxPintar(); }
async function trxRegistrar() { if (trxBusy || !trxFilas) return; const L = trxFilas.filter((f) => !f.err && !f.hecho); if (!L.length) return; trxBusy = true; trxPintar(); let n = 0;
  for (const f of L) { f.estado = "Registrando…"; trxPintar();
    try { const r = await api({ accion: "registrar", token: sesion.token, email: f.email, nombre: f.nombre, instagram: f.instagram, fecha: f.fecha, total: f.total, nota: "Carga masiva", materiales: f.materiales }); f.hecho = r.yaTenia && r.yaTenia.length && !(r.materiales || []).length ? "ya los tenía" : "registrada"; n++; }
    catch (err) { f.err = err.message || "no se pudo registrar"; } f.estado = ""; trxPintar(); }
  trxBusy = false; trxPintar(); toast(`${n} docente${n === 1 ? "" : "s"} registrada${n === 1 ? "" : "s"} ✓`); trLista = null; await trCargarLista(); cargarResumen(); }
// ---------- Editar una venta manual: se deshace y se vuelve a registrar con los datos nuevos (si falla, se restaura la original) ----------
function trIdsDe(o) { if (Array.isArray(o.materiales) && o.materiales.length) return { ids: o.materiales.slice(), sin: [] }; const M = (resumen && resumen.materiales) || [], ids = [], sin = [];
  (o.productos || []).forEach((n) => { const k = trxFold(n), m = M.find((x) => trxFold(x.nombre) === k) || M.find((x) => trxFold(x.id) === k); if (m) ids.push(m.id); else sin.push(n); }); return { ids: [...new Set(ids)], sin }; }
const trFechaISO = (o) => { const d = new Date(o.fecha_orden || o.fecha); return isNaN(d) ? new Date(Date.now() - 3 * 3600e3).toISOString().slice(0, 10) : new Date(+d - 3 * 3600e3).toISOString().slice(0, 10); };
function trEditar(o) { const { ids, sin } = trIdsDe(o); trEdit = { o, ids, sin }; $("#trRes").innerHTML = ""; trSel = new Set(ids); trCli = null;
  $("#trEmail").value = o.email || ""; $("#trNom").value = o.nombre || ""; $("#trIg").value = o.instagram ? "@" + o.instagram : ""; $("#trFecha").value = trFechaISO(o); $("#trNota").value = o.nota || "";
  $("#trMonto").value = o.total != null ? String(o.total) : ""; trMontoTocado = o.total != null && Number(o.total) !== trSuma(); trMats(); trSug(); trPintarEdicion(); $("#trF").scrollIntoView({ behavior: "smooth", block: "start" }); setTimeout(() => $("#trNom").focus(), 350); }
function trPintarEdicion() { const b = $("#trEdBan"); if (!b || !trEdit) return; const { o, sin } = trEdit; b.classList.remove("hide");
  b.innerHTML = `✏️ <b>Editando la venta de ${esc(o.nombre || o.email)}</b> del ${esc(new Date(o.fecha_orden || o.fecha).toLocaleDateString("es-AR"))}. Cambiá lo que necesites y tocá «Guardar cambios».${sin.length ? `<br><span class="tr-warn">⚠️ No encontré en la biblioteca: ${esc(sin.join(", "))}. Si los querés mantener, marcalos de nuevo abajo.</span>` : ""}`;
  $("#trGo").textContent = "Guardar cambios"; $("#trCancel").classList.remove("hide"); const ml = $("#trMantL"); if (ml) ml.classList.add("hide"); }
function trSalirEdicion(limpiar) { trEdit = null; const b = $("#trEdBan"); if (b) { b.classList.add("hide"); b.innerHTML = ""; } $("#trGo").textContent = "Registrar y darle acceso"; $("#trCancel").classList.add("hide"); const ml = $("#trMantL"); if (ml) ml.classList.remove("hide");
  if (limpiar) { ["#trEmail", "#trNom", "#trIg", "#trMonto", "#trNota"].forEach((id) => ($(id).value = "")); $("#trFecha").value = new Date(Date.now() - 3 * 3600e3).toISOString().slice(0, 10); trSel.clear(); trCli = null; $("#trCli").classList.add("hide"); trMontoTocado = false; trMats(); trSug(); } }
async function trGuardarEdicion() { const { o, ids } = trEdit, email = $("#trEmail").value.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { toast("Escribí un correo válido."); $("#trEmail").focus(); return; }
  if (!trSel.size) { toast("Elegí al menos un material."); return; }
  const monto = trNumero($("#trMonto").value), nuevo = { email, nombre: $("#trNom").value, instagram: $("#trIg").value, fecha: $("#trFecha").value, total: monto, nota: $("#trNota").value, materiales: [...trSel] };
  const b = $("#trGo"); b.disabled = true; b.textContent = "Guardando…";
  try { await api({ accion: "deshacer_registro", token: sesion.token, orden: o.orden }); }
  catch (err) { toast(err.message); b.disabled = false; b.textContent = "Guardar cambios"; return; }
  try { const r = await api({ accion: "registrar", token: sesion.token, ...nuevo });
    $("#trRes").innerHTML = `<div class="tr-ok">✅ Venta actualizada: <b>${esc(r.email)}</b> tiene ${esc(r.materiales.join(", "))}${nuevo.total != null ? ` · ${plata(nuevo.total)}` : ""}.<br><button type="button" class="btn trx-bv" data-bv="${esc(JSON.stringify({ e: r.email, n: nuevo.nombre.trim(), m: [...(r.materiales || []), ...(r.yaTenia || [])] }))}">📋 Copiar mensaje de bienvenida</button></div>`; toast("Venta actualizada ✓"); }
  catch (err) { let rest = false; if (ids.length) { try { await api({ accion: "registrar", token: sesion.token, email: o.email, nombre: o.nombre || "", instagram: o.instagram || "", fecha: trFechaISO(o), total: o.total, nota: o.nota || "", materiales: ids }); rest = true; } catch {} }
    $("#trRes").innerHTML = `<div class="notice warn"><span class="ic">⚠️</span><div>No se pudieron guardar los cambios: ${esc(err.message)}. ${rest ? "Dejé la venta como estaba." : "<b>La venta original quedó deshecha</b>: registrala de nuevo con los datos del formulario."}</div></div>`; b.disabled = false; b.textContent = rest ? "Guardar cambios" : "Registrar y darle acceso"; if (!rest) trEdit = null; trLista = null; await trCargarLista(); cargarResumen(); return; }
  b.disabled = false; trSalirEdicion(true); trLista = null; await trCargarLista(); cargarResumen(); }
async function trCargarLista() { try { trLista = await api({ accion: "manuales", token: sesion.token }); } catch (e) { trLista = { registros: [], total: 0, error: e.message }; } trPintarLista(); }
function trPintarLista() {
  const box = $("#trListaBox"); if (!box) return; if (!trLista) { box.innerHTML = '<div class="muted">Cargando ventas registradas…</div>'; return; }
  const L = trLista.registros, s = $("#trSum"); if (s) s.textContent = L.length ? `${L.length} registrada${L.length > 1 ? "s" : ""} · ${plata(trLista.total)}` : "registrá a las docentes que te compraron por Instagram";
  if (trLista.error) { box.innerHTML = `<div class="notice warn"><span class="ic">⚠️</span><div>${/desconocida/i.test(trLista.error) ? "Falta actualizar la función <b>biblioteca</b> en Supabase y correr <b>biblioteca-transferencias.sql</b> para usar esta sección." : "No se pudo cargar la lista: " + esc(trLista.error)}</div></div>`; return; }
  const filas = L.map((o) => `<tr><td class="muted">${esc(new Date(o.fecha_orden || o.fecha).toLocaleDateString("es-AR"))}</td><td><b>${esc(o.nombre || "—")}</b>${o.instagram ? ` <span class="muted">@${esc(o.instagram)}</span>` : ""}<div><button class="mail" type="button" data-fdoc="${esc(o.email)}" title="Ver su ficha">${esc(o.email)}</button></div>${o.nota ? `<div class="muted">📝 ${esc(o.nota)}</div>` : ""}</td><td>${esc((o.productos || []).join(" · "))}</td><td class="num">${o.total != null ? plata(o.total) : '<span class="muted">—</span>'}</td>
    <td class="tr-acc"><button class="btn btn-ghost btn-sm" type="button" data-tred="${esc(o.orden)}">✏️ Editar</button><button class="btn btn-ghost btn-sm" type="button" data-trdes="${esc(o.orden)}">${trBorrar === o.orden ? "¿Seguro? Tocá de nuevo" : "Deshacer"}</button></td></tr>`).join("");
  box.innerHTML = `<div class="tr-lh"><b>Registradas a mano (${L.length})</b>${L.length ? '<button class="btn-link" type="button" id="trCsv">⬇ Descargar planilla (CSV)</button>' : ""}</div>
    ${L.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Fecha</th><th>Docente</th><th>Materiales</th><th style="text-align:right">Monto</th><th></th></tr></thead><tbody>${filas}</tbody></table></div>` : '<div class="muted">Todavía no registraste ventas por transferencia.</div>'}`;
  const csv = $("#trCsv"); if (csv) csv.onclick = trCsvDl;
  box.querySelectorAll("[data-tred]").forEach((b) => (b.onclick = () => { const o = L.find((x) => String(x.orden) === b.dataset.tred); if (o) trEditar(o); }));
  box.querySelectorAll("[data-trdes]").forEach((b) => (b.onclick = async () => { const o = b.dataset.trdes; if (trBorrar !== o) { trBorrar = o; trPintarLista(); setTimeout(() => { if (trBorrar === o) { trBorrar = null; trPintarLista(); } }, 4000); return; } trBorrar = null; b.disabled = true;
    try { await api({ accion: "deshacer_registro", token: sesion.token, orden: o }); toast("Registro deshecho: se quitaron esos accesos"); await trCargarLista(); cargarResumen(); } catch (e) { toast(e.message); b.disabled = false; } }));
}
function trCsvDl() {
  const q = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`, L = (trLista && trLista.registros) || [];
  const txt = "﻿" + [["Fecha", "Nombre", "Correo", "Instagram", "Materiales", "Monto", "Nota", "Registro"].map(q).join(";"), ...L.map((o) => [new Date(o.fecha_orden || o.fecha).toLocaleDateString("es-AR"), o.nombre, o.email, o.instagram ? "@" + o.instagram : "", (o.productos || []).join(" + "), o.total ?? "", o.nota, o.orden].map(q).join(";"))].join("\r\n");
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([txt], { type: "text/csv;charset=utf-8" })); a.download = "ventas-por-transferencia.csv"; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
}
async function cargarResumen() {
  try { resumen = await api({ accion: "resumen", token: sesion.token }); pintarRes(); }
  catch (e) { const t = $("#pInicioR") || $("#pMatR"); if (t) t.innerHTML = `<div class="notice warn"><span class="ic">⚠️</span><div>No se pudo cargar el resumen: ${esc(e.message)} <button class="btn-link" type="button" id="aAct">Reintentar</button></div></div>`; }
}
function htmlSinVincular(R) {
  const L = R.sinVincular || []; if (!L.length) return "";
  const opciones = R.materiales.map((m) => `<option value="${esc(m.id)}">${esc(m.nombre)}</option>`).join("");
  return `<div class="notice warn" style="margin:0;display:grid;gap:10px"><div><b>🔗 ${L.length === 1 ? "Hay 1 producto de Empretienda" : `Hay ${L.length} productos de Empretienda`} sin vincular.</b> Quienes lo compren no van a poder abrirlo en la biblioteca hasta que elijas qué material entrega.</div>
    <div class="tbl-wrap" style="border:0"><table class="tbl"><tbody>${L.map((x, i) => `<tr><td><b>${esc(x.nombre)}</b><div class="muted">${x.ordenes} ${x.ordenes === 1 ? "orden" : "órdenes"} · última ${fecha(x.ultima)}</div></td>
      <td><select class="inp" id="vin${i}" style="padding:8px 10px;font-size:.88rem;min-width:220px"><option value="">Elegí el material…</option>${opciones}</select></td>
      <td><button class="btn btn-soft btn-sm" type="button" data-vincular="${i}">Vincular</button></td></tr>`).join("")}</tbody></table></div>
    <span class="muted">Si es un combo (por ejemplo, cuadernillo + plataforma), vinculalo dos veces, una con cada material.</span></div>`;
}
function htmlAlertas(R) {
  const A = R.alertas || [];
  const filas = A.length ? A.map((a) => `<tr><td><button class="mail" type="button" data-como="${esc(a.email)}">${esc(a.email)}</button></td><td>${a.material_id ? esc(nombreMat(a.material_id)) : '<span class="muted">varios</span>'}</td><td><span class="st warn">${esc(a.motivo)}</span></td>
      <td>${a.codigo ? `<button class="btn btn-ghost btn-sm" type="button" data-rast="${esc(a.codigo)}">Rastrear ${esc(a.codigo)}</button>` : ""}</td></tr>`).join("") : '<tr><td colspan="4" class="muted">Sin uso raro en los últimos 60 días. Te avisamos acá si una copia se descarga muchas veces o desde muchos dispositivos.</td></tr>';
  return `<details${A.length ? " open" : ""}><summary>⚠️ Avisos de uso raro<small>${A.length ? A.length + " para revisar" : "todo en orden"}</small></summary><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Correo</th><th>Material</th><th>Motivo</th><th></th></tr></thead><tbody>${filas}</tbody></table></div></details>`;
}
function htmlOpiniones(R) {
  const O = R.opiniones || [], pend = O.filter((o) => o.estado === "pendiente").length;
  const estado = { pendiente: '<span class="st no">Pendiente</span>', aprobada: '<span class="st ok">Aprobada</span>', oculta: '<span class="st na">Oculta</span>' };
  const filas = O.length ? O.map((o) => {
    const testimonio = JSON.stringify({ inicial: o.inicial || "", ciudad: o.ciudad || "", texto: o.texto || "" });
    return `<tr><td class="muted">${fecha(o.fecha)}</td><td><span class="stars-s">${"★".repeat(o.estrellas)}${"☆".repeat(5 - o.estrellas)}</span><div><b>${esc(nombreMat(o.material_id))}</b></div></td>
      <td class="op-t">${o.texto ? esc(o.texto) : '<span class="muted">Sin comentario</span>'}<div class="muted">${esc([o.inicial && o.inicial + ".", o.ciudad].filter(Boolean).join(" · "))} · <button class="mail" type="button" data-como="${esc(o.email)}">${esc(o.email)}</button></div>${o.texto ? (o.publicar ? '<div><span class="st ok">Autorizó publicarla</span></div>' : '<div><span class="st na">No autorizó publicarla</span></div>') : ""}</td>
      <td>${estado[o.estado] || ""}</td>
      <td><div class="mini">${o.estado !== "aprobada" ? `<button class="btn btn-soft btn-sm" type="button" data-mod="aprobada" data-email="${esc(o.email)}" data-mat="${esc(o.material_id)}">Aprobar</button>` : ""}${o.estado !== "oculta" ? `<button class="btn btn-ghost btn-sm" type="button" data-mod="oculta" data-email="${esc(o.email)}" data-mat="${esc(o.material_id)}">Ocultar</button>` : ""}${o.estado === "aprobada" && o.publicar && o.texto ? `<button class="btn btn-ghost btn-sm" type="button" data-copy="${esc(testimonio)}" title="Pegalo en Testimonios del producto, en el admin de tu web">Copiar testimonio</button>` : ""}</div></td></tr>`;
  }).join("") : '<tr><td colspan="5" class="muted">Todavía no hay opiniones. Las docentes pueden calificar cada material desde su biblioteca.</td></tr>';
  return `<details${pend ? " open" : ""}><summary>💬 Opiniones de compradores<small>${pend ? pend + " por revisar" : O.length + " en total"}</small></summary><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Fecha</th><th>Calificación</th><th>Comentario</th><th>Estado</th><th></th></tr></thead><tbody>${filas}</tbody></table></div></details>`;
}
function htmlResumen() {
  const R = resumen, fmt = (n) => Number(n || 0).toLocaleString("es-AR");
  const sinArchivos = R.materiales.filter((m) => m.tipo !== "plataforma" && !m.archivos).length;
  const kpis = [[R.compradores, "compradores con acceso"], [R.accesos, "accesos activos"], [R.descargas30, "descargas (30 días)"], [R.copias, "copias personalizadas"], [R.ordenes, "órdenes desde Gmail"]];
  const filasMat = R.materiales.map((m) => `<tr><td><b>${esc(m.nombre)}</b><div class="muted">${esc(m.id)}</div></td><td class="num">${fmt(m.compradores)}</td>
      <td>${m.tipo === "plataforma" ? '<span class="st na">Plataforma</span>' : m.archivos ? `<button class="st ok" type="button" data-ir="${esc(m.id)}">✓ ${m.archivos} ${m.archivos === 1 ? "archivo" : "archivos"}</button>` : `<button class="st no" type="button" data-ir="${esc(m.id)}" title="Ir a la tarjeta para subirlo">Falta subir ↓</button>`}</td>
      <td>${m.estrellas ? `<span class="stars-s">★ ${String(m.estrellas).replace(".", ",")}</span> <span class="muted">(${m.opiniones})</span>` : '<span class="muted">—</span>'}</td>
      <td><button class="btn btn-ghost btn-sm" type="button" data-copy="${esc(m.enlace)}">Copiar enlace</button></td></tr>`).join("");
  const filasOrd = R.ultimasOrdenes.length ? R.ultimasOrdenes.map((o) => `<tr><td class="muted">${fecha(o.fecha)}</td><td>#${esc(o.orden)}</td><td><button class="mail" type="button" data-como="${esc(o.email)}">${esc(o.email)}</button></td><td>${esc((o.productos || []).join(" · "))}</td><td>${esc(o.estado || "")}</td></tr>`).join("") : '<tr><td colspan="5" class="muted">Todavía no llegaron órdenes desde el lector de Gmail.</td></tr>';
  const filasDes = R.ultimasDescargas.length ? R.ultimasDescargas.map((d) => `<tr><td class="muted">${fecha(d.fecha)}</td><td><button class="mail" type="button" data-como="${esc(d.email)}">${esc(d.email)}</button></td><td>${esc(nombreMat(d.material_id))}<div class="muted">${esc(d.archivo || "")}</div></td></tr>`).join("") : '<tr><td colspan="3" class="muted">Todavía nadie descargó. Tus propias descargas como administrador no se cuentan.</td></tr>';
  return `${htmlSinVincular(R)}<div class="kpis">${kpis.map(([v, t]) => `<div class="kpi"><b>${fmt(v)}</b><span>${t}</span></div>`).join("")}</div>
    <details${sinArchivos ? " open" : ""}><summary>Materiales y enlaces para Empretienda<small>${sinArchivos ? sinArchivos + " sin archivos" : "todos con archivos"}</small></summary>
      <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Material</th><th style="text-align:right">Compradores</th><th>Archivos</th><th>Opiniones</th><th>Enlace del botón Descargar</th></tr></thead><tbody>${filasMat}</tbody></table></div></details>
    ${htmlAlertas(R)}${htmlOpiniones(R)}${htmlRegalos(R)}
    <details><summary>Últimas órdenes<small>${R.ultimasOrdenes.length}</small></summary><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Fecha</th><th>Orden</th><th>Correo</th><th>Productos</th><th>Pago</th></tr></thead><tbody>${filasOrd}</tbody></table></div></details>
    <details><summary>Últimas descargas<small>${R.ultimasDescargas.length}</small></summary><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Fecha</th><th>Correo</th><th>Material</th></tr></thead><tbody>${filasDes}</tbody></table></div></details>
    <div class="aux" style="margin-top:0"><span>Archivos guardados en <b>${esc(R.almacen || "Supabase Storage")}</b> · Tocá un correo para ver su biblioteca.</span><button class="btn-link" type="button" id="aCat">🔄 Traer productos nuevos de la web</button><button class="btn-link" type="button" id="aAct">↻ Actualizar resumen</button></div>`;
}
async function rastrear(codigo) {
  const box = $("#aTrack"); box.innerHTML = '<div class="track"><p class="muted">Buscando…</p></div>';
  try {
    const t = await api({ accion: "rastrear", token: sesion.token, codigo });
    if (!t.encontrado) { box.innerHTML = `<div class="track"><b>No hay ninguna copia con el código ${esc(t.codigo)}.</b><span class="muted">Revisá que esté bien escrito: está al pie de cada página del PDF.</span></div>`; return; }
    const rev = t.acceso && t.acceso.revocado;
    box.innerHTML = `<div class="track"><b>Copia ${esc(t.codigo)}</b><dl>
      <dt>Comprador/a</dt><dd>${esc(t.nombre || "—")}</dd>
      <dt>Correo</dt><dd><button class="mail" type="button" data-como="${esc(t.email)}">${esc(t.email)}</button></dd>
      <dt>Material</dt><dd>${esc(t.material)}</dd>
      <dt>Orden</dt><dd>${t.orden ? "#" + esc(t.orden) : "—"}</dd>
      <dt>Descargas</dt><dd>${Number(t.descargas || 0)} · primera ${fecha(t.primera)} · última ${fecha(t.ultima)}</dd>
      <dt>QR escaneado</dt><dd>${t.escaneos && t.escaneos.total ? `${t.escaneos.total} ${t.escaneos.total === 1 ? "vez" : "veces"} · ${t.escaneos.personas} ${t.escaneos.personas === 1 ? "persona" : "personas distintas"} · último ${fecha(t.escaneos.ultimo)}` : "Nunca"}</dd>
      <dt>Acceso</dt><dd>${rev ? '<span class="st no">Quitado</span>' : '<span class="st ok">Activo</span>'}</dd></dl>
      <div class="acts"><button class="btn btn-sm ${rev ? "btn-soft" : "btn-danger"}" type="button" id="aAcc" data-email="${esc(t.email)}" data-mat="${esc(t.material_id)}" data-hab="${rev ? 1 : 0}">${rev ? "Devolver el acceso" : "Quitar el acceso a este material"}</button><button class="btn btn-ghost btn-sm" type="button" id="aCerrar">Cerrar</button></div></div>`;
  } catch (e) { box.innerHTML = `<div class="track"><b>No se pudo rastrear.</b><span class="muted">${esc(e.message)}</span></div>`; }
}
$("#adminBox").addEventListener("click", async (e) => {
  if (e.target.closest("#aCerrar")) { $("#aTrack").innerHTML = ""; return; }
  const acc = e.target.closest("#aAcc");
  if (acc) {
    if (acc.dataset.hab === "0" && !acc.dataset.ok) { acc.dataset.ok = 1; acc.textContent = "¿Seguro? Tocá de nuevo para quitarlo"; return; }
    acc.disabled = true;
    try { await api({ accion: "acceso", token: sesion.token, email: acc.dataset.email, material: acc.dataset.mat, habilitar: acc.dataset.hab === "1" }); toast(acc.dataset.hab === "1" ? "Acceso devuelto" : "Acceso quitado"); rastrear($("#aCod").value.trim()); resumen = null; }
    catch (err) { toast(err.message); acc.disabled = false; }
    return;
  }
  const c = e.target.closest("[data-copy]");
  if (c) { try { await navigator.clipboard.writeText(c.dataset.copy); toast(c.dataset.copy.startsWith("{") ? "Testimonio copiado ✓ Pegalo en el producto" : "Enlace copiado ✓"); } catch { toast(c.dataset.copy); } return; }
  const vin = e.target.closest("[data-vincular]");
  if (vin) { const i = +vin.dataset.vincular, sel = $("#vin" + i); if (!sel.value) return toast("Elegí qué material entrega ese producto."); vin.disabled = true;
    try { const r = await api({ accion: "mapear", token: sesion.token, nombre: resumen.sinVincular[i].nombre, materiales: [sel.value] }); toast(`Vinculado ✓${r.habilitados ? ` · ${r.habilitados} ${r.habilitados === 1 ? "compra habilitada" : "compras habilitadas"}` : ""}`); resumen = null; cargarResumen(); } catch (err) { toast(err.message); vin.disabled = false; } return; }
  if (e.target.closest("#aCat")) { const bt = e.target.closest("#aCat"); bt.disabled = true; bt.textContent = "Revisando la web…";
    try { const r = await api({ accion: "catalogo", token: sesion.token }); toast(r.nuevos.length ? `Agregados ${r.nuevos.length}: ${r.nuevos.map((m) => m.nombre).join(", ")}` : `Todo al día: los ${r.revisados} productos pagos ya están en la biblioteca ✓`); if (r.nuevos.length) { resumen = null; cargar(true); } } catch (err) { toast(err.message); } finally { bt.disabled = false; bt.textContent = "🔄 Traer productos nuevos de la web"; } return; }
  const rs = e.target.closest("[data-rast]"); if (rs) { $("#aCod").value = rs.dataset.rast; rastrear(rs.dataset.rast); $("#aTrack").scrollIntoView({ behavior: "smooth", block: "center" }); return; }
  const md = e.target.closest("[data-mod]");
  if (md) { md.disabled = true; try { await api({ accion: "moderar", token: sesion.token, email: md.dataset.email, material: md.dataset.mat, estado: md.dataset.mod }); toast(md.dataset.mod === "aprobada" ? "Opinión aprobada ✓" : "Opinión oculta"); const o = (resumen.opiniones || []).find((x) => x.email === md.dataset.email && x.material_id === md.dataset.mat); if (o) o.estado = md.dataset.mod; pintarRes(); } catch (err) { toast(err.message); md.disabled = false; } return; }
  const m = e.target.closest("[data-como]");
  if (m) { verComo = m.dataset.como; filtro = "todos"; $("#q").value = ""; window.scrollTo({ top: 0, behavior: "smooth" }); cargar(); return; }
  if (e.target.closest("#aAct")) { resumen = null; cargarResumen(); }
});

// ---------- Estudio de carga (administrador): subir muchos archivos juntos, reconocerlos solos y ver el estado de cada material ----------
const ES = { cola: [], filtro: "todos", q: "", orden: "falta", subiendo: false, sec: 0 };
const esNorm = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\.[a-z0-9]{2,4}$/i, "").replace(/[^a-z0-9]+/g, " ").trim();
const ES_VACIAS = new Set("de del la las el los y a en para con por un una al cuadernillo cuadernillos actividades actividad material pdf final version v1 v2 v3 copia completo editable imprimir a4 color cofre didactico".split(" "));
const esTokens = (s) => esNorm(s).split(" ").filter((t) => t && !ES_VACIAS.has(t));
const esMats = () => (materiales || []).filter((m) => m.tipo !== "plataforma");
const esInfo = (id) => { const r = ((resumen && resumen.materiales) || []).find((x) => x.id === id) || {}; const c = (typeof CATALOGO !== "undefined" ? CATALOGO : []).find((x) => x.id === id) || {}; const m = (materiales || []).find((x) => x.id === id) || {}; return { ...c, ...r, ...m, archivos: m.archivos || [], compradores: r.compradores || 0 }; };
function esReconocer(nombre) {
  const f = esTokens(nombre), fn = esNorm(nombre); if (!f.length) return { id: "", score: 0 };
  let mejor = { id: "", score: 0 };
  for (const m of esMats()) {
    const idn = esNorm(m.id);
    if (idn && (fn === idn || fn.includes(idn))) return { id: m.id, score: 1 };
    const t = new Set([...esTokens(m.id), ...esTokens(m.nombre)]); if (!t.size) continue;
    let comun = 0; f.forEach((x) => { if (t.has(x)) comun += /^\d+$/.test(x) ? 1.5 : 1; });
    const score = comun / Math.max(f.length, Math.min(t.size, f.length + 2));
    if (score > mejor.score) mejor = { id: m.id, score };
  }
  return mejor;
}
const esTam = (b) => (b >= 1048576 ? (b / 1048576).toFixed(1).replace(".", ",") + " MB" : Math.max(1, Math.round(b / 1024)) + " KB");
async function esMiniatura(it) {
  if (!/\.pdf$/i.test(it.file.name)) { if (/^image\//.test(it.file.type)) it.img = URL.createObjectURL(it.file); return; }
  try {
    await cargarScript(LIBS.pdfjs);
    if (!window.__pdfjsListo) { const w = await textoDe(LIBS.pdfjsWorker); pdfjsLib.GlobalWorkerOptions.workerSrc = URL.createObjectURL(new Blob([w], { type: "text/javascript" })); window.__pdfjsListo = true; }
    const pdf = await pdfjsLib.getDocument({ data: new Uint8Array(await it.file.arrayBuffer()) }).promise; it.paginas = pdf.numPages;
    const pg = await pdf.getPage(1), v = pg.getViewport({ scale: 1 }), sc = 160 / v.width, vp = pg.getViewport({ scale: sc });
    const c = document.createElement("canvas"); c.width = vp.width; c.height = vp.height; await pg.render({ canvasContext: c.getContext("2d"), viewport: vp }).promise;
    it.img = c.toDataURL("image/jpeg", 0.82); pdf.destroy();
  } catch (e) { if (/password/i.test(String(e && (e.name || e.message)))) it.clave = true; }
}
async function esAgregar(files, forzar) {
  const nuevos = [];
  for (const f of files) {
    if (!/\.(pdf|zip|png|jpe?g)$/i.test(f.name)) { toast(`"${f.name}": solo PDF, ZIP o imágenes.`); continue; }
    const r = forzar ? { id: forzar, score: 1 } : esReconocer(f.name);
    const it = { k: ++ES.sec, file: f, material: r.score >= 0.5 ? r.id : "", sugerido: r.id, seguro: r.score >= 0.5, estado: "espera", p: 0 };
    if (f.size > 200 * 1048576) it.problema = `Pesa ${esTam(f.size)}: el máximo es 200 MB.`;
    ES.cola.push(it); nuevos.push(it);
  }
  pintarEstudio(); if (nuevos.length) $("#esCola") && $("#esCola").scrollIntoView({ behavior: "smooth", block: "nearest" });
  for (const it of nuevos) {
    if (/\.pdf$/i.test(it.file.name) && !it.problema && (await tieneClave(it.file))) it.clave = true;
    await esMiniatura(it); if (it.clave) it.problema = "Tiene contraseña: sacásela antes de subirlo para que se pueda personalizar.";
    pintarEstudio();
  }
}
function esDestino(it) {
  const m = esInfo(it.material);
  if (!it.material) return "";
  const ya = (m.archivos || []).find((a) => esNorm(a.nombre) === esNorm(it.file.name) || a.nombre === it.file.name);
  return ya ? `<span class="es-tag info">↻ Reemplaza el archivo actual</span>` : (m.archivos || []).length ? `<span class="es-tag info">＋ Se suma a ${m.archivos.length === 1 ? "su archivo" : `sus ${m.archivos.length} archivos`}</span>` : `<span class="es-tag ok">★ Primer archivo de este material</span>`;
}
function htmlCola() {
  if (!ES.cola.length) return "";
  const listos = ES.cola.filter((x) => x.estado === "listo").length, pend = ES.cola.filter((x) => x.estado !== "listo" && !x.problema), faltaElegir = pend.filter((x) => !x.material).length;
  const total = ES.cola.reduce((a, x) => a + x.file.size, 0), hecho = ES.cola.reduce((a, x) => a + (x.estado === "listo" ? x.file.size : x.file.size * (x.p || 0)), 0);
  const ops = esMats().slice().sort((a, b) => a.nombre.localeCompare(b.nombre, "es")).map((m) => `<option value="${esc(m.id)}">${esc(m.nombre)}${(m.archivos || []).length ? "" : " · sin archivos"}</option>`).join("");
  return `<div class="es-cola" id="esCola"><div class="es-cola-h"><h4>📦 Para subir · ${ES.cola.length} ${ES.cola.length === 1 ? "archivo" : "archivos"} · ${esTam(total)}</h4>
    <div class="acts">${ES.subiendo ? `<span class="es-tag info">Subiendo ${listos + 1} de ${ES.cola.filter((x) => !x.problema).length}…</span>` : `<button class="btn btn-ghost btn-sm" type="button" id="esLimpiar">${listos ? "Quitar los subidos" : "Vaciar"}</button>${pend.length ? `<button class="btn btn-primary btn-sm" type="button" id="esSubir" ${faltaElegir ? "disabled" : ""}>⬆ Subir ${pend.length} ${pend.length === 1 ? "archivo" : "archivos"}</button>` : ""}`}</div></div>
    <div class="es-prog"><i style="width:${total ? Math.round((hecho / total) * 100) : 0}%"></i></div>
    ${faltaElegir && !ES.subiendo ? `<div class="notice warn" style="margin:12px 16px 0"><span class="ic">✋</span><div>${faltaElegir === 1 ? "Hay 1 archivo" : `Hay ${faltaElegir} archivos`} que no reconocí por el nombre: elegí a qué material ${faltaElegir === 1 ? "pertenece" : "pertenecen"}.</div></div>` : ""}
    ${ES.cola.map((it) => {
      const est = it.estado === "listo" ? `<span class="es-ok-ic" title="Subido">✅</span>` : it.estado === "subiendo" ? `<span class="es-tag info">${Math.round(it.p * 100)}%</span>` : it.estado === "error" ? `<button class="btn btn-soft btn-sm" type="button" data-esre="${it.k}">↻ Reintentar</button>` : "";
      const tag = it.problema ? `<span class="es-tag bad">⚠ ${esc(it.problema)}</span>` : it.estado === "error" ? `<span class="es-tag bad">⚠ ${esc(it.error || "No se pudo subir")}</span>` : !it.material ? `<span class="es-tag q">¿Cuál es?</span>` : it.seguro ? `<span class="es-tag ok">✓ Reconocido</span>` : `<span class="es-tag ok">✓ Elegido</span>`;
      const sel = it.estado === "espera" || it.estado === "error" ? `<select data-esmat="${it.k}" class="${it.material ? "" : "need"}" aria-label="Material de ${esc(it.file.name)}"><option value="">${it.sugerido && !it.material ? "Elegí el material…" : "Elegí el material…"}</option>${ops.replace(`value="${esc(it.material || "")}"`, `value="${esc(it.material || "")}" selected`)}</select>` : `<b style="font-size:.86rem">→ ${esc(esInfo(it.material).nombre || it.material)}</b>`;
      return `<div class="es-it ${it.estado}" data-k="${it.k}"><div class="es-th">${it.img ? `<img src="${it.img}" alt="">` : /\.zip$/i.test(it.file.name) ? "🗜️" : "📄"}${it.paginas ? `<span class="pg">${it.paginas} pág.</span>` : ""}</div>
        <div class="es-inf"><div class="es-fn" title="${esc(it.file.name)}">${esc(it.file.name)}<small>${esTam(it.file.size)}</small></div><div class="es-dest">${sel}${tag}${it.estado === "espera" ? esDestino(it) : ""}</div></div>
        <div class="es-st">${est}${it.estado === "espera" || it.estado === "error" ? `<button class="es-x" type="button" data-esx="${it.k}" title="Quitar de la lista" aria-label="Quitar ${esc(it.file.name)}">✕</button>` : ""}</div>
        <span class="es-bar" style="width:${Math.round((it.p || 0) * 100)}%"></span></div>`;
    }).join("")}</div>`;
}
function esLista() {
  const q = esNorm(ES.q);
  let L = (materiales || []).map((m) => esInfo(m.id)).filter((m) => (ES.filtro === "todos" || (ES.filtro === "falta" && m.tipo !== "plataforma" && !m.archivos.length) || (ES.filtro === "listos" && m.archivos.length) || (ES.filtro === "plataformas" && m.tipo === "plataforma")) && (!q || esNorm(m.nombre + " " + m.id).includes(q)));
  const o = ES.orden;
  L.sort((a, b) => o === "az" ? a.nombre.localeCompare(b.nombre, "es") : o === "docentes" ? b.compradores - a.compradores : o === "fecha" ? String(a.fecha || "99").localeCompare(String(b.fecha || "99")) : o === "reciente" ? String(Math.max(0, ...b.archivos.map((x) => +new Date(x.mod || 0)))).localeCompare(String(Math.max(0, ...a.archivos.map((x) => +new Date(x.mod || 0)))), undefined, { numeric: true }) : ((a.tipo === "plataforma" ? 2 : a.archivos.length ? 1 : 0) - (b.tipo === "plataforma" ? 2 : b.archivos.length ? 1 : 0)) || a.nombre.localeCompare(b.nombre, "es"));
  return L;
}
function htmlTablero() {
  const L = esLista(), todos = (materiales || []).map((m) => esInfo(m.id));
  const n = (f) => todos.filter(f).length;
  const cuenta = { todos: todos.length, falta: n((m) => m.tipo !== "plataforma" && !m.archivos.length), listos: n((m) => m.archivos.length), plataformas: n((m) => m.tipo === "plataforma") };
  return `<div class="es-tb"><h4>📚 Tus materiales</h4>
    <div class="es-seg" role="group" aria-label="Filtrar materiales">${[["todos", "Todos"], ["falta", "Faltan archivos"], ["listos", "Listos"], ["plataformas", "Plataformas"]].map(([k, t]) => `<button type="button" data-esf="${k}" aria-pressed="${ES.filtro === k}">${t}<i>${cuenta[k]}</i></button>`).join("")}</div>
    <input class="es-q" id="esQ" type="search" placeholder="Buscar material…" value="${esc(ES.q)}" aria-label="Buscar material" />
    <select class="es-ord" id="esOrd" aria-label="Ordenar">${[["falta", "Primero los que faltan"], ["az", "Nombre A–Z"], ["docentes", "Más docentes"], ["fecha", "Por fecha de efeméride"], ["reciente", "Subidos recientemente"]].map(([k, t]) => `<option value="${k}" ${ES.orden === k ? "selected" : ""}>${t}</option>`).join("")}</select></div>
  <div class="es-grid" id="esGrid">${L.length ? L.map((m) => {
    const pl = m.tipo === "plataforma", falta = !pl && !m.archivos.length, t = TIPOS[m.tipo] || TIPOS.cuadernillo;
    return `<div class="es-m${falta ? " falta" : ""}" data-esm="${esc(m.id)}"><div class="cv">${m.portada ? `<img src="${esc(imgChica(m.portada, 200))}" data-orig="${esc(m.portada)}" alt="" loading="lazy" onerror="imgFalla(this)">` : t[0]}</div>
      <div class="bd"><h5 title="${esc(m.nombre)}">${esc(m.nombre)}</h5>
        <div class="mt">${pl ? '<span class="st na">🎮 Plataforma</span>' : falta ? '<span class="st no">Falta subir</span>' : `<span class="st ok">✓ ${m.archivos.length} ${m.archivos.length === 1 ? "archivo" : "archivos"}</span>`}<span>👩‍🏫 ${Number(m.compradores || 0).toLocaleString("es-AR")}</span>${m.estrellas ? `<span>★ ${String(m.estrellas).replace(".", ",")}</span>` : ""}${m.fecha ? `<span>📅 ${esc(fechaLarga(m.fecha))}</span>` : ""}</div>
        ${m.archivos.length ? `<div class="es-fl">${m.archivos.map((f) => `<div class="es-f"><span title="${esc(f.nombre)}">📄 ${esc(f.nombre)}</span><em>${f.tam ? tam(f.tam) : ""}${f.mod ? " · " + esc(fechaCorta(f.mod)) : ""}</em><button type="button" data-esdel="${esc(m.id)}" data-f="${esc(f.nombre)}" title="Borrar este archivo" aria-label="Borrar ${esc(f.nombre)}">🗑</button></div>`).join("")}</div>` : ""}
        <div class="es-ma">${pl ? "" : `<label class="btn ${falta ? "btn-primary" : "btn-soft"} btn-sm es-up" title="Subir un archivo nuevo o reemplazar el actual">⬆ ${falta ? "Subir PDF" : "Reemplazar"}<input type="file" accept=".pdf,.zip,.png,.jpg,.jpeg" multiple data-esup="${esc(m.id)}" /></label>`}${m.enlace ? `<button class="btn btn-ghost btn-sm" type="button" data-copy="${esc(m.enlace)}" title="Enlace para el botón Descargar de Empretienda">🔗 Enlace</button>` : ""}<button class="btn btn-ghost btn-sm" type="button" data-ir="${esc(m.id)}" title="Ver la tarjeta como la ven las docentes">👁</button></div>
      </div></div>`;
  }).join("") : `<div class="es-vacio" style="grid-column:1/-1">${ES.filtro === "falta" ? "🎉 ¡Todos tus materiales tienen archivos!" : "No hay materiales con ese filtro."}</div>`}</div>`;
}
function pintarEstudio() {
  const box = $("#pEstudio"); if (!box) return;
  const mats = esMats(), listos = mats.filter((m) => (m.archivos || []).length).length, total = mats.length || 1, pct = listos / total;
  const peso = mats.reduce((a, m) => a + (m.archivos || []).reduce((b, f) => b + (f.tam || 0), 0), 0);
  const ult = Math.max(0, ...mats.flatMap((m) => (m.archivos || []).map((f) => +new Date(f.mod || 0))));
  const faltan = mats.length - listos, C = 2 * Math.PI * 50;
  const foco = document.activeElement && document.activeElement.id === "esQ";
  box.innerHTML = `<div class="es">
    <div class="es-hero"><div class="es-ring"><svg viewBox="0 0 120 120" aria-hidden="true"><defs><linearGradient id="esGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="var(--primary)"/><stop offset="1" stop-color="var(--accent)"/></linearGradient></defs><circle class="bg" cx="60" cy="60" r="50" fill="none" stroke-width="11"/><circle class="fg" cx="60" cy="60" r="50" fill="none" stroke-width="11" stroke-linecap="round" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${(C * (1 - pct)).toFixed(1)}"/></svg><div><b>${listos}/${mats.length}</b><small>listos</small></div></div>
      <div class="es-h"><h3>📤 Estudio de carga</h3><p>${faltan ? `Te ${faltan === 1 ? "falta subir 1 material" : `faltan subir ${faltan} materiales`}. Soltá todos los PDFs juntos: los reconozco por el nombre.` : "¡Todos tus materiales tienen sus archivos! Para actualizar uno, soltalo acá y lo reemplazo."}</p>
        <div class="es-kp">${faltan ? `<span class="warn"><button type="button" data-esf="falta">⏳ ${faltan} sin archivos</button></span>` : `<span class="ok">✓ Todo cargado</span>`}<span>💾 ${esTam(peso)} en ${esc((resumen && resumen.almacen) || "tu almacén")}</span>${ult ? `<span>🕒 Último: ${esc(hace(new Date(ult).toISOString()))}</span>` : ""}</div></div></div>
    <label class="es-drop" id="esDrop"><input type="file" id="esFile" accept=".pdf,.zip,.png,.jpg,.jpeg" multiple /><span class="ic">📥</span><b>Soltá acá los archivos, o tocá para elegirlos</b><small>Podés soltar muchos juntos. Te muestro la tapa, las páginas y a qué material va cada uno antes de subir. PDF sin contraseña · hasta 200 MB cada uno.</small></label>
    ${htmlCola()}
    ${htmlTablero()}</div>`;
  if (foco) { const q = $("#esQ"); q.focus(); q.setSelectionRange(q.value.length, q.value.length); }
}
async function esSubirTodo() {
  if (ES.subiendo) return; ES.subiendo = true; let ok = 0, mal = 0; pintarEstudio();
  for (const it of ES.cola) {
    if (it.estado === "listo" || it.problema || !it.material) continue;
    it.estado = "subiendo"; it.p = 0; it.error = ""; pintarEstudio();
    try {
      const r = await api({ accion: "subir", token: sesion.token, material: it.material, archivo: it.file.name, tam: it.file.size });
      let ult = 0;
      await subirXHR(r.url, it.file, r.headers || { "Content-Type": it.file.type || "application/pdf", "x-upsert": "true" }, (p) => { it.p = p; if (Date.now() - ult > 120) { ult = Date.now(); const el = document.querySelector(`.es-it[data-k="${it.k}"]`); if (el) { el.querySelector(".es-bar").style.width = Math.round(p * 100) + "%"; const tg = el.querySelector(".es-st .es-tag"); if (tg) tg.textContent = Math.round(p * 100) + "%"; } } });
      it.estado = "listo"; it.p = 1; ok++;
      const m = (materiales || []).find((x) => x.id === it.material); if (m) { m.archivos = (m.archivos || []).filter((a) => a.nombre !== (r.nombre || it.file.name)); m.archivos.push({ nombre: r.nombre || it.file.name, tam: it.file.size, mod: new Date().toISOString() }); }
    } catch (e) { it.estado = "error"; it.error = e.message; mal++; }
    pintarEstudio();
  }
  ES.subiendo = false;
  toast(mal ? `Subidos ${ok} ✓ · ${mal} con error (tocá Reintentar)` : `¡Listo! ${ok === 1 ? "Se subió 1 archivo" : `Se subieron ${ok} archivos`} ✓`);
  if (ok) { resumen = null; cargar(true); } else pintarEstudio();
}
$("#adminBox").addEventListener("click", async (e) => {
  const f = e.target.closest("[data-esf]"); if (f) { e.preventDefault(); ES.filtro = f.dataset.esf; pintarEstudio(); if (f.closest(".es-kp")) $("#esGrid") && $("#esGrid").scrollIntoView({ behavior: "smooth", block: "start" }); return; }
  const x = e.target.closest("[data-esx]"); if (x) { ES.cola = ES.cola.filter((it) => it.k !== +x.dataset.esx); return pintarEstudio(); }
  const re = e.target.closest("[data-esre]"); if (re) { const it = ES.cola.find((i) => i.k === +re.dataset.esre); if (it) it.estado = "espera"; return esSubirTodo(); }
  if (e.target.closest("#esSubir")) return esSubirTodo();
  if (e.target.closest("#esLimpiar")) { ES.cola = ES.cola.some((i) => i.estado === "listo") ? ES.cola.filter((i) => i.estado !== "listo") : []; return pintarEstudio(); }
  const d = e.target.closest("[data-esdel]");
  if (d) {
    if (!d.classList.contains("conf")) { d.classList.add("conf"); d.textContent = "¿Borrar?"; setTimeout(() => { if (d.isConnected) { d.classList.remove("conf"); d.textContent = "🗑"; } }, 4000); return; }
    d.disabled = true;
    try { await api({ accion: "borrar", token: sesion.token, material: d.dataset.esdel, archivo: d.dataset.f }); const m = (materiales || []).find((x) => x.id === d.dataset.esdel); if (m) m.archivos = (m.archivos || []).filter((a) => a.nombre !== d.dataset.f); toast("Archivo borrado"); pintarEstudio(); resumen = null; cargar(true); } catch (err) { toast(err.message); d.disabled = false; }
  }
});
$("#adminBox").addEventListener("change", (e) => {
  const s = e.target.closest("[data-esmat]"); if (s) { const it = ES.cola.find((i) => i.k === +s.dataset.esmat); if (it) { it.material = s.value; it.seguro = false; } return pintarEstudio(); }
  if (e.target.id === "esFile" && e.target.files.length) { esAgregar([...e.target.files]); e.target.value = ""; return; }
  const up = e.target.closest("[data-esup]"); if (up && up.files.length) { esAgregar([...up.files], up.dataset.esup); up.value = ""; return; }
  if (e.target.id === "esOrd") { ES.orden = e.target.value; pintarEstudio(); }
});
$("#adminBox").addEventListener("input", (e) => { if (e.target.id === "esQ") { ES.q = e.target.value; clearTimeout(ES.tq); ES.tq = setTimeout(pintarEstudio, 180); } });
["dragenter", "dragover"].forEach((ev) => $("#adminBox").addEventListener(ev, (e) => { const z = e.target.closest("#esDrop, .es-m[data-esm]"); if (!z || !e.dataTransfer || ![...e.dataTransfer.types].includes("Files")) return; e.preventDefault(); z.classList.add("over"); }));
["dragleave", "drop"].forEach((ev) => $("#adminBox").addEventListener(ev, (e) => {
  const z = e.target.closest("#esDrop, .es-m[data-esm]"); if (!z) return; e.preventDefault(); if (ev === "dragleave" && z.contains(e.relatedTarget)) return; z.classList.remove("over");
  if (ev === "drop" && e.dataTransfer.files.length) { const m = z.dataset.esm; if (m && (esInfo(m).tipo === "plataforma")) return toast("Las plataformas no llevan archivos."); esAgregar([...e.dataTransfer.files], m || null); }
}));
window.addEventListener("beforeunload", (e) => { if (ES.subiendo) { e.preventDefault(); e.returnValue = ""; } });

// ---------- Administrador: regalos de los cofres ----------
function htmlRegalos(R) {
  const L = R.regalos || []; if (!L.length) return "";
  const activos = L.filter((g) => g.activo).length;
  const filas = L.map((g, i) => {
    const nombre = g.fecha === "gran-cofre" ? `✨ Gran Cofre (${R.metaLlaves || 10} llaves)` : `${ICONO_FECHA[g.fecha] || "📅"} ${NOMBRE_FECHA[g.fecha] || fechaLarga(g.fecha)} · ${fechaLarga(g.fecha)}`;
    return `<div class="rg" data-rg="${esc(g.fecha)}"><div class="rg-h"><b>${esc(nombre)}</b><label class="chk"><input type="checkbox" data-rg-activo ${g.activo ? "checked" : ""}/> <span>Activo</span></label>${g.abiertos ? `<span class="st ok">${g.abiertos} ${g.abiertos === 1 ? "lo abrió" : "lo abrieron"}</span>` : ""}</div>
      <div class="rg-c"><input class="inp" data-rg-titulo maxlength="120" placeholder="Título del regalo (ej.: Lámina para el acto)" value="${esc(g.titulo)}" /><input class="inp" data-rg-cupon maxlength="40" placeholder="Cupón (opcional)" value="${esc(g.cupon)}" />
      <textarea class="inp" data-rg-mensaje rows="2" maxlength="600" placeholder="Mensaje para las docentes">${esc(g.mensaje)}</textarea></div>
      <div class="rg-f"><span class="muted">${g.archivos.length ? "📎 " + g.archivos.map(esc).join(" · ") : "Sin archivos"}</span>
      <label class="drop mini" data-up="${esc(g.carpeta)}"><input type="file" accept=".pdf,.zip,.png,.jpg,.jpeg" multiple hidden /><span class="drop-t">⬆ Subir archivo</span><span class="drop-s"></span></label>
      <button class="btn btn-ghost btn-sm" type="button" data-rg-prev>👀 Ver cómo se abre</button><button class="btn btn-soft btn-sm" type="button" data-rg-guardar>Guardar</button></div></div>`;
  }).join("");
  return `<details><summary>🎁 Regalos de los cofres<small>${activos ? activos + " activos" : "ninguno activo"}</small></summary><div class="rg-lista"><p class="muted">Cada cofre aparece en la biblioteca de tus compradoras desde 3 días antes de su efeméride. Las llaves se ganan usando materiales y abriendo cofres; con ${R.metaLlaves || 10} se abre el Gran Cofre.</p>${filas}</div></details>`;
}
$("#adminBox").addEventListener("click", async (e) => {
  const fila = e.target.closest("[data-rg]"); if (!fila) return;
  const fecha = fila.dataset.rg;
  if (e.target.closest("[data-rg-prev]")) return abrirCofre(fecha === "gran-cofre" ? "gran" : "efemeride", fecha);
  const g = e.target.closest("[data-rg-guardar]"); if (!g) return;
  g.disabled = true;
  try {
    await api({ accion: "regalo_guardar", token: sesion.token, fecha, titulo: fila.querySelector("[data-rg-titulo]").value, mensaje: fila.querySelector("[data-rg-mensaje]").value, cupon: fila.querySelector("[data-rg-cupon]").value, activo: fila.querySelector("[data-rg-activo]").checked });
    toast("Regalo guardado ✓"); const x = (resumen.regalos || []).find((r) => r.fecha === fecha); if (x) { x.titulo = fila.querySelector("[data-rg-titulo]").value; x.activo = fila.querySelector("[data-rg-activo]").checked; }
  } catch (err) { toast(err.message); } finally { g.disabled = false; }
});
$("#adminBox").addEventListener("change", (e) => { const inp = e.target.closest(".drop input[type=file]"); if (inp && inp.files.length) subirArchivos(inp.closest("[data-up]").dataset.up, [...inp.files], inp.closest(".drop")); });

