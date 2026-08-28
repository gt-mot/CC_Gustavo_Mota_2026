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

const selectStyle = {
  padding: '6px 8px',
  fontSize: 14,
  border: '1px solid #9ca3af',
  borderRadius: 4,
  outline: 'none',
  color: '#000000',
  backgroundColor: '#ffffff',
  width: '100%',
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

  const dataObj = new Date(data);
  if (Number.isNaN(dataObj.getTime())) return '-';

  return dataObj.toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export default function EstadosPage() {
  const usuario = 'ADMIN';

  const [estados, setEstados] = useState([]);
  const [paises, setPaises] = useState([]);
  const [filtro, setFiltro] = useState('');
  const [modo, setModo] = useState('consulta');
  const [estadoEdicao, setEstadoEdicao] = useState(null);

  const [estado, setEstado] = useState('');
  const [uf, setUf] = useState('');
  const [idPais, setIdPais] = useState('');

  const [mensagem, setMensagem] = useState('');
  const [erro, setErro] = useState('');

  async function carregarEstados(filtroLocal = '') {
    try {
      let url = '/api/estados';

      if (filtroLocal.trim()) {
        const params = new URLSearchParams();
        params.append('filtro', filtroLocal.trim());
        url = `/api/estados?${params.toString()}`;
      }

      const resp = await fetch(url);
      const data = await resp.json();

      if (!resp.ok) {
        console.error('Erro da API /api/estados:', data);
        setEstados([]);
        return;
      }

      if (Array.isArray(data)) {
        setEstados(data);
      } else if (data && Array.isArray(data.data)) {
        setEstados(data.data);
      } else {
        console.error('Resposta inesperada de /api/estados:', data);
        setEstados([]);
      }
    } catch (e) {
      console.error('Erro ao carregar estados:', e);
      setEstados([]);
    }
  }

  async function carregarPaises() {
    try {
      const resp = await fetch('/api/paises');
      const data = await resp.json();

      if (!resp.ok) {
        console.error('Erro da API /api/paises:', data);
        setPaises([]);
        return;
      }

      if (Array.isArray(data)) {
        setPaises(data);
      } else if (data && Array.isArray(data.data)) {
        setPaises(data.data);
      } else {
        console.error('Resposta inesperada de /api/paises:', data);
        setPaises([]);
      }
    } catch (e) {
      console.error('Erro ao carregar países:', e);
      setPaises([]);
    }
  }

  useEffect(() => {
    carregarEstados();
    carregarPaises();
  }, []);

  function limparFormulario() {
    setEstado('');
    setUf('');
    setIdPais('');
    setEstadoEdicao(null);
    setMensagem('');
    setErro('');
  }

  function abrirNovo() {
    limparFormulario();
    setModo('novo');
  }

  function abrirEdicao(reg) {
    setModo('editar');
    setEstadoEdicao(reg);
    setEstado(reg.estado || '');
    setUf(reg.uf || '');
    setIdPais(reg.id_pais ? String(reg.id_pais) : '');
    setMensagem('');
    setErro('');
  }

  function fecharForm() {
    setModo('consulta');
    limparFormulario();
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setMensagem('');
    setErro('');

    if (!estado.trim()) {
      setErro('Estado é obrigatório.');
      return;
    }

    if (!uf.trim()) {
      setErro('UF é obrigatória.');
      return;
    }

    if (!idPais) {
      setErro('País é obrigatório.');
      return;
    }

    try {
      const payload = {
        estado: estado.trim().toUpperCase(),
        uf: uf.trim().toUpperCase(),
        id_pais: Number(idPais),
        usuario,
      };

      let resp;

      if (modo === 'editar' && estadoEdicao) {
        resp = await fetch(`/api/estados/${estadoEdicao.id_estado}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      } else {
        resp = await fetch('/api/estados', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      }

      const data = await resp.json();

      if (!resp.ok) {
        setErro(data.message || 'Erro ao salvar estado.');
        return;
      }

      await carregarEstados(filtro);
      fecharForm();
    } catch (error) {
      console.error('Erro ao salvar estado:', error);
      setErro('Erro de conexão com o servidor.');
    }
  }

  async function excluirEstado(reg) {
    if (!confirm(`Confirma excluir o estado "${reg.estado}"?`)) return;

    try {
      const resp = await fetch(`/api/estados/${reg.id_estado}`, {
        method: 'DELETE',
      });

      const data = await resp.json();

      if (!resp.ok) {
        alert(data.message || 'Erro ao excluir estado.');
        return;
      }

      await carregarEstados(filtro);
    } catch (error) {
      console.error('Erro ao excluir estado:', error);
      alert('Erro de conexão ao excluir.');
    }
  }

  function limparFiltro() {
    setFiltro('');
    carregarEstados('');
  }

  const estadosFiltrados = estados.filter((e) => {
    if (!filtro.trim()) return true;

    const texto = filtro.trim().toLowerCase();

    return (
      (e.estado || '').toLowerCase().includes(texto) ||
      (e.uf || '').toLowerCase().includes(texto) ||
      (e.pais || '').toLowerCase().includes(texto) ||
      (e.usuario || '').toLowerCase().includes(texto)
    );
  });

  return (
    <div style={{ fontFamily: 'Arial, sans-serif', backgroundColor: '#e5e7eb', minHeight: '100vh', margin: 0, padding: 24 }}>
      <h1 style={{ textAlign: 'center', marginBottom: 28, color: '#111827' }}>
        Cadastros - Sistema da Loja
      </h1>

      <div
        style={{
          background: '#ffffff',
          maxWidth: 1500,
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
          <h2 style={{ margin: 0, fontSize: 22, color: '#111827' }}>Estados</h2>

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
                border: modo === 'consulta' ? '1px solid #2563eb' : '1px solid #d1d5db',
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
              Cadastrar estado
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
            <h3 style={{ marginTop: 0, marginBottom: 12, fontSize: 18, color: '#111827' }}>
              {modo === 'novo' ? 'Novo estado' : 'Editar estado'}
            </h3>

            <p style={{ marginTop: 0, marginBottom: 16, fontSize: 13, color: '#6b7280' }}>
              Campos marcados com * são obrigatórios.
            </p>

            {erro ? (
              <p style={{ marginBottom: 12, fontSize: 14, color: '#dc2626' }}>{erro}</p>
            ) : null}

            {mensagem ? (
              <p style={{ marginBottom: 12, fontSize: 14, color: '#16a34a' }}>{mensagem}</p>
            ) : null}

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '2fr 1fr 2fr',
                gap: '14px 18px',
              }}
            >
              <div style={fieldStyle}>
                <label htmlFor="estado" style={labelStyle}>
                  Estado *
                </label>
                <input
                  type="text"
                  id="estado"
                  maxLength={50}
                  required
                  value={estado}
                  onChange={(e) => setEstado(e.target.value.toUpperCase())}
                  style={inputStyle}
                />
              </div>

              <div style={fieldStyle}>
                <label htmlFor="uf" style={labelStyle}>
                  UF *
                </label>
                <input
                  type="text"
                  id="uf"
                  maxLength={3}
                  required
                  value={uf}
                  onChange={(e) => setUf(e.target.value.toUpperCase())}
                  style={inputStyle}
                />
              </div>

              <div style={fieldStyle}>
                <label htmlFor="id_pais" style={labelStyle}>
                  País *
                </label>
                <select
                  id="id_pais"
                  required
                  value={idPais}
                  onChange={(e) => setIdPais(e.target.value)}
                  style={selectStyle}
                >
                  <option value="">Selecione...</option>
                  {paises.map((p) => (
                    <option key={p.id_pais || p.idpais} value={p.id_pais || p.idpais}>
                      {p.pais}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 16 }}>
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
            <div style={{ marginBottom: 16, display: 'flex', gap: 8, alignItems: 'center' }}>
              <input
                type="text"
                placeholder="Digite estado, UF, país ou usuário..."
                value={filtro}
                onChange={(e) => setFiltro(e.target.value)}
                style={{
                  ...inputStyle,
                  maxWidth: 420,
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
              Estados cadastrados
            </h3>

            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
                <thead>
                  <tr>
                    <th style={thStyle}>ID</th>
                    <th style={thStyle}>Estado</th>
                    <th style={thStyle}>UF</th>
                    <th style={thStyle}>País</th>
                    <th style={thStyle}>Data inclusão</th>
                    <th style={thStyle}>Última alteração</th>
                    <th style={thStyle}>Usuário</th>
                    <th style={thStyle}>Ações</th>
                  </tr>
                </thead>

                <tbody>
                  {estadosFiltrados.length === 0 ? (
                    <tr>
                      <td colSpan={8} style={tdEmptyStyle}>
                        Nenhum estado encontrado.
                      </td>
                    </tr>
                  ) : (
                    estadosFiltrados.map((e) => (
                      <tr key={e.id_estado}>
                        <td style={tdStyle}>{e.id_estado}</td>
                        <td style={tdStyle}>{e.estado}</td>
                        <td style={tdStyle}>{e.uf}</td>
                        <td style={tdStyle}>{e.pais}</td>
                        <td style={tdStyle}>{formatarData(e.data_inclusao)}</td>
                        <td style={tdStyle}>{formatarData(e.data_alteracao)}</td>
                        <td style={tdStyle}>{e.usuario || '-'}</td>
                        <td style={tdStyle}>
                          <button
                            type="button"
                            onClick={() => abrirEdicao(e)}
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
                            onClick={() => excluirEstado(e)}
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
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}