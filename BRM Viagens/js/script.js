const toast = document.querySelector(".toast");
const PARAMETROS_PAGINA = new URLSearchParams(window.location.search);
let toastTimer = null;

function mostrarToast(mensagem) {
  if (!toast) return;
  toast.textContent = mensagem;
  toast.classList.add("toast--visivel");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove("toast--visivel");
  }, 3200);
}

const formularioBusca = document.querySelector("#formularioBusca");

if (formularioBusca) {
  formularioBusca.addEventListener("submit", (evento) => {
    evento.preventDefault();
    const dados = new FormData(formularioBusca);
    const destino = String(dados.get("destino") || "").trim();
    const categoria = String(dados.get("categoria") || "todos").trim();
    const pessoas = String(dados.get("pessoas") || "2").trim();

    const parametros = new URLSearchParams();
    if (destino) parametros.set("q", destino);
    if (categoria && categoria !== "todos") parametros.set("categoria", categoria);
    parametros.set("pessoas", pessoas);

    window.location.href = "explorar.html?" + parametros.toString();
  });

  document.querySelectorAll("[data-sugestao]").forEach((botao) => {
    botao.addEventListener("click", () => {
      const campo = formularioBusca.querySelector("[name='destino']");
      if (!campo) return;
      campo.value = botao.dataset.sugestao;
      campo.focus();
    });
  });
}

const cartoesDestino = document.querySelectorAll(".destino");
const avisoVazio = document.querySelector("#semResultados");
const contadorDestinos = document.querySelector("#contadorDestinos");

const areaFiltros = document.querySelector(".filtros");
if (areaFiltros && !areaFiltros.querySelector('[data-categoria="todos"]')) {
  const botaoTodos = document.createElement("button");
  botaoTodos.className = "filtro filtro--todos";
  botaoTodos.type = "button";
  botaoTodos.dataset.categoria = "todos";
  botaoTodos.setAttribute("aria-pressed", "true");
  botaoTodos.innerHTML = '<span class="filtro__icone" aria-hidden="true">✈️</span><span class="filtro__titulo">Todos os perfis</span><span class="filtro__descricao">Veja todos os roteiros, independentemente do estilo de viagem.</span>';
  areaFiltros.prepend(botaoTodos);
}
const botoesFiltro = document.querySelectorAll(".filtro");

function aplicarFiltro(categoriaAtiva) {
  let visiveis = 0;

  botoesFiltro.forEach((botao) => {
    const ativo = botao.dataset.categoria === categoriaAtiva;
    botao.setAttribute("aria-pressed", ativo ? "true" : "false");
  });

  cartoesDestino.forEach((cartao) => {
    const categorias = (cartao.dataset.categorias || "").split(" ");
    const deveAparecer = categoriaAtiva === "todos" || categorias.includes(categoriaAtiva);
    cartao.classList.toggle("destino--oculto", !deveAparecer);
    if (deveAparecer) visiveis += 1;
  });

  if (avisoVazio) avisoVazio.style.display = visiveis === 0 ? "block" : "none";
  if (contadorDestinos) {
    contadorDestinos.textContent =
      visiveis === 1 ? "1 destino encontrado" : visiveis + " destinos encontrados";
  }
}

botoesFiltro.forEach((botao) => {
  botao.addEventListener("click", () => {
    aplicarFiltro(botao.dataset.categoria);
    document.querySelector("#destinos").scrollIntoView({ behavior: "smooth", block: "start" });
  });
});

const filtroDaUrl = new URLSearchParams(window.location.search).get("categoria");
aplicarFiltro(filtroDaUrl || "todos");

document.querySelectorAll(".destino__coracao").forEach((botao) => {
  botao.addEventListener("click", () => {
    const ativo = botao.classList.toggle("destino__coracao--ativo");
    botao.textContent = ativo ? "♥" : "♡";
    botao.setAttribute("aria-pressed", ativo ? "true" : "false");
    mostrarToast(ativo ? "Destino salvo nos seus favoritos." : "Destino removido dos favoritos.");
  });
});

const contaMenu = document.querySelector(".conta");

if (contaMenu) {
  const gatilhoConta = contaMenu.querySelector(".perfil-atalho");
  const listaConta = contaMenu.querySelector(".conta__menu");

  const abrirConta = (aberto) => {
    if (!gatilhoConta || !listaConta) return;
    gatilhoConta.setAttribute("aria-expanded", aberto ? "true" : "false");
    listaConta.hidden = !aberto;
  };

  if (gatilhoConta && listaConta && !gatilhoConta.classList.contains("perfil-atalho--visitante")) {
    gatilhoConta.addEventListener("click", (evento) => {
      if (evento.metaKey || evento.ctrlKey || evento.shiftKey) return;
      evento.preventDefault();
      abrirConta(gatilhoConta.getAttribute("aria-expanded") !== "true");
    });

    document.addEventListener("click", (evento) => {
      if (!contaMenu.contains(evento.target)) abrirConta(false);
    });

    document.addEventListener("keydown", (evento) => {
      if (evento.key !== "Escape") return;
      if (gatilhoConta.getAttribute("aria-expanded") !== "true") return;
      abrirConta(false);
      gatilhoConta.focus();
    });
  }
}

