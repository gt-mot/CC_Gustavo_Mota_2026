import Link from "next/link";

// Cada cartão do painel: título, selo, descrição e atalhos (o último atalho fica em destaque)
const modulos = [
  {
    titulo: "Localização",
    selo: "Base",
    descricao:
      "Cadastros de países, estados e cidades usados por clientes, funcionários, fornecedores e transportadores.",
    links: [
      { href: "/paises", texto: "Países" },
      { href: "/estados", texto: "Estados" },
      { href: "/cidades", texto: "Cidades" },
    ],
  },
  {
    titulo: "Pessoas e empresas",
    selo: "Cadastro",
    descricao:
      "Cargos, funcionários, clientes e fornecedores com endereço, documentos, limite de crédito e condição de pagamento.",
    links: [
      { href: "/cargos", texto: "Cargos" },
      { href: "/funcionarios", texto: "Funcionários" },
      { href: "/clientes", texto: "Clientes" },
      { href: "/fornecedores", texto: "Fornecedores" },
    ],
  },
  {
    titulo: "Transporte",
    selo: "Frete",
    descricao:
      "Transportadores, marcas e modelos de veículo e veículos usados no frete das compras.",
    links: [
      { href: "/transportadores", texto: "Transportadores" },
      { href: "/marcas_veiculo", texto: "Marcas de veículo" },
      { href: "/modelos", texto: "Modelos" },
      { href: "/veiculos", texto: "Veículos" },
    ],
  },
  {
    titulo: "Pagamento",
    selo: "Financeiro",
    descricao:
      "Formas de pagamento e condições com parcelas, dias de vencimento, juros, multa e desconto.",
    links: [
      { href: "/formas_pagamento", texto: "Formas de pagamento" },
      { href: "/condicao_pagamento", texto: "Condições de pagamento" },
    ],
  },
  {
    titulo: "Produtos",
    selo: "Estoque",
    descricao:
      "Marcas, categorias e produtos. Saldo, último preço de compra e custo médio são calculados pelas compras e vendas.",
    links: [
      { href: "/marcas", texto: "Marcas" },
      { href: "/categorias", texto: "Categorias" },
      { href: "/produtos", texto: "Produtos" },
    ],
  },
  {
    titulo: "Compras",
    selo: "Entrada",
    descricao:
      "Notas de fornecedores com itens, frete, seguro e despesas. Dá entrada no estoque, recalcula o custo médio e gera as contas a pagar.",
    links: [{ href: "/compras", texto: "Acessar compras" }],
  },
  {
    titulo: "Vendas",
    selo: "Saída",
    descricao:
      "Vendas para clientes ou consumidor final. Confere saldo, custo e limite de crédito, baixa o estoque e gera as contas a receber.",
    links: [{ href: "/vendas", texto: "Acessar vendas" }],
  },
];

export default function Home() {
  return (
    <div>
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Visão geral do sistema</h2>
          <span className="card-badge">Sistema ativo</span>
        </div>

        <div className="card-body">
          Painel administrativo com os cadastros, as compras de fornecedores e
          as vendas da loja. Utilize os atalhos abaixo para acessar
          rapidamente cada módulo.
        </div>
      </div>

      <div className="dashboard-grid">
        {modulos.map((modulo) => (
          <div className="card" key={modulo.titulo}>
            <div className="card-header">
              <span className="card-title">{modulo.titulo}</span>
              <span className="card-badge">{modulo.selo}</span>
            </div>

            <div className="card-body">{modulo.descricao}</div>

            <div className="card-actions">
              {modulo.links.map((link, i) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`btn ${i === modulo.links.length - 1 ? "btn-primary" : "btn-outline"}`}
                >
                  {link.texto}
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
