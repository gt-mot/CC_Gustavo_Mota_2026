'use client';

import { useRef, useState } from 'react';
import Campo from '@/components/ui/Campo';
import Botao from '@/components/ui/Botao';
import s from '../login/login.module.css';

// Troca da própria senha. Também é a tela obrigatória do primeiro acesso.
//
// Os campos NÃO são controlados pelo React: a "senha forte sugerida" do
// navegador (Chrome/Edge) escreve direto nos campos e nem sempre dispara o
// evento que o React escuta. Com campos controlados, o React apagava o valor
// preenchido (principalmente o da confirmação) e o botão ficava travado.
// Aqui os valores são lidos do próprio formulário só na hora de salvar.
export default function TrocarSenha() {
  const formRef = useRef(null);
  const [mostrar, setMostrar] = useState(false);
  const [erro, setErro] = useState('');
  const [ok, setOk] = useState('');
  const [salvando, setSalvando] = useState(false);

  function lerCampos() {
    const f = formRef.current;
    if (!f) return { atual: '', nova: '', confirmacao: '' };
    return {
      atual: f.elements.atual.value,
      nova: f.elements.nova.value,
      confirmacao: f.elements.confirmacao.value,
    };
  }

  async function salvar(e) {
    e.preventDefault();
    setErro('');
    setOk('');
    const { atual, nova, confirmacao } = lerCampos();
    if (!atual || !nova || !confirmacao) {
      setErro('Preencha a senha atual, a senha nova e a confirmação.');
      return;
    }
    if (nova !== confirmacao) {
      setErro('A confirmação não confere com a senha nova.');
      return;
    }
    setSalvando(true);
    try {
      const resposta = await fetch('/api/auth/senha', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ atual, nova, confirmacao }),
      });
      const dados = await resposta.json().catch(() => ({}));
      if (!resposta.ok) throw new Error(dados.message || 'Não foi possível trocar a senha.');
      setOk('Senha alterada. Abrindo o sistema...');
      setTimeout(() => window.location.assign('/'), 900);
    } catch (error) {
      setErro(error.message);
      setSalvando(false);
    }
  }

  async function sair() {
    await fetch('/api/auth/logout', { method: 'POST' }).catch(() => {});
    window.location.assign('/login');
  }

  const tipo = mostrar ? 'text' : 'password';

  return (
    <div className={s.fundo}>
      <form
        ref={formRef}
        className={s.caixa}
        onSubmit={salvar}
        noValidate
      >
        <h1 className={s.titulo}>Trocar senha</h1>
        <p className={s.subtitulo}>Escolha uma senha nova para continuar</p>

        {erro && <p className={s.erro} role="alert">{erro}</p>}
        {ok && <p className={s.ok} role="status">{ok}</p>}

        <div className={s.campos}>
          <Campo rotulo="Senha atual" id="senha-atual" name="atual" type={tipo} autoComplete="current-password"
            maxLength={72} defaultValue="" autoFocus />
          <Campo rotulo="Senha nova" id="senha-nova" name="nova" type={tipo} autoComplete="new-password"
            maxLength={72} defaultValue="" />
          <Campo rotulo="Confirme a senha nova" id="senha-confirmacao" name="confirmacao" type={tipo}
            autoComplete="new-password" maxLength={72} defaultValue="" />
          <label className={s.mostrar}>
            <input type="checkbox" checked={mostrar} onChange={(e) => setMostrar(e.target.checked)} />
            Mostrar senhas
          </label>
          <p className={s.dica}>Mínimo de 8 caracteres, com pelo menos uma letra e um número.</p>
        </div>

        <Botao type="submit" className={s.botao} disabled={salvando}>
          {salvando ? 'Salvando...' : 'Salvar senha nova'}
        </Botao>
        <Botao type="button" variante="secundario" className={s.botao} onClick={sair}>Sair</Botao>
      </form>
    </div>
  );
}
