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

export default function FormasPagamentoPage() {
  const usuarioPadrao = 'ADMIN';

  const [formas, setFormas] = useState([]);
  const [filtro, setFiltro] = useState('');
  const [modo, setModo] = useState('consulta');
  const [formaEdicao, setFormaEdicao] = useState(null);

  const [formaPagamento, setFormaPagamento] = useState('');
  const [ativo, setAtivo] = useState(true);
  const [mensagem, setMensagem] = useState('');
  const [erro, setErro] = useState('');

  async function carregarFormas(filtroLocal) {
    try {
      let url = '/api/formas_pagamento';

      if (filtroLocal && filtroLocal.trim()) {
        const params = new URLSearchParams();
        params.append('filtro', filtroLocal.trim());
        url += `?${params.toString()}`;
      }

      const resp = await fetch(url);
      const data = await resp.json();

      if (Array.isArray(data)) {
        setFormas(data);
      } else if (Array.isArray(data.data)) {
        setFormas(data.data);
      } else {
        setFormas([]);
      }
    } catch (error) {
      console.error('Erro ao carregar formas de pagamento:', error);
      setFormas([]);
    }
  }

  useEffect(() => {
    carregarFormas();
  }, []);

  function limparFormulario() {
  setFormaPagamento('');
  setAtivo(true);
  setMensagem('');
  setErro('');
  setFormaEdicao(null);
}

 function abrirNovo() {
  limparFormulario();
  setModo('novo');
}

  function abrirEdicao(reg) {
    setModo('editar');
    setFormaEdicao(reg);
    setFormaPagamento(reg.forma_pagamento || '');
    setAtivo(reg.ativo === 0 ? false : true);
    setMensagem('');
    setErro('');
  }

  function fecharForm() {
    limparFormulario();
    setModo('consulta');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setMensagem('');
    setErro('');

    if (!formaPagamento.trim()) {
      setErro('Forma de pagamento obrigatória.');
      return;
    }

    const payload = {
      forma_pagamento: formaPagamento.trim().toUpperCase(),
      ativo,
      usuario: usuarioPadrao,
    };

    try {
      let resp;

      if (modo === 'editar' && formaEdicao) {
        resp = await fetch(
          `/api/formas_pagamento/${formaEdicao.id_forma_pagamento}`,
          {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          },
        );
      } else {
        resp = await fetch('/api/formas_pagamento', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      }

      const data = await resp.json();

      if (!resp.ok) {
        setErro(data.message || 'Erro ao salvar forma de pagamento.');
        return;
      }

      setMensagem(
        modo === 'editar'
          ? 'Forma de pagamento atualizada com sucesso!'
          : 'Forma de pagamento cadastrada com sucesso!',
      );

      await carregarFormas(filtro);
      fecharForm();
    } catch (error) {
      console.error('Erro ao salvar forma de pagamento:', error);
      setErro('Erro de conexão com o servidor.');
    }
  }

  async function excluirForma(reg) {
    if (!confirm(`Confirma excluir a forma de pagamento "${reg.forma_pagamento}"?`)) {
      return;
    }

    try {
      const resp = await fetch(
        `/api/formas_pagamento/${reg.id_forma_pagamento}`,
        { method: 'DELETE' },
      );

      const data = await resp.json();

      if (!resp.ok) {
        alert(data.message || 'Erro ao excluir forma de pagamento.');
        return;
      }

      await carregarFormas(filtro);
    } catch (error) {
      console.error('Erro ao excluir forma de pagamento:', error);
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
          maxWidth: 1100,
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
            Formas de Pagamento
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
              Cadastrar forma de pagamento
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
              {modo === 'novo'
                ? 'Nova forma de pagamento'
                : 'Editar forma de pagamento'}
            </h3>

            {erro && (
              <p
                style={{
                  marginBottom: 12,
                  fontSize: 14,
                  color: '#dc2626',
                }}
              >
                {erro}
              </p>
            )}

            {mensagem && (
              <p
                style={{
                  marginBottom: 12,
                  fontSize: 14,
                  color: '#16a34a',
                }}
              >
                {mensagem}
              </p>
            )}

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '2fr 1fr',
                gap: '14px 18px',
              }}
            >
              <div style={fieldStyle}>
                <label htmlFor="formaPagamento" style={labelStyle}>
                  Forma de pagamento
                </label>
                <input
                  type="text"
                  id="formaPagamento"
                  maxLength={50}
                  required
                  value={formaPagamento}
                  onChange={(e) =>
                    setFormaPagamento(e.target.value.toUpperCase())
                  }
                  style={inputStyle}
                />
              </div>

             {modo === 'editar' && (
  <div style={fieldStyle}>
    <label htmlFor="ativo" style={labelStyle}>
      Ativo
    </label>
    <select
      id="ativo"
      value={ativo ? 'S' : 'N'}
      onChange={(e) => setAtivo(e.target.value === 'S')}
      style={inputStyle}
    >
      <option value="S">SIM</option>
      <option value="N">NÃO</option>
    </select>
  </div>
)}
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
                placeholder="Digite descrição ou usuário..."
                value={filtro}
                onChange={(e) => {
                  const valor = e.target.value;
                  setFiltro(valor);
                  carregarFormas(valor);
                }}
                style={{
                  ...inputStyle,
                  minWidth: 320,
                }}
              />
              <button
                type="button"
                onClick={() => {
                  setFiltro('');
                  carregarFormas('');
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
              Formas de pagamento cadastradas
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
                    <th style={thStyle}>Forma de pagamento</th>
                    <th style={thStyle}>Ativo</th>
                    <th style={thStyle}>Inclusão</th>
                    <th style={thStyle}>Última alteração</th>
                    <th style={thStyle}>Usuário</th>
                    <th style={thStyle}>Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {formas.length === 0 && (
                    <tr>
                      <td colSpan={7} style={tdEmptyStyle}>
                        Nenhuma forma de pagamento encontrada.
                      </td>
                    </tr>
                  )}

                  {formas.map((f) => (
                    <tr key={f.id_forma_pagamento}>
                      <td style={tdStyle}>{f.id_forma_pagamento}</td>
                      <td style={tdStyle}>{f.forma_pagamento}</td>
                      <td style={tdStyle}>{f.ativo ? 'SIM' : 'NÃO'}</td>
                      <td style={tdStyle}>
                        {f.data_inclusao
                          ? new Date(f.data_inclusao).toLocaleString('pt-BR', {
                              day: '2-digit',
                              month: '2-digit',
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            })
                          : '-'}
                      </td>
                      <td style={tdStyle}>
                        {f.data_alteracao
                          ? new Date(f.data_alteracao).toLocaleString('pt-BR', {
                              day: '2-digit',
                              month: '2-digit',
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            })
                          : '-'}
                      </td>
                      <td style={tdStyle}>{f.usuario || '-'}</td>
                      <td style={tdStyle}>
                        <button
                          type="button"
                          onClick={() => abrirEdicao(f)}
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
                          onClick={() => excluirForma(f)}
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