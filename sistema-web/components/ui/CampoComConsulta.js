'use client';

import { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import Botao from '@/components/ui/Botao';
import Campo from '@/components/ui/Campo';
import Selecao from '@/components/ui/Selecao';
import { requisitar } from '@/lib/http';

const acoesStyle = { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 8 };

const thStyle = {
  borderBottom: '1px solid #d1d5db', textAlign: 'left',
  padding: 8, color: '#111827', fontWeight: 600,
};

const tdStyle = { borderBottom: '1px solid #e5e7eb', padding: 8, color: '#111827' };

const modalOverlayStyle = {
  position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.45)',
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  zIndex: 3500, padding: 16, // acima do modal de compras (3000)
};

const modalBoxStyle = {
  width: '100%', maxWidth: 820, maxHeight: '90vh', overflowY: 'auto',
  backgroundColor: '#ffffff', color: '#111827', fontFamily: 'Arial, sans-serif',
  borderRadius: 8, boxShadow: '0 10px 30px rgba(0,0,0,0.20)', padding: 20,
};

export default function CampoComConsulta({
  rotulo, id, value, onChange, required,
  opcoes, obterRotulo, nome, titulo, endpoint,
  campos, recarregar, iniciais = {}, maxCh,
}) {
  const [aberto, setAberto] = useState(false);
  const [modo, setModo] = useState('consulta');
  const [filtro, setFiltro] = useState('');
  const [valores, setValores] = useState({});
  const [edicao, setEdicao] = useState(null);
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);

  const filtrados = useMemo(() => {
    const termo = filtro.trim().toUpperCase();
    if (!termo) return opcoes;
    return opcoes.filter((o) => obterRotulo(o).toUpperCase().includes(termo));
  }, [opcoes, filtro, obterRotulo]);

  function alterarModo(novoModo, registro = null) {
    const base = registro || (novoModo === 'cadastro' ? iniciais : {});
    setModo(novoModo);
    setEdicao(registro);
    setErro('');
    setValores(Object.fromEntries(
      campos.map((c) => [c.nome, base[c.nome] == null ? '' : String(base[c.nome])])
    ));
  }

  function abrir() {
    alterarModo('consulta');
    setFiltro('');
    setAberto(true);
  }

  function selecionar(registro) {
    onChange(String(registro.id));
    setAberto(false);
  }

  async function excluir(registro) {
    if (!window.confirm(`Confirma excluir ${nome} "${obterRotulo(registro)}"?`)) return;
    setErro('');
    try {
      await requisitar(`${endpoint}/${registro.id}`, { method: 'DELETE' });
      if (String(value) === String(registro.id)) onChange('');
      await recarregar();
    } catch (error) {
      setErro(error.message);
    }
  }

  async function salvar(e) {
    e.preventDefault();
    e.stopPropagation(); // não deixa o envio chegar ao formulário de baixo
    setErro('');
    setSalvando(true);
    try {
      await requisitar(edicao ? `${endpoint}/${edicao.id}` : endpoint, {
        method: edicao ? 'PUT' : 'POST',
        body: JSON.stringify({ ...valores, usuario: 'ADMIN' }),
      });
      await recarregar();
      alterarModo('consulta');
    } catch (error) {
      setErro(error.message);
    } finally {
      setSalvando(false);
    }
  }

  function definirValor(nomeCampo, valor) {
    setValores((atual) => ({ ...atual, [nomeCampo]: valor }));
  }

  function alterarValor(campo, valor) {
    // campo.limpar(valor): filtro próprio do campo (ex.: sigla só com letras)
    const final = campo.limpar
      ? campo.limpar(valor)
      : campo.digitos
      ? valor.replace(/\D/g, '').slice(0, campo.max)
      : campo.opcoes ? valor : valor.toUpperCase();
    definirValor(campo.nome, final);
  }

  function renderizarCampo(c) {
    const idCampo = `modal-${id}-${c.nome}`;

    if (c.consulta) {
      return (
        <CampoComConsulta
          key={c.nome} rotulo={c.rotulo} id={idCampo} required
          value={valores[c.nome] ?? ''}
          onChange={(v) => definirValor(c.nome, v)}
          {...c.consulta}
        />
      );
    }

    if (c.opcoes) {
      return (
        <Selecao
          key={c.nome} rotulo={c.rotulo} id={idCampo} required maxCh={c.maxCh}
          value={valores[c.nome] ?? ''} opcoes={c.opcoes}
          onChange={(e) => alterarValor(c, e.target.value)}
        />
      );
    }

    return (
      <Campo
        key={c.nome} rotulo={c.rotulo} id={idCampo}
        maxLength={c.max} required={c.obrigatorio !== false} maiusculas={!c.digitos}
        maxCh={c.maxCh ?? c.max}
        value={valores[c.nome] ?? ''}
        onChange={(e) => alterarValor(c, e.target.value)}
      />
    );
  }

  const modal = (
    <div style={modalOverlayStyle}>
      <div role="dialog" aria-modal="true" aria-labelledby={`titulo-modal-${id}`}
        // No cadastro o pop-up encolhe para o tamanho dos campos; na consulta fica largo por causa da tabela
        style={modo === 'cadastro' ? { ...modalBoxStyle, width: 'auto', minWidth: 'min(100%, 420px)' } : modalBoxStyle}>
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          flexWrap: 'wrap', gap: 12, marginBottom: 16,
        }}>
          <div>
            <h3 id={`titulo-modal-${id}`} style={{ margin: 0, color: '#111827' }}>{titulo}</h3>
            <p style={{ margin: '6px 0 0', fontSize: 13, color: '#6b7280' }}>
              Consulta e cadastro de {nome}
            </p>
          </div>
          <Botao type="button" variante="perigo" tamanho="pequeno" onClick={() => setAberto(false)}>
            Fechar
          </Botao>
        </div>

        <div style={{ ...acoesStyle, marginBottom: 16 }}>
          <Botao
            type="button"
            variante={modo === 'consulta' ? 'primario' : 'secundario'}
            onClick={() => alterarModo('consulta')}
          >
            Consulta
          </Botao>
          <Botao type="button" onClick={() => alterarModo('cadastro')}>
            Cadastrar {nome}
          </Botao>
        </div>

        {erro && (
          <p role="alert" style={{ marginBottom: 12, fontSize: 14, color: '#dc2626' }}>{erro}</p>
        )}

        {modo === 'consulta' && (
          <>
            <div style={{ marginBottom: 16 }}>
              <Campo
                id={`filtro-modal-${id}`}
                aria-label={`Pesquisar ${nome}`}
                placeholder={`Filtrar ${nome}...`}
                value={filtro}
                onChange={(e) => setFiltro(e.target.value)}
              />
            </div>

            <div style={{ overflowX: 'auto' }}>
              <table aria-label={`Consulta de ${nome}`}
                style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
                <thead>
                  <tr>
                    <th scope="col" style={thStyle}>ID</th>
                    <th scope="col" style={thStyle}>{titulo}</th>
                    <th scope="col" style={thStyle}>Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {filtrados.length === 0 && (
                    <tr>
                      <td colSpan={3} style={{ padding: 8, color: '#6b7280' }}>
                        Nenhum registro encontrado.
                      </td>
                    </tr>
                  )}
                  {filtrados.map((registro) => (
                    <tr
                      key={registro.id}
                      style={{
                        backgroundColor: String(value) === String(registro.id) ? '#dbeafe' : '#ffffff',
                      }}
                    >
                      <td style={tdStyle}>{registro.id}</td>
                      <td style={tdStyle}>{obterRotulo(registro)}</td>
                      <td style={tdStyle}>
                        <div style={acoesStyle}>
                          <Botao type="button" variante="sucesso" tamanho="pequeno"
                            onClick={() => selecionar(registro)}>
                            Selecionar
                          </Botao>
                          <Botao type="button" tamanho="pequeno"
                            onClick={() => alterarModo('cadastro', registro)}>
                            Editar
                          </Botao>
                          <Botao type="button" variante="perigo" tamanho="pequeno"
                            onClick={() => excluir(registro)}>
                            Excluir
                          </Botao>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {modo === 'cadastro' && (
          <form onSubmit={salvar}>
            <div className="linha-campos">
              {campos.map(renderizarCampo)}
            </div>

            <div style={{ ...acoesStyle, justifyContent: 'flex-end', marginTop: 16 }}>
              <Botao type="button" variante="secundario" onClick={() => alterarModo('consulta')}>
                Cancelar
              </Botao>
              <Botao type="submit" carregando={salvando} textoCarregando="Salvando...">
                {edicao ? 'Atualizar' : 'Salvar'}
              </Botao>
            </div>
          </form>
        )}
      </div>
    </div>
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
      <Selecao
        rotulo={rotulo} id={id} required={required} value={value} maxCh={maxCh}
        onChange={(e) => onChange(e.target.value)}
        opcoes={opcoes.map((o) => ({ valor: o.id, rotulo: obterRotulo(o) }))}
      />
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 8 }}>
        <Botao type="button" tamanho="pequeno" onClick={abrir}>
          Consultar / cadastrar {nome}
        </Botao>
      </div>
      {aberto && createPortal(modal, document.body)}
    </div>
  );
}