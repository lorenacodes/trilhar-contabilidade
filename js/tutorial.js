// Manual "Como usar": lista de tutoriais aberta pelo menu do nome (rodapé da
// barra lateral). Cada tutorial leva a pessoa até a tela certa e destaca, um
// por vez, os botões que ela precisa usar, com uma explicação curta.
// Funciona no painel do administrador (admin.html, uma página só com abas)
// e no portal do cliente (várias páginas). Quando o passo é em outra página
// do portal, o progresso fica guardado no sessionStorage e continua depois
// que a página nova carrega.
(function () {
  const CHAVE = "trilhar-tutorial";
  const ehAdmin = () => !!document.getElementById("tab-visao-geral");
  const visivel = el => { if (!el) return false; const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return r.width > 0 && r.height > 0 && cs.visibility !== "hidden" && cs.display !== "none"; };
  const acharAlvo = sel => [].concat(sel || []).map(s => [...document.querySelectorAll(s)].find(visivel)).find(Boolean) || null;
  const esperar = ms => new Promise(r => setTimeout(r, ms));
  const telaPequena = () => window.innerWidth <= 900;

  // ---------- Ações de preparo usadas pelos passos ----------
  // Espera o clique que iniciou o passo terminar: o painel fecha menus
  // abertos a cada clique na página, e fecharia o menu recém aberto.
  async function abrirMenuDaConta() {
    await esperar(60);
    if (telaPequena()) { abrirBarraLateral(); await esperar(250); }
    const painel = document.getElementById("user-panel");
    if (painel) painel.classList.add("open");
  }
  function abrirBarraLateral() {
    const aside = document.getElementById("admin-sidebar") || document.querySelector(".admin-sidebar");
    if (aside && telaPequena() && !aside.classList.contains("mobile-open")) {
      const btn = document.getElementById("admin-mobile-menu-btn");
      if (btn) btn.click();
    }
  }
  function fecharBarraLateral() {
    const aside = document.getElementById("admin-sidebar") || document.querySelector(".admin-sidebar");
    if (aside && aside.classList.contains("mobile-open")) {
      const fundo = document.getElementById("admin-sidebar-backdrop");
      if (fundo) fundo.click(); else aside.classList.remove("mobile-open");
    }
    const painel = document.getElementById("user-panel");
    if (painel) painel.classList.remove("open");
  }
  async function abrirPrimeiroCliente() {
    if (document.getElementById("tab-detalhe-cliente") && visivel(document.getElementById("detalhe-ver-como-btn"))) return;
    switchTab("clientes");
    if (typeof switchClientesSubTab === "function") switchClientesSubTab("lista");
    for (let i = 0; i < 30; i++) {
      const b = acharAlvo([".btn-ver-cliente", ".btn-ver-cliente-lista"]);
      if (b) { b.click(); return; }
      await esperar(150);
    }
  }

  // ---------- Conteúdo ----------
  // Cada passo: aba (admin) ou pagina (cliente), preparar (opcional), alvo
  // (seletor ou lista de seletores), titulo, texto e semAlvo (texto quando o
  // elemento não existe naquele momento, por exemplo lista vazia).
  const TOPICOS_CLIENTE = [
    { grupo: "Primeiros passos", titulo: "Entender a tela inicial", passos: [
      { pagina: "dashboard", alvo: "#hero-total-aberto", titulo: "Total em aberto", texto: "Aqui aparece quanto você tem para pagar hoje, somando todos os boletos que ainda não foram pagos." },
      { pagina: "dashboard", alvo: "#alertas-list", titulo: "Alertas", texto: "Os alertas avisam quando um boleto venceu ou está perto de vencer. Toque em um alerta para ver o boleto." },
      { pagina: "dashboard", alvo: "#upcoming-list", titulo: "Próximos vencimentos", texto: "Lista dos próximos boletos, com a data de vencimento de cada um." }
    ]},
    { grupo: "Boletos", titulo: "Ver e baixar um boleto", passos: [
      { pagina: "boletos", alvo: ".boleto-row", titulo: "Seus boletos", texto: "Cada boleto que a Trilhar envia aparece em uma linha como esta, com o valor, o vencimento e a situação.", semAlvo: "Quando a Trilhar enviar um boleto, ele aparece nesta tela." },
      { pagina: "boletos", alvo: ".boleto-ver-btn", titulo: "Abrir o boleto", texto: "Toque em Ver para abrir o boleto na tela, ou em Baixar para salvar o arquivo. Depois é só pagar no app do seu banco.", semAlvo: "Quando houver um boleto, o botão Ver aparece ao lado dele." }
    ]},
    { grupo: "Boletos", titulo: "Avisar que já paguei", passos: [
      { pagina: "boletos", alvo: ".boleto-avisar-btn", titulo: "Já paguei", texto: "Depois de pagar, toque em Já paguei e anexe o comprovante. A Trilhar confere e marca o boleto como pago.", semAlvo: "O botão Já paguei aparece nos boletos em aberto. Neste momento você não tem nenhum boleto para pagar." }
    ]},
    { grupo: "Boletos", titulo: "Encontrar um boleto", passos: [
      { pagina: "boletos", alvo: "#busca-input", titulo: "Buscar", texto: "Digite o tipo do boleto ou o mês para encontrar mais rápido." },
      { pagina: "boletos", alvo: "#status-chips", titulo: "Filtrar pela situação", texto: "Escolha ver só os boletos em aberto, vencidos ou pagos." },
      { pagina: "boletos", alvo: "#btn-mais-filtros", titulo: "Mais filtros", texto: "Aqui você filtra pelo tipo de boleto e por período." }
    ]},
    { grupo: "Documentos", titulo: "Enviar um documento para a Trilhar", passos: [
      { pagina: "documentos", alvo: ".cat-group", titulo: "Documentos pedidos", texto: "Cada cartão é um documento que a Trilhar precisa receber de você. A etiqueta mostra se ele está pendente ou já foi aprovado.", semAlvo: "No momento a Trilhar não pediu nenhum documento." },
      { pagina: "documentos", alvo: ".cat-attach-btn", titulo: "Anexar", texto: "Toque em Anexar, escolha o arquivo no celular ou no computador e pronto. A Trilhar é avisada na hora.", semAlvo: "Quando a Trilhar pedir um documento, o botão Anexar aparece aqui." }
    ]},
    { grupo: "Documentos", titulo: "Ver e baixar documentos", passos: [
      { pagina: "documentos", alvo: ".cat-historico-btn", titulo: "Ver enviados", texto: "Toque em Ver enviados para abrir os arquivos daquela categoria. Lá dentro você busca, abre e baixa cada arquivo.", semAlvo: "Quando houver arquivos em uma categoria, o botão Ver enviados aparece nela." }
    ]},
    { grupo: "Atendimento", titulo: "Abrir um chamado", passos: [
      { pagina: "chamados", alvo: "#btn-novo-chamado", titulo: "Abrir chamado", texto: "Toque em Abrir chamado, escreva o assunto e explique o que aconteceu. A Trilhar responde dizendo em quantos dias resolve." },
      { pagina: "chamados", alvo: ["#chamados-lista > *", "#chamados-vazio"], titulo: "Acompanhar", texto: "Seus chamados ficam aqui, com a situação e a resposta da Trilhar." }
    ]},
    { grupo: "Atendimento", titulo: "Ler os comunicados", passos: [
      { pagina: "comunicados", alvo: ["#comunicados-lista > *", "#comunicados-vazio"], titulo: "Comunicados", texto: "Avisos importantes da Trilhar aparecem aqui. O número no menu mostra quantos você ainda não leu." }
    ]},
    { grupo: "Minha conta", titulo: "Pedir alteração dos meus dados", passos: [
      { pagina: "perfil", alvo: "#btn-abrir-solicitar-alteracao", titulo: "Solicitar alteração", texto: "Seus dados são cuidados pela Trilhar. Toque aqui, escreva o que precisa mudar e a Trilhar faz a alteração." }
    ]},
    { grupo: "Minha conta", titulo: "Trocar minha senha", passos: [
      { pagina: "perfil", alvo: "#btn-abrir-trocar-senha", titulo: "Trocar senha", texto: "Toque aqui, digite a senha atual e depois a nova senha duas vezes." }
    ]},
    { grupo: "Minha conta", titulo: "Instalar o app no celular", passos: [
      { preparar: abrirMenuDaConta, alvo: "[data-instalar-app]", titulo: "Instalar app", texto: "Toque em Instalar app para colocar o portal na tela inicial do celular, como um aplicativo.", semAlvo: "Se a opção não aparecer, o app já está instalado ou o navegador não permite. No iPhone, abra no Safari, toque em Compartilhar e depois em Adicionar à Tela de Início." }
    ]},
    { grupo: "Minha conta", titulo: "Usar o tema escuro", passos: [
      { preparar: abrirMenuDaConta, alvo: "#user-panel [data-theme-toggle]", titulo: "Tema escuro", texto: "Toque aqui para deixar a tela escura. Toque de novo para voltar ao tema claro." }
    ]}
  ];

  const TOPICOS_ADMIN = [
    { grupo: "Primeiros passos", titulo: "Entender a visão geral", passos: [
      { aba: "visao-geral", alvo: ".stats-row-hero", titulo: "Números do mês", texto: "Receita prevista de honorários do mês e quantos clientes têm alguma pendência." },
      { aba: "visao-geral", alvo: "#atencao-dia", titulo: "Atenção do dia", texto: "Itens que precisam de você agora, como pagamentos avisados e chamados sem resposta. Toque em um item para ir direto até ele.", semAlvo: "Quando houver algo urgente, a faixa Atenção do dia aparece nesta tela." },
      { aba: "visao-geral", alvo: ".chart-card-boletos", titulo: "Boletos em atraso", texto: "Mostra há quanto tempo os boletos vencidos estão sem pagamento. Use Honorários e Impostos para separar." }
    ]},
    { grupo: "Clientes", titulo: "Cadastrar um novo cliente", passos: [
      { aba: "clientes", alvo: "#btn-novo-cliente", titulo: "Novo cliente", texto: "Toque em Novo cliente, preencha os dados e toque em Cadastrar. O cliente recebe por e-mail o acesso ao portal." }
    ]},
    { grupo: "Clientes", titulo: "Encontrar um cliente", passos: [
      { aba: "clientes", preparar: () => switchClientesSubTab("lista"), alvo: "#client-search", titulo: "Buscar", texto: "Digite o nome, CPF ou CNPJ do cliente." },
      { aba: "clientes", preparar: () => switchClientesSubTab("lista"), alvo: "#clientes-filter-toggle", titulo: "Filtros", texto: "Filtre por situação do cliente, por pendência ou pela data de cadastro." }
    ]},
    { grupo: "Clientes", titulo: "Ver a ficha de um cliente", passos: [
      { aba: "clientes", preparar: () => switchClientesSubTab("lista"), alvo: [".btn-ver-cliente", ".btn-ver-cliente-lista"], titulo: "Ver cliente", texto: "Toque em Ver cliente para abrir a ficha completa, com documentos, boletos, pendências e histórico.", semAlvo: "Quando houver clientes cadastrados, o botão Ver cliente aparece em cada um." }
    ]},
    { grupo: "Clientes", titulo: "Ver o portal como o cliente vê", passos: [
      { preparar: abrirPrimeiroCliente, alvo: "#detalhe-ver-como-btn", titulo: "Ver como cliente", texto: "Dentro da ficha do cliente, toque em Ver como cliente. O portal abre igual ao dele, só para olhar. Para sair, toque em Voltar ao painel na faixa escura." }
    ]},
    { grupo: "Clientes", titulo: "Editar os dados de um cliente", passos: [
      { preparar: abrirPrimeiroCliente, alvo: "#detalhe-editar-btn", titulo: "Editar", texto: "Dentro da ficha do cliente, toque em Editar, ajuste os dados e salve." }
    ]},
    { grupo: "Clientes", titulo: "Ver as pendências dos clientes", passos: [
      { aba: "clientes", preparar: () => switchClientesSubTab("pendencias-financeiro"), alvo: "#clientes-subtabs", titulo: "Pendências", texto: "Em Pendências Financeiras ficam os boletos em aberto. Em Pendências de Documentos ficam os documentos que o cliente ainda não enviou." }
    ]},
    { grupo: "Boletos e documentos", titulo: "Enviar um boleto ou documento", passos: [
      { aba: "visao-geral", alvo: "#btn-upload", titulo: "Upload de documento", texto: "Toque aqui, escolha o cliente e a categoria e anexe o arquivo. Para boleto, informe também o valor e o vencimento. O cliente é avisado." }
    ]},
    { grupo: "Boletos e documentos", titulo: "Confirmar o pagamento de um boleto", passos: [
      { aba: "financeiro", alvo: ".doc-status-select", titulo: "Mudar a situação", texto: "Quando o cliente avisar que pagou, confira o comprovante e mude a situação do boleto para Pago.", semAlvo: "Quando houver boletos, a situação de cada um aparece nesta lista para você alterar." }
    ]},
    { grupo: "Boletos e documentos", titulo: "Encontrar um boleto", passos: [
      { aba: "financeiro", alvo: "#boletos-search-input", titulo: "Buscar", texto: "Digite o nome do cliente ou do boleto." },
      { aba: "financeiro", alvo: "#boletos-filter-toggle", titulo: "Filtros", texto: "Filtre por cliente, situação, tipo e período." },
      { aba: "financeiro", alvo: "#boletos-download-all", titulo: "Baixar tudo", texto: "Baixa de uma vez os boletos que estão aparecendo na lista." }
    ]},
    { grupo: "Atendimento", titulo: "Responder um chamado", passos: [
      { aba: "chamados", alvo: "#chamados-filtro", titulo: "Chamados", texto: "Em Pendentes ficam os chamados que ainda precisam de resposta." },
      { aba: "chamados", alvo: "#chamados-tbody button", titulo: "Responder", texto: "Toque em Responder, informe em quantos dias resolve e escreva a resposta. O cliente vê na hora.", semAlvo: "Nenhum chamado agora. Quando um cliente abrir, o botão Responder aparece aqui." }
    ]},
    { grupo: "Atendimento", titulo: "Publicar um comunicado", passos: [
      { aba: "comunicados", alvo: "#com-titulo", titulo: "Título", texto: "Escreva um título curto para o aviso." },
      { aba: "comunicados", alvo: "#com-mensagem", titulo: "Mensagem", texto: "Escreva o aviso completo. Ele aparece para todos os clientes no portal." },
      { aba: "comunicados", alvo: "#btn-publicar-comunicado", titulo: "Publicar", texto: "Se quiser, marque a opção de enviar também por e-mail. Depois toque em Publicar comunicado." }
    ]},
    { grupo: "Equipe", titulo: "Convidar um administrador", passos: [
      { aba: "administradores", preparar: () => switchAdministradoresSubTab("equipe"), alvo: "#btn-novo-administrador", titulo: "Novo administrador", texto: "Toque aqui, informe o nome e o e-mail da pessoa e toque em Convidar. Ela recebe o acesso por e-mail.", semAlvo: "Só a proprietária pode convidar novos administradores." }
    ]},
    { grupo: "Equipe", titulo: "Acompanhar o que os clientes fazem", passos: [
      { aba: "administradores", preparar: () => switchAdministradoresSubTab("acessos"), alvo: [".acessos-evento", "#acessos-atividade"], titulo: "Acessos", texto: "Cada linha é algo que um cliente fez no portal, como entrar, enviar um documento ou avisar um pagamento. A lista se atualiza sozinha." },
      { aba: "administradores", preparar: () => switchAdministradoresSubTab("acessos"), alvo: "#acessos-filtro-cliente", titulo: "Filtrar", texto: "Escolha um cliente para ver só as atividades dele." }
    ]},
    { grupo: "Configurações", titulo: "Criar uma categoria de documento", passos: [
      { aba: "configuracoes", preparar: () => switchConfigSubTab("categorias"), alvo: "#btn-nova-categoria", titulo: "Nova categoria", texto: "Toque aqui para criar um tipo de documento, como Contrato Social. Você escolhe se o cliente vê, se pode enviar e se é obrigatório.", semAlvo: "Só a proprietária pode criar categorias." }
    ]},
    { grupo: "Configurações", titulo: "Configurar o aviso de vencimento", passos: [
      { aba: "configuracoes", preparar: () => switchConfigSubTab("alertas"), alvo: "#config-dias-antecedencia", titulo: "Dias de antecedência", texto: "Defina com quantos dias de antecedência o cliente é avisado antes do boleto vencer." },
      { aba: "configuracoes", preparar: () => switchConfigSubTab("alertas"), alvo: "#btn-salvar-config", titulo: "Salvar", texto: "Toque em Salvar alterações para valer para todos os clientes." }
    ]},
    { grupo: "Minha conta", titulo: "Alterar meu nome ou foto", passos: [
      { preparar: abrirMenuDaConta, alvo: "#btn-abrir-alterar-nome", titulo: "Alterar nome", texto: "Toque aqui para mudar o nome que aparece no painel." },
      { preparar: abrirMenuDaConta, alvo: "#btn-abrir-avatar", titulo: "Foto de perfil", texto: "Toque aqui para escolher uma foto." }
    ]},
    { grupo: "Minha conta", titulo: "Instalar o app no celular", passos: [
      { preparar: abrirMenuDaConta, alvo: "[data-instalar-app]", titulo: "Instalar app", texto: "Toque em Instalar app para colocar o painel na tela inicial do celular, como um aplicativo.", semAlvo: "Se a opção não aparecer, o app já está instalado ou o navegador não permite. No iPhone, abra no Safari, toque em Compartilhar e depois em Adicionar à Tela de Início." }
    ]}
  ];

  const topicos = () => (ehAdmin() ? TOPICOS_ADMIN : TOPICOS_CLIENTE);
  const paginaAtual = () => (location.pathname.split("/").pop() || "dashboard").replace(/\.html$/, "") || "dashboard";

  // ---------- Janela do manual ----------
  function abrirManual() {
    fecharBarraLateral();
    let modal = document.getElementById("modal-manual");
    if (!modal) {
      modal = document.createElement("div");
      modal.className = "modal-overlay";
      modal.id = "modal-manual";
      modal.innerHTML = `
        <div class="modal manual-modal" role="dialog" aria-labelledby="manual-titulo">
          <div class="manual-topo">
            <h3 id="manual-titulo">Como usar</h3>
            <button type="button" class="manual-fechar" aria-label="Fechar">${ICONS.x}</button>
          </div>
          <input type="search" class="manual-busca" placeholder="O que você quer fazer?" aria-label="Buscar no manual">
          <div class="manual-lista"></div>
        </div>`;
      document.body.appendChild(modal);
      modal.addEventListener("click", e => { if (e.target === modal) modal.classList.remove("open"); });
      modal.querySelector(".manual-fechar").addEventListener("click", () => modal.classList.remove("open"));
      modal.querySelector(".manual-busca").addEventListener("input", e => renderLista(e.target.value));
    }
    modal.querySelector(".manual-busca").value = "";
    renderLista("");
    modal.classList.add("open");
  }
  function semAcento(t) { return t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(); }
  function renderLista(filtro) {
    const lista = document.querySelector("#modal-manual .manual-lista");
    const f = semAcento(filtro.trim());
    const itens = topicos().map((t, i) => ({ ...t, i })).filter(t => !f || semAcento(t.titulo + " " + t.grupo + " " + t.passos.map(p => p.texto).join(" ")).includes(f));
    if (!itens.length) { lista.innerHTML = '<p class="manual-vazio">Nada encontrado. Tente outra palavra.</p>'; return; }
    const grupos = [];
    itens.forEach(t => { let g = grupos.find(x => x.nome === t.grupo); if (!g) grupos.push(g = { nome: t.grupo, itens: [] }); g.itens.push(t); });
    lista.innerHTML = grupos.map(g => `
      <p class="manual-grupo">${escapeHtml(g.nome)}</p>
      ${g.itens.map(t => `<button type="button" class="manual-item" data-topico="${t.i}"><span>${escapeHtml(t.titulo)}</span>${ICONS.chevron}</button>`).join("")}
    `).join("");
    lista.querySelectorAll(".manual-item").forEach(b => b.addEventListener("click", () => {
      document.getElementById("modal-manual").classList.remove("open");
      iniciar(Number(b.dataset.topico), 0);
    }));
  }

  // ---------- Passo a passo ----------
  let estado = null; // { topico, passo }
  let foco, balao, alvoAtual = null, raf = 0;

  function salvar() { try { estado ? sessionStorage.setItem(CHAVE, JSON.stringify(estado)) : sessionStorage.removeItem(CHAVE); } catch (_) {} }
  function iniciar(topico, passo) { estado = { topico, passo }; salvar(); mostrarPasso(); }
  function encerrar() {
    estado = null; salvar(); alvoAtual = null;
    if (foco) foco.remove(); if (balao) balao.remove(); foco = balao = null;
    cancelAnimationFrame(raf);
    const painel = document.getElementById("user-panel"); if (painel) painel.classList.remove("open");
  }

  async function mostrarPasso() {
    const t = topicos()[estado.topico]; if (!t) return encerrar();
    const p = t.passos[estado.passo]; if (!p) return encerrar();
    if (p.pagina && !ehAdmin() && paginaAtual() !== p.pagina) { salvar(); location.href = p.pagina; return; }
    if (p.aba && ehAdmin()) {
      fecharBarraLateral();
      if (typeof fecharDetalheCliente === "function" && p.aba !== "detalhe-cliente" && visivel(document.getElementById("tab-detalhe-cliente"))) fecharDetalheCliente();
      switchTab(p.aba);
    }
    if (!p.preparar) fecharBarraLateral();
    if (p.preparar) { try { await p.preparar(); } catch (_) {} }
    let alvo = null;
    // Dá um tempo para o alvo principal carregar (listas vêm do banco) antes
    // de cair nos alternativos, como o contêiner vazio da lista.
    const lista = [].concat(p.alvo);
    for (let i = 0; i < 25 && !(alvo = acharAlvo(i < 14 ? lista.slice(0, 1) : lista)); i++) await esperar(120);
    if (!estado) return;
    alvoAtual = alvo;
    if (alvo && !alvo.closest(".dropdown-panel, .admin-sidebar")) {
      // No celular o balão fica preso embaixo, então o elemento sobe para o
      // topo da tela (abaixo da barra fixa) e os dois não se cobrem.
      if (window.innerWidth <= 600) { alvo.style.scrollMarginTop = "76px"; alvo.scrollIntoView({ block: "start", behavior: "smooth" }); }
      else alvo.scrollIntoView({ block: "center", behavior: "smooth" });
    }
    desenhar(t, p, !!alvo);
  }

  function desenhar(t, p, temAlvo) {
    if (!foco) { foco = document.createElement("div"); foco.className = "tour-foco"; document.body.appendChild(foco); }
    if (!balao) {
      balao = document.createElement("div"); balao.className = "tour-balao"; balao.setAttribute("role", "dialog");
      // O clique no balão não pode fechar o menu da conta que o passo abriu.
      balao.addEventListener("click", e => e.stopPropagation());
      document.body.appendChild(balao);
    }
    const total = t.passos.length, n = estado.passo + 1;
    balao.innerHTML = `
      <div class="tour-balao-topo"><span class="tour-balao-passo">${escapeHtml(t.titulo)}${total > 1 ? " · " + n + " de " + total : ""}</span>
        <button type="button" class="tour-fechar" aria-label="Fechar tutorial">${ICONS.x}</button></div>
      <p class="tour-balao-titulo">${escapeHtml(p.titulo)}</p>
      <p class="tour-balao-texto">${escapeHtml(temAlvo ? p.texto : (p.semAlvo || p.texto))}</p>
      <div class="tour-balao-acoes">
        ${n > 1 ? '<button type="button" class="btn btn-secondary tour-voltar">Voltar</button>' : '<button type="button" class="btn btn-secondary tour-manual">Ver outros</button>'}
        <button type="button" class="btn btn-primary tour-proximo">${n < total ? "Próximo" : "Entendi"}</button>
      </div>`;
    balao.querySelector(".tour-fechar").onclick = encerrar;
    balao.querySelector(".tour-proximo").onclick = () => { if (n < total) { estado.passo++; salvar(); mostrarPasso(); } else encerrar(); };
    const voltar = balao.querySelector(".tour-voltar"); if (voltar) voltar.onclick = () => { estado.passo--; salvar(); mostrarPasso(); };
    const manual = balao.querySelector(".tour-manual"); if (manual) manual.onclick = () => { encerrar(); abrirManual(); };
    foco.style.display = temAlvo ? "" : "none";
    balao.classList.toggle("sem-alvo", !temAlvo);
    balao.classList.remove("entrando"); void balao.offsetWidth; balao.classList.add("entrando");
    posicionar();
    balao.querySelector(".tour-proximo").focus({ preventScroll: true });
  }

  function posicionar() {
    cancelAnimationFrame(raf);
    if (!balao) return;
    const alvo = alvoAtual;
    if (alvo && visivel(alvo)) {
      foco.style.display = ""; balao.classList.remove("sem-alvo");
      const r = alvo.getBoundingClientRect(), m = 6;
      Object.assign(foco.style, { top: (r.top - m) + "px", left: (r.left - m) + "px", width: (r.width + m * 2) + "px", height: (r.height + m * 2) + "px" });
      if (window.innerWidth > 600) {
        const bw = balao.offsetWidth, bh = balao.offsetHeight, gap = 14;
        let top = r.bottom + gap;
        if (top + bh > window.innerHeight - 12) top = r.top - bh - gap;
        if (top < 12) top = Math.min(window.innerHeight - bh - 12, Math.max(12, r.top));
        let left = Math.min(Math.max(12, r.left), window.innerWidth - bw - 12);
        // Alvo alto demais para caber o balão em cima ou embaixo: vai ao lado.
        if (r.bottom + gap + bh > window.innerHeight - 12 && r.top - gap - bh < 12) {
          const vis = Math.max(12, r.top), meio = (vis + Math.min(window.innerHeight, r.bottom)) / 2;
          top = Math.min(Math.max(12, meio - bh / 2), window.innerHeight - bh - 12);
          if (window.innerWidth - r.right - gap >= bw + 12) left = r.right + gap;
          else if (r.left - gap >= bw + 12) left = r.left - gap - bw;
          else { left = window.innerWidth - bw - 24; top = window.innerHeight - bh - 24; }
        }
        // Alvo na barra lateral: balão ao lado, para não cobrir o item.
        if (alvo.closest(".admin-sidebar")) { left = Math.min(r.right + gap, window.innerWidth - bw - 12); top = Math.min(Math.max(12, r.top - 20), window.innerHeight - bh - 12); }
        Object.assign(balao.style, { top: top + "px", left: left + "px" });
      } else {
        // Celular: balão preso embaixo ou em cima, no lado oposto ao alvo.
        const meio = r.top + r.height / 2;
        balao.classList.toggle("no-topo", meio > window.innerHeight * 0.55);
        balao.style.top = balao.style.left = "";
      }
    } else {
      // O elemento sumiu (menu fechado, troca de tela): balão no centro.
      foco.style.display = "none";
      balao.classList.add("sem-alvo");
      balao.style.top = balao.style.left = "";
    }
    raf = requestAnimationFrame(posicionar);
  }

  document.addEventListener("keydown", e => { if (e.key === "Escape" && estado && balao) encerrar(); });

  // ---------- Item "Como usar" no menu do nome ----------
  const ICONE_AJUDA = '<svg class="icon" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M9.6 9.2a2.5 2.5 0 014.8.9c0 1.7-2.4 2.2-2.4 3.6"/><path d="M12 17h.01"/></svg>';
  function prepararItens() {
    document.querySelectorAll("[data-manual]:not([data-manual-ok])").forEach(el => {
      el.setAttribute("data-manual-ok", "1");
      el.innerHTML = ICONE_AJUDA + " Como usar";
      el.addEventListener("click", e => { e.stopPropagation(); const p = document.getElementById("user-panel"); if (p) p.classList.remove("open"); abrirManual(); });
    });
  }
  window.prepararManual = prepararItens;
  window.abrirManual = abrirManual;

  // Continua um tutorial que mudou de página (portal do cliente).
  async function retomar() {
    let salvo = null; try { salvo = JSON.parse(sessionStorage.getItem(CHAVE) || "null"); } catch (_) {}
    if (!salvo || ehAdmin()) return;
    for (let i = 0; i < 50; i++) {
      const overlay = document.getElementById("auth-guard-overlay");
      if (document.getElementById("user-panel") && (!overlay || !visivel(overlay))) break;
      await esperar(150);
    }
    estado = salvo; mostrarPasso();
  }
  function init() {
    prepararItens();
    new MutationObserver(prepararItens).observe(document.body, { childList: true, subtree: true });
    retomar();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
