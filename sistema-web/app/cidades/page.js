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

const selectStyle = {
  padding: '6px 8px',
  fontSize: 14,
  border: '1px solid #9ca3af',
  borderRadius: 4,
  outline: 'none',
  color: '#000000',
  backgroundColor: '#ffffff',
};

const requiredMarkStyle = {
  color: '#dc2626',
  fontWeight: 700,
  marginLeft: 4,
};

export default function CidadesPage() {
  const usuario = 'ADMIN';

  const [cidades, setCidades] = useState([]);
  const [estados, setEstados] = useState([]);
  const [filtro, setFiltro] = useState('');
  const [modo, setModo] = useState('consulta');
  const [cidadeEdicao, setCidadeEdicao] = useState(null);

  const [cidade, setCidade] = useState('');
  const [ddd, setDdd] = useState('');
  const [idEstado, setIdEstado] = useState('');

  const [mensagem, setMensagem] = useState('');

  async function carregarCidades() {
    try {
      const resp = await fetch('/api/cidades');
      const data = await resp.json();

      if (!resp.ok) {
        console.error('Erro da API /api/cidades:', data);
        setCidades([]);
        return;
      }

      if (Array.isArray(data)) {
        setCidades(data);
      } else {
        console.error('Resposta inesperada de /api/cidades:', data);
        setCidades([]);
      }
    } catch (e) {
      console.error('Erro ao carregar cidades:', e);
      setCidades([]);
    }
  }

  async function carregarEstados() {
    try {
      const resp = await fetch('/api/estados');
      const data = await resp.json();

      if (!resp.ok) {
        console.error('Erro da API /api/estados:', data);
        setEstados([]);
        return;
      }

      if (Array.isArray(data)) {
        setEstados(data);
      } else {
        console.error('Resposta inesperada de /api/estados:', data);
        setEstados([]);
      }
    } catch (e) {
      console.error('Erro ao carregar estados:', e);
      setEstados([]);
    }
  }

  useEffect(() => {
    carregarCidades();
    carregarEstados();
  }, []);

  function abrirNovo() {
    setModo('novo');
    setCidadeEdicao(null);
    setCidade('');
    setDdd('');
    setIdEstado('');
    setMensagem('');
  }

  function abrirEdicao(reg) {
    setModo('editar');
    setCidadeEdicao(reg);
    setCidade(reg.cidade || '');
    setDdd(reg.ddd || '');
    // aceita tanto id_estado quanto idestado, mas guarda como string
    setIdEstado(
      reg.idestado
        ? String(reg.idestado)
        : reg.id_estado
        ? String(reg.id_estado)
        : ''
    );
    setMensagem('');
  }

  function fecharForm() {
    setModo('consulta');
    setCidade('');
    setDdd('');
    setIdEstado('');
    setCidadeEdicao(null);
    setMensagem('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setMensagem('');

    // validação mínima do front
    if (!cidade.trim() || !ddd.trim() || !idEstado) {
      setMensagem('Informe cidade, estado e DDD.');
      return;
    }

    try {
      const payload = {
        cidade: cidade.trim().toUpperCase(),
        ddd: ddd.trim().toUpperCase(),
        idestado: Number(idEstado),
        usuario,
      };

      console.log('PAYLOAD CIDADES:', payload);

      if (modo === 'novo') {
        const resp = await fetch('/api/cidades', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

        const data = await resp.json();

        if (!resp.ok) {
          setMensagem(data.message || 'Erro ao salvar.');
          return;
        }
      } else if (modo === 'editar' && cidadeEdicao) {
        const id = cidadeEdicao.idcidade ?? cidadeEdicao.id_cidade;

        const resp = await fetch(`/api/cidades/${id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

        const data = await resp.json();

        if (!resp.ok) {
          setMensagem(data.message || 'Erro ao atualizar.');
          return;
        }
      }

      await carregarCidades();
      fecharForm();
    } catch (error) {
      console.error('Erro ao salvar cidade:', error);
      setMensagem('Erro de conexão com o servidor.');
    }
  }

  async function excluirCidade(reg) {
    if (!confirm(`Confirma excluir a cidade "${reg.cidade}"?`)) return;

    try {
      const id = reg.idcidade ?? reg.id_cidade;

      const resp = await fetch(`/api/cidades/${id}`, {
        method: 'DELETE',
      });

      const data = await resp.json();

      if (!resp.ok) {
        alert(data.message || 'Erro ao excluir cidade.');
        return;
      }

      await carregarCidades();
    } catch (error) {
      console.error('Erro ao excluir cidade:', error);
      alert('Erro de conexão ao excluir.');
    }
  }

  const cidadesFiltradas = cidades.filter((c) => {
    if (!filtro.trim()) return true;
    const texto = filtro.trim().toLowerCase();

    return (
      (c.cidade || '').toLowerCase().includes(texto) ||
      (c.ddd || '').toLowerCase().includes(texto) ||
      (c.estado || '').toLowerCase().includes(texto) ||
      (c.uf || '').toLowerCase().includes(texto) ||
      (c.usuario || '').toLowerCase().includes(texto)
    );
  });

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
          maxWidth: 1650,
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
            Cidades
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
              Cadastrar cidade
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
              {modo === 'novo' ? 'Nova cidade' : 'Editar cidade'}
            </h3>

            <p
              style={{
                marginTop: 0,
                marginBottom: 16,
                fontSize: 13,
                color: '#6b7280',
              }}
            >
              Campos marcados com
              <span aria-hidden="true" style={requiredMarkStyle}>
                *
              </span>
              são obrigatórios.
            </p>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '2fr 1fr 2fr',
                gap: '14px 18px',
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                <label
                  htmlFor="cidade"
                  style={{ fontSize: 13, color: '#111111', fontWeight: 500 }}
                >
                  Cidade
                  <span aria-hidden="true" style={requiredMarkStyle}>
                    *
                  </span>
                </label>
                <input
                  type="text"
                  id="cidade"
                  name="cidade"
                  maxLength={60}
                  required
                  aria-required="true"
                  value={cidade}
                  onChange={(e) => setCidade(e.target.value.toUpperCase())}
                  style={inputStyle}
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                <label
                  htmlFor="ddd"
                  style={{ fontSize: 13, color: '#111111', fontWeight: 500 }}
                >
                  DDD
                  <span aria-hidden="true" style={requiredMarkStyle}>
                    *
                  </span>
                </label>
                <input
                  type="text"
                  id="ddd"
                  name="ddd"
                  maxLength={5}
                  required
                  aria-required="true"
                  value={ddd}
                  onChange={(e) => setDdd(e.target.value.toUpperCase())}
                  style={inputStyle}
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                <label
                  htmlFor="idestado"
                  style={{ fontSize: 13, color: '#111111', fontWeight: 500 }}
                >
                  Estado
                  <span aria-hidden="true" style={requiredMarkStyle}>
                    *
                  </span>
                </label>
                <select
                  id="idestado"
                  name="idestado"
                  required
                  aria-required="true"
                  value={idEstado}
                  onChange={(e) => setIdEstado(e.target.value)}
                  style={selectStyle}
                >
                  <option value="">Selecione</option>
                  {estados.map((e) => (
                    <option
                      key={e.id_estado ?? e.idestado}
                      value={e.id_estado ?? e.idestado}
                    >
                      {e.estado} - {e.uf}
                    </option>
                  ))}
                </select>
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
                onChange={(e) => setFiltro(e.target.value)}
                placeholder="Filtrar por cidade, DDD, estado, UF ou usuário"
                style={{
                  ...inputStyle,
                  minWidth: 420,
                  textTransform: 'none',
                }}
              />

              <button
                type="button"
                onClick={() => setFiltro('')}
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
              Cidades cadastradas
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
                    <th style={thStyle}>Cidade</th>
                    <th style={thStyle}>DDD</th>
                    <th style={thStyle}>Estado</th>
                    <th style={thStyle}>UF</th>
                    <th style={thStyle}>Data inclusão</th>
                    <th style={thStyle}>Última alteração</th>
                    <th style={thStyle}>Usuário</th>
                    <th style={thStyle}>Ações</th>
                  </tr>
                </thead>

                <tbody>
                  {cidadesFiltradas.length === 0 && (
                    <tr>
                      <td colSpan={9} style={tdEmptyStyle}>
                        Nenhuma cidade encontrada.
                      </td>
                    </tr>
                  )}

                  {cidadesFiltradas.map((c) => (
                    <tr key={c.id_cidade ?? c.idcidade}>
                      <td style={tdStyle}>{c.id_cidade ?? c.idcidade}</td>
                      <td style={tdStyle}>{c.cidade}</td>
                      <td style={tdStyle}>{c.ddd}</td>
                      <td style={tdStyle}>{c.estado}</td>
                      <td style={tdStyle}>{c.uf}</td>
                      <td style={tdStyle}>
                        {c.data_inclusao
                          ? new Date(c.data_inclusao).toLocaleString('pt-BR', {
                              day: '2-digit',
                              month: '2-digit',
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                              second: '2-digit',
                            })
                          : '-'}
                      </td>
                      <td style={tdStyle}>
                        {c.data_alteracao
                          ? new Date(c.data_alteracao).toLocaleString('pt-BR', {
                              day: '2-digit',
                              month: '2-digit',
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                              second: '2-digit',
                            })
                          : '-'}
                      </td>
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
                          onClick={() => excluirCidade(c)}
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