document.querySelectorAll("[data-alvo='#formularioBusca']").forEach((elemento) => {
  elemento.addEventListener("click", () => {
    const campo = document.querySelector("[name='destino']");
    if (campo) {
      campo.focus();
      campo.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  });
});

document.querySelectorAll("[data-aviso]").forEach((elemento) => {
  elemento.addEventListener("click", (evento) => {
    evento.preventDefault();
    mostrarToast(elemento.dataset.aviso);
  });
});

const painelExplorar = document.querySelector("#painelExplorar");
const cartoesExplorar = document.querySelectorAll(".cartao");
const contadorExplorar = document.querySelector("#contadorExplorar");
const avisoExplorar = document.querySelector("#avisoExplorar");
const botaoLimpar = document.querySelector("#limparFiltros");
const gradeExplorar = document.querySelector("#gradeExplorar");
const blocoOutros = document.querySelector("#blocoOutros");
const gradeOutros = document.querySelector("#gradeOutros");
const contadorOutros = document.querySelector("#contadorOutros");

function valoresMarcados(nome) {
  return Array.from(document.querySelectorAll(`#painelExplorar input[name="${nome}"]:checked`)).map(
    (campo) => campo.value
  );
}

function normalizar(texto) {
  return texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

const PERFIS_POR_PESSOAS = {
  1: ["solo", "casal"],
  2: ["casal", "familia"],
  3: ["familia", "grupo"],
  4: ["grupo", "familia"],
  5: ["grupo"],
  6: ["grupo"]
};

function permitePessoas(cartao, pessoas) {
  if (!pessoas) return true;
  const perfisEsperados = PERFIS_POR_PESSOAS[Math.min(6, Math.max(1, pessoas))] || ["grupo"];
  const perfisCartao = (cartao.dataset.perfil || "").split(" ");
  return perfisEsperados.some((perfil) => perfisCartao.includes(perfil));
}

function saidasNoPeriodo(cartao, inicio, fim) {
  if (!inicio && !fim) return true;
  const datas = (cartao.dataset.saidas || "").split(" ").filter(Boolean);
  if (!datas.length) return true;
  return datas.some((data) => (!inicio || data >= inicio) && (!fim || data <= fim));
}

function filtrarExplorar() {
  if (!painelExplorar || cartoesExplorar.length === 0) return;

  const textoDigitado = normalizar(document.querySelector("#explorarBusca")?.value || "");
  const perfilMarcado = document.querySelector('#painelExplorar input[name="perfil"]:checked');
  const perfil = perfilMarcado && perfilMarcado.value !== "todos" ? perfilMarcado : null;
  const pessoas = Number(PARAMETROS_PAGINA.get("pessoas") || 0);
  const datasFlexiveis = document.querySelector("#datasFlexiveis")?.checked;
  const inicio = datasFlexiveis ? "" : (document.querySelector("#datasSaida")?.value || "");
  const fim = datasFlexiveis ? "" : (document.querySelector("#datasVolta")?.value || "");
  const estrelas = valoresMarcados("estrelas").map(Number);
  const duracoes = valoresMarcados("duracao").map(Number);
  const tags = valoresMarcados("tag");
  const faixasPreco = Array.from(
    document.querySelectorAll('#painelExplorar input[name="preco"]:checked')
  ).map((campo) => ({
    min: Number(campo.dataset.min),
    max: campo.dataset.max ? Number(campo.dataset.max) : Infinity,
  }));

  let prioritarios = 0;
  let outros = 0;

  cartoesExplorar.forEach((cartao) => {
    const nome = normalizar(cartao.dataset.nome || "");
    const perfis = (cartao.dataset.perfil || "").split(" ");
    const preco = Number(cartao.dataset.preco);
    const nota = Number(cartao.dataset.estrelas);
    const duracao = Number(cartao.dataset.duracao);
    const tagsCartao = (cartao.dataset.tags || "").split(" ");

    const combina =
      (!textoDigitado || nome.includes(textoDigitado)) &&
      (!perfil || perfis.includes(perfil.value)) &&
      permitePessoas(cartao, pessoas) &&
      saidasNoPeriodo(cartao, inicio, fim) &&
      (!faixasPreco.length || faixasPreco.some((faixa) => preco >= faixa.min && preco <= faixa.max)) &&
      (!estrelas.length || estrelas.includes(nota)) &&
      (!duracoes.length || duracoes.includes(duracao)) &&
      (!tags.length || tags.some((tag) => tagsCartao.includes(tag)));

    cartao.classList.remove("cartao--oculto");

    if (combina) {
      if (gradeExplorar && cartao.parentElement !== gradeExplorar) gradeExplorar.appendChild(cartao);
      prioritarios += 1;
    } else {
      if (gradeOutros && cartao.parentElement !== gradeOutros) gradeOutros.appendChild(cartao);
      outros += 1;
    }
  });

  if (contadorExplorar) {
    contadorExplorar.textContent =
      (prioritarios === 1 ? "1 destino encontrado" : prioritarios + " destinos encontrados") +
      (pessoas ? " para " + pessoas + (pessoas === 1 ? " pessoa" : " pessoas") : "");
  }

  if (avisoExplorar) avisoExplorar.style.display = prioritarios === 0 ? "block" : "none";

  if (blocoOutros) {
    blocoOutros.hidden = outros === 0;
    if (contadorOutros) contadorOutros.textContent = outros > 0 ? "(" + outros + ")" : "";
  }
}

if (painelExplorar) {
  painelExplorar.addEventListener("change", filtrarExplorar);
  painelExplorar.addEventListener("input", filtrarExplorar);

  painelExplorar.querySelectorAll(".tag").forEach((tag) => {
    tag.addEventListener("click", () => {
      const campo = tag.querySelector("input");
      if (!campo) return;
      tag.classList.toggle("tag--ativa", campo.checked);
      filtrarExplorar();
    });
  });

  const sincronizarPerfil = (avisar) => {
    const marcado = document.querySelector('#painelExplorar input[name="perfil"]:checked');
    painelExplorar.querySelectorAll(".opcao-perfil").forEach((opcao) => {
      opcao.classList.toggle("opcao-perfil--ativa", opcao.querySelector("input").checked);
    });
    if (avisar && marcado) {
      mostrarToast("Perfil desejado: " + marcado.parentElement.textContent.trim() + ".");
    }
  };

  painelExplorar.querySelectorAll('input[name="perfil"]').forEach((campo) => {
    campo.addEventListener("change", () => sincronizarPerfil(true));
  });
  sincronizarPerfil(false);

  if (botaoLimpar) {
    botaoLimpar.addEventListener("click", () => {
      painelExplorar.querySelectorAll('input[type="checkbox"]').forEach((campo) => {
        campo.checked = false;
      });
      painelExplorar.querySelectorAll("input[type='radio']").forEach((campo) => {
        if (campo.value === "todos") campo.checked = true;
      });
      sincronizarPerfil(false);
      const busca = document.querySelector("#explorarBusca");
      if (busca) busca.value = "";
painelExplorar.querySelectorAll(".tag").forEach((tag) => tag.classList.remove("tag--ativa"));
      const blocoDatas = document.querySelector("#blocoDatas");
      if (blocoDatas) blocoDatas.hidden = false;
      const saida = document.querySelector("#datasSaida");
      const volta = document.querySelector("#datasVolta");
      if (saida) saida.value = "";
      if (volta) volta.value = "";
      const periodo = document.querySelector("#periodoEscolhido");
      if (periodo) periodo.textContent = "Escolha as datas para refinar a busca";
      PARAMETROS_PAGINA.delete("pessoas");
      PARAMETROS_PAGINA.delete("q");
      PARAMETROS_PAGINA.delete("categoria");
      const query = PARAMETROS_PAGINA.toString();
      window.history.replaceState(null, "", window.location.pathname + (query ? "?" + query : ""));
      if (gradeOutros) gradeOutros.hidden = true;
      const botaoOutros = document.querySelector("#botaoOutros");
      if (botaoOutros) botaoOutros.setAttribute("aria-expanded", "false");
      filtrarExplorar();
      mostrarToast("Filtros limpos. Mostrando todos os destinos.");
    });
  }

  const alternadorDatas = document.querySelector("#datasFlexiveis");
  const blocoDatas = document.querySelector("#blocoDatas");
  const campoSaida = document.querySelector("#datasSaida");
  const campoVolta = document.querySelector("#datasVolta");

  if (alternadorDatas && blocoDatas) {
    blocoDatas.hidden = alternadorDatas.checked;
    alternadorDatas.addEventListener("change", () => {
      blocoDatas.hidden = alternadorDatas.checked;
      if (alternadorDatas.checked) {
        if (campoSaida) campoSaida.value = "";
        if (campoVolta) campoVolta.value = "";
      } else if (campoSaida) {
        campoSaida.focus();
      }
      filtrarExplorar();
    });
  }

  if (campoSaida || campoVolta) {
    const hoje = new Date();
    const isoHoje = new Date(hoje.getTime() - hoje.getTimezoneOffset() * 60000).toISOString().slice(0, 10);

    if (campoSaida) campoSaida.min = isoHoje;
    if (campoVolta) campoVolta.min = isoHoje;

    const sincronizarPeriodo = () => {
      const saida = campoSaida ? campoSaida.value : "";
      const volta = campoVolta ? campoVolta.value : "";
      const periodo = document.querySelector("#periodoEscolhido");
      if (!periodo) return;

      if (campoVolta) campoVolta.min = saida || isoHoje;

      if (campoSaida && saida && volta && volta < saida) {
        campoVolta.value = saida;
        mostrarToast("A volta foi ajustada para a mesma data da saída.");
      }

      const escolhidaSaida = campoSaida ? campoSaida.value : "";
      const escolhidaVolta = campoVolta ? campoVolta.value : "";

      if (escolhidaSaida && escolhidaVolta) {
        const formatar = (data) => data.split("-").reverse().join("/");
        periodo.textContent = "Período escolhido: " + formatar(escolhidaSaida) + " até " + formatar(escolhidaVolta);
      } else {
        periodo.textContent = "Escolha as datas para refinar a busca";
      }
      filtrarExplorar();
    };

    [campoSaida, campoVolta].forEach((entrada) => {
      if (entrada) entrada.addEventListener("change", sincronizarPeriodo);
    });
  }
}

const buscaInicial = document.querySelector("#explorarBusca");
const perfilInicial = document.querySelector('input[name="perfil"]');
if (buscaInicial && PARAMETROS_PAGINA.get("q")) buscaInicial.value = PARAMETROS_PAGINA.get("q");
if (perfilInicial && PARAMETROS_PAGINA.get("categoria")) {
  const alvo = document.querySelector(
    `#painelExplorar input[name="perfil"][value="${PARAMETROS_PAGINA.get("categoria")}"]`
  );
  if (alvo) alvo.checked = true;
}
filtrarExplorar();

const botaoOutros = document.querySelector("#botaoOutros");
if (botaoOutros && gradeOutros) {
  botaoOutros.addEventListener("click", () => {
    gradeOutros.hidden = !gradeOutros.hidden;
    botaoOutros.setAttribute("aria-expanded", gradeOutros.hidden ? "false" : "true");
  });
}

const imagemPrincipal = document.querySelector("#imagemDestaque");
const corpoSaidas = document.querySelector("#destinoSaidas");
const VIAJANTES_DESTINO = 2;
let DATA_RESERVA = new URLSearchParams(window.location.search).get("data") || "";
const DESTINO_RESERVA = window.BRMDB ? window.BRMDB.destinoDaReserva() : null;

function definirPainel(nome, texto) {
  document.querySelectorAll("[data-painel='" + nome + "']").forEach((elemento) => {
    elemento.textContent = texto;
  });
}

function formatarReais(valor) {
  return Number(valor).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

function formatarDataLongaReserva(dataBR) {
  if (window.BRMDB_UTIL) return window.BRMDB_UTIL.formatarDataLonga(dataBR);
  return dataBR;
}

function atualizarLinkReserva(chave, data) {
  const link = document.querySelector("#linkReservaDestino");
  if (!link) return;
  const parametros = new URLSearchParams();
  if (chave) parametros.set("destino", chave);
  if (data) parametros.set("data", data);
  link.href = "reserva.html" + (parametros.toString() ? "?" + parametros.toString() : "");
}

function escolherSaida(destino, dataPreferida) {
  if (!destino) return null;
  const futuras = window.BRMDB_UTIL
    ? window.BRMDB_UTIL.proximasSaidas(destino)
    : (Array.isArray(destino.saidas) ? destino.saidas : []);
  if (dataPreferida) {
    const encontrada = futuras.find((saida) => saida.data === dataPreferida);
    if (encontrada) return encontrada;
  }
  return futuras[0] || null;
}

const IMAGEM_PLACEHOLDER =
  "data:image/svg+xml,%3Csvg%20xmlns='http://www.w3.org/2000/svg'%20width='1200'%20height='800'%3E%3Crect%20width='1200'%20height='800'%20fill='%23eae4f6'/%3E%3Ctext%20x='600'%20y='400'%20fill='%236b5fa0'%20font-family='Arial,sans-serif'%20font-size='54'%20text-anchor='middle'%20dominant-baseline='middle'%3EFoto%20em%20breve%3C/text%3E%3C/svg%3E";

function tratarImagemAusente(imagem) {
  const trocar = () => {
    if (imagem.src.indexOf("data:") !== 0) imagem.src = IMAGEM_PLACEHOLDER;
  };
  imagem.addEventListener("error", trocar);
  if (imagem.complete && imagem.naturalWidth === 0) trocar();
}

document.querySelectorAll(".miniatura img, #imagemDestaque").forEach(tratarImagemAusente);

document.addEventListener("error", (evento) => {
  const alvo = evento.target;
  if (alvo && alvo.tagName === "IMG") tratarImagemAusente(alvo);
}, true);

window.addEventListener("load", () => {
  document.querySelectorAll("img").forEach((imagem) => {
    if (imagem.complete && imagem.naturalWidth === 0) tratarImagemAusente(imagem);
  });
});

const AGENDA_DESTINOS = window.BRMDB ? window.BRMDB.agendaPorChave() : {};

function classeDisponibilidade(texto) {
  const normalizado = String(texto || "").toLowerCase();
  if (normalizado.indexOf("esgot") > -1) return "selo-disponibilidade--esgotado";
  if (normalizado.indexOf("ltima") > -1) return "selo-disponibilidade--ultimas";
  return "selo-disponibilidade--vagas";
}

function escaparHtml(texto) {
  return String(texto).replace(/[&<>"']/g, (caractere) => {
    const entidades = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
    return entidades[caractere];
  });
}

function ligarLinhasSaida() {
  const linhas = document.querySelectorAll(".tabela__linha");

  linhas.forEach((linha) => {
    const selecionar = () => {
      linhas.forEach((outra) => {
        outra.classList.remove("tabela__linha--ativa");
        outra.setAttribute("aria-selected", "false");
      });
      linha.classList.add("tabela__linha--ativa");
      linha.setAttribute("aria-selected", "true");

      document.querySelectorAll("[data-painel='saida']").forEach((elemento) => {
        elemento.textContent = linha.dataset.saida;
      });
      document.querySelectorAll("[data-painel='disponibilidade']").forEach((elemento) => {
        elemento.textContent = linha.dataset.disponibilidade;
      });

      DATA_RESERVA = linha.dataset.saida || "";
      const miniaturaAtiva = document.querySelector(".miniatura--ativa");
      atualizarLinkReserva(miniaturaAtiva ? miniaturaAtiva.dataset.chave : "", DATA_RESERVA);
    };

    linha.addEventListener("click", selecionar);
    linha.addEventListener("keydown", (evento) => {
      if (evento.key === "Enter" || evento.key === " ") {
        evento.preventDefault();
        selecionar();
      }
    });
  });

  return linhas;
}

function renderizarSaidas(chave, duracao) {
  if (!corpoSaidas) return;

  const destino = window.BRMDB ? window.BRMDB.obterDestino(chave) : null;
  const agenda = window.BRMDB_UTIL && destino ? window.BRMDB_UTIL.proximasSaidas(destino) : AGENDA_DESTINOS[chave];
  if (!Array.isArray(agenda) || agenda.length === 0) {
    corpoSaidas.innerHTML = '<tr class="tabela-vazia"><td colspan="4">Nenhuma saída futura disponível para este roteiro.</td></tr>';
    return;
  }

  corpoSaidas.innerHTML = agenda
    .map((item, indice) => {
      const selo = classeDisponibilidade(item.disponibilidade);
      return (
        '<tr class="tabela__linha' + (indice === 0 ? " tabela__linha--ativa" : "") + '" tabindex="0"' +
        ' role="row" aria-selected="' + (indice === 0 ? "true" : "false") + '"' +
        ' data-saida="' + escaparHtml(item.data) + '"' +
        ' data-disponibilidade="' + escaparHtml(item.disponibilidade) + '">' +
        "<td>" + escaparHtml(item.data) + "</td>" +
        "<td>" + escaparHtml(duracao) + "</td>" +
        '<td><span class="selo-disponibilidade ' + selo + '">' + escaparHtml(item.disponibilidade) + "</span></td>" +
        "<td>R$ " + Number(item.preco).toLocaleString("pt-BR") + "</td>" +
        "</tr>"
      );
    })
    .join("");

  const linhas = ligarLinhasSaida();
  if (linhas.length > 0) linhas[0].click();
}

function selecionarPacote(miniatura) {
  document.querySelectorAll(".miniatura").forEach((outra) => {
    const ativa = outra === miniatura;
    outra.classList.toggle("miniatura--ativa", ativa);
    outra.setAttribute("aria-pressed", ativa ? "true" : "false");
  });

  if (imagemPrincipal) {
    imagemPrincipal.src = miniatura.dataset.imagem;
    imagemPrincipal.alt = miniatura.dataset.legenda || imagemPrincipal.alt;
  }

  const destino = window.BRMDB
    ? window.BRMDB.obterDestino(miniatura.dataset.chave)
    : { saidas: AGENDA_DESTINOS[miniatura.dataset.chave] || [] };
  const saida = escolherSaida(destino, DATA_RESERVA);
  DATA_RESERVA = saida ? saida.data : "";
  if (window.BRMDB) window.BRMDB.definirUltimoDestino(miniatura.dataset.chave);
  atualizarLinkReserva(miniatura.dataset.chave, DATA_RESERVA);

  const preco = Number((saida && saida.preco) || miniatura.dataset.preco) || 0;
  const total = preco * VIAJANTES_DESTINO;

  document.querySelectorAll("[data-painel='pacote']").forEach((elemento) => {
    elemento.textContent = miniatura.dataset.pacote || "";
  });
  document.querySelectorAll("[data-painel='descricao']").forEach((elemento) => {
    elemento.textContent = miniatura.dataset.descricao || "";
  });
  document.querySelectorAll("[data-painel='duracao']").forEach((elemento) => {
    elemento.textContent = miniatura.dataset.duracao || "";
  });
  document.querySelectorAll("[data-painel='tarifa']").forEach((elemento) => {
    elemento.textContent = formatarReais(preco);
  });
  document.querySelectorAll("[data-painel='total']").forEach((elemento) => {
    elemento.textContent = formatarReais(total);
  });
  document.querySelectorAll("[data-painel='parcelas']").forEach((elemento) => {
    elemento.textContent =
      "Ou em até 6x de " + formatarReais(total / 6) + " sem juros. Taxa de proteção BRM inclusa na próxima etapa.";
  });

  renderizarSaidas(miniatura.dataset.chave, miniatura.dataset.duracao);
}

if (imagemPrincipal) {
  document.querySelectorAll(".miniatura").forEach((miniatura) => {
    miniatura.setAttribute(
      "aria-pressed",
      miniatura.classList.contains("miniatura--ativa") ? "true" : "false"
    );
    miniatura.addEventListener("click", () => selecionarPacote(miniatura));
  });

  const miniaturaAtiva = document.querySelector(".miniatura--ativa");
  if (miniaturaAtiva) selecionarPacote(miniaturaAtiva);
}

const abasPagamento = document.querySelectorAll(".aba");

abasPagamento.forEach((aba) => {
  aba.addEventListener("click", () => {
    abasPagamento.forEach((outra) => {
      outra.classList.remove("aba--ativa");
      outra.setAttribute("aria-selected", "false");
    });
    aba.classList.add("aba--ativa");
    aba.setAttribute("aria-selected", "true");

    document.querySelectorAll(".aba-painel").forEach((painel) => painel.classList.remove("aba-painel--ativo"));
    const alvo = document.querySelector("#" + aba.dataset.aba);
    if (alvo) {
      alvo.classList.add("aba-painel--ativo");
      const primeiroCampo = alvo.querySelector("input");
      if (primeiroCampo) primeiroCampo.focus({ preventScroll: true });
    }
  });
});

const seletorPessoas = document.querySelector("#quantidadePessoas");
const seletorParcelas = document.querySelector("#parcelasCartao");
let VALOR_BASE = DESTINO_RESERVA ? Number(DESTINO_RESERVA.preco || 2480) : 2480;
const TAXA_PROTECAO = 79;

function formatarMoeda(valor) {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function aplicarDestinoReserva() {
  if (!DESTINO_RESERVA) return;

  const saida = escolherSaida(DESTINO_RESERVA, DATA_RESERVA);
  DATA_RESERVA = saida ? saida.data : "";
  VALOR_BASE = Number((saida && saida.preco) || DESTINO_RESERVA.preco || 2480);

  const definir = (seletor, texto) => {
    const elemento = document.querySelector(seletor);
    if (elemento) elemento.textContent = texto;
  };

  const conta = window.BRMDB ? window.BRMDB.contaAtual() : null;
  const perfil = conta ? conta.perfilViajante || "Viajante" : "Viajante";

  definir("#resumoRoteiro", DESTINO_RESERVA.nome);
  definir("#resumoData", DATA_RESERVA ? formatarDataLongaReserva(DATA_RESERVA) : "Data a confirmar");
  definir("#resumoDuracao", DESTINO_RESERVA.duracao);
  definir("#confirmacaoRoteiro", DESTINO_RESERVA.nome + " · " + DESTINO_RESERVA.duracao);
  definir("#confirmacaoData", DATA_RESERVA ? "Saída em " + formatarDataLongaReserva(DATA_RESERVA) : "Data a confirmar");
  definir("#confirmacaoPerfil", perfil);

  const textoConfirmacao = document.querySelector("#confirmacaoDestinoTexto");
  if (textoConfirmacao) {
    textoConfirmacao.textContent =
      "Sua reserva em " + DESTINO_RESERVA.nome +
      " foi registrada. Após a confirmação do pagamento, os bilhetes e o roteiro digital ficam disponíveis aqui e no seu perfil.";
  }
}

aplicarDestinoReserva();

function atualizarTotalReserva() {
  const pessoas = seletorPessoas ? Number(seletorPessoas.value) : 2;
  const bruto = VALOR_BASE * pessoas;
  const taxas = TAXA_PROTECAO * pessoas;
  const total = bruto + taxas;

  const definir = (seletor, texto) => {
    const elemento = document.querySelector(seletor);
    if (elemento) elemento.textContent = texto;
  };

  definir("#resumoViagens", pessoas === 1 ? "1 pessoa" : pessoas + " pessoas");
  definir("#resumoBruto", formatarMoeda(bruto));
  definir("#resumoTaxas", formatarMoeda(taxas));
  const linhaTaxas = document.querySelector("#resumoTaxas")?.closest(".linha-resumo");
  if (linhaTaxas) {
    linhaTaxas.querySelector("span").textContent =
      "Taxa de proteção BRM (" + pessoas + " x " + formatarMoeda(TAXA_PROTECAO) + ")";
  }
  definir("#resumoTotal", formatarMoeda(total));

  if (seletorParcelas) {
    Array.from(seletorParcelas.options).forEach((opcao) => {
      const quantidade = Number(opcao.value);
      opcao.textContent =
        quantidade === 1
          ? "À vista — sem juros"
          : quantidade + "x de " + formatarMoeda(total / quantidade) + " sem juros";
    });

    const parcelas = Number(seletorParcelas.value);
    definir(
      "#resumoParcelas",
      parcelas === 1
        ? "À vista, sem juros"
        : "ou " + parcelas + "x de " + formatarMoeda(total / parcelas) + " sem juros"
    );
  }
}

if (seletorPessoas) {
  seletorPessoas.addEventListener("change", atualizarTotalReserva);
  atualizarTotalReserva();
}

if (seletorParcelas) {
  seletorParcelas.addEventListener("change", atualizarTotalReserva);
}

function mascaraSomenteDigitos(valor, quantidade) {
  return String(valor || "").replace(/\D/g, "").slice(0, quantidade);
}

function aplicarMascaras() {
  const campoNascimento = document.querySelector("#nascimento");
  if (campoNascimento) {
    const limite = new Date();
    limite.setFullYear(limite.getFullYear() - 18);
    campoNascimento.max = limite.toISOString().slice(0, 10);
    campoNascimento.min = "1900-01-01";
  }

  const campoCpf = document.querySelector("#cpf");
  if (campoCpf) {
    campoCpf.addEventListener("input", () => {
      const digitos = mascaraSomenteDigitos(campoCpf.value, 11);
      campoCpf.value = digitos.replace(/^(\d{3})(\d)/, "$1.$2")
        .replace(/^(\d{3})\.(\d{3})(\d)/, "$1.$2.$3")
        .replace(/\.(\d{3})(\d)/, ".$1-$2");
    });
  }

  const campoTelefone = document.querySelector("#telefone");
  if (campoTelefone) {
    campoTelefone.addEventListener("input", () => {
      const digitos = mascaraSomenteDigitos(campoTelefone.value, 11);
      campoTelefone.value = digitos.length <= 10
        ? digitos.replace(/^(\d{2})(\d)/, "($1) $2").replace(/(\d{4})(\d)/, "$1-$2")
        : digitos.replace(/^(\d{2})(\d)/, "($1) $2").replace(/^(\d{2})\s(\d{5})(\d)/, "($1) $2-$3");
    });
  }

  const campoCartao = document.querySelector("#numeroCartao");
  if (campoCartao) {
    campoCartao.addEventListener("input", () => {
      campoCartao.value = mascaraSomenteDigitos(campoCartao.value, 19).replace(/(\d{4})(?=\d)/g, "$1 ");
    });
  }

  const campoValidade = document.querySelector("#validade");
  if (campoValidade) {
    campoValidade.addEventListener("input", () => {
      const digitos = mascaraSomenteDigitos(campoValidade.value, 4);
      campoValidade.value = digitos.length > 2 ? digitos.slice(0, 2) + "/" + digitos.slice(2) : digitos;
    });
  }

  const campoCvv = document.querySelector("#cvv");
  if (campoCvv) {
    campoCvv.addEventListener("input", () => {
      campoCvv.value = mascaraSomenteDigitos(campoCvv.value, 4);
    });
  }
}

aplicarMascaras();

function gerarPdfSimples(titulo, linhas, nomeArquivo) {
  const escapar = (texto) => String(texto || "")
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)")
    .replace(/[^\x20-\xFF]/g, "?");
  const comandos = ["BT", "/F1 18 Tf", "56 790 Td", "(" + escapar(titulo) + ") Tj", "/F1 11 Tf"];
  linhas.forEach((linha, indice) => {
    comandos.push(indice === 0 ? "0 -38 Td" : "0 -22 Td");
    comandos.push("(" + escapar(linha) + ") Tj");
  });
  comandos.push("ET");
  const stream = comandos.join("\n");
  const objetos = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>",
    "<< /Length " + stream.length + " >>\nstream\n" + stream + "\nendstream"
  ];
  let pdf = "%PDF-1.4\n";
  const offsets = [0];
  objetos.forEach((objeto, indice) => {
    offsets.push(pdf.length);
    pdf += (indice + 1) + " 0 obj\n" + objeto + "\nendobj\n";
  });
  const xref = pdf.length;
  pdf += "xref\n0 " + (objetos.length + 1) + "\n0000000000 65535 f \n";
  for (let indice = 1; indice <= objetos.length; indice += 1) {
    pdf += String(offsets[indice]).padStart(10, "0") + " 00000 n \n";
  }
  pdf += "trailer\n<< /Size " + (objetos.length + 1) + " /Root 1 0 R >>\nstartxref\n" + xref + "\n%%EOF";
  const bytes = new Uint8Array(pdf.length);
  for (let indice = 0; indice < pdf.length; indice += 1) bytes[indice] = pdf.charCodeAt(indice) & 0xff;
  const url = URL.createObjectURL(new Blob([bytes], { type: "application/pdf" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = nomeArquivo;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function linhasDocumento(tipo, reserva, pedido) {
  if (tipo === "mala") {
    return [
      "Roteiro: " + (reserva ? reserva.destinoNome : "Roteiro BRM"),
      "1. Documento, carteira e passagens",
      "2. Roupas leves e agasalho para a noite",
      "3. Calçados confortaveis para trilha",
      "4. Protetor solar, repelente e garrafa de agua",
      "5. Itens pessoais e medicamentos de uso continuo"
    ];
  }
  const base = [
    "Pedido: " + pedido,
    "Roteiro: " + (reserva ? reserva.destinoNome : "Roteiro BRM"),
    "Saida: " + (reserva ? reserva.data : "A confirmar"),
    "Duracao: " + (reserva ? reserva.duracao : "A confirmar"),
    "Viajantes: " + (reserva ? reserva.pessoas : 2),
    "Status: " + (reserva ? reserva.status : "A confirmar")
  ];
  return tipo === "voucher"
    ? base.concat(["Apresente este voucher no check-in da hospedagem.", "Atendimento BRM: canal a configurar."])
    : base.concat(["Ponto de encontro: recepcao da hospedagem.", "Emergencia BRM 24h: canal a configurar."]);
}

document.querySelectorAll("[data-pdf]").forEach((botao) => {
  botao.addEventListener("click", () => {
    const tipo = botao.dataset.pdf;
    const id = botao.dataset.id || "";
    const reserva = id && window.BRMDB ? window.BRMDB.obterReserva(id) : null;
    const pedido = reserva ? reserva.id : id || "RESERVA";
    const titulos = { roteiro: "Roteiro digital BRM", voucher: "Voucher BRM Viagens", mala: "Lista de mala BRM" };
    gerarPdfSimples(titulos[tipo] || "Documento BRM", linhasDocumento(tipo, reserva, pedido), "brm-" + tipo + "-" + pedido + ".pdf");
    mostrarToast("PDF gerado com os dados da reserva " + pedido + ".");
  });
});

const formularioReserva = document.querySelector("#formularioReserva");

if (formularioReserva) {
  formularioReserva.addEventListener("submit", (evento) => {
    evento.preventDefault();

    const abaPix = document.querySelector("#painelPix.aba-painel--ativo");
    if (!abaPix) {
      const cartao = {
        numero: document.querySelector("#numeroCartao"),
        nome: document.querySelector("#nomeCartao"),
        validade: document.querySelector("#validade"),
        cvv: document.querySelector("#cvv")
      };
      const invalidos = [];
      if (!cartao.numero || !/^\d{13,19}$/.test(cartao.numero.value.replace(/\s/g, ""))) invalidos.push(cartao.numero);
      if (!cartao.nome || cartao.nome.value.trim().length < 3) invalidos.push(cartao.nome);
      if (!cartao.validade || !/^(0[1-9]|1[0-2])\/\d{2}$/.test(cartao.validade.value.trim())) invalidos.push(cartao.validade);
      if (!cartao.cvv || !/^\d{3,4}$/.test(cartao.cvv.value.trim())) invalidos.push(cartao.cvv);
      if (invalidos.length) {
        invalidos[0].focus();
        mostrarToast("Revise os dados do cartão antes de fechar a reserva.");
        return;
      }
    }
    let pagamentoEscolhido = "Pix";
    if (!abaPix && seletorParcelas) {
      const opcao = seletorParcelas.options[seletorParcelas.selectedIndex];
      pagamentoEscolhido = "Cartão de crédito — " + opcao.text;
    } else if (!abaPix) {
      pagamentoEscolhido = "Cartão de crédito";
    }

    const pessoas = seletorPessoas ? Number(seletorPessoas.value) : 2;
    const total = VALOR_BASE * pessoas + TAXA_PROTECAO * pessoas;
    const conta = window.BRMDB ? window.BRMDB.contaAtual() : null;
    const perfil = conta ? conta.perfilViajante || "Viajante" : "Viajante";
    const nomeDestino = DESTINO_RESERVA ? DESTINO_RESERVA.nome : "Roteiro BRM";
    const duracaoDestino = DESTINO_RESERVA ? DESTINO_RESERVA.duracao : "";

    const reserva = window.BRMDB && DESTINO_RESERVA
      ? window.BRMDB.criarReserva({
          destinoChave: DESTINO_RESERVA.chave,
          destinoNome: DESTINO_RESERVA.nome,
          data: DATA_RESERVA || "Data a confirmar",
          duracao: DESTINO_RESERVA.duracao,
          pessoas: pessoas,
          perfil: perfil,
          titular: document.querySelector("[name='nomeCompleto']")?.value.trim() || "Visitante",
          pagamento: pagamentoEscolhido,
          total: total,
          status: abaPix ? "Aguardando Pix" : "Confirmada"
        })
      : null;

    const pedido = reserva ? reserva.id : "BRM-" + Math.floor(100000 + Math.random() * 899999);
    const numeroPedido = document.querySelector("#numeroPedido");
    if (numeroPedido) numeroPedido.textContent = pedido;

    const formaPagamento = document.querySelector("#resumoPagamento");
    if (formaPagamento) formaPagamento.textContent = pagamentoEscolhido;

    const titular = document.querySelector("#titularReserva");
    if (titular && document.querySelector("[name='nomeCompleto']").value.trim()) {
      titular.textContent = document.querySelector("[name='nomeCompleto']").value.trim();
    }

    const definir = (seletor, texto) => {
      const elemento = document.querySelector(seletor);
      if (elemento) elemento.textContent = texto;
    };

    definir("#confirmacaoRoteiro", nomeDestino + (duracaoDestino ? " · " + duracaoDestino : ""));
    definir("#confirmacaoData", DATA_RESERVA ? "Saída em " + formatarDataLongaReserva(DATA_RESERVA) : "Data a confirmar");
    definir("#confirmacaoPerfil", perfil);
    definir(
      "#confirmacaoTotal",
      formatarMoeda(total) + " (pacote " + formatarMoeda(VALOR_BASE * pessoas) +
      " + taxa de proteção " + formatarMoeda(TAXA_PROTECAO * pessoas) + ")"
    );
    definir("#confirmacaoTitulo", abaPix ? "Reserva registrada — aguardando Pix" : "Reserva confirmada!");
    definir("#rotuloTotal", abaPix ? "Valor total (pagamento pendente)" : "Valor total da reserva");
    definir("#confirmacaoDestinoTexto",
      (abaPix
        ? "Aguardamos o pagamento via Pix para confirmar a vaga em "
        : "Pagamento confirmado! A vaga em ") +
      nomeDestino + " está reservada. O roteiro e os bilhetes podem ser baixados nesta página."
    );

    const titularNome = document.querySelector("[name='nomeCompleto']")?.value.trim() || "Viajante";
    const titularCpf = document.querySelector("[name='cpf']")?.value.trim() || "CPF não informado";
    const listaBilhetes = document.querySelector("#listaBilhetes");
    if (listaBilhetes) {
      listaBilhetes.innerHTML = Array.from({ length: pessoas }, (_, indice) =>
        '<div class="bilhete"><span><strong>' + escaparHtml(indice === 0 ? titularNome : "Acompanhante " + (indice + 1)) +
        '</strong><br>CPF ' + escaparHtml(indice === 0 ? titularCpf : "a informar no check-in") +
        " · Bilhete BRM-" + pedido + "-" + (indice + 1) + "</span><span>Trecho: " + escaparHtml(nomeDestino) +
        '</span><span class="selo-disponibilidade selo-disponibilidade--' + (abaPix ? "ultimas" : "vagas") + '">' +
        (abaPix ? "Aguardando pagamento" : "Emitido") + "</span></div>"
      ).join("");
    }
    definir("#bilhetesDescricao", pessoas + (pessoas === 1 ? " bilhete gerado" : " bilhetes gerados") + " para esta reserva.");
    document.querySelectorAll("#minhaReserva [data-pdf]").forEach((botao) => {
      botao.setAttribute("data-id", pedido);
    });

    const secoes = document.querySelectorAll("[data-etapa-reserva]");
    const confirmacao = document.querySelector("#minhaReserva");
    secoes.forEach((secao) => {
      secao.hidden = true;
    });
    if (confirmacao) {
      confirmacao.hidden = false;
      confirmacao.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    mostrarToast(
      (abaPix ? "Reserva registrada! Pedido " : "Reserva confirmada! Pedido ") +
      pedido + " emitido."
    );
  });
}

if (window.location.hash === "#minhaReserva") {
  const secaoReserva = document.querySelector("#minhaReserva");
  if (secaoReserva && secaoReserva.hidden) {
    secaoReserva.hidden = false;
    const titulo = document.querySelector("#confirmacaoTitulo");
    const texto = document.querySelector("#confirmacaoDestinoTexto");
    if (titulo) titulo.textContent = "Minhas reservas";
    if (texto) texto.textContent = "Você ainda não tem uma reserva registrada nesta sessão. Escolha um destino para começar.";
  }
}

document.querySelectorAll('[role="tablist"]').forEach((lista) => {
  const abas = Array.from(lista.querySelectorAll('[role="tab"]'));
  abas.forEach((aba, indice) => {
    const painel = document.getElementById(aba.dataset.aba);
    if (!aba.id) aba.id = "aba-" + (aba.dataset.aba || indice);
    if (painel) {
      aba.setAttribute("aria-controls", painel.id);
      if (!painel.hasAttribute("aria-labelledby")) painel.setAttribute("aria-labelledby", aba.id);
    }
    aba.addEventListener("keydown", (evento) => {
      if (!["ArrowLeft", "ArrowRight"].includes(evento.key)) return;
      evento.preventDefault();
      const proximo = abas[(indice + (evento.key === "ArrowRight" ? 1 : abas.length - 1)) % abas.length];
      proximo.focus();
      proximo.click();
    });
  });
});

document.querySelectorAll(".seletor").forEach((seletor) => {
  seletor.addEventListener("click", (evento) => {
    const item = evento.target.closest(".seletor__item");
    if (!item) return;
    seletor.querySelectorAll(".seletor__item").forEach((outro) => {
      outro.classList.remove("seletor__item--ativa");
      outro.setAttribute("aria-pressed", "false");
    });
    item.classList.add("seletor__item--ativa");
    item.setAttribute("aria-pressed", "true");
    atualizarResumoWizard(seletor.closest("[data-wizard]"));
  });
});

const wizards = document.querySelectorAll("[data-wizard]");

function atualizarResumoWizard(wizard) {
  if (!wizard) return;
  const resumo = wizard.querySelector(".resumo-wizard");
  if (!resumo) return;

  resumo.querySelectorAll("[data-resumo]").forEach((elemento) => {
    const etapa = elemento.dataset.resumo;
    const etapaWizard = wizard.querySelector('#etapa-' + etapa);
    if (!etapaWizard) return;

    const selecionado = etapaWizard.querySelector(".seletor:not([data-plano]) .seletor__item--ativa");
    const rotulos = {
      categoria: "perfilViajante",
      hospedagem: "perfilHospedagem",
    };

    if (selecionado) {
      const titulo = selecionado.querySelector(".seletor__titulo");
      const linha = resumo.querySelector('[data-linha="' + (rotulos[etapa] || "perfil") + '"] strong');
      if (linha) linha.textContent = titulo ? titulo.textContent : "";
    }

    etapaWizard.querySelectorAll("input:not([type='checkbox']):not([type='radio']), select, textarea").forEach((campo) => {
      if (!campo.value.trim()) return;
      const rotulo = rotulos[etapa] || campo.name;
      const linha = resumo.querySelector('[data-linha="' + campo.name + '"] strong');
      if (!linha) return;
      if (campo.type === "file") {
        linha.textContent = campo.files && campo.files.length ? campo.files[0].name : "";
      } else if (campo.type === "password") {
        linha.textContent = "••••••••";
      } else if (campo.tagName === "SELECT") {
        linha.textContent = campo.options[campo.selectedIndex].text;
      } else {
        linha.textContent = campo.value;
      }
      void rotulo;
    });

    const aceite = etapaWizard.querySelector('input[type="checkbox"]');
    const linhaAceite = resumo.querySelector('[data-linha="aceite"] strong');
    if (linhaAceite && aceite) linhaAceite.textContent = aceite.checked ? "Aceito" : "Pendente";
  });

  const planoAtivo = wizard.querySelector("[data-plano] .seletor__item--ativa .seletor__titulo");
  const linhaPlano = resumo.querySelector('[data-linha="planoParceiro"] strong');
  if (linhaPlano && planoAtivo) linhaPlano.textContent = planoAtivo.textContent.trim();

  const dadosEstruturais = wizard.querySelector('[name="dadosEstruturais"]');
  const linhaEstruturais = resumo.querySelector('[data-linha="dadosEstruturais"] strong');
  if (linhaEstruturais && dadosEstruturais) {
    const texto = dadosEstruturais.value.trim();
    linhaEstruturais.textContent = texto.length > 120 ? texto.slice(0, 117) + "..." : texto;
  }

  const interessesMarcados = Array.from(
    wizard.querySelectorAll('input[name="interesses"]:checked')
  ).map((campo) => campo.value);
  const linhaInteresses = resumo.querySelector('[data-linha="interesses"] strong');
  if (linhaInteresses) linhaInteresses.textContent = interessesMarcados.join(", ");

  const vazios = resumo.querySelectorAll("[data-resumo] .resumo-wizard__vazio");
  vazios.forEach((vazio) => {
    const etapaWizard = wizard.querySelector("#etapa-" + vazio.closest("[data-resumo]").dataset.resumo);
    const preenchido = resumo.querySelector(
      '[data-linha="' + vazio.dataset.campo + '"] strong'
    );
    vazio.style.display = preenchido && preenchido.textContent.trim() ? "none" : "block";
    if (etapaWizard) etapaWizard.dataset.consultado = "true";
  });

  wizard.querySelectorAll("[data-revisao] strong").forEach((valor) => {
    const chave = valor.closest("[data-revisao]").dataset.revisao;
    const origem = resumo.querySelector('[data-linha="' + chave + '"] strong');
    valor.textContent = origem && origem.textContent.trim() ? origem.textContent : "—";
  });
}

function campoValor(formulario, nome) {
  const campo = formulario.querySelector('[name="' + nome + '"]');
  return campo ? String(campo.value || "").trim() : "";
}

function nomeArquivo(formulario, nome) {
  const campo = formulario.querySelector('[name="' + nome + '"]');
  return campo && campo.files && campo.files.length ? campo.files[0].name : "";
}

function perfilSelecionado(wizard, etapa) {
  const secao = wizard.querySelector("#etapa-" + etapa);
  const titulo = secao ? secao.querySelector(".seletor__item--ativa .seletor__titulo") : null;
  return titulo ? titulo.textContent.trim() : "";
}

function planoSelecionado(wizard) {
  const titulo = wizard.querySelector("[data-plano] .seletor__item--ativa .seletor__titulo");
  return titulo ? titulo.textContent.trim() : "";
}

function mensagemErroConta(erro) {
  const mensagens = {
    nome: "Informe o nome para criar a conta.",
    empresa: "Informe o nome da empresa para criar a conta.",
    email: "Informe um e-mail válido.",
    senhaCurta: "A senha precisa ter pelo menos 8 caracteres.",
    confirmacao: "As senhas informadas não conferem.",
    emailExiste: "Já existe uma conta cadastrada com esse e-mail.",
    conta: "Não foi possível encontrar a conta para atualizar."
  };
  return mensagens[erro] || "Não foi possível criar a conta. Revise os dados.";
}

function idContaEmEdicao(wizard) {
  if (PARAMETROS_PAGINA.get("editar") !== "minha-conta" || !window.BRMDB) return "";
  const conta = window.BRMDB.contaSessao();
  if (!conta) return "";
  const tipoEsperado = wizard.dataset.wizard === "admin" ? "admin" : "viajante";
  return conta.tipo === tipoEsperado ? conta.id : "";
}

function salvarContaDoWizard(wizard, formulario) {
  if (!window.BRMDB) return null;
  const idEdicao = idContaEmEdicao(wizard);

  if (wizard.dataset.wizard === "admin") {
    return window.BRMDB.salvarContaAdmin({
      idEdicao: idEdicao,
      nome: campoValor(formulario, "nomeAdministrador"),
      empresa: campoValor(formulario, "nomeEmpresa"),
      documento: campoValor(formulario, "documento"),
      email: campoValor(formulario, "emailAdmin"),
      telefone: campoValor(formulario, "telefoneAdmin"),
      senha: campoValor(formulario, "senhaAdmin"),
      confirmarSenha: campoValor(formulario, "confirmarSenha"),
      perfilHospedagem: perfilSelecionado(wizard, "hospedagem"),
      planoParceiro: planoSelecionado(wizard),
      dadosEstruturais: campoValor(formulario, "dadosEstruturais"),
      modeloPrecificacao: campoValor(formulario, "modeloPrecificacao"),
      precoHospedagem: campoValor(formulario, "precoHospedagem"),
      comprovanteEndereco: nomeArquivo(formulario, "comprovanteEndereco"),
      imagemLocal: nomeArquivo(formulario, "imagemLocal")
    });
  }

  const interesses = Array.from(
    formulario.querySelectorAll('input[name="interesses"]:checked')
  ).map((campo) => campo.value);

  return window.BRMDB.salvarContaViajante({
    idEdicao: idEdicao,
    nome: campoValor(formulario, "nomeCompleto"),
    cpf: campoValor(formulario, "cpf"),
    nascimento: campoValor(formulario, "nascimento"),
    email: campoValor(formulario, "email"),
    telefone: campoValor(formulario, "telefone"),
    senha: campoValor(formulario, "senha"),
    confirmarSenha: campoValor(formulario, "confirmarSenha"),
    perfilViajante: perfilSelecionado(wizard, "categoria"),
    interesses: interesses
  });
}

function preencherWizardEdicao(wizard) {
  const idEdicao = idContaEmEdicao(wizard);
  if (PARAMETROS_PAGINA.get("editar") === "minha-conta" && !idEdicao) {
    const tipo = wizard.dataset.wizard === "admin" ? "admin" : "viajante";
    const voltar = tipo === "admin" ? "painel-admin.html" : "perfil.html";
    window.location.replace("entrar.html?voltar=" + encodeURIComponent(voltar) + "&tipo=" + tipo);
    return;
  }
  if (!idEdicao) return;
  const conta = window.BRMDB.contas().find((item) => item.id === idEdicao);
  const formulario = wizard.querySelector("form");
  if (!conta || !formulario) return;

  const preencher = (nome, valor) => {
    const campo = formulario.querySelector('[name="' + nome + '"]');
    if (campo) campo.value = valor || "";
  };

  if (wizard.dataset.wizard === "admin") {
    preencher("nomeAdministrador", conta.nome);
    preencher("nomeEmpresa", conta.empresa);
    preencher("documento", conta.documento);
    preencher("emailAdmin", conta.email);
    preencher("telefoneAdmin", conta.telefone);
    preencher("dadosEstruturais", conta.dadosEstruturais);
    preencher("modeloPrecificacao", conta.modeloPrecificacao);
    preencher("precoHospedagem", conta.precoHospedagem);
    const etapaHospedagem = wizard.querySelector("#etapa-hospedagem");
    if (etapaHospedagem && conta.perfilHospedagem) {
      const opcao = Array.from(etapaHospedagem.querySelectorAll(".seletor__item")).find(
        (item) => item.querySelector(".seletor__titulo")?.textContent.trim() === conta.perfilHospedagem
      );
      if (opcao) opcao.click();
    }
    const seletorPlano = wizard.querySelector("[data-plano]");
    if (seletorPlano && conta.plano) {
      const opcaoPlano = Array.from(seletorPlano.querySelectorAll(".seletor__item")).find(
        (item) => item.querySelector(".seletor__titulo")?.textContent.trim() === conta.plano
      );
      if (opcaoPlano) opcaoPlano.click();
    }
  } else {
    preencher("nomeCompleto", conta.nome);
    preencher("cpf", conta.cpf);
    preencher("nascimento", conta.nascimento);
    preencher("email", conta.email);
    preencher("telefone", conta.telefone);
    (conta.interesses || []).forEach((interesse) => {
      const campo = formulario.querySelector('input[name="interesses"][value="' + interesse + '"]');
      if (campo) campo.checked = true;
    });
    const etapaCategoria = wizard.querySelector("#etapa-categoria");
    if (etapaCategoria && conta.perfilViajante) {
      const opcao = Array.from(etapaCategoria.querySelectorAll(".seletor__item")).find(
        (item) => item.querySelector(".seletor__titulo")?.textContent.trim() === conta.perfilViajante
      );
      if (opcao) opcao.click();
    }
    ["senha", "confirmarSenha"].forEach((nome) => {
      const campo = formulario.querySelector('[name="' + nome + '"]');
      if (campo) {
        campo.required = false;
        campo.placeholder = "Deixe em branco para manter a senha atual";
      }
    });
  }

  formulario.querySelectorAll('input[type="password"]').forEach((campo) => {
    campo.closest(".campo")?.classList.add("campo--opcional");
  });
  const titulo = document.querySelector(".wizard__cabecalho h1, .secao__titulo");
  if (titulo) titulo.textContent = "Editar meus dados";
}

wizards.forEach((wizard) => {
  preencherWizardEdicao(wizard);
  const etapas = Array.from(wizard.querySelectorAll(".etapa"));
  const passos = Array.from(wizard.querySelectorAll(".progresso__passo"));
  let atual = 0;

  function mostrarEtapa(indice) {
    atual = indice;
    etapas.forEach((etapa, i) => etapa.classList.toggle("etapa--ativa", i === indice));
    passos.forEach((passo, i) => {
      passo.classList.toggle("etapa--ativa", false);
      passo.classList.toggle("progresso__passo--ativo", i === indice);
      passo.classList.toggle("progresso__passo--concluido", i < indice);
      if (i === indice) passo.setAttribute("aria-current", "step");
      else passo.removeAttribute("aria-current");
    });
    atualizarResumoWizard(wizard);
  }

  wizard.querySelectorAll("[data-avancar]").forEach((botao) => {
    botao.addEventListener("click", () => mostrarEtapa(Math.min(atual + 1, etapas.length - 1)));
  });

  wizard.querySelectorAll("[data-voltar]").forEach((botao) => {
    botao.addEventListener("click", () => mostrarEtapa(Math.max(atual - 1, 0)));
  });

  wizard.querySelectorAll(".etapa").forEach((etapa) => {
    etapa.addEventListener("input", () => atualizarResumoWizard(wizard));
    etapa.addEventListener("change", () => atualizarResumoWizard(wizard));
  });

  const formulario = wizard.querySelector("form");
  if (formulario) {
    formulario.addEventListener("submit", (evento) => {
      evento.preventDefault();
      const etapaAtual = etapas[atual];
      const obrigatorios = Array.from(
        etapaAtual.querySelectorAll("input[required], select[required], textarea[required]")
      ).filter((campo) => campo.type !== "checkbox");

      const faltando = obrigatorios.filter((campo) => !campo.value.trim());
      if (faltando.length > 0) {
        faltando[0].focus();
        mostrarToast("Preencha os campos da etapa " + (atual + 1) + " para continuar.");
        return;
      }

      const aceite = etapaAtual.querySelector('input[type="checkbox"][required]');
      if (aceite && !aceite.checked) {
        aceite.focus();
        mostrarToast("Aceite os Termos de Uso e a Política de Privacidade para concluir.");
        return;
      }

      if (atual < etapas.length - 1) {
        mostrarEtapa(atual + 1);
        return;
      }

      const resultado = salvarContaDoWizard(wizard, formulario);
      if (resultado && resultado.erro) {
        mostrarToast(mensagemErroConta(resultado.erro));
        return;
      }

      const editando = Boolean(idContaEmEdicao(wizard));
      mostrarToast(
        editando
          ? "Dados atualizados com sucesso!"
          : "Conta criada com sucesso! Você já está conectado como " + (resultado?.conta?.nome || "viajante") + "."
      );
      const sucesso = document.querySelector("#sucessoConta");
      if (sucesso) {
        sucesso.hidden = false;
        if (!editando) {
          const texto = sucesso.querySelector("p");
          if (texto) texto.textContent = "Sua conta está pronta e a sessão já foi iniciada. Você será redirecionado em instantes.";
        }
        sucesso.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      formulario.querySelectorAll("input, select, textarea, button").forEach((campo) => {
        campo.disabled = true;
      });
      if (!editando) {
        window.setTimeout(() => {
          window.location.href = wizard.dataset.wizard === "admin" ? "painel-admin.html" : "perfil.html";
        }, 1600);
      }
    });
  }

  mostrarEtapa(0);
});

const painelPerfil = document.querySelector("#painelPerfil");

if (painelPerfil) {
  const abasPerfil = Array.from(painelPerfil.querySelectorAll("[data-aba-perfil]"));
  abasPerfil.forEach((aba) => {
    aba.setAttribute("aria-selected", aba.classList.contains("navegacao__link--ativo") ? "true" : "false");
    aba.addEventListener("click", () => {
      painelPerfil.querySelectorAll("[data-aba-perfil]").forEach((outra) => {
        const ativa = outra === aba;
        outra.classList.toggle("navegacao__link--ativo", ativa);
        outra.setAttribute("aria-selected", ativa ? "true" : "false");
      });
      painelPerfil.querySelectorAll("[data-painel-perfil]").forEach((painel) => {
        painel.hidden = painel.dataset.painelPerfil !== aba.dataset.abaPerfil;
      });
    });
  });
}

function renderizarPainelAdmin() {
  const resumo = document.querySelector("#resumoVisualizacao");
  if (!resumo) return;

  const reservas = window.BRMDB ? window.BRMDB.reservas() : [];
  const definir = (seletor, texto) => {
    const elemento = document.querySelector(seletor);
    if (elemento) elemento.textContent = texto;
  };

  definir("#adminTotalReservas", String(reservas.length));
  definir("#adminReservasCasal", String(reservas.filter((item) => /casal/i.test(item.perfil)).length));
  definir("#adminReservasFamilia", String(reservas.filter((item) => /fam[ií]lia/i.test(item.perfil)).length));
  definir("#adminReservasGrupo", String(reservas.filter((item) => /grupo/i.test(item.perfil)).length));

  const tabela = document.querySelector("#tabelaHospedesAdmin");
  if (tabela) {
    if (!reservas.length) {
      tabela.innerHTML = '<tr><td colspan="5" class="tabela-vazia">Nenhuma reserva registrada neste navegador.</td></tr>';
    } else {
      tabela.innerHTML = reservas.map((reserva) => {
        const classeStatus = reserva.status === "Aguardando Pix" ? "andamento" : "confirmada";
        const classePerfil = /fam[ií]lia/i.test(reserva.perfil)
          ? "familia"
          : /grupo/i.test(reserva.perfil)
            ? "grupo"
            : /casal/i.test(reserva.perfil)
              ? "casal"
              : "solo";
        return "<tr><td>" + escaparHtml(reserva.contaNome || "Visitante") + "</td>" +
          "<td><span class=\"badge-categoria badge-categoria--" + classePerfil + "\">" +
          escaparHtml(reserva.perfil || "Viajante") + "</span></td>" +
          "<td>" + escaparHtml(reserva.data || "Data a confirmar") + "</td>" +
          "<td>" + Number(reserva.pessoas || 1) + "</td>" +
          "<td><span class=\"selo-status selo-status--" + classeStatus + "\">" +
          escaparHtml(reserva.status || "Confirmada") + "</span></td></tr>";
      }).join("");
    }
  }

  definir("#certificadoTexto", "Disponível após a integração com métricas reais de hospedagem.");
  definir("#metaHospedesTexto", "Meta real ainda não integrada");
  const barraMeta = document.querySelector("#metaHospedesBarra");
  if (barraMeta) barraMeta.style.width = "0%";

  const listaAvaliacoes = document.querySelector("#listaAvaliacoes");
  if (listaAvaliacoes) {
    listaAvaliacoes.innerHTML = '<p class="tabela-vazia">Nenhuma avaliação salva neste protótipo. Avaliações reais dependem do backend.</p>';
  }
}

renderizarPainelAdmin();

if ("serviceWorker" in navigator && /^https?:$/.test(window.location.protocol)) {
  if (navigator.serviceWorker.controller) {
    let recarregando = false;
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (recarregando) return;
      recarregando = true;
      window.location.reload();
    });
  }

  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").then((registro) => {
      if (registro && typeof registro.update === "function") registro.update().catch(() => {});
    }).catch(() => {});
  });
}
