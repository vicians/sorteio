// =========================================================
//  CHOCO OCULTO · lógica, paralaxe e efeitos atmosféricos
// =========================================================

// Decodifica os nomes salvos em dados.js (Base64 com suporte a acentos).
function decodificar(texto) {
  return decodeURIComponent(escape(atob(texto)));
}

const form = document.getElementById("form-codigo");
const inputCodigo = document.getElementById("codigo");
const erro = document.getElementById("erro");
const presente = document.getElementById("presente");
const nomeParticipante = document.getElementById("nome-participante");
const nomeAmigo = document.getElementById("nome-amigo");
const btnVoltar = document.getElementById("btn-voltar");
const card = document.getElementById("card");
const cenario = document.querySelector(".cenario");

function alinharRaios() {
  if (!card.classList.contains("revelado")) return;
  let el = nomeAmigo;
  let top = 0;
  while (el && el !== card) {
    top += el.offsetTop;
    el = el.offsetParent;
  }
  if (el === card && nomeAmigo.offsetHeight > 0) {
    card.style.setProperty("--centro-raios", (top + nomeAmigo.offsetHeight / 2) + "px");
  }
}

function mostrarTela(id) {
  card.classList.toggle("revelado", id === "tela-revelacao");
  document.querySelectorAll(".tela").forEach(function (tela) {
    tela.classList.toggle("ativa", tela.id === id);
  });
  alinharRaios();
  requestAnimationFrame(alinharRaios);
}

window.addEventListener("resize", alinharRaios);
if (document.fonts && document.fonts.ready) {
  document.fonts.ready.then(alinharRaios);
}

// 1) Usuário digita o código
form.addEventListener("submit", function (evento) {
  evento.preventDefault();

  const codigo = inputCodigo.value.trim().toUpperCase();
  const registro = SORTEIO[codigo];

  if (!registro) {
    erro.textContent = "Código não encontrado. Confira e tente novamente.";
    form.classList.remove("tremer");
    void form.offsetWidth; // reinicia a animação
    form.classList.add("tremer");
    return;
  }

  erro.textContent = "";
  inputCodigo.blur();
  nomeParticipante.textContent = decodificar(registro.p);
  nomeAmigo.textContent = decodificar(registro.a);
  presente.classList.remove("aberto");
  mostrarTela("tela-presente");
});

inputCodigo.addEventListener("input", function () {
  erro.textContent = "";
});

// 2) Usuário abre o presente
presente.addEventListener("click", function () {
  if (presente.classList.contains("aberto")) return;
  presente.classList.add("aberto");
  setTimeout(function () {
    mostrarTela("tela-revelacao");
    soltarConfete();
  }, 850);
});

// 3) Fechar e voltar ao início
btnVoltar.addEventListener("click", function () {
  inputCodigo.value = "";
  nomeAmigo.textContent = "";
  mostrarTela("tela-codigo");
  if (window.matchMedia("(hover: hover)").matches) {
    inputCodigo.focus();
  }
});

// =========================================================
//  Paralaxe Suave & Reflexo Dourado no Cartão
// =========================================================

function iniciarInteratividade() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (!window.matchMedia("(hover: hover)").matches) return;

  window.addEventListener("pointermove", function (e) {
    const nx = (e.clientX / window.innerWidth - 0.5) * 2;
    const ny = (e.clientY / window.innerHeight - 0.5) * 2;
    if (cenario) {
      cenario.style.setProperty("--px", (nx * 11).toFixed(2) + "px");
      cenario.style.setProperty("--py", (ny * 8).toFixed(2) + "px");
    }

    const rect = card.getBoundingClientRect();
    if (
      e.clientX >= rect.left - 60 &&
      e.clientX <= rect.right + 60 &&
      e.clientY >= rect.top - 60 &&
      e.clientY <= rect.bottom + 60
    ) {
      card.style.setProperty("--mx", (e.clientX - rect.left).toFixed(1) + "px");
      card.style.setProperty("--my", (e.clientY - rect.top).toFixed(1) + "px");
    }
  }, { passive: true });
}

