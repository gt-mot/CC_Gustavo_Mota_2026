'use client';

import { useState } from 'react';
import Campo from '@/components/ui/Campo';
import Botao from '@/components/ui/Botao';
import s from './login.module.css';

// Para onde voltar depois de entrar: só caminhos deste sistema (nunca outro site)
function destinoSeguro() {
  const volta = new URLSearchParams(window.location.search).get('volta') || '/';
  return volta.startsWith('/') && !volta.startsWith('//') ? volta : '/';
}

export default function Login() {
  const [login, setLogin] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [entrando, setEntrando] = useState(false);

  async function entrar(e) {
    e.preventDefault();
    setErro('');
    setEntrando(true);
    try {
      const resposta = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ login, senha }),
      });
      const dados = await resposta.json().catch(() => ({}));
      if (!resposta.ok) throw new Error(dados.message || 'Não foi possível entrar.');

      // recarrega a página inteira para o menu e o topo mostrarem o usuário
      window.location.assign(dados.trocar ? '/trocar-senha' : destinoSeguro());
    } catch (error) {
      setErro(error.message);
      setSenha('');
      setEntrando(false);
    }
  }

  return (
    <main className={s.fundo}>
      <form className={s.caixa} onSubmit={entrar} noValidate>
        <div className={s.logo} aria-hidden="true"><div className={s.triangulo} /></div>
        <h1 className={s.titulo}>Sistema de Vendas</h1>
        <p className={s.subtitulo}>Entre com seu usuário e senha</p>

        {erro && <p className={s.erro} role="alert">{erro}</p>}

        <div className={s.campos}>
          <Campo
            rotulo="Usuário" id="login" autoComplete="username" autoFocus
            autoCapitalize="none" spellCheck={false} maxLength={30}
            value={login} onChange={(e) => setLogin(e.target.value.toLowerCase().replace(/\s/g, ''))}
          />
          <Campo
            rotulo="Senha" id="senha" type="password" autoComplete="current-password" maxLength={72}
            value={senha} onChange={(e) => setSenha(e.target.value)}
          />
        </div>

        <Botao type="submit" disabled={entrando || !login || !senha} className={s.botao}>
          {entrando ? 'Entrando...' : 'Entrar'}
        </Botao>

        <p className={s.rodape}>Esqueceu a senha? Peça ao administrador para redefinir.</p>
      </form>
    </main>
  );
}
