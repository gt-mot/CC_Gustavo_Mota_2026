'use client';

// Botão "Sair" do topo: apaga a sessão e volta para o login
export default function BotaoSair() {
  async function sair() {
    await fetch('/api/auth/logout', { method: 'POST' }).catch(() => {});
    window.location.assign('/login');
  }

  return (
    <button type="button" className="btn btn-outline topbar-sair" onClick={sair}>
      Sair
    </button>
  );
}