// =========================================================
//  Céu Estrelado & Pisca-pisca
// =========================================================

function criarEstrelas() {
  const container = document.getElementById("estrelas");
  const mobile = window.innerWidth <= 760 || window.matchMedia("(hover: none) and (pointer: coarse)").matches;
  const total = mobile ? 28 : 125;
  const diamantes = mobile ? 4 : 13;

  for (let i = 0; i < total; i++) {
    const estrela = document.createElement("span");
    const tamanho = Math.random() < 0.15 ? 2.8 : Math.random() < 0.52 ? 2 : 1.2;
    estrela.className = "estrela";
    estrela.style.width = tamanho + "px";
    estrela.style.height = tamanho + "px";
    estrela.style.left = Math.random() * 100 + "%";
    estrela.style.top = Math.pow(Math.random(), 1.45) * 62 + "%";
    if (Math.random() < 0.25) {
      estrela.style.background = "#fff2cc";
    }
    estrela.style.animationDuration = 1.8 + Math.random() * 3.4 + "s";
    estrela.style.animationDelay = -Math.random() * 5 + "s";
    container.appendChild(estrela);
  }

  for (let j = 0; j < diamantes; j++) {
    const d = document.createElement("span");
    const tam = 6 + Math.random() * 4.5;
    d.className = "estrela-diamante";
    d.style.width = tam + "px";
    d.style.height = tam + "px";
    d.style.left = 5 + Math.random() * 90 + "%";
    d.style.top = 6 + Math.random() * 44 + "%";
    d.style.animationDuration = 2.6 + Math.random() * 2.5 + "s";
    d.style.animationDelay = -Math.random() * 4 + "s";
    container.appendChild(d);
  }
}

let ultimaLarguraPisca = 0;

function criarPiscaPisca() {
  if (window.innerWidth === ultimaLarguraPisca) return;
  ultimaLarguraPisca = window.innerWidth;

  const lista = document.getElementById("pisca-pisca");
  const cores = ["#ffe6a1", "#ff475e", "#ffb84d", "#34d399", "#fff5d6"];
  const passo = window.innerWidth <= 480 ? 42 : 56;
  const quantidade = Math.ceil(window.innerWidth / passo) + 2;

  lista.innerHTML = "";
  for (let i = 0; i < quantidade; i++) {
    const lampada = document.createElement("li");
    lampada.style.setProperty("--cor", cores[i % cores.length]);
    lista.appendChild(lampada);
  }
}

// =========================================================
//  Neve Multicamadas, Cristais & Bokeh Dourado em Canvas
// =========================================================

