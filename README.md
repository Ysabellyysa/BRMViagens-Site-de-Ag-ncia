# ✈️ BRM Viagens

> Protótipo de site para uma agência de viagens fictícia, feito como projeto acadêmico de desenvolvimento web com **HTML5, CSS3 e JavaScript puro**: sem frameworks, sem build e sem backend.

O site simula o caminho completo de um viajante (descobrir um destino, filtrar, ver detalhes, reservar e acompanhar a reserva no perfil) e de uma empresa parceira (se inscrever, entrar e acompanhar o painel do administrador).

![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)
![PWA](https://img.shields.io/badge/PWA-offline-5A0FC8)
![Status](https://img.shields.io/badge/status-protótipo%20acadêmico-orange)

---

## 📑 Sumário

- [Funcionalidades](#-funcionalidades)
- [Páginas](#-páginas)
- [Como executar](#-como-executar)
- [Publicar no GitHub Pages](#-publicar-no-github-pages)
- [Contas de demonstração](#-contas-de-demonstração)
- [Estrutura do projeto](#-estrutura-do-projeto)
- [Como os dados funcionam](#-como-os-dados-funcionam)
- [Acessibilidade e responsividade](#-acessibilidade-e-responsividade)
- [Limitações](#-limitações)
- [Próximos passos](#-próximos-passos)
- [Autoria](#-autoria)

---

## ✨ Funcionalidades

**Para o viajante**
- Busca rápida na página inicial por destino, perfil de viajante e número de pessoas.
- Filtros rápidos por perfil: **Solo, Casal, Família e Grupo**.
- Página Explorar com filtros combinados: destino, datas (ou datas flexíveis), perfil, faixa de preço, estrelas, duração e tags de interesse.
- Galeria de destinos com resumo que muda na hora: descrição, duração, tarifa, total, parcelas e próximas saídas (geradas a partir da data atual).
- Reserva com cálculo do total por quantidade de pessoas, taxa de proteção, máscaras de campos e pagamento por **cartão** ou **Pix**.
- Confirmação com número de pedido, bilhetes por viajante e PDFs simples de roteiro, lista de mala e voucher.
- Área do viajante com reservas, milhas BRM, dados da conta e benefícios.
- Cadastro em 5 etapas com resumo lateral e revisão final; edição do cadastro via `?editar=minha-conta`.

**Para a empresa parceira (administrador)**
- Página de apresentação com benefícios, etapas e planos de comissão (8%, 10% e 12%).
- Inscrição em 5 etapas: dados básicos, contato, senha, dados da hospedagem (tipo, estrutura, precificação, preço, comprovante e foto) e revisão.
- Painel com visão geral, viajantes cadastrados, hóspedes por perfil, benefícios, certificado de mérito e avaliações.

**Geral**
- Login e logout com controle de acesso por tipo de conta (viajante ou administrador).
- PWA: manifesto e *service worker* com cache para uso offline.

---

## 🗺️ Páginas

| Página | Arquivo | O que faz |
|---|---|---|
| Início | `index.html` | Busca rápida, filtros por perfil, destinos e pilares da agência |
| Explorar | `explorar.html` | Filtros avançados e lista de destinos |
| Destinos | `destino.html` | Galeria, detalhes, preços e próximas saídas |
| Reservar | `reserva.html` | Dados do titular, pagamento, resumo e confirmação |
| Entrar | `entrar.html` | Login de viajante ou administrador |
| Meu perfil | `perfil.html` | Reservas, milhas, dados da conta e benefícios |
| Criar perfil | `criar-perfil.html` | Cadastro do viajante em 5 etapas |
| Perfil Admin | `admin.html` | Apresentação da área do parceiro e planos |
| Criar perfil Admin | `criar-admin.html` | Inscrição da empresa em 5 etapas |
| Painel do admin | `painel-admin.html` | Indicadores, hóspedes, benefícios e avaliações |

---

## 🚀 Como executar

Não é preciso instalar nada. Clone o repositório:

```bash
git clone https://github.com/SEU-USUARIO/brm-viagens.git
cd brm-viagens
```

Abrir o `index.html` direto no navegador funciona, mas o *service worker* só é registrado quando o site é servido por HTTP. Por isso, prefira um servidor local:

```bash
# Python 3
python -m http.server 8000

# ou Node.js
npx serve .
```

Depois acesse <http://localhost:8000>.

### Verificar a sintaxe do JavaScript

```bash
node --check js/banco.js
node --check js/script.js
node --check js/dados-demo.js
```

---

## 🌐 Publicar no GitHub Pages

1. Envie o projeto para um repositório no GitHub.
2. Em **Settings → Pages**, escolha a branch `main` e a pasta `/ (root)`.
3. O site fica disponível em `https://SEU-USUARIO.github.io/brm-viagens/`.

Como todos os caminhos são relativos, nada precisa ser alterado. Antes de publicar, leia a seção [Limitações](#-limitações).

> ⚠️ O GitHub Pages diferencia maiúsculas de minúsculas. O nome de cada imagem precisa ser **exatamente** igual ao usado no código (por exemplo `Noronha.jpeg` e `Gramado.jpeg` com inicial maiúscula). No Windows o site funciona mesmo com diferenças, mas online a imagem não aparece.

---

## 🔑 Contas de demonstração

| Tipo | E-mail | Senha |
|---|---|---|
| Viajante | `maria@brmviagens.com` | `12345678` |
| Administrador | `admin@brmviagens.com` | `12345678` |

As contas são criadas automaticamente no primeiro acesso e servem só para testes locais. Também é possível criar contas novas pelas páginas de cadastro.

---

## 📁 Estrutura do projeto

```text
brm-viagens/
├── index.html              # Início
├── explorar.html           # Filtros e lista de destinos
├── destino.html            # Galeria, detalhes e saídas
├── reserva.html            # Reserva, pagamento e confirmação
├── entrar.html             # Login
├── perfil.html             # Área do viajante
├── criar-perfil.html       # Cadastro do viajante (5 etapas)
├── admin.html              # Apresentação da área do parceiro
├── criar-admin.html        # Inscrição do administrador (5 etapas)
├── painel-admin.html       # Painel do administrador
├── css/
│   └── estilo.css          # Estilos e responsividade
├── js/
│   ├── banco.js            # "Banco de dados" local, sessão e regras de negócio
│   ├── script.js           # Interatividade das páginas e registro do service worker
│   └── dados-demo.js       # Dados de exemplo para o perfil e o painel admin
├── imagens/                # Logo, ícones do PWA e fotos dos destinos
├── manifest.webmanifest    # Manifesto do PWA
├── sw.js                   # Service worker (cache offline)
├── RELATORIO.md            # Auditoria e correções aplicadas
├── PENDENCIAS_EXTERNAS.md  # O que depende de dados, imagens ou serviços externos
└── README.md
```

---

## 💾 Como os dados funcionam

Não existe servidor. O arquivo `js/banco.js` simula um banco de dados usando o `localStorage` do navegador:

- **Destinos**: criados no primeiro acesso e lidos por `BRMDB.destinos()` para montar as grades.
- **Contas**: viajantes e administradores, com senha protegida por um hash apenas didático.
- **Sessão**: guarda quem está logado e o tipo de conta.
- **Reservas e milhas**: reservas pagas no cartão creditam milhas na hora; no Pix ficam como “Aguardando Pix”, sem milhas.

Para começar do zero, apague os dados do site no navegador (DevTools → *Application* → *Local Storage*).

O *service worker* (`sw.js`) busca primeiro na rede e usa o cache quando não há conexão. Ao alterar arquivos do site, aumente o número em `VERSAO_CACHE` para forçar a atualização do cache.

---

## ♿ Acessibilidade e responsividade

- Link “Ir para o conteúdo principal”, rótulos em todos os campos e atributos `aria-*` em menus, abas e listas.
- Foco visível e contraste ajustado.
- Tabelas com rolagem horizontal em telas pequenas.
- Pontos de quebra em **1024px, 720px, 560px e 400px** (desktop, tablet e celular).

---

## ⚠️ Limitações

Este é um protótipo acadêmico e **não deve ser usado em produção**:

- O `localStorage` fica só no navegador de quem usa e não é seguro para guardar dados pessoais ou senhas.
- Hash de senha e sessão são simulações.
- Pix e cartão **não fazem cobrança real**. Não digite dados de cartão verdadeiros.
- Nenhum e-mail é enviado e os arquivos enviados no cadastro (comprovante e foto) não são armazenados em servidor.
- Os PDFs são gerados localmente, em texto simples.
- Números como visualizações, ocupação e avaliações no painel admin são, em parte, dados de demonstração.
- Os canais de redes sociais e atendimento ainda estão “a configurar”.
- As contas de demonstração e as credenciais exibidas na tela de login devem ser removidas antes de uma publicação real.

---

## 🧭 Próximos passos

- [ ] Backend com API e banco de dados real.
- [ ] Autenticação segura (hash de senha no servidor e sessão com token).
- [ ] Integração com um provedor de pagamento (Pix e cartão).
- [ ] Envio de e-mails de confirmação.
- [ ] Armazenamento dos arquivos enviados na inscrição de parceiros.
- [ ] Páginas de Termos de Uso e Política de Privacidade.
- [ ] Testes automatizados.

---

## 👥 Autoria

Projeto acadêmico desenvolvido por:

- Nome do integrante 1
- Nome do integrante 2
- Nome do integrante 3

Disciplina: _nome da disciplina_ · Instituição: _nome da instituição_ · 2026

A **BRM Viagens** é uma empresa fictícia. As fotos dos destinos são usadas apenas para fins educacionais.
