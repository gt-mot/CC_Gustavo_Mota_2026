import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import { cookies } from "next/headers";
import BotaoSair from "@/components/ui/BotaoSair";
import { COOKIE_SESSAO, lerToken } from "@/lib/sessao";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Sistema de Vendas",
  description: "Sistema web de cadastros, compras e vendas",
};

const menuItems = [
  { href: "/", label: "Dashboard", icon: "📊" },
  { href: "/paises", label: "Países", icon: "🌎" },
  { href: "/estados", label: "Estados", icon: "🏙️" },
  { href: "/cidades", label: "Cidades", icon: "📍" },
  { href: "/cargos", label: "Cargos", icon: "💼" },
  { href: "/clientes", label: "Clientes", icon: "👤" },
  { href: "/funcionarios", label: "Funcionários", icon: "🧑‍💼" },
  { href: "/fornecedores", label: "Fornecedores", icon: "🏭" },
  { href: "/transportadores", label: "Transportadores", icon: "🚚" },
  { href: "/marcas_veiculo", label: "Marcas de Veículo", icon: "🚙" },
  { href: "/modelos", label: "Modelos de Veículo", icon: "🚘" },
  { href: "/veiculos", label: "Veículos", icon: "🚛" },
  {
    href: "/formas_pagamento",
    label: "Formas de Pagamento",
    icon: "💳",
  },
  {
    href: "/condicao_pagamento",
    label: "Condição de Pagamento",
    icon: "📄",
  },
  { href: "/marcas", label: "Marcas", icon: "🏷️" },
  { href: "/categorias", label: "Categorias", icon: "📂" },
  { href: "/produtos", label: "Produtos", icon: "📦" },
  { href: "/compras", label: "Compras", icon: "🛒" },
  { href: "/vendas", label: "Vendas", icon: "💰" },
];

// Só aparece para o perfil ADMIN
const menuAdmin = [{ href: "/usuarios", label: "Usuários", icon: "🔐" }];

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Sessão do cookie (o proxy.js já barrou quem não entrou)
  const sessao = lerToken((await cookies()).get(COOKIE_SESSAO)?.value);
  const fontes = `${geistSans.variable} ${geistMono.variable}`;

  // Sem sessão (tela de login) ou com troca de senha obrigatória: só a tela, sem menu
  if (!sessao || sessao.trocar) {
    return (
      <html lang="pt-BR" className={fontes}>
        <body>{children}</body>
      </html>
    );
  }

  const itens = sessao.perfil === "ADMIN" ? [...menuItems, ...menuAdmin] : menuItems;
  const perfilTexto = sessao.perfil === "ADMIN" ? "Administrador" : "Usuário";

  return (
    <html
      lang="pt-BR"
      className={`${geistSans.variable} ${geistMono.variable}`}
    >
      <body>
        <div className="app-shell">
          {/* Menu lateral */}
          <aside className="sidebar">
            <div className="sidebar-logo">
              <div className="logo-circle">
                <div className="logo-triangle" />
              </div>

              <div className="logo-text">
                <span className="logo-title">Sistema</span>
                <span className="logo-subtitle">
                  Painel administrativo
                </span>
              </div>
            </div>

            <nav
              className="sidebar-nav"
              aria-label="Menu principal"
            >
              {itens.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="sidebar-link"
                >
                  <span
                    className="sidebar-icon"
                    aria-hidden="true"
                  >
                    {item.icon}
                  </span>

                  <span className="sidebar-label">
                    {item.label}
                  </span>
                </Link>
              ))}
            </nav>

            <div className="sidebar-footer">
              <span className="sidebar-footer-text">
                Usuário: {sessao.login}
              </span>
            </div>
          </aside>

          {/* Conteúdo principal */}
          <main className="main-area">
            <header className="topbar">
              <div>
                <h1 className="topbar-title">
                  Sistema de Vendas
                </h1>

                <p className="topbar-subtitle">
                  Cadastros de localização, pessoas, produtos,
                  condições de pagamento, compras e vendas.
                </p>
              </div>

              <div className="topbar-user">
                <span className="user-avatar">
                  {String(sessao.nome || sessao.login).charAt(0)}
                </span>

                <div className="user-info">
                  <span className="user-name">{sessao.nome}</span>
                  <span className="user-role">{perfilTexto}</span>
                  <Link href="/trocar-senha" className="user-link">
                    Trocar senha
                  </Link>
                </div>

                <BotaoSair />
              </div>
            </header>

            <section className="content-area">
              {children}
            </section>
          </main>
        </div>
      </body>
    </html>
  );
}