function iniciarNeve() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const canvas = document.getElementById("neve");
  const ctx = canvas.getContext("2d");
  const isMobileTouch = window.innerWidth <= 760 || window.matchMedia("(hover: none) and (pointer: coarse)").matches;
  let largura = 0, altura = 0, flocos = [], vagalumes = [];
  let ultimoFrame = 0, rafId = 0, inicializado = false;

  // 1) Sprite pré-renderizado: bokeh de neve em primeiro plano
  const spriteBokeh = document.createElement("canvas");
  spriteBokeh.width = 36;
  spriteBokeh.height = 36;
  const bCtx = spriteBokeh.getContext("2d");
  const gradB = bCtx.createRadialGradient(18, 18, 1, 18, 18, 18);
  gradB.addColorStop(0, "rgba(255, 255, 255, 1)");
  gradB.addColorStop(0.45, "rgba(230, 242, 255, 0.45)");
  gradB.addColorStop(1, "rgba(230, 242, 255, 0)");
  bCtx.fillStyle = gradB;
  bCtx.fillRect(0, 0, 36, 36);

  // 2) Sprite pré-renderizado: bokeh quente dourado (luzes mágicas subindo do vale)
  const spriteOuro = document.createElement("canvas");
  spriteOuro.width = 40;
  spriteOuro.height = 40;
  const oCtx = spriteOuro.getContext("2d");
  const gradO = oCtx.createRadialGradient(20, 20, 1, 20, 20, 20);
  gradO.addColorStop(0, "rgba(255, 248, 214, 1)");
  gradO.addColorStop(0.35, "rgba(255, 214, 118, 0.65)");
  gradO.addColorStop(0.7, "rgba(235, 168, 62, 0.2)");
  gradO.addColorStop(1, "rgba(235, 168, 62, 0)");
  oCtx.fillStyle = gradO;
  oCtx.fillRect(0, 0, 40, 40);

  // 3) Sprite pré-renderizado: floco cristalino de 6 pontas
  const spriteCristal = document.createElement("canvas");
  spriteCristal.width = 28;
  spriteCristal.height = 28;
  const cCtx = spriteCristal.getContext("2d");
  cCtx.translate(14, 14);
  cCtx.strokeStyle = "rgba(255, 255, 255, 0.92)";
  cCtx.lineWidth = 1.4;
  cCtx.lineCap = "round";
  for (let k = 0; k < 6; k++) {
    cCtx.beginPath();
    cCtx.moveTo(0, 0);
    cCtx.lineTo(0, -10.5);
    cCtx.moveTo(0, -6);
    cCtx.lineTo(-2.8, -8.5);
    cCtx.moveTo(0, -6);
    cCtx.lineTo(2.8, -8.5);
    cCtx.stroke();
    cCtx.rotate(Math.PI / 3);
  }

  function novoFloco(inicio, tipo) {
    if (tipo === "bokeh") {
      const raioB = 7 + Math.random() * 6.5;
      return {
        x: Math.random() * largura,
        y: inicio ? Math.random() * altura : -26,
        r: raioB,
        vy: 0.42 + Math.random() * 0.45,
        fase: Math.random() * Math.PI * 2,
        amplitude: 0.45 + Math.random() * 0.65,
        alpha: 0.07 + Math.random() * 0.09,
        tipo: "bokeh"
      };
    }

    if (tipo === "cristal") {
      const raioC = 4.8 + Math.random() * 3.6;
      return {
        x: Math.random() * largura,
        y: inicio ? Math.random() * altura : -18,
        r: raioC,
        vy: 0.48 + Math.random() * 0.42,
        fase: Math.random() * Math.PI * 2,
        amplitude: 0.38 + Math.random() * 0.55,
        alpha: 0.48 + Math.random() * 0.38,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.016,
        tipo: "cristal"
      };
    }

    const grande = Math.random() < 0.12;
    const raio = grande ? 2.2 + Math.random() * 1.6 : 0.65 + Math.random() * 1.5;
    return {
      x: Math.random() * largura,
      y: inicio ? Math.random() * altura : -10,
      r: raio,
      vy: 0.24 + raio * 0.33,
      fase: Math.random() * Math.PI * 2,
      amplitude: 0.28 + Math.random() * 0.55,
      alpha: grande ? 0.88 : 0.34 + Math.random() * 0.48,
      tipo: "neve"
    };
  }

  function novoVagalume(inicio) {
    const baseOuro = altura * (0.42 + Math.random() * 0.56);
    return {
      x: Math.random() * largura,
      y: inicio ? baseOuro : altura + 15,
      r: 4 + Math.random() * 9,
      vy: -(0.14 + Math.random() * 0.26),
      fase: Math.random() * Math.PI * 2,
      pulso: Math.random() * Math.PI * 2,
      amplitude: 0.22 + Math.random() * 0.45,
      alphaMax: 0.14 + Math.random() * 0.24
    };
  }

  function redimensionar() {
    const novaLargura = window.innerWidth;
    const novaAltura = window.innerHeight;
    // Ignora mudanças só de altura no mobile (teclado virtual / barra de endereço)
    if (inicializado && isMobileTouch && novaLargura === largura) return;
    if (novaLargura === largura && Math.abs(novaAltura - altura) < 180) return;

    const dpr = isMobileTouch ? 1 : Math.min(window.devicePixelRatio || 1, 2);
    largura = novaLargura;
    altura = novaAltura;
    inicializado = true;
    canvas.width = largura * dpr;
    canvas.height = altura * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const mobile = isMobileTouch || largura <= 760;
    const limite = isMobileTouch ? 46 : (mobile ? 85 : 220);
    const total = Math.min(limite, Math.floor((largura * altura) / 6800));
    const totalCristais = isMobileTouch ? 4 : (mobile ? 7 : 16);
    const totalBokeh = isMobileTouch ? 3 : (mobile ? 6 : 12);
    const totalOuro = isMobileTouch ? 6 : (mobile ? 10 : 22);

    flocos = [];
    for (let i = 0; i < total; i++) flocos.push(novoFloco(true, "neve"));
    for (let c = 0; c < totalCristais; c++) flocos.push(novoFloco(true, "cristal"));
    for (let b = 0; b < totalBokeh; b++) flocos.push(novoFloco(true, "bokeh"));

    vagalumes = [];
    for (let g = 0; g < totalOuro; g++) vagalumes.push(novoVagalume(true));
  }

  function desenhar(agora) {
    if (document.hidden) {
      rafId = 0;
      return;
    }

    rafId = requestAnimationFrame(desenhar);

    if (isMobileTouch && agora - ultimoFrame < 32) return;
    ultimoFrame = agora;

    const passo = isMobileTouch ? 1.6 : 1;
    ctx.clearRect(0, 0, largura, altura);

    // Brilhos dourados suaves subindo do horizonte
    for (const v of vagalumes) {
      v.fase += 0.012 * passo;
      v.pulso += 0.022 * passo;
      v.y += v.vy * passo;
      v.x += Math.sin(v.fase) * v.amplitude * passo;

      if (v.y < altura * 0.24) {
        Object.assign(v, novoVagalume(false));
      }
      if (v.x < -20) v.x = largura + 20;
      if (v.x > largura + 20) v.x = -20;

      const fadeTopo = Math.min(1, Math.max(0, (v.y - altura * 0.24) / (altura * 0.22)));
      const oscilacao = 0.55 + 0.45 * Math.sin(v.pulso);
      ctx.globalAlpha = v.alphaMax * oscilacao * fadeTopo;
      ctx.drawImage(spriteOuro, v.x - v.r, v.y - v.r, v.r * 2, v.r * 2);
    }
    ctx.globalAlpha = 1;

    // Flocos de neve, cristais e bokeh
    for (const f of flocos) {
      f.fase += 0.01 * passo;
      f.y += f.vy * passo;
      f.x += (Math.sin(f.fase) * f.amplitude + 0.14) * passo;

      const margem = f.tipo === "bokeh" ? 26 : 16;
      if (f.y > altura + margem) Object.assign(f, novoFloco(false, f.tipo));
      if (f.x > largura + margem) f.x = -margem;

      if (f.tipo === "bokeh") {
        ctx.globalAlpha = f.alpha;
        ctx.drawImage(spriteBokeh, f.x - f.r, f.y - f.r, f.r * 2, f.r * 2);
        ctx.globalAlpha = 1;
      } else if (f.tipo === "cristal") {
        f.rot += f.vrot * passo;
        ctx.save();
        ctx.globalAlpha = f.alpha;
        ctx.translate(f.x, f.y);
        ctx.rotate(f.rot);
        ctx.drawImage(spriteCristal, -f.r, -f.r, f.r * 2, f.r * 2);
        ctx.restore();
      } else {
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255, 255, 255, " + f.alpha + ")";
        ctx.fill();
      }
    }
  }

  document.addEventListener("visibilitychange", function () {
    if (!document.hidden && !rafId) {
      ultimoFrame = performance.now();
      rafId = requestAnimationFrame(desenhar);
    }
  });

  redimensionar();
  window.addEventListener("resize", redimensionar);
  rafId = requestAnimationFrame(desenhar);
}

