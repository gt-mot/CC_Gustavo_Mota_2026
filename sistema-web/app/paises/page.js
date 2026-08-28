'use client';

import { useEffect, useState } from 'react';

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

export default function PaisesPage() {
  const usuario = 'ADMIN';

  const [paises, setPaises] = useState([]);
  const [filtro, setFiltro] = useState('');
  const [modo, setModo] = useState('consulta');
  const [paisEdicao, setPaisEdicao] = useState(null);

  const [pais, setPais] = useState('');
  const [sigla, setSigla] = useState('');
  const [ddi, setDdi] = useState('');
  const [moeda, setMoeda] = useState('');

  const [mensagem, setMensagem] = useState('');
  const [erro, setErro] = useState('');

  async function carregarPaises(filtroLocal = '') {
    try {
      let url = '/api/paises';

      if (filtroLocal.trim()) {
        const params = new URLSearchParams();
        params.append('filtro', filtroLocal.trim());
        url = `/api/paises?${params.toString()}`;
      }

      const resp = await fetch(url);
      const data = await resp.json();

      if (!resp.ok) {
        console.error('Erro da API /api/paises', data);
        setPaises([]);
        return;
      }

      if (Array.isArray(data)) {
        setPaises(data);
      } else if (data && Array.isArray(data.data)) {
        setPaises(data.data);
      } else {
        console.error('Resposta inesperada de /api/paises', data);
        setPaises([]);
      }
    } catch (e) {
      console.error('Erro ao carregar países', e);
      setPaises([]);
    }
  }

  useEffect(() => {
    carregarPaises();
  }, []);

  function limparFormulario() {
    setPais('');
    setSigla('');
    setDdi('');
    setMoeda('');
    setPaisEdicao(null);
    setMensagem('');
    setErro('');
  }

  function abrirNovo() {
    limparFormulario();
    setModo('novo');
  }

  function abrirEdicao(reg) {
    setModo('editar');
    setPaisEdicao(reg);
    setPais(reg.pais || '');
    setSigla(reg.sigla || '');
    setDdi(reg.ddi || '');
    setMoeda(reg.moeda || '');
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

    if (!pais.trim()) {
      setErro('País é obrigatório.');
      return;
    }

    if (!sigla.trim()) {
      setErro('Sigla é obrigatória.');
      return;
    }

    if (!ddi.trim()) {
      setErro('DDI é obrigatório.');
      return;
    }

    if (!moeda.trim()) {
      setErro('Moeda é obrigatória.');
      return;
    }

    try {
      const payload = {
        pais: pais.trim().toUpperCase(),
        sigla: sigla.trim().toUpperCase(),
        ddi: ddi.trim().toUpperCase(),
        moeda: moeda.trim().toUpperCase(),
        usuario,
      };

      let resp;

      if (modo === 'editar' && paisEdicao) {
        resp = await fetch(`/api/paises/${paisEdicao.idpais || paisEdicao.id_pais}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      } else {
        resp = await fetch('/api/paises', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      }

      const data = await resp.json();

      if (!resp.ok) {
        setErro(data.message || 'Erro ao salvar país.');
        return;
      }

      await carregarPaises(filtro);
      fecharForm();
    } catch (error) {
      console.error('Erro ao salvar país', error);
      setErro('Erro de conexão com o servidor.');
    }
  }

  async function excluirPais(reg) {
    const id = reg.idpais || reg.id_pais;

    if (!confirm(`Confirma excluir o país ${reg.pais}?`)) return;

    try {
      const resp = await fetch(`/api/paises/${id}`, {
        method: 'DELETE',
      });

      const data = await resp.json();

      if (!resp.ok) {
        alert(data.message || 'Erro ao excluir país.');
        return;
      }

      await carregarPaises(filtro);
    } catch (error) {
      console.error('Erro ao excluir país', error);
      alert('Erro de conexão ao excluir.');
    }
  }

  function limparFiltro() {
    setFiltro('');
    carregarPaises('');
  }

  return (
    <div style={{ fontFamily: 'Arial, sans-serif', backgroundColor: '#e5e7eb', minHeight: '100vh', margin: 0, padding: 24 }}>
      <h1 style={{ textAlign: 'center', marginBottom: 28, color: '#111827' }}>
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
          <h2 style={{ margin: 0, fontSize: 22, color: '#111827' }}>Países</h2>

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
              Cadastrar país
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
              {modo === 'novo' ? 'Novo país' : 'Editar país'}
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
                gridTemplateColumns: '2fr 1fr 1fr 1.5fr',
                gap: '14px 18px',
              }}
            >
              <div style={fieldStyle}>
                <label htmlFor="pais" style={labelStyle}>
                  País *
                </label>
                <input
                  type="text"
                  id="pais"
                  maxLength={50}
                  required
                  value={pais}
                  onChange={(e) => setPais(e.target.value.toUpperCase())}
                  style={inputStyle}
                />
              </div>

              <div style={fieldStyle}>
                <label htmlFor="sigla" style={labelStyle}>
                  Sigla *
                </label>
                <input
                  type="text"
                  id="sigla"
                  maxLength={3}
                  required
                  value={sigla}
                  onChange={(e) => setSigla(e.target.value.toUpperCase())}
                  style={inputStyle}
                />
              </div>

              <div style={fieldStyle}>
                <label htmlFor="ddi" style={labelStyle}>
                  DDI *
                </label>
                <input
                  type="text"
                  id="ddi"
                  maxLength={5}
                  required
                  value={ddi}
                  onChange={(e) => setDdi(e.target.value.toUpperCase())}
                  style={inputStyle}
                />
              </div>

              <div style={fieldStyle}>
                <label htmlFor="moeda" style={labelStyle}>
                  Moeda *
                </label>
                <input
                  type="text"
                  id="moeda"
                  maxLength={25}
                  required
                  value={moeda}
                  onChange={(e) => setMoeda(e.target.value.toUpperCase())}
                  style={inputStyle}
                />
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
                placeholder="Digite país, sigla, ddi, moeda ou usuário..."
                value={filtro}
                onChange={(e) => {
                  const valor = e.target.value;
                  setFiltro(valor);
                  carregarPaises(valor);
                }}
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
              Países cadastrados
            </h3>

            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
                <thead>
                  <tr>
                    <th style={thStyle}>ID</th>
                    <th style={thStyle}>País</th>
                    <th style={thStyle}>Sigla</th>
                    <th style={thStyle}>DDI</th>
                    <th style={thStyle}>Moeda</th>
                    <th style={thStyle}>Data inclusão</th>
                    <th style={thStyle}>Última alteração</th>
                    <th style={thStyle}>Usuário</th>
                    <th style={thStyle}>Ações</th>
                  </tr>
                </thead>

                <tbody>
                  {paises.length === 0 ? (
                    <tr>
                      <td colSpan={9} style={tdEmptyStyle}>
                        Nenhum país encontrado.
                      </td>
                    </tr>
                  ) : (
                    paises.map((p) => (
                      <tr key={p.idpais || p.id_pais}>
                        <td style={tdStyle}>{p.idpais || p.id_pais}</td>
                        <td style={tdStyle}>{p.pais}</td>
                        <td style={tdStyle}>{p.sigla}</td>
                        <td style={tdStyle}>{p.ddi}</td>
                        <td style={tdStyle}>{p.moeda}</td>
                        <td style={tdStyle}>{formatarData(p.datainclusao || p.data_inclusao)}</td>
                        <td style={tdStyle}>{formatarData(p.dataalteracao || p.data_alteracao)}</td>
                        <td style={tdStyle}>{p.usuario || '-'}</td>
                        <td style={tdStyle}>
                          <button
                            type="button"
                            onClick={() => abrirEdicao(p)}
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
                            onClick={() => excluirPais(p)}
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