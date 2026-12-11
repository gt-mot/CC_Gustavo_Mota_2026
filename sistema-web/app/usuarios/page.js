'use client';

import { useCallback, useEffect, useState } from 'react';
import PainelCadastro from '@/components/ui/PainelCadastro';
import Tabela from '@/components/ui/Tabela';
import Campo from '@/components/ui/Campo';
import Selecao from '@/components/ui/Selecao';
import Botao from '@/components/ui/Botao';

const VAZIO = { nome: '', login: '', perfil: 'USUARIO', ativo: true, senha: '', confirmacao: '' };
const PERFIS = [{ valor: 'ADMIN', rotulo: 'ADMINISTRADOR' }, { valor: 'USUARIO', rotulo: 'USUÁRIO' }];

const dataHora = (v) => (v ? new Date(v).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }) : '-');

function situacao(u) {
  if (!Number(u.ativo)) return 'Desativado';
  if (Number(u.bloqueado)) return 'Bloqueado (senhas erradas)';
  if (Number(u.trocar_senha)) return 'Ativo · troca a senha no próximo acesso';
  return 'Ativo';
}

const colunas = [
  { id: 'id', titulo: 'ID', renderizar: (u) => u.id_usuario },
  { id: 'nome', titulo: 'Nome', renderizar: (u) => u.nome },
  { id: 'login', titulo: 'Login', renderizar: (u) => u.login },
  { id: 'perfil', titulo: 'Perfil', renderizar: (u) => (u.perfil === 'ADMIN' ? 'Administrador' : 'Usuário') },
  { id: 'situacao', titulo: 'Situação', renderizar: situacao },
  { id: 'acesso', titulo: 'Último acesso', renderizar: (u) => dataHora(u.ultimo_acesso) },
  { id: 'alteracao', titulo: 'Última alteração', renderizar: (u) => dataHora(u.data_alteracao) },
  { id: 'usuario', titulo: 'Alterado por', renderizar: (u) => u.usuario || '-' },
];

async function requisitar(url, opcoes) {
  const resposta = await fetch(url, { headers: { 'Content-Type': 'application/json' }, ...opcoes });
  const dados = await resposta.json().catch(() => ({}));
  if (!resposta.ok) throw new Error(dados.message || 'Erro na requisição.');
  return dados;
}

export default function Usuarios() {
  const [lista, setLista] = useState([]);
  const [aberto, setAberto] = useState(false);
  const [edicao, setEdicao] = useState(null);
  const [form, setForm] = useState(VAZIO);
  const [erro, setErro] = useState('');
  const [mensagem, setMensagem] = useState('');
  const [salvando, setSalvando] = useState(false);

  const carregar = useCallback(async () => {
    try {
      setLista(await requisitar('/api/usuarios'));
    } catch (e) {
      setErro(e.message);
    }
  }, []);

  useEffect(() => {
    let ativo = true;
    requisitar('/api/usuarios')
      .then((dados) => { if (ativo) setLista(dados); })
      .catch((e) => { if (ativo) setErro(e.message); });
    return () => { ativo = false; };
  }, []);

  const definir = (campo, valor) => setForm((f) => ({ ...f, [campo]: valor }));

  function abrir(u = null) {
    setEdicao(u);
    setForm(u ? { ...VAZIO, nome: u.nome, login: u.login, perfil: u.perfil, ativo: Boolean(Number(u.ativo)) } : VAZIO);
    setErro('');
    setMensagem('');
    setAberto(true);
  }

  async function salvar(e) {
    e.preventDefault();
    setErro('');
    setMensagem('');
    setSalvando(true);
    try {
      const corpo = JSON.stringify(form);
      const r = edicao
        ? await requisitar(`/api/usuarios/${edicao.id_usuario}`, { method: 'PUT', body: corpo })
        : await requisitar('/api/usuarios', { method: 'POST', body: corpo });
      await carregar();
      setMensagem(r.message);
      setAberto(false);
    } catch (error) {
      setErro(error.message);
    } finally {
      setSalvando(false);
    }
  }

  const acoes = (
    <>
      <Botao variante={!aberto ? 'primario' : 'secundario'} onClick={() => { setAberto(false); setErro(''); }}>
        Consulta
      </Botao>
      <Botao onClick={() => abrir()}>Cadastrar usuário</Botao>
    </>
  );

  return (
    <PainelCadastro titulo="Usuários" tituloPagina="Usuários e acesso ao sistema" acoes={acoes}>
      {mensagem && <p role="status" style={{ color: '#166534', fontSize: 14 }}>{mensagem}</p>}
      {erro && <p role="alert" style={{ color: '#b91c1c', fontSize: 14 }}>{erro}</p>}

      {aberto ? (
        <form onSubmit={salvar} noValidate>
          <p className="aviso-obrigatorios">Campos marcados com * são obrigatórios.</p>
          <div className="form-grade">
            <div className="c-6">
              <Campo rotulo="Nome *" id="usuario-nome" maxLength={80} maiusculas
                value={form.nome} onChange={(e) => definir('nome', e.target.value.toUpperCase())} />
            </div>
            <div className="c-3">
              <Campo rotulo={edicao ? 'Login (não muda)' : 'Login *'} id="usuario-login" maxLength={30}
                readOnly={Boolean(edicao)} autoCapitalize="none" spellCheck={false}
                value={form.login} onChange={(e) => definir('login', e.target.value.toLowerCase().replace(/[^a-z0-9._]/g, ''))} />
            </div>
            <div className="c-3">
              <Selecao rotulo="Perfil *" id="usuario-perfil" opcoes={PERFIS}
                value={form.perfil} onChange={(e) => definir('perfil', e.target.value)} />
            </div>
            <div className="c-4">
              <Campo rotulo={edicao ? 'Nova senha provisória (opcional)' : 'Senha provisória *'} id="usuario-senha"
                type="password" autoComplete="new-password" maxLength={72}
                value={form.senha} onChange={(e) => definir('senha', e.target.value)} />
            </div>
            <div className="c-4">
              <Campo rotulo={edicao ? 'Confirme a nova senha' : 'Confirme a senha *'} id="usuario-confirmacao"
                type="password" autoComplete="new-password" maxLength={72}
                value={form.confirmacao} onChange={(e) => definir('confirmacao', e.target.value)} />
            </div>
            <div className="c-4" style={{ display: 'flex', alignItems: 'flex-end' }}>
              <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 14, paddingBottom: 8 }}>
                <input type="checkbox" checked={form.ativo} onChange={(e) => definir('ativo', e.target.checked)} />
                Usuário ativo (pode entrar no sistema)
              </label>
            </div>
          </div>
          <p style={{ fontSize: 13, color: '#4b5563' }}>
            A senha provisória precisa ter pelo menos 8 caracteres, com letra e número. O usuário troca essa senha
            no primeiro acesso. {edicao && 'Deixe em branco para manter a senha atual.'}
          </p>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
            <Botao type="button" variante="secundario" onClick={() => setAberto(false)}>Cancelar</Botao>
            <Botao type="submit" disabled={salvando}>{edicao ? 'Atualizar' : 'Salvar'}</Botao>
          </div>
        </form>
      ) : (
        <Tabela
          titulo="Usuários cadastrados" colunas={colunas} dados={lista}
          chaveLinha={(u) => u.id_usuario} mensagemVazia="Nenhum usuário cadastrado."
          renderizarAcoes={(u) => <Botao tamanho="pequeno" onClick={() => abrir(u)}>Editar</Botao>}
        />
      )}
    </PainelCadastro>
  );
}
