# Mapa do projeto — sistema-web

Sistema de vendas feito com **Next.js 16** (React) e **MySQL**.
O mesmo projeto tem as **telas** (o que aparece no navegador) e as **APIs** (o código que roda no
servidor e conversa com o banco).

```
Navegador (tela)  ──fetch──▶  API (app/api/...)  ──SQL──▶  MySQL (banco sistema_web)
   app/xxx/page.js              usa lib/*.js                 criado por sql/*.sql
```

> Dica: no VS Code, **Ctrl+P** e digite parte do nome do arquivo para abrir direto.
> Em Next.js **o nome da pasta vira o endereço**: `app/clientes/page.js` é a tela
> `http://localhost:3000/clientes` e `app/api/clientes/route.js` é a API `/api/clientes`.

---

## Visão geral das pastas

```
sistema-web/
├── app/            ← TELAS e APIs (o coração do sistema)
│   ├── api/        ← APIs: código que roda no servidor e acessa o banco
│   └── xxx/        ← cada pasta é uma tela do menu
├── components/     ← pedaços de tela reaproveitados (botões, campos, pop-ups)
│   ├── ui/         ← peças visuais genéricas
│   └── cadastros/  ← formulários usados em mais de uma tela (pop-ups)
├── lib/            ← regras de negócio e funções de apoio (sem tela)
├── sql/            ← scripts do banco para rodar no MySQL Workbench
├── public/         ← imagens estáticas
├── proxy.js        ← "porteiro": exige login antes de qualquer tela ou API
├── .env.local      ← senhas e chaves (banco e AUTH_SECRET) — NÃO vai para o Git
└── node_modules/, .next/  ← gerados automaticamente (não mexer)
```

---

## `app/` — telas

Cada pasta tem um `page.js`, que é a tela.

| Pasta | Tela | O que faz |
|---|---|---|
| `app/page.tsx` | Dashboard (`/`) | Painel inicial com os cartões de atalho |
| `app/layout.tsx` | (moldura de todas) | Menu lateral, topo com o usuário logado, botão Sair. Sem login mostra só a tela |
| `app/globals.css` | (estilo geral) | Cores, menu, cartões, tabelas — o visual do sistema todo |
| `app/login/` | Login | Usuário e senha |
| `app/trocar-senha/` | Trocar senha | Obrigatória no primeiro acesso |
| `app/usuarios/` | Usuários | Só ADMIN: cadastra, edita, desativa, redefine senha |
| `app/paises/`, `estados/`, `cidades/` | Localização | Cadastro de países, estados e cidades |
| `app/cargos/` | Cargos | Cargos dos funcionários |
| `app/funcionarios/` | Funcionários | Usa o formulário de `components/cadastros/Funcionarios.js` |
| `app/clientes/` | Clientes | Pessoa física/jurídica, limite de crédito, condição de pagamento |
| `app/fornecedores/` | Fornecedores | Usa `components/cadastros/Fornecedores.js` |
| `app/transportadores/` | Transportadores | Usa `components/cadastros/Transportadores.js` |
| `app/marcas_veiculo/`, `modelos/`, `veiculos/` | Frota | Marcas, modelos e veículos (com placa Mercosul) |
| `app/formas_pagamento/` | Formas de pagamento | Dinheiro, PIX, boleto… |
| `app/condicao_pagamento/` | Condições | Parcelas, dias, percentual, juros, multa, desconto |
| `app/marcas/`, `categorias/` | Produtos | Marcas e categorias dos produtos |
| `app/produtos/` | Produtos | Usa `components/cadastros/Produtos.js`. Saldo e custo médio são só leitura |
| `app/compras/` | Compras | Nota do fornecedor, itens, frete, parcelas a pagar (`compras.module.css` = estilo só dela) |
| `app/vendas/` | Vendas | Cliente, vendedor, itens, parcelas a receber (`vendas.module.css` = estilo só dela) |
| `app/teste-ui/` | (teste) | Página antiga de teste de componentes — pode ser apagada |

## `app/api/` — APIs (servidor)

Regra dos nomes: `route.js` responde a **listar (GET)** e **cadastrar (POST)**;
`[id]/route.js` responde a **editar (PUT)** e **excluir (DELETE)** de um registro.

| Pasta | Para que serve |
|---|---|
| `api/auth/login/` | Confere usuário e senha, bloqueia após 5 erros, cria o cookie de sessão |
| `api/auth/logout/` | Apaga o cookie (botão Sair) |
| `api/auth/senha/` | Troca da própria senha |
| `api/usuarios/` (+ `[id]`) | Cadastro de usuários (só ADMIN) |
| `api/paises/`, `estados/`, `cidades/`, `cargos/`, `categorias/`, `marcas/`, `formas_pagamento/` | Cadastros simples |
| `api/clientes/`, `fornecedores/`, `funcionarios/`, `produtos/` | Cadastros com mais regras (CPF/CNPJ, CEP, limites) |
| `api/transportadores/`, `marcas_veiculo/`, `modelos/`, `veiculos/` | Usam o CRUD genérico de `lib/crud.js` + regras de `lib/cadastros.js` |
| `api/condicao_pagamento/` (+ `_parcelas`) | Condição e suas parcelas, gravadas juntas |
| `api/compras/` | Lança e cancela compras (estoque, custo médio, contas a pagar). `[id]` = consultas auxiliares da tela |
| `api/vendas/` | Registra e cancela vendas (baixa estoque, contas a receber, limite de crédito). `auxiliares/` = consultas da tela |
| `api/opcoes/[tipo]/` | Listas para as caixas de seleção (países, estados, cidades…) |
| `api/test-db/` | Teste antigo de conexão com o banco — pode ser apagado |

---

## `components/` — peças reaproveitadas

