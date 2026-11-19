import Link from "next/link";

export default function Home() {
  return (
    <div>
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Visão geral do sistema</h2>
          <span className="card-badge">Sistema ativo</span>
        </div>

        <div className="card-body">
          Painel administrativo para cadastro de países, estados, cidades,
          cargos, clientes, funcionários, fornecedores, marcas, categorias
          e produtos, além do módulo de compras.
          Utilize os atalhos abaixo para acessar rapidamente cada módulo.
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="card">
          <div className="card-header">
            <span className="card-title">Localização</span>
            <span className="card-badge">Base</span>
          </div>

          <div className="card-body">
            Cadastros de países, estados e cidades usados por clientes,
            funcionários, fornecedores e transportadores.
          </div>

          <div className="card-actions">
            <Link href="/paises" className="btn btn-outline">
              Países
            </Link>

            <Link href="/estados" className="btn btn-outline">
              Estados
            </Link>

            <Link href="/cidades" className="btn btn-primary">
              Cidades
            </Link>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <span className="card-title">Pessoas e empresas</span>
            <span className="card-badge">Cadastro</span>
          </div>

          <div className="card-body">
            Clientes, funcionários e fornecedores com dados completos,
            endereço, documentos e limites de crédito.
          </div>

          <div className="card-actions">
            <Link href="/clientes" className="btn btn-outline">
              Clientes
            </Link>

            <Link href="/funcionarios" className="btn btn-outline">
              Funcionários
            </Link>

            <Link href="/fornecedores" className="btn btn-primary">
              Fornecedores
            </Link>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <span className="card-title">Produtos</span>
            <span className="card-badge">Estoque</span>
          </div>

          <div className="card-body">
            Marcas, categorias e produtos com unidade, pesos, preços,
            saldo e demais informações para controle de vendas.
          </div>

          <div className="card-actions">
            <Link href="/marcas" className="btn btn-outline">
              Marcas
            </Link>

            <Link href="/categorias" className="btn btn-outline">
              Categorias
            </Link>

            <Link href="/produtos" className="btn btn-primary">
              Produtos
            </Link>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <span className="card-title">Compras</span>
            <span className="card-badge">Em desenvolvimento</span>
          </div>

          <div className="card-body">
            Interface de compras de fornecedores com dados da nota,
            produtos, quantidades, valores, transporte e pagamento.
            A gravação no banco será integrada na próxima etapa.
          </div>

          <div className="card-actions">
            <Link href="/compras" className="btn btn-primary">
              Acessar compras
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}