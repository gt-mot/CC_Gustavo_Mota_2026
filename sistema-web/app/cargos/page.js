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
  textTransform: 'uppercase',
};

function formatarData(data) {
  if (!data) return '-';
  const dataObj = new Date(data);
  if (Number.isNaN(dataObj.getTime())) return '-';
  return dataObj.toLocaleDateString('pt-BR');
}

export default function CargosPage() {
  const usuario = 'ADMIN';

  const [cargos, setCargos] = useState([]);
  const [filtro, setFiltro] = useState('');
  const [modo, setModo] = useState('consulta');
  const [cargoEdicao, setCargoEdicao] = useState(null);
  const [cargo, setCargo] = useState('');
  const [mensagem, setMensagem] = useState('');

  async function lerResposta(resp) {
    const contentType = resp.headers.get('content-type') || '';
    const texto = await resp.text();

    if (!contentType.includes('application/json')) {
      console.error('Resposta não JSON:', texto);
      throw new Error('A API retornou HTML/texto em vez de JSON.');
    }

    return JSON.parse(texto);
  }

  async function carregarCargos(filtroLocal = '') {
    try {
      let url = '/api/cargos';

      if (filtroLocal.trim()) {
        const params = new URLSearchParams();
        params.append('filtro', filtroLocal);
        url += `?${params.toString()}`;
      }

      const resp = await fetch(url, {
        cache: 'no-store',
      });

      const data = await lerResposta(resp);

      if (!resp.ok) {
        console.error('Erro da API /api/cargos:', data);
        setCargos([]);
        return;
      }

      if (Array.isArray(data)) {
        setCargos(data);
      } else {
        console.error('Resposta inesperada de /api/cargos:', data);
        setCargos([]);
      }
    } catch (e) {
      console.error('Erro ao carregar cargos:', e);
      setCargos([]);
    }
  }

  useEffect(() => {
    carregarCargos();
  }, []);

  function abrirNovo() {
    setModo('novo');
    setCargoEdicao(null);
    setCargo('');
    setMensagem('');
  }

  function abrirEdicao(reg) {
    setModo('editar');
    setCargoEdicao(reg);
    setCargo(reg.cargo || '');
    setMensagem('');
  }

  function fecharForm() {
    setModo('consulta');
    setCargo('');
    setCargoEdicao(null);
    setMensagem('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setMensagem('');

    try {
      if (!cargo.trim()) {
        setMensagem('Informe o cargo.');
        return;
      }

      if (modo === 'novo') {
        const resp = await fetch('/api/cargos', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ cargo, usuario }),
        });

        const data = await lerResposta(resp);

        if (!resp.ok) {
          setMensagem(data.message || 'Erro ao salvar.');
          return;
        }
      } else if (modo === 'editar' && cargoEdicao) {
        const resp = await fetch(`/api/cargos/${cargoEdicao.id_cargo}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ cargo, usuario }),
        });

        const data = await lerResposta(resp);

        if (!resp.ok) {
          setMensagem(data.message || 'Erro ao atualizar.');
          return;
        }
      }

      await carregarCargos(filtro);
      fecharForm();
    } catch (error) {
      console.error('Erro ao salvar cargo:', error);
      setMensagem(error.message || 'Erro ao salvar cargo.');
    }
  }

  async function excluirCargo(reg) {
    if (!confirm(`Confirma excluir o cargo "${reg.cargo}"?`)) return;

    try {
      const resp = await fetch(`/api/cargos/${reg.id_cargo}`, {
        method: 'DELETE',
      });

      const data = await lerResposta(resp);

      if (!resp.ok) {
        alert(data.message || 'Erro ao excluir cargo.');
        return;
      }

      await carregarCargos(filtro);
    } catch (error) {
      console.error('Erro ao excluir cargo:', error);
      alert(error.message || 'Erro ao excluir cargo.');
    }
  }

  function limparFiltro() {
    setFiltro('');
    carregarCargos('');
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
          maxWidth: 1400,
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
            Cargos
          </h2>

          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <button
              type="button"
              onClick={() => {
                setModo('consulta');
                setMensagem('');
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
              Cadastrar cargo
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
              {modo === 'novo' ? 'Novo cargo' : 'Editar cargo'}
            </h3>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '320px',
                gap: '14px 18px',
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                <label
                  htmlFor="cargo"
                  style={{ fontSize: 13, color: '#111111', fontWeight: 500 }}
                >
                  Cargo
                </label>
                <input
                  type="text"
                  id="cargo"
                  name="cargo"
                  maxLength={30}
                  required
                  value={cargo}
                  onChange={(e) => setCargo(e.target.value.toUpperCase())}
                  style={{
                    ...inputStyle,
                    width: '320px',
                  }}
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

            {mensagem && (
              <p style={{ marginTop: 12, fontSize: 14, color: '#dc2626' }}>
                {mensagem}
              </p>
            )}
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
                value={filtro}
                onChange={(e) => {
                  const valor = e.target.value.toUpperCase();
                  setFiltro(valor);
                  carregarCargos(valor);
                }}
                style={{
                  ...inputStyle,
                  minWidth: 320,
                }}
              />

              <button
                type="button"
                onClick={limparFiltro}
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
              Cargos cadastrados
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
                    <th style={thStyle}>Cargo</th>
                    <th style={thStyle}>Data inclusão</th>
                    <th style={thStyle}>Última alteração</th>
                    <th style={thStyle}>Usuário</th>
                    <th style={thStyle}>Ações</th>
                  </tr>
                </thead>

                <tbody>
                  {cargos.length === 0 && (
                    <tr>
                      <td colSpan={6} style={tdEmptyStyle}>
                        Nenhum cargo encontrado.
                      </td>
                    </tr>
                  )}

                  {cargos.map((c) => (
                    <tr key={c.id_cargo}>
                      <td style={tdStyle}>{c.id_cargo}</td>
                      <td style={tdStyle}>{c.cargo}</td>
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
                          onClick={() => excluirCargo(c)}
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