### `components/ui/` — peças visuais
| Arquivo | O que é |
|---|---|
| `Botao.tsx` | Botão padrão (primário, secundário, pequeno…) |
| `BotaoSair.js` | Botão "Sair" do topo |
| `Campo.tsx` | Caixa de texto com rótulo e mensagem de erro |
| `CampoMoeda.tsx` | Campo de valor em reais (aceita vírgula) |
| `Selecao.js` | Caixa de seleção (select) |
| `Tabela.tsx` | Tabela das listas de consulta |
| `PainelCadastro.tsx` | Moldura padrão das telas de cadastro (título + botões Consulta/Cadastrar) |
| `ConsultaModal.js` | Pop-up de pesquisa (ex.: escolher produto com preço e saldo) |
| `CampoComConsulta.js` | Campo com botão de lupa que abre o pop-up de consulta |
| `FormularioCadastro.js` | Grade e formulário genéricos usados pelas telas de frota |
| `*.module.css` | Estilo de cada peça |

### `components/cadastros/` — formulários completos
Usados na própria tela **e** como pop-up dentro de outra (ex.: cadastrar um veículo sem sair da compra):
`CondicaoPagamento.js`, `Fornecedores.js`, `Funcionarios.js`, `Produtos.js`, `Transportadores.js`, `Veiculos.js`.

---

## `lib/` — regras e funções de apoio (sem tela)

| Arquivo | Para que serve |
|---|---|
| `db.js` | Abre a conexão com o MySQL (lê os dados do `.env.local`) |
| `senha.js` | **Senhas**: gera e confere o hash scrypt; regras de senha forte |
| `sessao.js` | **Sessão**: cria e confere o cookie assinado (HMAC-SHA256); diz quem está logado |
| `usuarios-regras.js` | Validações do cadastro de usuários |
| `validacoes.js` | Validações gerais: CPF, CNPJ, e-mail, CEP, telefone, datas, valores |
| `formatos.js` | Máscaras para exibir: CPF `123.456.789-09`, telefone `(45) 99876-5432` |
| `cep.js` | Busca o endereço pelo CEP (ViaCEP) |
| `erros-banco.js` | Traduz erros do MySQL em mensagens claras ("registro em uso", "já existe") |
| `crud.js` | CRUD genérico (listar/cadastrar/editar/excluir) usado pelas rotas de frota |
| `cadastros.js` | Regras de transportadores, marcas/modelos de veículo e veículos |
| `condicao-pagamento.js` | Valida a condição (soma 100%, dias em ordem) e grava as parcelas |
| `compras-regras.js` | Regras da compra: chave da nota, cálculo de totais, frete, vencimentos |
| `vendas-regras.js` | Regras da venda: à vista/a prazo, totais, parcelas |
| `estoque.js` | **Estoque**: saldo, último preço de compra e **custo médio** |
| `http.js` | Função `requisitar` usada pelas telas para chamar as APIs |
| `useCadastro.js` | "Hook" do React que carrega/salva/exclui nas telas de frota |

---

## `sql/` — banco de dados (abrir no MySQL Workbench)

| Arquivo | Quando usar |
|---|---|
| `script_workbench.sql` | **Montar o banco do zero** (versão limpa). ⚠️ Apaga o banco antes |
| `banco_completo.sql` | Histórico completo do banco com todas as alterações (mesmo resultado) |
| `resetar_senha_admin.sql` | Admin esqueceu a senha → volta para `Admin@2026` |
| `Migracao_AAAA-MM-DD_*.sql` | Alterações feitas ao longo do tempo (já aplicadas; ficam de registro) |

---

## Arquivos soltos na raiz

| Arquivo | Para que serve |
|---|---|
| `proxy.js` | Porteiro do login: sem sessão → `/login`; troca de senha pendente → `/trocar-senha`; USUARIO fora de `/usuarios` |
| `.env.local` | Dados do banco (`DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`) e `AUTH_SECRET`. **Secreto** |
| `package.json` | Lista de bibliotecas e comandos (`npm run dev` liga o sistema) |
| `package-lock.json` | Versões exatas das bibliotecas (gerado automaticamente) |
| `next.config.ts` | Configuração do Next (libera o IP da sua VPN no modo dev) |
| `tsconfig.json`, `next-env.d.ts`, `tsconfig.tsbuildinfo` | Configuração do TypeScript (arquivos `.tsx`) |
| `eslint.config.mjs` | Regras do verificador de código (`npm run lint`) |
| `postcss.config.mjs` | Configuração de CSS (Tailwind, instalado mas quase não usado) |
| `AGENTS.md`, `CLAUDE.md` | Instruções para o assistente de IA |
| `README.md` | Descrição do projeto |
| `.gitignore` | O que o Git ignora (`node_modules`, `.next`, `.env*`) |
| `.claude/launch.json` | Configuração para o assistente ligar o servidor |

## Pastas geradas automaticamente (não editar)

| Pasta | O que é |
|---|---|
| `node_modules/` | Bibliotecas baixadas pelo `npm install` |
| `.next/` | Versão compilada do sistema. Se o sistema "travar", pode apagar e rodar `npm run dev` de novo |
| `public/` | Ícones padrão do Next.js (não usados pelas telas) |

---

## Exemplo: o caminho de uma venda pelo código

1. Você clica em **Vendas** → abre `app/vendas/page.js`.
2. Antes, o `proxy.js` confere se você está logado (`lib/sessao.js`).
3. Ao salvar, a tela chama `POST /api/vendas` → `app/api/vendas/route.js`.
4. A API valida com `lib/vendas-regras.js`, baixa o estoque com `lib/estoque.js`,
   grava em `vendas`, `vendas_itens` e `contas_receber` usando `lib/db.js`.
5. O campo `usuario` é gravado com o login de quem está logado.
