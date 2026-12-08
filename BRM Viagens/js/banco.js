(function () {
  "use strict";

  const CHAVES = {
    destinos: "brm_destinos_v2",
    reservas: "brm_reservas_v1",
    contas: "brm_contas_v1",
    milhas: "brm_milhas_v1",
    sessao: "brm_sessao_v1",
    iniciado: "brm_iniciado_v1",
    ultimoDestino: "brm_ultimo_destino_v1"
  };

  const SENHA_DEMO = "12345678";
  const EMAIL_DEMO = "maria@brmviagens.com";
  const EMAIL_ADMIN = "admin@brmviagens.com";

  function ler(chave, padrao) {
    try {
      const valor = window.localStorage.getItem(chave);
      return valor ? JSON.parse(valor) : padrao;
    } catch (erro) {
      return padrao;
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

  function hashSenha(texto) {
    let hash = 5381;
    const valor = String(texto || "");
    for (let i = 0; i < valor.length; i += 1) {
      hash = (hash * 33) ^ valor.charCodeAt(i);
    }
    return "h" + (hash >>> 0).toString(16);
  }

  function iniciais(nome) {
    const partes = String(nome || "").trim().split(/\s+/).filter(Boolean);
    if (partes.length === 0) return "BR";
    if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase();
    return (partes[0][0] + partes[partes.length - 1][0]).toUpperCase();
  }

  function normalizar(texto) {
    return String(texto || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  }

  function escapar(texto) {
    return String(texto == null ? "" : texto).replace(/[&<>"']/g, function (caractere) {
      const entidades = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
      return entidades[caractere];
    });
  }

  function formatarMoeda(valor) {
    return Number(valor || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  }

  function formatarNumero(valor) {
    return Number(valor || 0).toLocaleString("pt-BR");
  }

  function formatarAvaliacao(valor) {
    return Number(valor || 0).toFixed(1).replace(".", ",");
  }

  function emailValido(texto) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(texto || "").trim());
  }

  function dataSaidaISO(dataBR) {
    const partes = String(dataBR || "").split("/");
    if (partes.length !== 3) return "";
    return partes[2] + "-" + partes[1] + "-" + partes[0];
  }

  function saidaFutura(saida) {
    if (!saida || !saida.data) return false;
    if (normalizar(saida.disponibilidade || "").indexOf("esgot") > -1) return false;
    const iso = dataSaidaISO(saida.data);
    if (!iso) return false;
    return iso >= new Date().toISOString().slice(0, 10);
  }

  function proximasSaidas(destino) {
    if (!destino || !Array.isArray(destino.saidas)) return [];
    const futuras = destino.saidas.filter(saidaFutura);
    return futuras.length ? futuras : destino.saidas.slice(0, 1);
  }

  function estrelasTexto(quantidade) {
    const total = Math.max(0, Math.min(5, Number(quantidade) || 0));
    return "★".repeat(total) + "☆".repeat(5 - total);
  }

  function formatarDataLonga(dataBR) {
    const partes = String(dataBR || "").split("/");
    if (partes.length !== 3) return dataBR || "";
    const meses = [
      "janeiro", "fevereiro", "março", "abril", "maio", "junho",
      "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"
    ];
    const dia = Number(partes[0]);
    const mes = Number(partes[1]);
    const ano = partes[2];
    if (!dia || !mes || mes < 1 || mes > 12) return dataBR;
    return dia + " de " + meses[mes - 1] + " de " + ano;
  }

  function formatarDataISO(dataISO) {
    const partes = String(dataISO || "").split("-");
    if (partes.length !== 3) return dataISO || "—";
    return partes[2] + "/" + partes[1] + "/" + partes[0];
  }

  function mesAno(dataISO) {
    const data = new Date(String(dataISO || "") + "T12:00:00");
    if (isNaN(data.getTime())) return "2026";
    return data.toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
  }

  function nivelPorMilhas(saldo) {
    if (saldo >= 50000) return "BRM Gold";
    if (saldo >= 20000) return "BRM Prata";
    if (saldo >= 5000) return "BRM Bronze";
    return "BRM Iniciante";
  }

  function primeiroNome(nome) {
    return String(nome || "").trim().split(/\s+/)[0] || "viajante";
  }

  function idUnico(prefixo) {
    return (
      prefixo + "-" + Math.random().toString(36).slice(2, 8).toUpperCase() +
      Date.now().toString(36).slice(-3).toUpperCase()
    );
  }

  function avisar(mensagem) {
    if (typeof window.mostrarToast === "function") {
      window.mostrarToast(mensagem);
    }
  }

  const DESTINOS = [
    {
      chave: "mantiqueira",
      nome: "Serra da Mantiqueira",
      local: "Minas Gerais",
      imagem: "imagens/mantigueira.jpeg",
      legenda: "Montanhas da Serra da Mantiqueira com trilha guiada",
      descricao: "Trilha das estrelas, chalés de madeira e café da manhã com vista para o vale.",
      duracao: "5 dias e 4 noites",
      dias: 5,
      noites: 4,
      preco: 2480,
      estrelas: 5,
      avaliacao: 4.9,
      avaliacoes: 128,
      perfis: ["solo", "casal", "familia", "grupo"],
      tags: ["montanha", "natureza", "fotografia", "bem-estar"],
      saidas: [
        { data: "12/11/2026", disponibilidade: "Vagas abertas", preco: 2480 },
        { data: "03/12/2026", disponibilidade: "Últimas vagas", preco: 2590 },
        { data: "10/01/2027", disponibilidade: "Vagas abertas", preco: 2480 }
      ],
      recomendacoes: [
        { nome: "Pedra do Baú", tipo: "Mirante", distancia: "18 km", descricao: "Vista panorâmica da serra com trilha curta e mirante de 360°." },
        { nome: "Cachoeira dos Amores", tipo: "Cachoeira", distancia: "9 km", descricao: "Piscina natural cercada de mata, ideal para depois da trilha." },
        { nome: "Vila de Monte Verde", tipo: "Centro gastronômico", distancia: "12 km", descricao: "Restaurantes de montanha, cafés e lojas de chocolate artesanal." },
        { nome: "Mirante do Vale", tipo: "Pôr do sol", distancia: "6 km", descricao: "Ponto clássico para ver o sol se pôr entre os picos da Mantiqueira." }
      ]
    },
    {
      chave: "lencois",
      nome: "Lençóis Maranhenses",
      local: "Maranhão",
      imagem: "imagens/lencol.jpeg",
      legenda: "Dunas dos Lençóis Maranhenses com lagoas entre as dunas",
      descricao: "Caminhada entre dunas brancas, banhos nas lagoas e 4x4 pelo areal.",
      duracao: "6 dias e 5 noites",
      dias: 6,
      noites: 5,
      preco: 3120,
      estrelas: 4,
      avaliacao: 4.8,
      avaliacoes: 96,
      perfis: ["solo", "casal", "grupo"],
      tags: ["natureza", "fotografia", "bem-estar"],
      saidas: [
        { data: "08/11/2026", disponibilidade: "Vagas abertas", preco: 3120 },
        { data: "29/11/2026", disponibilidade: "Últimas vagas", preco: 3290 },
        { data: "20/12/2026", disponibilidade: "Esgotado", preco: 3480 }
      ],
      recomendacoes: [
        { nome: "Lagoa Azul", tipo: "Lagoa", distancia: "14 km", descricao: "Água transparente entre dunas brancas, um dos cartões-postais do parque." },
        { nome: "Lagoa Bonita", tipo: "Lagoa", distancia: "22 km", descricao: "Subida de dunas com vista ampla e banho em lagoa de água doce." },
        { nome: "Atins", tipo: "Vila de pescadores", distancia: "36 km", descricao: "Pousadas pé na areia, kitesurf e restaurantes de frutos do mar." },
        { nome: "Rio Preguiças", tipo: "Passeio de barco", distancia: "28 km", descricao: "Barco até Mandacaru, Vassouras e Caburé, com paradas para banho." }
      ]
    },
    {
      chave: "noronha",
      nome: "Fernando de Noronha",
      local: "Pernambuco",
      imagem: "imagens/Noronha.jpeg",
      legenda: "Praia de Fernando de Noronha com mar turquesa",
      descricao: "Pousada boutique na ilha, passeio de barco e observação de golfinhos-piloto.",
      duracao: "7 dias e 6 noites",
      dias: 7,
      noites: 6,
      preco: 4890,
      estrelas: 5,
      avaliacao: 5.0,
      avaliacoes: 154,
      perfis: ["grupo", "casal", "familia"],
      tags: ["praia", "natureza", "fotografia", "bem-estar"],
      saidas: [
        { data: "15/11/2026", disponibilidade: "Últimas vagas", preco: 4890 },
        { data: "06/12/2026", disponibilidade: "Vagas abertas", preco: 4690 },
        { data: "17/01/2027", disponibilidade: "Vagas abertas", preco: 4890 }
      ],
      recomendacoes: [
        { nome: "Baía do Sancho", tipo: "Praia", distancia: "8 km", descricao: "Eleita uma das praias mais bonitas do mundo, acesso por escada na falésia." },
        { nome: "Baía dos Porcos", tipo: "Praia", distancia: "9 km", descricao: "Piscinas naturais e vista para o Morro Dois Irmãos." },
        { nome: "Atalaia", tipo: "Snorkel", distancia: "5 km", descricao: "Piscina natural com peixes coloridos e visita controlada por agendamento." },
        { nome: "Vila dos Remédios", tipo: "Centro histórico", distancia: "2 km", descricao: "Restaurantes, lojas e igreja com vista para o porto." }
      ]
    },
    {
      chave: "pantanal",
      nome: "Pantanal",
      local: "Mato Grosso",
      imagem: "imagens/pantanal.jpeg",
      legenda: "Pantanal com lagoas, vegetação e fauna nativa",
      descricao: "Safari fotográfico em veículo aberto, pôr do sol no rio e hospedagem em fazenda.",
      duracao: "4 dias e 3 noites",
      dias: 4,
      noites: 3,
      preco: 2950,
      estrelas: 3,
      avaliacao: 4.7,
      avaliacoes: 82,
      perfis: ["solo", "casal", "grupo", "familia"],
      tags: ["natureza", "fotografia"],
      saidas: [
        { data: "05/11/2026", disponibilidade: "Vagas abertas", preco: 2950 },
        { data: "26/11/2026", disponibilidade: "Vagas abertas", preco: 2950 },
        { data: "14/12/2026", disponibilidade: "Últimas vagas", preco: 3150 }
      ],
      recomendacoes: [
        { nome: "Rio Paraguai", tipo: "Passeio de barco", distancia: "6 km", descricao: "Navegação ao pôr do sol com observação de jacarés e aves." },
        { nome: "Transpantaneira", tipo: "Safari", distancia: "0 km", descricao: "Estrada de terra com mirantes e fauna abundante ao longo do trajeto." },
        { nome: "Porto Jofre", tipo: "Observação de onças", distancia: "120 km", descricao: "Um dos melhores lugares do mundo para avistar onças-pintadas." },
        { nome: "Lagoa do Arroz", tipo: "Lagoa", distancia: "32 km", descricao: "Ponto de encontro de aves migratórias e capivaras." }
      ]
    },
    {
      chave: "salvador",
      nome: "Salvador Pelourinho",
      local: "Bahia",
      imagem: "imagens/salvador.jpeg",
      legenda: "Salvador com casas coloridas à beira-mar",
      descricao: "Roteiro afro-religioso, mercado e roda de samba e capoeira com guia local.",
      duracao: "4 dias e 3 noites",
      dias: 4,
      noites: 3,
      preco: 1780,
      estrelas: 4,
      avaliacao: 4.8,
      avaliacoes: 211,
      perfis: ["grupo", "familia", "casal"],
      tags: ["gastronomia", "historia", "artesanato"],
      saidas: [
        { data: "02/11/2026", disponibilidade: "Vagas abertas", preco: 1780 },
        { data: "23/11/2026", disponibilidade: "Vagas abertas", preco: 1780 },
        { data: "28/12/2026", disponibilidade: "Esgotado", preco: 2150 }
      ],
      recomendacoes: [
        { nome: "Pelourinho", tipo: "Centro histórico", distancia: "0 km", descricao: "Casario colonial, igrejas barrocas e apresentações culturais." },
        { nome: "Elevador Lacerda", tipo: "Mirante", distancia: "1 km", descricao: "Liga a Cidade Alta à Cidade Baixa com vista para a Baía de Todos-os-Santos." },
        { nome: "Mercado Modelo", tipo: "Artesanato", distancia: "1 km", descricao: "Dois andares de artesanato, capoeira e comida baiana." },
        { nome: "Farol da Barra", tipo: "Praia e fortaleza", distancia: "6 km", descricao: "Farol histórico com pôr do sol famoso e praias ao redor." }
      ]
    },
    {
      chave: "gramado",
      nome: "Gramado & Canela",
      local: "Rio Grande do Sul",
      imagem: "imagens/Gramado.jpeg",
      legenda: "Gramado com casas de estilo europeu e jardins floridos",
      descricao: "Passeio de trem, gôndola na serra e chocolate artesanal para todas as idades.",
      duracao: "5 dias e 4 noites",
      dias: 5,
      noites: 4,
      preco: 1980,
      estrelas: 5,
      avaliacao: 4.9,
      avaliacoes: 173,
      perfis: ["familia", "casal"],
      tags: ["gastronomia", "natureza", "bem-estar"],
      saidas: [
        { data: "10/11/2026", disponibilidade: "Vagas abertas", preco: 1980 },
        { data: "01/12/2026", disponibilidade: "Últimas vagas", preco: 2080 },
        { data: "22/12/2026", disponibilidade: "Esgotado", preco: 2680 }
      ],
      recomendacoes: [
        { nome: "Lago Negro", tipo: "Parque", distancia: "3 km", descricao: "Lago cercado de araucárias com pedalinhos e trilhas leves." },
        { nome: "Mini Mundo", tipo: "Atração em família", distancia: "2 km", descricao: "Réplicas de monumentos com detalhes e efeitos para crianças." },
        { nome: "Catedral de Pedra", tipo: "Patrimônio", distancia: "8 km", descricao: "Igreja em estilo gótico no centro de Canela, com show de sinos." },
        { nome: "Parque do Caracol", tipo: "Cachoeira", distancia: "12 km", descricao: "Trilhas e mirantes para a cachoeira do Caracol." }
      ]
    },
    {
      chave: "ouropreto",
      nome: "Ouro Preto",
      local: "Minas Gerais",
      imagem: "imagens/ouropreto.jpeg",
      legenda: "Ouro Preto com casario colonial e torres de igreja",
      descricao: "Circuito das Igrejinhas, ateliês abertos e história em cada esquina barroca.",
      duracao: "3 dias e 2 noites",
      dias: 3,
      noites: 2,
      preco: 1640,
      estrelas: 3,
      avaliacao: 4.6,
      avaliacoes: 140,
      perfis: ["grupo", "familia", "casal"],
      tags: ["historia", "artesanato", "gastronomia"],
      saidas: [
        { data: "07/11/2026", disponibilidade: "Vagas abertas", preco: 1640 },
        { data: "28/11/2026", disponibilidade: "Vagas abertas", preco: 1640 },
        { data: "19/12/2026", disponibilidade: "Últimas vagas", preco: 1750 }
      ],
      recomendacoes: [
        { nome: "Praça Tiradentes", tipo: "Centro histórico", distancia: "0 km", descricao: "Marco central da cidade com museus, cafés e casario colonial." },
        { nome: "Igreja São Francisco de Assis", tipo: "Patrimônio", distancia: "1 km", descricao: "Obra de Aleijadinho com talha dourada e vista para as montanhas." },
        { nome: "Museu da Inconfidência", tipo: "Museu", distancia: "1 km", descricao: "Acervo sobre a Inconfidência Mineira no antigo prédio da Câmara." },
        { nome: "Mina da Passagem", tipo: "Mina histórica", distancia: "6 km", descricao: "Passeio de trenzinho por galerias subterrâneas e lago subterrâneo." }
      ]
    },
    {
      chave: "ilhademel",
      nome: "Ilha do Mel",
      local: "Paraná",
      imagem: "imagens/ilhasdemel.jpeg",
      legenda: "Ilha do Mel com praia de água clara e barco de passeio",
      descricao: "Barco pela baía, trilhas na Mata Atlântica e almoço de peixe à beira-mar.",
      duracao: "4 dias e 3 noites",
      dias: 4,
      noites: 3,
      preco: 2150,
      estrelas: 4,
      avaliacao: 4.8,
      avaliacoes: 67,
      perfis: ["familia", "casal", "solo"],
      tags: ["praia", "natureza", "gastronomia"],
      saidas: [
        { data: "09/11/2026", disponibilidade: "Vagas abertas", preco: 2150 },
        { data: "30/11/2026", disponibilidade: "Últimas vagas", preco: 2250 },
        { data: "21/12/2026", disponibilidade: "Vagas abertas", preco: 2150 }
      ],
      recomendacoes: [
        { nome: "Farol das Conchas", tipo: "Farol", distancia: "4 km", descricao: "Trilha leve até o farol com vista para o mar e a baía." },
        { nome: "Gruta das Encantadas", tipo: "Gruta", distancia: "7 km", descricao: "Formação rochosa com lendas locais e piscina natural ao lado." },
        { nome: "Praia do Miguel", tipo: "Praia", distancia: "5 km", descricao: "Mar calmo, areia clara e quiosques de frutos do mar." },
        { nome: "Fortaleza Nossa Senhora dos Prazeres", tipo: "Fortaleza", distancia: "8 km", descricao: "Construção histórica no alto da ilha com vista panorâmica." }
      ]
    },
    {
      chave: "portogalinhas",
      nome: "Porto de Galinhas",
      local: "Pernambuco",
      imagem: "imagens/portogalinhas.webp",
      legenda: "Piscinas naturais de Porto de Galinhas",
      descricao: "Piscinas naturais de águas cristalinas, passeios de jangada e areias de coqueirais.",
      duracao: "5 dias e 4 noites",
      dias: 5,
      noites: 4,
      preco: 2590,
      estrelas: 4,
      avaliacao: 4.8,
      avaliacoes: 342,
      perfis: ["familia", "casal", "grupo"],
      tags: ["praia", "natureza", "gastronomia", "bem-estar"],
      saidas: [
        { data: "14/11/2026", disponibilidade: "Vagas abertas", preco: 2590 },
        { data: "05/12/2026", disponibilidade: "Últimas vagas", preco: 2690 },
        { data: "09/01/2027", disponibilidade: "Vagas abertas", preco: 2590 }
      ],
      recomendacoes: [
        { nome: "Piscinas Naturais", tipo: "Passeio de jangada", distancia: "2 km", descricao: "Recifes com água transparente e peixes coloridos na maré baixa." },
        { nome: "Praia de Muro Alto", tipo: "Praia", distancia: "8 km", descricao: "Faixa de areia calma com coqueirais e piscinas naturais." },
        { nome: "Vila de Porto", tipo: "Centro gastronômico", distancia: "1 km", descricao: "Ruas com restaurantes, lojas e vida noturna tranquila." },
        { nome: "Pontal de Maracaípe", tipo: "Rio e mangue", distancia: "6 km", descricao: "Encontro do rio com o mar, passeio de barco e observação de peixes-boi." }
      ]
    },
    {
      chave: "santacatarina",
      nome: "Serra & Litoral de Santa Catarina",
      local: "Santa Catarina",
      imagem: "imagens/santacatarina.jpg",
      legenda: "Serra e litoral de Santa Catarina",
      descricao: "Praias de Florianópolis, trilhas na serra e roteiro gastronômico entre montanhas e mar.",
      duracao: "5 dias e 4 noites",
      dias: 5,
      noites: 4,
      preco: 2890,
      estrelas: 5,
      avaliacao: 4.9,
      avaliacoes: 267,
      perfis: ["familia", "casal", "grupo"],
      tags: ["praia", "montanha", "natureza", "gastronomia"],
      saidas: [
        { data: "16/11/2026", disponibilidade: "Vagas abertas", preco: 2890 },
        { data: "07/12/2026", disponibilidade: "Últimas vagas", preco: 2990 },
        { data: "11/01/2027", disponibilidade: "Vagas abertas", preco: 2890 }
      ],
      recomendacoes: [
        { nome: "Lagoinha do Leste", tipo: "Trilha e praia", distancia: "12 km", descricao: "Trilha na Mata Atlântica até praia preservada, com lagoa e cachoeira." },
        { nome: "Santo Antônio de Lisboa", tipo: "Vila histórica", distancia: "9 km", descricao: "Casario açoriano, restaurantes de ostras e pôr do sol na baía." },
        { nome: "Serra do Rio do Rastro", tipo: "Mirante", distancia: "180 km", descricao: "Estrada sinuosa com mirantes e cachoeiras na serra catarinense." },
        { nome: "Praia dos Ingleses", tipo: "Praia", distancia: "14 km", descricao: "Faixa extensa de areia com boa estrutura para famílias." }
      ]
    },
    {
      chave: "matogrosso",
      nome: "Chapada dos Guimarães",
      local: "Mato Grosso",
      imagem: "imagens/chapadaguimaroes.jpg",
      legenda: "Chapada dos Guimarães com cachoeiras e cânions",
      descricao: "Cachoeiras, cânions e mirantes na porta de entrada do Pantanal.",
      duracao: "7 dias e 6 noites",
      dias: 7,
      noites: 6,
      preco: 3150,
      estrelas: 4,
      avaliacao: 4.7,
      avaliacoes: 118,
      perfis: ["grupo", "familia", "casal"],
      tags: ["natureza", "montanha", "fotografia"],
      saidas: [
        { data: "18/11/2026", disponibilidade: "Vagas abertas", preco: 3150 },
        { data: "09/12/2026", disponibilidade: "Vagas abertas", preco: 3150 },
        { data: "13/01/2027", disponibilidade: "Últimas vagas", preco: 3290 }
      ],
      recomendacoes: [
        { nome: "Cachoeira Véu de Noiva", tipo: "Cachoeira", distancia: "8 km", descricao: "Queda d'água de 86 metros com mirante de fácil acesso." },
        { nome: "Morro São Jerônimo", tipo: "Mirante", distancia: "14 km", descricao: "Vista ampla da chapada e do Pantanal ao horizonte." },
        { nome: "Cidade de Pedra", tipo: "Formação rochosa", distancia: "26 km", descricao: "Paredões de arenito com trilhas guiadas e paisagens áridas." },
        { nome: "Rio Claro", tipo: "Flutuação", distancia: "42 km", descricao: "Água cristalina para flutuar entre peixes e vegetação submersa." }
      ]
    },
    {
      chave: "pataxos",
      nome: "Tribo Indígena Pataxós",
      local: "Bahia",
      imagem: "imagens/pataxos.jpeg",
      legenda: "Território da tribo indígena Pataxós",
      descricao: "Imersão cultural com a comunidade Pataxó: rituais, artesanato e história ancestral.",
      duracao: "3 dias e 2 noites",
      dias: 3,
      noites: 2,
      preco: 1990,
      estrelas: 4,
      avaliacao: 4.9,
      avaliacoes: 74,
      perfis: ["grupo", "familia", "casal"],
      tags: ["historia", "artesanato", "natureza"],
      saidas: [
        { data: "20/11/2026", disponibilidade: "Vagas abertas", preco: 1990 },
        { data: "11/12/2026", disponibilidade: "Vagas abertas", preco: 1990 },
        { data: "15/01/2027", disponibilidade: "Últimas vagas", preco: 2090 }
      ],
      recomendacoes: [
        { nome: "Reserva Pataxó da Jaqueira", tipo: "Cultura indígena", distancia: "0 km", descricao: "Visita guiada com rituais, pintura corporal e artesanato tradicional." },
        { nome: "Rio Corumbau", tipo: "Rio e praia", distancia: "18 km", descricao: "Águas calmas e manguezais com passeio de barco." },
        { nome: "Praia do Espelho", tipo: "Praia", distancia: "34 km", descricao: "Falésias coloridas, piscinas naturais e coqueirais." },
        { nome: "Aldeia Barra Velha", tipo: "Comunidade", distancia: "12 km", descricao: "Vivência com famílias Pataxó e culinária local." }
      ]
    },
    {
      chave: "caldasnovas",
      nome: "Caldas Novas",
      local: "Goiás",
      imagem: "imagens/caldasnovas.jpeg",
      legenda: "Águas termais de Caldas Novas",
      descricao: "Maior estância hidrotermal do mundo: parques aquáticos e águas quentes naturais.",
      duracao: "3 dias e 2 noites",
      dias: 3,
      noites: 2,
      preco: 1540,
      estrelas: 4,
      avaliacao: 4.6,
      avaliacoes: 389,
      perfis: ["familia", "grupo", "casal"],
      tags: ["bem-estar", "natureza", "gastronomia"],
      saidas: [
        { data: "21/11/2026", disponibilidade: "Vagas abertas", preco: 1540 },
        { data: "12/12/2026", disponibilidade: "Vagas abertas", preco: 1540 },
        { data: "16/01/2027", disponibilidade: "Últimas vagas", preco: 1640 }
      ],
      recomendacoes: [
        { nome: "Hot Park", tipo: "Parque aquático", distancia: "22 km", descricao: "Toboáguas, piscinas termais e praia artificial no Rio Quente." },
        { nome: "Lagoa Quente", tipo: "Piscina termal", distancia: "6 km", descricao: "Águas naturalmente aquecidas em meio ao cerrado." },
        { nome: "Jardim Japonês", tipo: "Parque", distancia: "2 km", descricao: "Jardim com carpas, pontes e sombra para caminhadas leves." },
        { nome: "Serra de Caldas Novas", tipo: "Trilha", distancia: "10 km", descricao: "Trilha curta com vista da cidade e nascentes de água quente." }
      ]
    },
    {
      chave: "rioquente",
      nome: "Rio Quente",
      local: "Goiás",
      imagem: "imagens/rioquente.webp",
      legenda: "Águas termais cristalinas de Rio Quente",
      descricao: "Rio de águas quentes, praias fluviais e hotéis all inclusive à beira do cerrado.",
      duracao: "5 dias e 4 noites",
      dias: 5,
      noites: 4,
      preco: 2120,
      estrelas: 5,
      avaliacao: 4.8,
      avaliacoes: 212,
      perfis: ["familia", "casal", "grupo"],
      tags: ["bem-estar", "natureza", "gastronomia"],
      saidas: [
        { data: "22/11/2026", disponibilidade: "Vagas abertas", preco: 2120 },
        { data: "13/12/2026", disponibilidade: "Últimas vagas", preco: 2220 },
        { data: "17/01/2027", disponibilidade: "Vagas abertas", preco: 2120 }
      ],
      recomendacoes: [
        { nome: "Hot Park", tipo: "Parque aquático", distancia: "1 km", descricao: "Complexo de águas termais com atrações para todas as idades." },
        { nome: "Praia do Cerrado", tipo: "Praia fluvial", distancia: "2 km", descricao: "Areia branca à beira do rio de águas quentes." },
        { nome: "Rio Quente", tipo: "Rio termal", distancia: "0 km", descricao: "Nascente de água quente que dá nome à região." },
        { nome: "Pousada do Rio Quente", tipo: "Lazer", distancia: "1 km", descricao: "Estrutura completa com piscinas, restaurantes e atividades." }
      ]
    },
    {
      chave: "chapadadiamantina",
      nome: "Chapada Diamantina",
      local: "Bahia",
      imagem: "imagens/chapadadiamantina.jpeg",
      legenda: "Chapada Diamantina com vales e cachoeiras",
      descricao: "Vales, cachoeiras e poços de água cristalina no coração da Bahia.",
      duracao: "6 dias e 5 noites",
      dias: 6,
      noites: 5,
      preco: 2790,
      estrelas: 5,
      avaliacao: 4.9,
      avaliacoes: 189,
      perfis: ["solo", "casal", "grupo"],
      tags: ["montanha", "natureza", "fotografia"],
      saidas: [
        { data: "24/11/2026", disponibilidade: "Vagas abertas", preco: 2790 },
        { data: "15/12/2026", disponibilidade: "Últimas vagas", preco: 2890 },
        { data: "19/01/2027", disponibilidade: "Vagas abertas", preco: 2790 }
      ],
      recomendacoes: [
        { nome: "Poço Encantado", tipo: "Poço", distancia: "42 km", descricao: "Água azul transparente iluminada pelo sol em uma caverna." },
        { nome: "Cachoeira da Fumaça", tipo: "Cachoeira", distancia: "18 km", descricao: "Segunda maior queda do Brasil, com trilha e mirante." },
        { nome: "Morro do Pai Inácio", tipo: "Mirante", distancia: "14 km", descricao: "Vista panorâmica da chapada, especialmente no pôr do sol." },
        { nome: "Vale do Pati", tipo: "Trekking", distancia: "30 km", descricao: "Travessia de vários dias entre vales, cachoeiras e comunidades." }
      ]
    },
    {
      chave: "jericoacoara",
      nome: "Jericoacoara",
      local: "Ceará",
      imagem: "imagens/jericoacoara.webp",
      legenda: "Jericoacoara com dunas e mar turquesa",
      descricao: "Dunas, lagoas e pôr do sol na vila de ruas de areia mais famosa do Brasil.",
      duracao: "5 dias e 4 noites",
      dias: 5,
      noites: 4,
      preco: 2450,
      estrelas: 4,
      avaliacao: 4.8,
      avaliacoes: 301,
      perfis: ["solo", "casal", "grupo"],
      tags: ["praia", "natureza", "bem-estar"],
      saidas: [
        { data: "25/11/2026", disponibilidade: "Vagas abertas", preco: 2450 },
        { data: "16/12/2026", disponibilidade: "Últimas vagas", preco: 2550 },
        { data: "20/01/2027", disponibilidade: "Vagas abertas", preco: 2450 }
      ],
      recomendacoes: [
        { nome: "Duna do Pôr do Sol", tipo: "Duna", distancia: "1 km", descricao: "Ponto tradicional para aplaudir o sol se pôr no mar." },
        { nome: "Lagoa do Paraíso", tipo: "Lagoa", distancia: "18 km", descricao: "Águas calmas com redes dentro da lagoa e quiosques." },
        { nome: "Pedra Furada", tipo: "Formação rochosa", distancia: "3 km", descricao: "Cartão-postal de Jeri, acessível por trilha na praia." },
        { nome: "Praia de Tatajuba", tipo: "Passeio de buggy", distancia: "32 km", descricao: "Dunas, lagoas e vila de pescadores no litoral oeste." }
      ]
    },
    {
      chave: "bonito",
      nome: "Bonito",
      local: "Mato Grosso do Sul",
      imagem: "imagens/bonito.jpeg",
      legenda: "Bonito com rios de água cristalina",
      descricao: "Flutuação em rios cristalinos, grutas e cachoeiras no paraíso do ecoturismo.",
      duracao: "5 dias e 4 noites",
      dias: 5,
      noites: 4,
      preco: 2680,
      estrelas: 5,
      avaliacao: 4.9,
      avaliacoes: 223,
      perfis: ["familia", "casal", "grupo"],
      tags: ["natureza", "fotografia", "bem-estar"],
      saidas: [
        { data: "26/11/2026", disponibilidade: "Vagas abertas", preco: 2680 },
        { data: "17/12/2026", disponibilidade: "Vagas abertas", preco: 2680 },
        { data: "21/01/2027", disponibilidade: "Últimas vagas", preco: 2780 }
      ],
      recomendacoes: [
        { nome: "Rio da Prata", tipo: "Flutuação", distancia: "56 km", descricao: "Flutuação entre peixes em água transparente e mata preservada." },
        { nome: "Gruta do Lago Azul", tipo: "Gruta", distancia: "20 km", descricao: "Lago subterrâneo de água azul com fósseis e formações rochosas." },
        { nome: "Buraco das Araras", tipo: "Cratera", distancia: "34 km", descricao: "Dolinas com araras vermelhas e mirantes para observação." },
        { nome: "Aquário Natural", tipo: "Flutuação", distancia: "12 km", descricao: "Nascente de água cristalina com trilha e flutuação guiada." }
      ]
    },
    {
      chave: "monteverde",
      nome: "Monte Verde",
      local: "Minas Gerais",
      imagem: "imagens/monteverde.png",
      legenda: "Monte Verde com montanhas e clima europeu",
      descricao: "Clima de montanha, gastronomia europeia e trilhas leves na Serra da Mantiqueira.",
      duracao: "4 dias e 3 noites",
      dias: 4,
      noites: 3,
      preco: 1890,
      estrelas: 4,
      avaliacao: 4.7,
      avaliacoes: 156,
      perfis: ["casal", "familia", "solo"],
      tags: ["montanha", "gastronomia", "bem-estar"],
      saidas: [
        { data: "27/11/2026", disponibilidade: "Vagas abertas", preco: 1890 },
        { data: "18/12/2026", disponibilidade: "Últimas vagas", preco: 1990 },
        { data: "22/01/2027", disponibilidade: "Vagas abertas", preco: 1890 }
      ],
      recomendacoes: [
        { nome: "Pedra Redonda", tipo: "Trilha", distancia: "4 km", descricao: "Trilha curta até um mirante com vista para o vale." },
        { nome: "Cachoeira dos Pretos", tipo: "Cachoeira", distancia: "16 km", descricao: "Queda d'água com poço para banho e trilha na mata." },
        { nome: "Avenida Monte Verde", tipo: "Centro gastronômico", distancia: "0 km", descricao: "Restaurantes, cafés e lojas de chocolate e malhas." },
        { nome: "Fazenda Adélia", tipo: "Turismo rural", distancia: "8 km", descricao: "Café colonial, ordenha e passeios com animais para crianças." }
      ]
    }
  ];

  const CONTA_DEMO = {
    id: "conta-demo-viajante",
    tipo: "viajante",
    nome: "Maria Beatriz Nogueira",
    email: EMAIL_DEMO,
    telefone: "(11) 98877-1234",
    cpf: "000.000.000-00",
    nascimento: "1992-04-18",
    senhaHash: hashSenha(SENHA_DEMO),
    perfilViajante: "Casal",
    interesses: ["Praia", "Montanha", "Gastronomia", "Bem-estar"],
    criadoEm: "2025-04-10",
    avatar: "MB",
    destinosVisitados: 12,
    rotasConcluidas: 8
  };

  const CONTA_ADMIN = {
    id: "conta-demo-admin",
    tipo: "admin",
    nome: "Marina Duarte Reis",
    empresa: "Empresa Parceira",
    documento: "12.345.678/0001-90",
    email: EMAIL_ADMIN,
    telefone: "(11) 4002-8922",
    senhaHash: hashSenha(SENHA_DEMO),
    perfilHospedagem: "Pousada",
    modeloPrecificacao: "Por diária",
    precoHospedagem: "R$ 420,00 por diária",
    dadosEstruturais: "20 suítes, café da manhã incluso, piscina e estacionamento.",
    plano: "Destaque",
    statusAprovacao: "Ativo",
    criadoEm: "2026-01-15",
    avatar: "EP"
  };

  const RESERVAS_DEMO = [
    {
      id: "BRM-482917",
      contaId: CONTA_DEMO.id,
      contaNome: CONTA_DEMO.nome,
      destinoChave: "mantiqueira",
      destinoNome: "Serra da Mantiqueira",
      data: "12/03/2026",
      duracao: "5 dias e 4 noites",
      pessoas: 2,
      perfil: "Casal",
      pagamento: "Cartão de crédito · 6x sem juros",
      total: 5118,
      status: "Confirmada",
      criadoEm: "2026-02-10T10:00:00.000Z"
    },
    {
      id: "BRM-464210",
      contaId: CONTA_DEMO.id,
      contaNome: CONTA_DEMO.nome,
      destinoChave: "noronha",
      destinoNome: "Fernando de Noronha",
      data: "10/11/2025",
      duracao: "7 dias e 6 noites",
      pessoas: 2,
      perfil: "Casal",
      pagamento: "Pix",
      total: 9958,
      status: "Concluída",
      criadoEm: "2025-10-01T10:00:00.000Z"
    },
    {
      id: "BRM-451044",
      contaId: CONTA_DEMO.id,
      contaNome: CONTA_DEMO.nome,
      destinoChave: "ilhademel",
      destinoNome: "Ilha do Mel",
      data: "22/09/2025",
      duracao: "4 dias e 3 noites",
      pessoas: 3,
      perfil: "Casal",
      pagamento: "Cartão de crédito · 3x sem juros",
      total: 6747,
      status: "Em andamento",
      criadoEm: "2025-08-20T10:00:00.000Z"
    },
    {
      id: "BRM-438722",
      contaId: CONTA_DEMO.id,
      contaNome: CONTA_DEMO.nome,
      destinoChave: "gramado",
      destinoNome: "Gramado & Canela",
      data: "18/06/2025",
      duracao: "5 dias e 4 noites",
      pessoas: 4,
      perfil: "Casal",
      pagamento: "Cartão de crédito · 6x sem juros",
      total: 8236,
      status: "Cancelada",
      criadoEm: "2025-05-12T10:00:00.000Z"
    }
  ];

  const MILHAS_DEMO = {
    contaId: CONTA_DEMO.id,
    saldo: 48420,
    meta: 60000,
    historico: [
      { descricao: "Reserva BRM-482917 · Serra da Mantiqueira", milhas: 512, data: "2026-02-10T10:00:00.000Z" },
      { descricao: "Reserva BRM-464210 · Fernando de Noronha", milhas: 996, data: "2025-10-01T10:00:00.000Z" },
      { descricao: "Reserva BRM-451044 · Ilha do Mel", milhas: 675, data: "2025-08-20T10:00:00.000Z" }
    ]
  };

  function semear() {
    const destinosAtuais = ler(CHAVES.destinos, null);
    if (!Array.isArray(destinosAtuais)) {
      salvar(CHAVES.destinos, DESTINOS);
    } else {
      let mudou = false;
      DESTINOS.forEach(function (destino) {
        const existente = destinosAtuais.find(function (item) { return item.chave === destino.chave; });
        if (!existente) {
          destinosAtuais.push(destino);
          mudou = true;
        } else {
          ["imagem", "legenda"].forEach(function (campo) {
            if (destino[campo] && existente[campo] !== destino[campo]) {
              existente[campo] = destino[campo];
              mudou = true;
            }
          });
        }
      });
      if (mudou) salvar(CHAVES.destinos, destinosAtuais);
    }

    const contas = ler(CHAVES.contas, null);
    if (!Array.isArray(contas)) {
      salvar(CHAVES.contas, [CONTA_DEMO, CONTA_ADMIN]);
    } else {
      let mudou = false;
      if (!contas.some(function (conta) { return conta.id === CONTA_DEMO.id; })) {
        contas.push(CONTA_DEMO);
        mudou = true;
      }
      if (!contas.some(function (conta) { return conta.id === CONTA_ADMIN.id; })) {
        contas.push(CONTA_ADMIN);
        mudou = true;
      }
      if (mudou) salvar(CHAVES.contas, contas);
    }

    const reservas = ler(CHAVES.reservas, null);
    if (!Array.isArray(reservas)) salvar(CHAVES.reservas, RESERVAS_DEMO);

    const milhas = ler(CHAVES.milhas, null);
    if (!Array.isArray(milhas)) {
      salvar(CHAVES.milhas, [MILHAS_DEMO]);
    } else if (!milhas.some(function (registro) { return registro.contaId === CONTA_DEMO.id; })) {
      milhas.push(MILHAS_DEMO);
      salvar(CHAVES.milhas, milhas);
    }

    if (ler(CHAVES.iniciado, null) === null) {
      salvar(CHAVES.iniciado, true);
    }
  }

  const BRMDB = {
    chaves: CHAVES,

    destinos: function () {
      return ler(CHAVES.destinos, []);
    },

    obterDestino: function (chave) {
      return this.destinos().find(function (destino) { return destino.chave === chave; }) || null;
    },

    agendaPorChave: function () {
      const agenda = {};
      this.destinos().forEach(function (destino) {
        agenda[destino.chave] = destino.saidas || [];
      });
      return agenda;
    },

    contas: function () {
      return ler(CHAVES.contas, []);
    },

    sessao: function () {
      return ler(CHAVES.sessao, null);
    },

    contaSessao: function () {
      const sessao = this.sessao();
      if (!sessao || !sessao.contaId) return null;
      return this.contas().find(function (conta) { return conta.id === sessao.contaId; }) || null;
    },

    contaAtual: function () {
      return this.contaSessao() ||
        this.contas().find(function (conta) { return conta.id === CONTA_DEMO.id; }) ||
        this.contas()[0] || null;
    },

    entrar: function (email, senha, tipo) {
      const conta = this.contas().find(function (item) {
        return normalizar(item.email) === normalizar(email) && (!tipo || item.tipo === tipo);
      });
      if (!conta) return { erro: "conta" };
      if (conta.senhaHash !== hashSenha(senha)) return { erro: "senha" };
      salvar(CHAVES.sessao, { contaId: conta.id, tipo: conta.tipo, quando: new Date().toISOString() });
      salvar(CHAVES.iniciado, true);
      return { conta: conta };
    },

    sair: function () {
      try {
        window.localStorage.removeItem(CHAVES.sessao);
        salvar(CHAVES.iniciado, true);
      } catch (erro) {
        return false;
      }
      return true;
    },

    garantirMilhas: function (contaId) {
      const registros = ler(CHAVES.milhas, []);
      if (!registros.some(function (registro) { return registro.contaId === contaId; })) {
        registros.push({ contaId: contaId, saldo: 0, meta: 10000, historico: [] });
        salvar(CHAVES.milhas, registros);
      }
    },

    salvarContaViajante: function (dados) {
      const nome = String(dados.nome || "").trim();
      const email = String(dados.email || "").trim();
      const editando = Boolean(dados.idEdicao);
      if (!nome) return { erro: "nome" };
      if (!emailValido(email)) return { erro: "email" };
      if (!editando && String(dados.senha || "").length < 8) return { erro: "senhaCurta" };
      if (dados.senha !== dados.confirmarSenha) return { erro: "confirmacao" };
      if (editando && String(dados.senha || "").length > 0 && String(dados.senha).length < 8) {
        return { erro: "senhaCurta" };
      }

      const contas = this.contas();
      const duplicada = contas.some(function (conta) {
        return conta.id !== dados.idEdicao && normalizar(conta.email) === normalizar(email);
      });
      if (duplicada) return { erro: "emailExiste" };

      if (editando) {
        const conta = contas.find(function (item) { return item.id === dados.idEdicao; });
        if (!conta) return { erro: "conta" };
        conta.nome = nome;
        conta.email = email;
        conta.telefone = String(dados.telefone || "").trim();
        conta.cpf = String(dados.cpf || "").trim();
        conta.nascimento = String(dados.nascimento || "");
        conta.perfilViajante = String(dados.perfilViajante || "Viajante");
        conta.interesses = Array.isArray(dados.interesses) ? dados.interesses : [];
        conta.avatar = iniciais(nome);
        if (String(dados.senha || "").length >= 8) conta.senhaHash = hashSenha(dados.senha);
        salvar(CHAVES.contas, contas);
        salvar(CHAVES.iniciado, true);
        return { conta: conta };
      }

      const conta = {
        id: idUnico("conta"),
        tipo: "viajante",
        nome: nome,
        email: email,
        telefone: String(dados.telefone || "").trim(),
        cpf: String(dados.cpf || "").trim(),
        nascimento: String(dados.nascimento || ""),
        senhaHash: hashSenha(dados.senha),
        perfilViajante: String(dados.perfilViajante || "Viajante"),
        interesses: Array.isArray(dados.interesses) ? dados.interesses : [],
        criadoEm: new Date().toISOString().slice(0, 10),
        avatar: iniciais(nome),
        destinosVisitados: 0,
        rotasConcluidas: 0
      };
      contas.push(conta);
      salvar(CHAVES.contas, contas);
      this.garantirMilhas(conta.id);
      salvar(CHAVES.sessao, { contaId: conta.id, tipo: "viajante", quando: new Date().toISOString() });
      salvar(CHAVES.iniciado, true);
      return { conta: conta };
    },

    salvarContaAdmin: function (dados) {
      const nome = String(dados.nome || "").trim();
      const email = String(dados.email || "").trim();
      const empresa = String(dados.empresa || "").trim();
      const editando = Boolean(dados.idEdicao);
      if (!nome) return { erro: "nome" };
      if (!empresa) return { erro: "empresa" };
      if (!emailValido(email)) return { erro: "email" };
      if (!editando && String(dados.senha || "").length < 8) return { erro: "senhaCurta" };
      if (dados.senha !== dados.confirmarSenha) return { erro: "confirmacao" };
      if (editando && String(dados.senha || "").length > 0 && String(dados.senha).length < 8) {
        return { erro: "senhaCurta" };
      }

      const contas = this.contas();
      const duplicada = contas.some(function (conta) {
        return conta.id !== dados.idEdicao && normalizar(conta.email) === normalizar(email);
      });
      if (duplicada) return { erro: "emailExiste" };

      if (editando) {
        const conta = contas.find(function (item) { return item.id === dados.idEdicao; });
        if (!conta) return { erro: "conta" };
        conta.nome = nome;
        conta.empresa = empresa;
        conta.documento = String(dados.documento || "").trim();
        conta.email = email;
        conta.telefone = String(dados.telefone || "").trim();
        conta.perfilHospedagem = String(dados.perfilHospedagem || "Hospedagem");
        conta.plano = String(dados.planoParceiro || conta.plano || "Essencial");
        conta.dadosEstruturais = String(dados.dadosEstruturais || "").trim();
        conta.modeloPrecificacao = String(dados.modeloPrecificacao || "");
        conta.precoHospedagem = String(dados.precoHospedagem || "").trim();
        conta.comprovanteEndereco = String(dados.comprovanteEndereco || "");
        conta.imagemLocal = String(dados.imagemLocal || "");
        conta.avatar = iniciais(empresa || nome);
        if (String(dados.senha || "").length >= 8) conta.senhaHash = hashSenha(dados.senha);
        salvar(CHAVES.contas, contas);
        salvar(CHAVES.iniciado, true);
        return { conta: conta };
      }

      const conta = {
        id: idUnico("conta"),
        tipo: "admin",
        nome: nome,
        empresa: empresa,
        documento: String(dados.documento || "").trim(),
        email: email,
        telefone: String(dados.telefone || "").trim(),
        senhaHash: hashSenha(dados.senha),
        perfilHospedagem: String(dados.perfilHospedagem || "Hospedagem"),
        plano: String(dados.planoParceiro || "Essencial"),
        dadosEstruturais: String(dados.dadosEstruturais || "").trim(),
        modeloPrecificacao: String(dados.modeloPrecificacao || ""),
        precoHospedagem: String(dados.precoHospedagem || "").trim(),
        comprovanteEndereco: String(dados.comprovanteEndereco || ""),
        imagemLocal: String(dados.imagemLocal || ""),
        statusAprovacao: "Ativo",
        criadoEm: new Date().toISOString().slice(0, 10),
        avatar: iniciais(empresa || nome)
      };
      contas.push(conta);
      salvar(CHAVES.contas, contas);
      salvar(CHAVES.sessao, { contaId: conta.id, tipo: "admin", quando: new Date().toISOString() });
      salvar(CHAVES.iniciado, true);
      return { conta: conta };
    },

    reservas: function () {
      return ler(CHAVES.reservas, []);
    },

    reservasDaConta: function (contaId) {
      return this.reservas().filter(function (reserva) { return reserva.contaId === contaId; });
    },

    obterReserva: function (id) {
      return this.reservas().find(function (reserva) { return reserva.id === id; }) || null;
    },

    criarReserva: function (dados) {
      const conta = this.contaAtual();
      const total = Number(dados.total || 0);
      const reserva = {
        id: "BRM-" + Math.floor(100000 + Math.random() * 899999),
        contaId: conta ? conta.id : "visitante",
        contaNome: String(dados.titular || (conta ? conta.nome : "Visitante")),
        destinoChave: String(dados.destinoChave || ""),
        destinoNome: String(dados.destinoNome || ""),
        data: String(dados.data || ""),
        duracao: String(dados.duracao || ""),
        pessoas: Number(dados.pessoas || 1),
        perfil: String(dados.perfil || conta.perfilViajante || "Viajante"),
        pagamento: String(dados.pagamento || "Pix"),
        total: total,
        status: String(dados.status || "Confirmada"),
        criadoEm: new Date().toISOString()
      };
      const reservas = this.reservas();
      reservas.push(reserva);
      salvar(CHAVES.reservas, reservas);
      if (conta && reserva.status !== "Aguardando Pix") {
        this.adicionarMilhas(conta.id, Math.max(1, Math.round(total / 10)), "Reserva " + reserva.id + " · " + reserva.destinoNome);
      }
      return reserva;
    },

    milhasDaConta: function (contaId) {
      const registros = ler(CHAVES.milhas, []);
      return registros.find(function (registro) { return registro.contaId === contaId; }) ||
        { contaId: contaId, saldo: 0, meta: 10000, historico: [] };
    },

    adicionarMilhas: function (contaId, quantidade, descricao) {
      const registros = ler(CHAVES.milhas, []);
      let registro = registros.find(function (item) { return item.contaId === contaId; });
      if (!registro) {
        registro = { contaId: contaId, saldo: 0, meta: 10000, historico: [] };
        registros.push(registro);
      }
      registro.saldo += Number(quantidade || 0);
      registro.historico.unshift({
        descricao: descricao,
        milhas: Number(quantidade || 0),
        data: new Date().toISOString()
      });
      salvar(CHAVES.milhas, registros);
      return registro;
    },

    definirUltimoDestino: function (chave) {
      if (!chave) return;
      salvar(CHAVES.ultimoDestino, String(chave));
    },

    destinoDaReserva: function () {
      const parametros = new URLSearchParams(window.location.search);
      const chave = parametros.get("destino") || ler(CHAVES.ultimoDestino, null);
      return this.obterDestino(chave) || this.destinos()[0] || null;
    },

    recomendacoesDaConta: function (conta) {
      const reservas = this.reservasDaConta(conta.id).slice().sort(function (a, b) {
        return String(b.criadoEm).localeCompare(String(a.criadoEm));
      });
      let destino = reservas.length ? this.obterDestino(reservas[0].destinoChave) : null;
      if (!destino) {
        const perfil = normalizar(conta.perfilViajante || "");
        destino = this.destinos().find(function (item) {
          return perfil && item.perfis.some(function (valor) { return normalizar(valor) === perfil; });
        }) || this.destinos()[0] || null;
      }
      return { destino: destino, lista: destino ? destino.recomendacoes || [] : [] };
    }
  };

  function preencher(seletor, texto) {
    const elemento = document.querySelector(seletor);
    if (elemento) elemento.textContent = texto;
  }

  function preencherHtml(seletor, html) {
    const elemento = document.querySelector(seletor);
    if (elemento) elemento.innerHTML = html;
  }

  function classeStatus(status) {
    const valor = normalizar(status);
    if (valor.indexOf("cancel") > -1) return "selo-status--cancelada";
    if (valor.indexOf("conclu") > -1) return "selo-status--concluida";
    if (valor.indexOf("andamento") > -1 || valor.indexOf("aguardando") > -1) return "selo-status--andamento";
    return "selo-status--confirmada";
  }

  function perfilPrincipal(destino) {
    return (destino.perfis && destino.perfis[0]) || "solo";
  }

  function rotuloPerfil(chave) {
    const rotulos = { solo: "Solo", casal: "Casal", familia: "Família", grupo: "Grupo" };
    return rotulos[chave] || "Viajante";
  }

  function renderizarMiniaturasDestino() {
    const galeria = document.querySelector(".galeria__miniaturas");
    if (!galeria) return;
    const destinos = BRMDB.destinos();
    const parametros = new URLSearchParams(window.location.search);
    const chaveInicial = parametros.get("destino") || ler(CHAVES.ultimoDestino, null);
    const ativa = BRMDB.obterDestino(chaveInicial) || destinos[0];
    if (!ativa) return;

    galeria.innerHTML = destinos.map(function (destino) {
      const selecionada = destino.chave === ativa.chave;
      return (
        '<button class="miniatura' + (selecionada ? " miniatura--ativa" : "") + '" type="button"' +
        ' aria-pressed="' + (selecionada ? "true" : "false") + '"' +
        ' data-chave="' + escapar(destino.chave) + '"' +
        ' data-imagem="' + escapar(destino.imagem) + '"' +
        ' data-legenda="' + escapar(destino.legenda) + '"' +
        ' data-pacote="' + escapar(destino.nome) + '"' +
        ' data-descricao="' + escapar(destino.descricao) + '"' +
        ' data-duracao="' + escapar(destino.duracao) + '"' +
        ' data-preco="' + destino.preco + '">' +
        '<img src="' + escapar(destino.imagem) + '" alt="' + escapar(destino.legenda || destino.nome) + '" width="1200" height="800">' +
        "</button>"
      );
    }).join("");
  }

  function cartaoExplorar(destino) {
    const perfil = perfilPrincipal(destino);
    return (
      '<article class="cartao"' +
      ' data-nome="' + escapar(destino.nome) + '"' +
      ' data-perfil="' + escapar((destino.perfis || []).join(" ")) + '"' +
      ' data-preco="' + destino.preco + '"' +
      ' data-estrelas="' + destino.estrelas + '"' +
       ' data-duracao="' + destino.dias + '"' +
       ' data-tags="' + escapar((destino.tags || []).join(" ")) + '"' +
       ' data-saidas="' + escapar(proximasSaidas(destino).map(function (saida) { return dataSaidaISO(saida.data); }).join(" ")) + '">' +
       '<div class="cartao__foto">' +
       '<img src="' + escapar(destino.imagem) + '" alt="' + escapar(destino.legenda || destino.nome) + '" width="1200" height="800">' +

      '<span class="cartao__perfil cartao__perfil--' + perfil + '">' + rotuloPerfil(perfil) + "</span>" +
      "</div>" +
      '<div class="cartao__corpo">' +
      '<span class="cartao__local">' + escapar(destino.local) + "</span>" +
      '<h3 class="cartao__nome">' + escapar(destino.nome) + "</h3>" +
      '<div class="cartao__info">' +
      "<span>" + destino.dias + " dias</span>" +
      '<span class="estrelas" aria-hidden="true">' + estrelasTexto(destino.estrelas) + "</span>" +
      "<span>" + formatarAvaliacao(destino.avaliacao) + " (" + destino.avaliacoes + ")</span>" +
      "</div>" +
      '<div class="cartao__preco"><strong>R$ ' + formatarNumero(destino.preco) + "</strong><span>/ pessoa</span></div>" +
      "</div>" +
      '<div class="cartao__acoes">' +
      '<a class="botao botao--claro botao--pequeno" href="destino.html?destino=' + encodeURIComponent(destino.chave) + '">Ver detalhes</a>' +
      "</div>" +
      "</article>"
    );
  }

  function renderizarExplorar() {
    const grade = document.querySelector("#gradeExplorar");
    if (!grade) return;
    grade.innerHTML = BRMDB.destinos().map(cartaoExplorar).join("");
  }

  function cartaoIndex(destino) {
    const perfil = perfilPrincipal(destino);
    return (
      '<article class="destino" data-categorias="' + escapar((destino.perfis || []).join(" ")) + '">' +
      '<div class="destino__foto">' +
      '<img src="' + escapar(destino.imagem) + '" alt="' + escapar(destino.legenda) + '" width="1200" height="800">' +
      '<span class="destino__tag">' + rotuloPerfil(perfil) + "</span>" +
      '<button class="destino__coracao" type="button" aria-pressed="false" aria-label="Salvar ' + escapar(destino.nome) + ' nos favoritos">♡</button>' +
      "</div>" +
      '<div class="destino__corpo">' +
      '<span class="destino__local">' + escapar(destino.local) + "</span>" +
      '<h3 class="destino__nome">' + escapar(destino.nome) + "</h3>" +
      '<p class="destino__resumo">' + escapar(destino.descricao) + "</p>" +
      '<div class="destino__avaliacao">' +
      '<span class="estrelas" aria-hidden="true">' + estrelasTexto(destino.estrelas) + "</span>" +
      "<span>" + formatarAvaliacao(destino.avaliacao) + " · " + destino.avaliacoes + " avaliações</span>" +
      "</div>" +
      '<div class="destino__preco">' +
      "<strong>R$ " + formatarNumero(destino.preco) + "</strong><span>/ pessoa</span><small>6 x sem juros</small>" +
      "</div>" +
      "</div>" +
      '<div class="destino__acoes">' +
      '<a class="botao botao--claro botao--pequeno" href="destino.html?destino=' + encodeURIComponent(destino.chave) + '">Ver detalhes</a>' +
      "</div>" +
      "</article>"
    );
  }

  function renderizarIndex() {
    const grade = document.querySelector("#gradeDestinos");
    if (!grade) return;
    grade.innerHTML = BRMDB.destinos().map(cartaoIndex).join("");
  }

  function renderizarCabecalho() {
    const conta = BRMDB.contaSessao();
    if (!conta) {
      document.querySelectorAll(".perfil-atalho").forEach(function (elemento) {
        elemento.classList.add("perfil-atalho--visitante");
        elemento.setAttribute("href", "entrar.html");
        elemento.setAttribute("aria-label", "Entrar na sua conta BRM Viagens");
        elemento.setAttribute("aria-haspopup", "false");
      });
      document.querySelectorAll(".perfil-atalho__avatar").forEach(function (elemento) {
        elemento.textContent = "BR";
      });
      document.querySelectorAll(".perfil-atalho__info strong").forEach(function (elemento) {
        elemento.textContent = "Entrar";
      });
      document.querySelectorAll(".perfil-atalho__info small").forEach(function (elemento) {
        elemento.textContent = "Acessar minha conta";
      });
      return;
    }
    const nomeExibicao = conta.tipo === "admin" ? (conta.empresa || conta.nome) : conta.nome;
    document.querySelectorAll(".perfil-atalho__avatar").forEach(function (elemento) {
      elemento.textContent = conta.avatar || iniciais(nomeExibicao);
    });
    document.querySelectorAll(".perfil-atalho__info strong").forEach(function (elemento) {
      elemento.textContent = nomeExibicao;
    });
    document.querySelectorAll(".conta__cabecalho strong").forEach(function (elemento) {
      elemento.textContent = nomeExibicao;
    });
    document.querySelectorAll(".conta__cabecalho span").forEach(function (elemento) {
      elemento.textContent = (conta.tipo === "admin" ? "Administrador BRM desde " : "Viajante BRM desde ") + mesAno(conta.criadoEm);
    });
  }

  function renderizarPerfil() {
    const painel = document.querySelector("#painelPerfil");
    if (!painel) return;
    const conta = BRMDB.contaAtual();
    if (!conta) return;

    preencher("#perfilNome", "Olá, " + primeiroNome(conta.nome));
    preencher("#perfilAvatar", conta.avatar || iniciais(conta.nome));
    preencher("#perfilMembro", "Membro desde " + mesAno(conta.criadoEm) + " — " + (conta.tipo === "admin" ? "administrador BRM" : "viajante BRM"));
    preencherHtml("#perfilNivel", "Nível do perfil de viajante: <strong>" + escapar(conta.perfilViajante || "Viajante") + "</strong>");

    const reservas = BRMDB.reservasDaConta(conta.id);
    const milhas = BRMDB.milhasDaConta(conta.id);
    const milhasExibicao = (window.BRM_DEMO && typeof window.BRM_DEMO.milhasConta === "function")
      ? window.BRM_DEMO.milhasConta(conta.id, milhas.saldo)
      : {
          saldo: Number(milhas.saldo || 0),
          meta: Number(milhas.meta || 10000),
          usadas: 0,
          totalAcumulado: Number(milhas.saldo || 0),
          aExpirar: 0,
          dataExpiracao: "",
          historico: milhas.historico || []
        };
    const destinosUnicos = new Set(reservas.filter(function (reserva) {
      return normalizar(reserva.status).indexOf("cancel") < 0;
    }).map(function (reserva) { return reserva.destinoChave; }));
    const destinosVisitados = Math.max(Number(conta.destinosVisitados || 0), destinosUnicos.size);
    const rotasConcluidas = Math.max(Number(conta.rotasConcluidas || 0), reservas.filter(function (reserva) {
      return normalizar(reserva.status).indexOf("conclu") > -1;
    }).length);
    const status = nivelPorMilhas(milhasExibicao.saldo);

    preencherHtml("#estatisticasPerfil",
      '<article class="estatistica"><span class="estatistica__icone estatistica__icone--1" aria-hidden="true">✈️</span><strong>' + destinosVisitados + '</strong><span>Destinos visitados</span></article>' +
      '<article class="estatistica"><span class="estatistica__icone estatistica__icone--2" aria-hidden="true">⭐</span><strong>' + formatarNumero(milhasExibicao.totalAcumulado) + '</strong><span>Milhas acumuladas</span></article>' +
      '<article class="estatistica"><span class="estatistica__icone estatistica__icone--3" aria-hidden="true">🗺️</span><strong>' + rotasConcluidas + '</strong><span>Rotas concluídas</span></article>' +
      '<article class="estatistica"><span class="estatistica__icone estatistica__icone--4" aria-hidden="true">🏆</span><strong>' + status + '</strong><span>Status BRM</span></article>'
    );

    const meta = Number(milhasExibicao.meta || 10000);
    const saldoAtual = Number(milhasExibicao.saldo || 0);
    const percentual = Math.max(0, Math.min(100, Math.round((saldoAtual / meta) * 100)));
    const faltam = Math.max(0, meta - saldoAtual);
    preencher("#milhasRotulo", percentual >= 100 ? "Meta atingida — próximo nível liberado" : "Progresso para " + formatarNumero(meta) + " milhas");
    preencher("#milhasPercentual", percentual + "%");
    preencher("#milhasSaldo", formatarNumero(saldoAtual) + " milhas");
    preencher("#milhasTotal", formatarNumero(milhasExibicao.totalAcumulado) + " milhas");
    preencher("#milhasUsadas", formatarNumero(milhasExibicao.usadas) + " milhas");
    preencher("#milhasExpirar", Number(milhasExibicao.aExpirar) > 0
      ? formatarNumero(milhasExibicao.aExpirar) + " milhas (até " + formatarDataISO(milhasExibicao.dataExpiracao) + ")"
      : "Nenhuma milha a expirar");
    preencher("#milhasMeta", formatarNumero(meta) + " milhas");
    const barra = document.querySelector("#milhasBarra");
    if (barra) barra.style.width = percentual + "%";
    preencher("#milhasFaltam", percentual >= 100 ? "Você já está no nível " + status + "." : "Faltam " + formatarNumero(faltam) + " milhas para o próximo nível.");

    const historico = (milhasExibicao.historico || []).slice(0, 8);
    preencherHtml("#milhasHistorico", historico.length
      ? historico.map(function (item, indice) {
          const valor = Number(item.milhas || 0);
          const positivo = valor >= 0;
          return '<article class="acao acao--' + ((indice % 4) + 1) + '"><span class="acao__numero">' + (indice + 1) + '</span><div><p class="acao__titulo">' + (positivo ? "+" : "-") + formatarNumero(Math.abs(valor)) + ' milhas</p><p class="acao__texto">' + escapar(item.descricao) + " · " + formatarDataISO(String(item.data || "").slice(0, 10)) + '</p></div></article>';
        }).join("")
      : '<p class="secao__descricao" style="margin:0;">Faça uma reserva para começar a acumular milhas.</p>'
    );

    const linhas = reservas.slice().sort(function (a, b) {
      return String(b.criadoEm).localeCompare(String(a.criadoEm));
    }).map(function (reserva) {
      return (
        "<tr>" +
        "<td>" + escapar(reserva.id) + "</td>" +
        "<td>" + escapar(reserva.destinoNome) + " · " + escapar(reserva.duracao) + "</td>" +
        "<td>" + escapar(reserva.data) + "</td>" +
        "<td>" + reserva.pessoas + "</td>" +
        '<td><span class="selo-status ' + classeStatus(reserva.status) + '">' + escapar(reserva.status) + "</span></td>" +
        '<td><button class="link-pdf" type="button" data-pdf="roteiro" data-id="' + escapar(reserva.id) + '">Abrir roteiro</button></td>' +
        '<td><button class="link-pdf" type="button" data-pdf="voucher" data-id="' + escapar(reserva.id) + '">Baixar voucher</button></td>' +
        "</tr>"
      );
    }).join("");

    preencherHtml("#tabelaReservasPerfil", linhas || '<tr><td colspan="7">Nenhuma reserva encontrada. Escolha um destino para começar.</td></tr>');

    const areaLinhas = conta.tipo === "admin"
      ? [
          ["Nome do administrador", conta.nome],
          ["Empresa", conta.empresa],
          ["CPF / CNPJ", conta.documento],
          ["E-mail", conta.email],
          ["Telefone", conta.telefone],
          ["Plano de parceria", conta.plano || "Essencial"],
          ["Perfil de hospedagem", conta.perfilHospedagem],
          ["Modelo de precificação", conta.modeloPrecificacao],
          ["Preço da hospedagem", conta.precoHospedagem],
          ["Membro desde", formatarDataISO(conta.criadoEm)]
        ]
      : [
          ["Nome completo", conta.nome],
          ["CPF", conta.cpf],
          ["Data de nascimento", formatarDataISO(conta.nascimento)],
          ["E-mail", conta.email],
          ["Telefone / WhatsApp", conta.telefone],
          ["Perfil de viajante", conta.perfilViajante],
          ["Interesses", (conta.interesses || []).join(", ") || "Não informado"],
          ["Tipo de conta", "Viajante"],
          ["Membro desde", formatarDataISO(conta.criadoEm)]
        ];

    preencherHtml("#areaContaConteudo", areaLinhas.map(function (linha) {
      return '<div class="quadro-linha"><span class="quadro-linha__rotulo">' + escapar(linha[0]) + '</span><span class="quadro-linha__valor">' + escapar(linha[1] || "—") + "</span></div>";
    }).join(""));

    const recomendacoes = BRMDB.recomendacoesDaConta(conta);
    if (!recomendacoes.destino) {
      preencherHtml("#recomendacoesPerfil", '<p class="secao__descricao" style="margin:0;">Complete seu perfil para receber recomendações personalizadas.</p>');
    }
    if (recomendacoes.destino) {
      preencherHtml("#recomendacoesPerfil",
        '<p class="secao__descricao" style="margin: 0 0 16px;">Baseado no seu roteiro <strong>' + escapar(recomendacoes.destino.nome) + "</strong> (" + escapar(recomendacoes.destino.local) + ").</p>" +
        '<div class="lista-acoes">' +
        recomendacoes.lista.map(function (item, indice) {
          return '<article class="acao acao--' + ((indice % 4) + 1) + '"><span class="acao__numero">' + (indice + 1) + '</span><div><p class="acao__titulo">' + escapar(item.nome) + " · " + escapar(item.tipo) + '</p><p class="acao__texto">' + escapar(item.descricao) + " <strong>" + escapar(item.distancia) + "</strong></p></div></article>";
        }).join("") +
        "</div>" +
        '<a class="botao botao--claro botao--pequeno" style="margin-top: 16px;" href="destino.html?destino=' + encodeURIComponent(recomendacoes.destino.chave) + '">Ver roteiro completo</a>'
      );
    }
  }

  function renderizarAdmin() {
    const painel = document.querySelector("#painelAdmin");
    if (!painel) return;
    const contaSessao = BRMDB.contaSessao();
    const conta = contaSessao && contaSessao.tipo === "admin"
      ? contaSessao
      : BRMDB.contas().find(function (item) { return item.id === CONTA_ADMIN.id; }) || contaSessao;

    if (conta) {
      preencher("#adminSaudacao", "Bem-vindo, " + primeiroNome(conta.nome) + " 🎉");
      preencherHtml("#adminDescricao", "Este é o painel da empresa <strong>" + escapar(conta.empresa || "Empresa Parceira") + "</strong>. Acompanhe reservas, contas cadastradas e o desenvolvimento do local.");
    }

    const reservas = BRMDB.reservas();
    const contas = BRMDB.contas();
    const faturamento = reservas.filter(function (reserva) {
      return normalizar(reserva.status).indexOf("cancel") < 0;
    }).reduce(function (total, reserva) { return total + Number(reserva.total || 0); }, 0);

    preencherHtml("#resumoAdmin",
      '<article class="cartao-resumo"><strong>' + formatarNumero(reservas.length) + '</strong><span>Reservas no banco</span></article>' +
      '<article class="cartao-resumo"><strong>' + formatarNumero(contas.length) + '</strong><span>Contas cadastradas</span></article>' +
      '<article class="cartao-resumo"><strong>' + formatarNumero(BRMDB.destinos().length) + '</strong><span>Destinos no banco</span></article>' +
      '<article class="cartao-resumo"><strong>' + formatarMoeda(faturamento) + '</strong><span>Valor confirmado</span></article>'
    );

    const demoViajantes = (window.BRM_DEMO && typeof window.BRM_DEMO.viajantes === "function")
      ? window.BRM_DEMO.viajantes()
      : null;
    if (demoViajantes) {
      preencherHtml("#resumoViajantesAdmin",
        '<article class="cartao-resumo"><strong>' + formatarNumero(demoViajantes.total) + '</strong><span>Total de viajantes</span></article>' +
        '<article class="cartao-resumo"><strong>' + formatarNumero(demoViajantes.porTipo.Solo) + '</strong><span>Solo</span></article>' +
        '<article class="cartao-resumo"><strong>' + formatarNumero(demoViajantes.porTipo["Família"]) + '</strong><span>Família</span></article>' +
        '<article class="cartao-resumo"><strong>' + formatarNumero(demoViajantes.porTipo.Casal) + '</strong><span>Casal</span></article>' +
        '<article class="cartao-resumo"><strong>' + formatarNumero(demoViajantes.porTipo.Grupo) + '</strong><span>Grupo</span></article>' +
        '<article class="cartao-resumo"><strong>' + formatarNumero(demoViajantes.novosMes) + '</strong><span>Novos neste mês</span></article>'
      );

      const linhasViajantes = (demoViajantes.lista || []).map(function (viajante) {
        const tipoNormalizado = normalizar(viajante.tipo);
        const classe = tipoNormalizado.indexOf("fam") > -1 ? "familia"
          : tipoNormalizado.indexOf("grupo") > -1 ? "grupo"
            : tipoNormalizado.indexOf("casal") > -1 ? "casal"
              : "solo";
        return (
          "<tr>" +
          "<td>" + escapar(viajante.nome) + "</td>" +
          '<td><span class="badge-categoria badge-categoria--' + classe + '">' + escapar(viajante.tipo) + "</span></td>" +
          "<td>" + formatarDataISO(viajante.cadastro) + "</td>" +
          "<td>" + formatarNumero(viajante.milhas) + "</td>" +
          "</tr>"
        );
      }).join("");
      preencherHtml("#tabelaViajantesAdmin", linhasViajantes || '<tr><td colspan="4">Nenhum viajante cadastrado ainda.</td></tr>');
    }

    const linhas = reservas.slice().sort(function (a, b) {
      return String(b.criadoEm).localeCompare(String(a.criadoEm));
    }).map(function (reserva) {
      const dono = contas.find(function (item) { return item.id === reserva.contaId; });
      return (
        "<tr>" +
        "<td>" + escapar(reserva.contaNome || (dono && dono.nome) || "Viajante") + "</td>" +
        "<td>" + escapar(reserva.destinoNome) + "</td>" +
        "<td>" + escapar(reserva.data) + "</td>" +
        "<td>" + reserva.pessoas + "</td>" +
        '<td><span class="selo-status ' + classeStatus(reserva.status) + '">' + escapar(reserva.status) + "</span></td>" +
        "</tr>"
      );
    }).join("");
    preencherHtml("#tabelaHospedesAdmin", linhas || '<tr><td colspan="5">Nenhuma reserva no banco ainda.</td></tr>');

    if (conta) {
      const comissoesPlano = { Essencial: "8%", Destaque: "10%", Premium: "12%" };
      const planoConta = conta.plano || "Essencial";
      const planoTexto = planoConta + " · " + (comissoesPlano[planoConta] || "8%") + " de comissão";
      preencherHtml("#contaAdminConteudo",
        '<div class="quadro-linha"><span class="quadro-linha__rotulo">Administrador</span><span class="quadro-linha__valor">' + escapar(conta.nome) + "</span></div>" +
        '<div class="quadro-linha"><span class="quadro-linha__rotulo">Empresa</span><span class="quadro-linha__valor">' + escapar(conta.empresa || "—") + "</span></div>" +
        '<div class="quadro-linha"><span class="quadro-linha__rotulo">CPF / CNPJ</span><span class="quadro-linha__valor">' + escapar(conta.documento || "—") + "</span></div>" +
        '<div class="quadro-linha"><span class="quadro-linha__rotulo">E-mail</span><span class="quadro-linha__valor">' + escapar(conta.email) + "</span></div>" +
        '<div class="quadro-linha"><span class="quadro-linha__rotulo">Telefone</span><span class="quadro-linha__valor">' + escapar(conta.telefone || "—") + "</span></div>" +
        '<div class="quadro-linha"><span class="quadro-linha__rotulo">Plano de parceria</span><span class="quadro-linha__valor">' + escapar(planoTexto) + "</span></div>" +
        '<div class="quadro-linha"><span class="quadro-linha__rotulo">Perfil de hospedagem</span><span class="quadro-linha__valor">' + escapar(conta.perfilHospedagem || "—") + "</span></div>" +
        '<div class="quadro-linha"><span class="quadro-linha__rotulo">Precificação</span><span class="quadro-linha__valor">' + escapar(conta.modeloPrecificacao || "—") + " · " + escapar(conta.precoHospedagem || "—") + "</span></div>"
      );
    }
  }

  function configurarLogin() {
    const formulario = document.querySelector("#formularioLogin");
    if (!formulario) return;
    const parametros = new URLSearchParams(window.location.search);
    const tipoSolicitado = parametros.get("tipo");
    const campoTipo = formulario.querySelector("#loginTipo");
    if (campoTipo && (tipoSolicitado === "viajante" || tipoSolicitado === "admin")) {
      campoTipo.value = tipoSolicitado;
    }
    formulario.addEventListener("submit", function (evento) {
      evento.preventDefault();
      const dados = new FormData(formulario);
      const resultado = BRMDB.entrar(
        String(dados.get("email") || "").trim(),
        String(dados.get("senha") || ""),
        String(dados.get("tipo") || "viajante")
      );
      if (resultado.erro) {
        avisar("E-mail ou senha inválidos para este tipo de conta.");
        return;
      }
      avisar("Bem-vindo de volta, " + primeiroNome(resultado.conta.nome) + "!");
      const voltar = parametros.get("voltar") || "";
      const destinosPermitidos = ["perfil.html", "painel-admin.html", "reserva.html", "index.html", "explorar.html", "destino.html"];
      const destino = destinosPermitidos.indexOf(voltar) > -1 ? voltar : (resultado.conta.tipo === "admin" ? "painel-admin.html" : "perfil.html");
      window.setTimeout(function () {
        window.location.href = destino;
      }, 650);
    });
  }

  function configurarSair() {
    document.querySelectorAll(".conta__item--sair").forEach(function (link) {
      link.addEventListener("click", function (evento) {
        evento.preventDefault();
        BRMDB.sair();
        window.location.href = "entrar.html";
      });
    });
  }

  function protegerRotas() {
    const arquivo = window.location.pathname.split("/").pop();
    const regras = { "perfil.html": "viajante", "painel-admin.html": "admin" };
    const esperado = regras[arquivo];
    if (!esperado) return true;
    const sessao = BRMDB.sessao();
    if (sessao && sessao.tipo === esperado) return true;
    window.location.replace("entrar.html?voltar=" + encodeURIComponent(arquivo) + "&tipo=" + esperado);
    return false;
  }

  function iniciar() {
    semear();
    if (!protegerRotas()) return;
    renderizarMiniaturasDestino();
    renderizarExplorar();
    renderizarIndex();
    renderizarCabecalho();
    renderizarPerfil();
    renderizarAdmin();
    configurarLogin();
    configurarSair();
  }

  window.BRMDB = BRMDB;
  window.BRMDB_UTIL = {
    formatarMoeda: formatarMoeda,
    formatarDataLonga: formatarDataLonga,
    formatarNumero: formatarNumero,
    estrelasTexto: estrelasTexto,
    classeStatus: classeStatus,
    proximasSaidas: proximasSaidas,
    dataSaidaISO: dataSaidaISO
  };

  iniciar();
})();
