/*
 * BRM Viagens — gerador central de dados demonstrativos.
 *
 * Centraliza a criação de valores aleatórios realistas (milhas, histórico e
 * viajantes) usados quando o banco de dados ainda não possui o dado. Os valores
 * gerados ficam salvos no localStorage, de modo que o perfil é criado uma vez e
 * permanece estável entre recarregamentos. Para forçar uma nova geração basta
 * aumentar o número de VERSAO.
 */
(function () {
  "use strict";

  const VERSAO = 1;
  const CHAVE_MILHAS = "brm_demo_milhas_v1";
  const CHAVE_VIAJANTES = "brm_demo_viajantes_v1";

  function ler(chave) {
    try {
      const bruto = window.localStorage.getItem(chave);
      return bruto ? JSON.parse(bruto) : null;
    } catch (erro) {
      return null;
    }
  }

  function salvar(chave, valor) {
    try {
      window.localStorage.setItem(chave, JSON.stringify(valor));
      return true;
    } catch (erro) {
      return false;
    }
  }

  function numeroInteiro(minimo, maximo) {
    return Math.floor(minimo + Math.random() * (maximo - minimo + 1));
  }

  function escolher(lista) {
    return lista[Math.floor(Math.random() * lista.length)];
  }

  function dataComDeslocamento(dias) {
    const data = new Date();
    data.setDate(data.getDate() + dias);
    return data.toISOString().slice(0, 10);
  }

  const DESTINOS_MOVIMENTO = [
    "Serra da Mantiqueira", "Fernando de Noronha", "Gramado & Canela", "Pantanal",
    "Salvador", "Ilha do Mel", "Chapada Diamantina", "Jericoacoara", "Bonito",
    "Monte Verde", "Porto de Galinhas", "Ouro Preto", "Caldas Novas",
    "Rio Quente", "Chapada dos Guimarães", "Praia do Pataxó", "Lençóis Maranhenses"
  ];

  const NOMES = [
    "Ana", "Bruno", "Carla", "Daniel", "Eduarda", "Felipe", "Gabriela", "Henrique",
    "Isabela", "João", "Larissa", "Marcos", "Natália", "Otávio", "Patrícia",
    "Rafael", "Sofia", "Thiago", "Vanessa", "Wesley", "Beatriz", "Caio", "Débora",
    "Enzo", "Fernanda", "Gustavo", "Helena", "Igor", "Júlia", "Kaique"
  ];

  const SOBRENOMES = [
    "Almeida", "Barbosa", "Cardoso", "Duarte", "Esteves", "Ferreira", "Gomes",
    "Henriques", "Inácio", "Junqueira", "Lima", "Moraes", "Nunes", "Oliveira",
    "Pereira", "Queiroz", "Ribeiro", "Santos", "Teixeira", "Vasconcelos",
    "Andrade", "Rocha", "Machado", "Batista"
  ];

  const TIPOS = ["Solo", "Família", "Casal", "Grupo"];

  function gerarHistorico() {
    const quantidade = numeroInteiro(3, 8);
    const movimentos = [];
    for (let i = 0; i < quantidade; i += 1) {
      const ganho = Math.random() > 0.3;
      const destino = escolher(DESTINOS_MOVIMENTO);
      const milhas = ganho ? numeroInteiro(90, 1400) : numeroInteiro(150, 900);
      movimentos.push({
        data: dataComDeslocamento(-numeroInteiro(4, 350)),
        descricao: (ganho ? "Reserva · " : "Resgate · ") + destino,
        milhas: ganho ? milhas : -milhas,
        tipo: ganho ? "ganho" : "uso"
      });
    }
    return movimentos.sort(function (a, b) {
      return String(b.data).localeCompare(String(a.data));
    });
  }

  function gerarMilhas(saldoAtual) {
    const saldo = Math.max(0, Number(saldoAtual || 0));
    const usadas = numeroInteiro(400, 38000);
    const limiteExpirar = Math.min(6000, Math.max(200, Math.round(saldo * 0.35)));
    return {
      versao: VERSAO,
      usadas: usadas,
      totalAcumulado: saldo + usadas,
      aExpirar: numeroInteiro(0, limiteExpirar),
      dataExpiracao: dataComDeslocamento(numeroInteiro(120, 540)),
      meta: 60000,
      historico: gerarHistorico()
    };
  }

  function milhasConta(contaId, saldoAtual) {
    const chave = String(contaId || "conta");
    const base = ler(CHAVE_MILHAS) || {};
    let registro = base[chave];
    if (!registro || registro.versao !== VERSAO) {
      registro = gerarMilhas(saldoAtual);
      base[chave] = registro;
      salvar(CHAVE_MILHAS, base);
    }
    const saldo = Math.max(0, Number(saldoAtual || 0));
    return {
      saldo: saldo,
      meta: registro.meta,
      usadas: registro.usadas,
      totalAcumulado: saldo + registro.usadas,
      aExpirar: registro.aExpirar,
      dataExpiracao: registro.dataExpiracao,
      historico: registro.historico
    };
  }

  function distribuir(total) {
    const pesos = [
      Math.random() * 0.6 + 0.7,
      Math.random() * 0.6 + 0.7,
      Math.random() * 0.6 + 0.7,
      Math.random() * 0.4 + 0.4
    ];
    const somaPesos = pesos.reduce(function (a, b) { return a + b; }, 0);
    const partes = pesos.map(function (peso) {
      return Math.round((total * peso) / somaPesos);
    });
    const diferenca = total - partes.reduce(function (a, b) { return a + b; }, 0);
    partes[0] += diferenca;
    return { Solo: partes[0], "Família": partes[1], Casal: partes[2], Grupo: partes[3] };
  }

  function gerarViajantes() {
    const total = numeroInteiro(180, 2000);
    const quantidadeLista = Math.min(14, total);
    const lista = [];
    for (let i = 0; i < quantidadeLista; i += 1) {
      lista.push({
        nome: escolher(NOMES) + " " + escolher(SOBRENOMES),
        tipo: escolher(TIPOS),
        cadastro: dataComDeslocamento(-numeroInteiro(3, 360)),
        milhas: numeroInteiro(500, 50000)
      });
    }
    lista.sort(function (a, b) {
      return String(b.cadastro).localeCompare(String(a.cadastro));
    });
    return {
      versao: VERSAO,
      total: total,
      porTipo: distribuir(total),
      novosMes: numeroInteiro(0, Math.max(1, Math.round(total * 0.09))),
      lista: lista
    };
  }

  function viajantes() {
    const base = ler(CHAVE_VIAJANTES);
    if (!base || base.versao !== VERSAO) {
      const novo = gerarViajantes();
      salvar(CHAVE_VIAJANTES, novo);
      return novo;
    }
    return base;
  }

  window.BRM_DEMO = {
    versao: VERSAO,
    milhasConta: milhasConta,
    viajantes: viajantes,
    gerarMilhas: gerarMilhas,
    gerarViajantes: gerarViajantes
  };
})();
