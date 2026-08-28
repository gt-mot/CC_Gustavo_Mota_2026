'use client';

import { useEffect, useState } from 'react';

const thStyle = {
  borderBottom: '1px solid #d1d5db',
  textAlign: 'left',
  padding: 8,
  color: '#111827',
  fontWeight: 600,
};

const tdStyle = {
  borderBottom: '1px solid #e5e7eb',
  padding: 8,
  color: '#111827',
};

const tdEmptyStyle = {
  padding: 8,
  color: '#6b7280',
  fontStyle: 'italic',
};

const inputStyle = {
  padding: '6px 8px',
  fontSize: 14,
  border: '1px solid #9ca3af',
  borderRadius: 4,
  outline: 'none',
  color: '#000000',
  backgroundColor: '#ffffff',
  width: '100%',
  textTransform: 'uppercase',
};

const inputNormalStyle = {
  ...inputStyle,
  textTransform: 'none',
};

const labelStyle = {
  fontSize: 13,
  color: '#111111',
  fontWeight: 500,
};

const fieldStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: 4,
};

function formatarData(data) {
  if (!data) return '-';
  return new Date(data).toLocaleDateString('pt-BR');
}

export default function CategoriasPage() {
  const usuarioPadrao = 'ADMIN';

  const [categorias, setCategorias] = useState([]);
  const [filtro, setFiltro] = useState('');
  const [modo, setModo] = useState('consulta');
  const [categoriaEdicao, setCategoriaEdicao] = useState(null);

  const [categoria, setCategoria] = useState('');
  const [descricao, setDescricao] = useState('');
  const [mensagem, setMensagem] = useState('');
  const [erro, setErro] = useState('');

  async function carregarCategorias(filtroLocal = '') {
    try {
      let url = '/api/categorias';

      if (filtroLocal.trim()) {
        const params = new URLSearchParams();
        params.append('filtro', filtroLocal.trim());
        url += `?${params.toString()}`;
      }

      const resp = await fetch(url);
      const data = await resp.json();

      if (Array.isArray(data)) setCategorias(data);
      else setCategorias([]);
    } catch (error) {
      console.error('Erro ao carregar categorias:', error);
      setCategorias([]);
    }
  }

  useEffect(() => {
    carregarCategorias();
  }, []);

  function abrirNovo() {
    setModo('novo');
    setCategoriaEdicao(null);
    setCategoria('');
    setDescricao('');
    setMensagem('');
    setErro('');
  }

  function abrirEdicao(reg) {
    setModo('editar');
    setCategoriaEdicao(reg);
    setCategoria(reg.categoria || '');
    setDescricao(reg.descricao || '');
    setMensagem('');
    setErro('');
  }

  function fecharForm() {
    setModo('consulta');
    setCategoriaEdicao(null);
    setCategoria('');
    setDescricao('');
    setMensagem('');
    setErro('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setMensagem('');
    setErro('');

    if (!categoria.trim()) {
      setErro('Informe o nome da categoria.');
      return;
    }

    const payload = {
      categoria: categoria.trim().toUpperCase(),
      descricao: descricao ? descricao.trim().toUpperCase() : null,
      usuario: usuarioPadrao,
    };

    try {
      let resp;

      if (modo === 'novo') {
        resp = await fetch('/api/categorias', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      } else if (modo === 'editar' && categoriaEdicao) {
        resp = await fetch(`/api/categorias/${categoriaEdicao.id_categoria}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      } else {
        return;
      }

      const data = await resp.json();

      if (!resp.ok) {
        setErro(data.message || 'Erro ao salvar categoria.');
        return;
      }

      await carregarCategorias(filtro);
      fecharForm();
    } catch (error) {
      console.error('Erro ao salvar categoria:', error);
      setErro('Erro de conexão com o servidor.');
    }
  }

  async function excluirCategoria(reg) {
    if (!confirm(`Confirma excluir a categoria "${reg.categoria}"?`)) return;

    try {
      const resp = await fetch(`/api/categorias/${reg.id_categoria}`, {
        method: 'DELETE',
      });

      const data = await resp.json();

      if (!resp.ok) {
        alert(data.message || 'Erro ao excluir categoria.');
        return;
      }

      await carregarCategorias(filtro);
    } catch (error) {
      console.error('Erro ao excluir categoria:', error);
      alert('Erro de conexão ao excluir.');
    }
  }

  return (
    <div
      style={{
        fontFamily: 'Arial, sans-serif',
        backgroundColor: '#e5e7eb',
        minHeight: '100vh',
        margin: 0,
        padding: 24,
      }}
    >
      <h1
        style={{
          textAlign: 'center',
          marginBottom: 28,
          color: '#111827',
        }}
      >
        Cadastros - Sistema da Loja
      </h1>

      <div
        style={{
          background: '#ffffff',
          maxWidth: 1200,
          margin: '0 auto 32px auto',
          padding: '24px 28px',
          borderRadius: 8,
          boxShadow: '0 4px 16px rgba(0,0,0,0.10)',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 18,
            gap: 16,
          }}
        >
          <h2
            style={{
              margin: 0,
              fontSize: 22,
              color: '#111827',
            }}
          >
            Categorias
          </h2>

          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <button
              type="button"
              onClick={() => {
                setModo('consulta');
                setMensagem('');
                setErro('');
              }}
              style={{
                padding: '8px 16px',
                fontSize: 14,
                borderRadius: 4,
                border:
                  modo === 'consulta'
                    ? '1px solid #2563eb'
                    : '1px solid #d1d5db',
                cursor: 'pointer',
                backgroundColor: '#ffffff',
                color: modo === 'consulta' ? '#2563eb' : '#111827',
              }}
            >
              Consulta
            </button>

            <button
              type="button"
              onClick={abrirNovo}
              style={{
                padding: '8px 16px',
                fontSize: 14,
                borderRadius: 4,
                border: 'none',
                cursor: 'pointer',
                backgroundColor: '#2563eb',
                color: '#ffffff',
              }}
            >
              Cadastrar categoria
            </button>
          </div>
        </div>

        {(modo === 'novo' || modo === 'editar') && (
          <form
            onSubmit={handleSubmit}
            style={{
              marginBottom: 24,
              padding: 16,
              border: '1px solid #d1d5db',
              borderRadius: 6,
              backgroundColor: '#f9fafb',
            }}
          >
            <h3
              style={{
                marginTop: 0,
                marginBottom: 12,
                fontSize: 18,
                color: '#111827',
              }}
            >
              {modo === 'novo' ? 'Nova categoria' : 'Editar categoria'}
            </h3>

            {erro && (
              <p style={{ marginBottom: 12, fontSize: 14, color: '#dc2626' }}>
                {erro}
              </p>
            )}

            {mensagem && (
              <p style={{ marginBottom: 12, fontSize: 14, color: '#16a34a' }}>
                {mensagem}
              </p>
            )}

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'minmax(260px, 420px) minmax(260px, 420px)',
                gap: '14px 18px',
              }}
            >
              <div style={fieldStyle}>
                <label htmlFor="categoria" style={labelStyle}>
                  Categoria
                </label>
                <input
                  type="text"
                  id="categoria"
                  maxLength={50}
                  required
                  value={categoria}
                  onChange={(e) => setCategoria(e.target.value.toUpperCase())}
                  style={inputStyle}
                />
              </div>

              <div style={fieldStyle}>
                <label htmlFor="descricao" style={labelStyle}>
                  Descrição
                </label>
                <input
                  type="text"
                  id="descricao"
                  maxLength={50}
                  value={descricao}
                  onChange={(e) => setDescricao(e.target.value.toUpperCase())}
                  style={inputNormalStyle}
                />
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'flex-end',
                gap: 8,
                marginTop: 16,
              }}
            >
              <button
                type="button"
                onClick={fecharForm}
                style={{
                  padding: '8px 16px',
                  fontSize: 14,
                  borderRadius: 4,
                  border: 'none',
                  cursor: 'pointer',
                  backgroundColor: '#6b7280',
                  color: '#ffffff',
                }}
              >
                Cancelar
              </button>

              <button
                type="submit"
                style={{
                  padding: '8px 16px',
                  fontSize: 14,
                  borderRadius: 4,
                  border: 'none',
                  cursor: 'pointer',
                  backgroundColor: '#2563eb',
                  color: '#ffffff',
                }}
              >
                Salvar
              </button>
            </div>
          </form>
        )}

        {modo === 'consulta' && (
          <>
            <div
              style={{
                marginBottom: 16,
                display: 'flex',
                gap: 8,
                alignItems: 'center',
              }}
            >
              <input
                type="text"
                placeholder="Digite a categoria ou descrição..."
                value={filtro}
                onChange={(e) => {
                  const valor = e.target.value;
                  setFiltro(valor);
                  carregarCategorias(valor);
                }}
                style={{
                  padding: '6px 8px',
                  fontSize: 14,
                  borderRadius: 4,
                  border: '1px solid #9ca3af',
                  minWidth: 280,
                  color: '#000000',
                  backgroundColor: '#ffffff',
                }}
              />

              <button
                type="button"
                onClick={() => {
                  setFiltro('');
                  carregarCategorias('');
                }}
                style={{
                  padding: '6px 12px',
                  fontSize: 13,
                  borderRadius: 4,
                  border: 'none',
                  cursor: 'pointer',
                  backgroundColor: '#6b7280',
                  color: '#ffffff',
                }}
              >
                Limpar
              </button>
            </div>

            <h3
              style={{
                marginTop: 0,
                marginBottom: 12,
                fontSize: 18,
                borderBottom: '1px solid #d1d5db',
                paddingBottom: 6,
                color: '#111827',
              }}
            >
              Categorias cadastradas
            </h3>

            <div style={{ overflowX: 'auto' }}>
              <table
                style={{
                  width: '100%',
                  borderCollapse: 'collapse',
                  fontSize: 14,
                }}
              >
                <thead>
                  <tr>
                    <th style={thStyle}>ID</th>
                    <th style={thStyle}>Categoria</th>
                    <th style={thStyle}>Descrição</th>
                    <th style={thStyle}>Data inclusão</th>
                    <th style={thStyle}>Última alteração</th>
                    <th style={thStyle}>Usuário</th>
                    <th style={thStyle}>Ações</th>
                  </tr>
                </thead>

                <tbody>
                  {categorias.length === 0 && (
                    <tr>
                      <td colSpan={7} style={tdEmptyStyle}>
                        Nenhuma categoria encontrada.
                      </td>
                    </tr>
                  )}

                  {categorias.map((c) => (
                    <tr key={c.id_categoria}>
                      <td style={tdStyle}>{c.id_categoria}</td>
                      <td style={tdStyle}>{c.categoria}</td>
                      <td style={tdStyle}>{c.descricao || '-'}</td>
                      <td style={tdStyle}>{formatarData(c.data_inclusao)}</td>
                      <td style={tdStyle}>{formatarData(c.data_alteracao)}</td>
                      <td style={tdStyle}>{c.usuario || '-'}</td>
                      <td style={tdStyle}>
                        <button
                          type="button"
                          onClick={() => abrirEdicao(c)}
                          style={{
                            padding: '4px 8px',
                            fontSize: 12,
                            marginRight: 4,
                            borderRadius: 4,
                            border: 'none',
                            cursor: 'pointer',
                            backgroundColor: '#3b82f6',
                            color: '#ffffff',
                          }}
                        >
                          Editar
                        </button>

                        <button
                          type="button"
                          onClick={() => excluirCategoria(c)}
                          style={{
                            padding: '4px 8px',
                            fontSize: 12,
                            borderRadius: 4,
                            border: 'none',
                            cursor: 'pointer',
                            backgroundColor: '#ef4444',
                            color: '#ffffff',
                          }}
                        >
                          Excluir
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}