function soltarConfete() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const mobile = window.innerWidth <= 760;
  const cores = ["#fff6d4", "#fae39f", "#e4b44c", "#d92b48", "#268c64", "#ffffff"];

  // 1) Explosão radial imediata centrada no nome revelado
  const alvoRect = nomeAmigo.offsetHeight > 0 ? nomeAmigo.getBoundingClientRect() : card.getBoundingClientRect();
  const origemX = alvoRect.left + alvoRect.width / 2;
  const origemY = alvoRect.top + alvoRect.height / 2;
  const totalExplosao = mobile ? 28 : 46;

  for (let j = 0; j < totalExplosao; j++) {
    const p = document.createElement("div");
    const ehEstrela = j % 2 === 0;
    const tam = ehEstrela ? 9 + Math.random() * 8 : 5 + Math.random() * 5;
    const angulo = (Math.PI * 2 * j) / totalExplosao + (Math.random() - 0.5) * 0.3;
    const distancia = (mobile ? 95 : 145) + Math.random() * (mobile ? 115 : 175);

    p.className = "particula-explosao" + (ehEstrela ? " confete-estrela" : "");
    p.style.left = origemX + "px";
    p.style.top = origemY + "px";
    p.style.width = tam + "px";
    p.style.height = tam + "px";
    p.style.background = ehEstrela
      ? (Math.random() < 0.72 ? "#fce7a4" : "#ffffff")
      : cores[Math.floor(Math.random() * cores.length)];
    if (!ehEstrela) p.style.borderRadius = "50%";
    p.style.setProperty("--dx", Math.cos(angulo) * distancia + "px");
    p.style.setProperty("--dy", Math.sin(angulo) * distancia - 16 + "px");
    p.style.setProperty("--giro", (Math.random() - 0.5) * 360 + "deg");
    p.style.animationDuration = 0.95 + Math.random() * 0.65 + "s";
    document.body.appendChild(p);
    setTimeout(function () { p.remove(); }, 1800);
  }

  // 2) Chuva suave de fitas douradas e estrelas
  const totalChuva = mobile ? 64 : 110;
  for (let i = 0; i < totalChuva; i++) {
    const c = document.createElement("div");
    const ehEstrela = Math.random() < 0.28;
    const largura = ehEstrela ? 9 + Math.random() * 6 : 6 + Math.random() * 6;

    c.className = "confete" + (ehEstrela ? " confete-estrela" : "");
    c.style.left = Math.random() * 100 + "vw";
    c.style.width = largura + "px";
    c.style.height = ehEstrela ? largura + "px" : largura * (Math.random() < 0.45 ? 1 : 1.9) + "px";
    c.style.background = cores[Math.floor(Math.random() * cores.length)];
    if (!ehEstrela) {
      c.style.borderRadius = Math.random() < 0.35 ? "50%" : "2px";
    }
    c.style.setProperty("--deriva", (Math.random() - 0.5) * 190 + "px");
    c.style.setProperty("--giro", (Math.random() < 0.5 ? -1 : 1) * (360 + Math.random() * 720) + "deg");
    c.style.animationDuration = 2.3 + Math.random() * 2.1 + "s";
    c.style.animationDelay = Math.random() * 0.6 + "s";
    document.body.appendChild(c);
    setTimeout(function () { c.remove(); }, 5000);
  }
}

criarEstrelas();
criarPiscaPisca();
iniciarNeve();
iniciarInteratividade();
window.addEventListener("resize", criarPiscaPisca);
