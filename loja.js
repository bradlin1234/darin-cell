(() => {
const WHATSAPP = "5589994564422";

// Celulares de exemplo. Preço 0 aparece como "Preço no zap".
const EXEMPLOS = [
  { id: "ex1", tipo: "Usado", nome: "Samsung Galaxy S21+", detalhe: "128 GB, bem conservado", preco: 1100, foto: "1610945265064-0e34e5519bbf" },
  { id: "ex2", tipo: "Usado", nome: "Samsung Galaxy S23 Ultra", detalhe: "256 GB, sem marcas de uso", preco: 2900, foto: "1773414422164-eefdc240da58" },
  { id: "ex3", tipo: "Novo", nome: "Celular novo na caixa", detalhe: "128 GB, com nota e garantia", preco: 900, foto: "1653179767387-35ce2dbdbb5d" },
];

// Palavras do topo
const CENAS = [
  { aba: "Celular", palavra: "CELULAR", foto: "1610945265064-0e34e5519bbf", texto: "Novos e usados, com foto e preço. Escolheu, chama no zap.", bt: "Ver celulares", href: "#celulares" },
  { aba: "Capinha", palavra: "CAPINHA", foto: "1692780256774-198bc0a3bbf0", texto: "Diga o modelo do seu celular e receba as cores no zap.", bt: "Escolher capinha", href: "#acessorios" },
  { aba: "Fone", palavra: "FONE", foto: "1590658268037-6bf12165a8df", texto: "Com fio ou Bluetooth, pra levar na hora.", bt: "Pedir um fone", zap: "Oi, Dario! Vim pelo site e quero um fone. Quais modelos e cores você tem?" },
  { aba: "Conserto", palavra: "CONSERTO", foto: "1539331586018-346b53b2aaa4", texto: "Tela quebrada ou não carrega? Manda um vídeo e receba o preço.", bt: "Mandar vídeo no zap", zap: "Oi, Dario! Vim pelo site e preciso de um conserto. Vou te mandar um vídeo do problema." },
  { aba: "Computador", palavra: "NOTEBOOK", foto: "1721333089073-215a56fd710c", texto: "Computador lento ou que não liga também tem jeito.", bt: "Falar do computador", zap: "Oi, Dario! Vim pelo site. Meu computador está com um problema: " },
];

const $ = id => document.getElementById(id);
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
const uns = (id, w, h) => `https://images.unsplash.com/photo-${id}?w=${w}${h ? `&h=${h}` : ""}&fit=crop&q=75&auto=format`;
const src = f => f.startsWith("data:") ? f : uns(f, 800, 800);
const zap = m => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(m)}`;
const ligar = (a, m) => { a.href = zap(m); a.target = "_blank"; a.rel = "noopener"; };
const reais = n => n ? n.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 }) : "Preço no zap";

document.querySelectorAll("[data-zap]").forEach(a => ligar(a, a.dataset.zap));
document.querySelectorAll("img[data-u]").forEach(i => i.src = uns(i.dataset.u, i.dataset.w));
$("fcap").onsubmit = e => { e.preventDefault(); const m = $("modelo").value.trim(); window.open(zap(`Oi, Dario! Vim pelo site e quero uma capinha${m ? ` pro meu ${m}` : ""}. Quais cores você tem?`), "_blank", "noopener"); };

/* ---- topo ---- */
let cena = 0, vez = 0, giro;
const calmo = matchMedia("(prefers-reduced-motion:reduce)").matches;
function caber() {
  const a = $("pal1"), b = $("pal2"), palco = a.parentElement;
  a.style.fontSize = "100px";
  const t = Math.min(palco.clientWidth / a.offsetWidth * 100, palco.clientHeight * .62);
  a.style.fontSize = b.style.fontSize = t + "px";
}
function pintar(i) {
  const c = CENAS[i], b = $("hbt");
  $("pal1").textContent = $("pal2").textContent = c.palavra;
  $("hfoto").src = uns(c.foto, 800, 1000); $("htxt").textContent = c.texto; b.textContent = c.bt;
  if (c.zap) ligar(b, c.zap); else { b.href = c.href; b.removeAttribute("target"); }
  [...$("abas").children].forEach((x, k) => x.setAttribute("aria-pressed", k === i));
  caber();
}
function ir(i) {
  if (i === cena) return;
  cena = i; const minha = ++vez;
  $("hero").classList.add("saindo");
  setTimeout(() => { if (minha !== vez) return; pintar(i); requestAnimationFrame(() => requestAnimationFrame(() => $("hero").classList.remove("saindo"))); }, calmo ? 0 : 300);
}
CENAS.forEach((c, i) => { const b = el("button", "", c.aba); b.type = "button"; b.onclick = () => ir(i); $("abas").append(b); new Image().src = uns(c.foto, 800, 1000); });
pintar(0);
addEventListener("resize", caber); document.fonts?.ready.then(caber);
if (!calmo) { giro = setInterval(() => { if (!document.hidden && !$("cadastro").open) ir((cena + 1) % CENAS.length); }, 4500);
  ["pointerdown", "focusin", "pointerover"].forEach(ev => $("hero").addEventListener(ev, () => clearInterval(giro), { once: true })); }

/* ---- banners ---- */
const trilho = document.querySelector(".trilho"), pontos = document.querySelector(".pontos"), total = trilho.children.length;
const banner = () => Math.round(trilho.scrollLeft / trilho.clientWidth);
const irBanner = i => trilho.scrollTo({ left: (i + total) % total * trilho.clientWidth, behavior: calmo ? "auto" : "smooth" });
const marcar = () => [...pontos.children].forEach((b, k) => b.setAttribute("aria-current", k === banner()));
for (let i = 0; i < total; i++) { const b = el("button"); b.type = "button"; b.setAttribute("aria-label", `Banner ${i + 1} de ${total}`); b.onclick = () => irBanner(i); pontos.append(b); }
document.querySelector(".seta.a").onclick = () => irBanner(banner() - 1);
document.querySelector(".seta.d").onclick = () => irBanner(banner() + 1);
trilho.addEventListener("scroll", marcar, { passive: true }); marcar();

/* ---- celulares ---- */
const CHAVE = "darincell_demo";
let cels;
try { cels = JSON.parse(localStorage.getItem(CHAVE)); } catch {}
if (!Array.isArray(cels)) cels = EXEMPLOS;
const guardar = () => { try { localStorage.setItem(CHAVE, JSON.stringify(cels)); return true; } catch { return false; } };
const imagem = c => { if (!c.foto) return el("div", "sem", "Sem foto"); const i = el("img"); i.src = src(c.foto); i.alt = c.nome; i.loading = "lazy"; return i; };

function mostrar() {
  const venda = cels.filter(c => !c.vendido);
  $("vazio").hidden = venda.length > 0;
  $("cels").replaceChildren(...venda.map(c => {
    const card = el("article", "cel"), foto = el("div", "foto"), pe = el("div", "pe"), b = el("a", "bt", "Comprar");
    foto.append(imagem(c), el("span", "selo", c.tipo));
    b.setAttribute("aria-label", `Comprar ${c.nome} no WhatsApp`);
    ligar(b, `Oi, Dario! Vi no site o ${c.nome}${c.detalhe ? ` (${c.detalhe})` : ""}${c.preco ? `, ${reais(c.preco)}` : ""}. Ainda tem? ${c.tipo === "Novo" ? "Quais cores?" : "Pode me mandar mais fotos?"}`);
    pe.append(el("b", "", reais(c.preco)), b);
    card.append(foto, el("h3", "", c.nome), el("p", "", c.detalhe), pe);
    return card;
  }));
  $("lista").replaceChildren(...cels.map(c => {
    const l = el("div", "linha" + (c.vendido ? " vendido" : "")), m = el("div", "mini"), t = el("div"), o = el("div", "ops");
    const v = el("button", "", c.vendido ? "Voltar" : "Vendido"), x = el("button", "", "Apagar");
    v.onclick = () => { c.vendido = !c.vendido; guardar(); mostrar(); };
    x.onclick = () => { if (confirm(`Apagar ${c.nome}?`)) { cels = cels.filter(y => y !== c); guardar(); mostrar(); } };
    m.append(imagem(c)); t.append(el("b", "", c.nome), el("small", "", c.vendido ? "Vendido, fora do site" : reais(c.preco))); o.append(v, x);
    l.append(m, t, o); return l;
  }));
}
mostrar();

/* ---- cadastro ---- */
let fotoNova = "", lendo = null;
$("abrir").onclick = () => $("cadastro").showModal();
$("fechar").onclick = () => { $("cadastro").close(); $("celulares").scrollIntoView(); };
// Diminui a foto no próprio aparelho antes de guardar
async function reduzir(arq) {
  const url = URL.createObjectURL(arq);
  try {
    const i = new Image(); i.src = url; await i.decode();
    const k = Math.min(1, 900 / Math.max(i.naturalWidth, i.naturalHeight)), cv = document.createElement("canvas");
    cv.width = Math.round(i.naturalWidth * k); cv.height = Math.round(i.naturalHeight * k);
    cv.getContext("2d").drawImage(i, 0, 0, cv.width, cv.height);
    return cv.toDataURL("image/jpeg", .78);
  } finally { URL.revokeObjectURL(url); }
}
const previa = f => { fotoNova = f; $("prev").hidden = !f; $("pegatxt").hidden = !!f; if (f) $("prev").src = f; };
$("arq").onchange = e => {
  const a = e.target.files[0]; if (!a) return;
  $("msg").textContent = "";
  lendo = reduzir(a).then(previa, () => { previa(""); $("msg").textContent = "Não consegui abrir essa foto. Tente outra."; });
};
$("novo").onsubmit = async e => {
  e.preventDefault(); const f = e.target; await lendo;
  const nome = f.nome.value.trim(); if (!nome) return;
  cels = [{ id: "c" + Date.now(), tipo: f.tipo.value, nome, detalhe: f.detalhe.value.trim(), preco: Number(f.preco.value.split(",")[0].replace(/\D/g, "")), foto: fotoNova }, ...cels];
  const ok = guardar(); mostrar(); f.reset(); previa(""); lendo = null;
  $("msg").textContent = ok ? `${nome} já está no site.` : `${nome} entrou, mas some ao fechar: a memória deste navegador está cheia ou bloqueada.`;
};
})();
