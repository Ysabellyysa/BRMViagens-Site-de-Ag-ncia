# BRM Viagens — protótipo de site de agência de viagens

Projeto acadêmico de desenvolvimento web para a agência fictícia **BRM Viagens**, construído apenas com **HTML5, CSS3 e JavaScript puro**, sem frameworks e sem backend. O objetivo é demonstrar navegação, filtros, cadastro em etapas, área do viajante, painel do administrador e fluxo de reserva.

## Estado atual

O protótipo funciona localmente e não depende de build. Dados de conta, reservas e milhas são armazenados no `localStorage` do navegador por meio de `js/banco.js`. Não há servidor, API, cobrança real nem envio de e-mail.

Antes de publicar, leia:

- `RELATORIO.md` — auditoria completa e correções aplicadas.
- `PENDENCIAS_EXTERNAS.md` — imagens, dados, serviços e aprovações que dependem do usuário.

## Como executar

Basta abrir `index.html` no navegador. Recomenda-se servir a pasta com um servidor local para manter os caminhos relativos consistentes:

```powershell
python -m http.server 8000
```

Depois acesse `http://localhost:8000`.

## Estrutura

```text
BRM Viagens/
├── index.html            # Início, busca rápida e destinos
├── explorar.html         # Filtros combinados e outros destinos
├── destino.html          # Detalhes, galeria e datas de saída
├── reserva.html          # Titular, pagamento, resumo e confirmação
├── entrar.html           # Login de viajante ou administrador
├── perfil.html           # Área do viajante
├── criar-perfil.html     # Cadastro de viajante em 5 etapas
├── admin.html            # Apresentação do perfil administrador
├── criar-admin.html      # Cadastro de administrador em 5 etapas
├── painel-admin.html     # Painel do administrador
├── css/
│   └── estilo.css        # Estilos e responsividade
├── js/
│   ├── banco.js          # Persistência local, sessão, renderização e regras de negócio
│   └── script.js         # Interatividade das páginas
├── imagens/              # Logos, favicons e fotos
├── manifest.webmanifest  # Manifesto PWA
├── sw.js                 # Service worker (cache offline)
├── PENDENCIAS_EXTERNAS.md
├── RELATORIO.md
└── README.md
```

## Funcionalidades implementadas

- Navegação real entre as páginas, sem links vazios.
- Grade de destinos preenchida dinamicamente a partir de `BRMDB.destinos()`.
- Busca por texto, perfil, pessoas, preço, duração, tags e período.
- Saídas futuras geradas automaticamente a partir da data atual.
- Seleção de saída com clique/teclado e atualização do resumo de reserva.
- Reserva com cálculo de total por quantidade de pessoas, máscaras e validação condicional do cartão.
- Status “Aguardando Pix” sem crédito de milhas; cartão credita milhas ao confirmar.
- Confirmação com número de pedido, bilhetes por pessoa e PDFs de roteiro, mala e voucher.
- Login, logout e controle de acesso por tipo de conta.
- Cadastro e edição de viajante/administrador em 5 etapas, com prefill por `?editar=minha-conta`.
- Área do viajante com reservas locais e painel administrativo com indicadores derivados das reservas.
- Acessibilidade: rótulos, `aria-*`, foco visível, contraste ajustado e tabelas com rolagem.
- PWA: manifesto e service worker (`sw.js`) com cache offline; registro automático em todas as páginas.
- Layout responsivo com pontos de quebra em 1024px, 720px, 560px e 400px (desktop, tablet e celular).

## Dados de demonstração

O protótipo cria destinos de exemplo no primeiro acesso. Contas de demonstração antigas foram mantidas apenas para testes locais:

- Viajante: `maria@brmviagens.com` / `12345678`
- Administrador: `admin@brmviagens.com` / `12345678`

Essas credenciais devem ser removidas antes de qualquer publicação.

## Verificação rápida

```powershell
node --check js/banco.js
node --check js/script.js
```

Não há suíte de testes automatizada. A validação atual é manual e por inspeção de código.

## Limitações

- `localStorage` é específico de cada navegador e não é seguro para produção.
- Hash de senha e sessão são apenas simulações didáticas.
- Pix e cartão não realizam cobrança real.
- PDFs são gerados localmente em texto simples.
- Fotos dos 18 destinos já estão presentes em `imagens/` (lista e formatos em `PENDENCIAS_EXTERNAS.md`); falta apenas a aprovação dos dados e a substituição por versões em alta definitivas.
- E-mail, storage de upload e métricas reais dependem de integrações externas.


