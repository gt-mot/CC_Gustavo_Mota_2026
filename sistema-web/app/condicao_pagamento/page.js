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

const modalOverlayStyle = {
  position: 'fixed',
  inset: 0,
  backgroundColor: 'rgba(0,0,0,0.45)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  zIndex: 2000,
  padding: 16,
};

const modalBoxStyle = {
  width: '100%',
  maxWidth: 900,
  backgroundColor: '#ffffff',
  borderRadius: 10,
  boxShadow: '0 10px 30px rgba(0,0,0,0.20)',
  padding: 20,
  maxHeight: '90vh',
  overflowY: 'auto',
};

export default function CondicaoPagamentoPage() {
  const usuarioPadrao = 'ADMIN';

  const [condicoes, setCondicoes] = useState([]);
  const [formas, setFormas] = useState([]);

  const [modo, setModo] = useState('consulta');
  const [condicaoEdicao, setCondicaoEdicao] = useState(null);

  const [condPagamento, setCondPagamento] = useState('');
  const [numParcelas, setNumParcelas] = useState(1);
  const [taxaJuros, setTaxaJuros] = useState('0');
  const [multa, setMulta] = useState('0');
  const [desconto, setDesconto] = useState('0');
  const [ativo, setAtivo] = useState(true);

  const [parcelas, setParcelas] = useState([
    {
      numero_parcela: 1,
      dias_vencimento: 30,
      percentual: 100,
      id_forma_pagamento: '',
    },
  ]);

  const [filtro, setFiltro] = useState('');
  const [mensagem, setMensagem] = useState('');
  const [erro, setErro] = useState('');

  const [modalFormaAberto, setModalFormaAberto] = useState(false);
  const [modoModalForma, setModoModalForma] = useState('consulta');
  const [filtroFormaModal, setFiltroFormaModal] = useState('');
  const [formaNova, setFormaNova] = useState('');
  const [formaEdicaoModal, setFormaEdicaoModal] = useState(null);
  const [ativoFormaModal, setAtivoFormaModal] = useState(true);
  const [mensagemModalForma, setMensagemModalForma] = useState('');
  const [erroModalForma, setErroModalForma] = useState('');
  const [indiceParcelaForma, setIndiceParcelaForma] = useState(null);

  const totalPercentual = parcelas.reduce(
    (acc, p) => acc + Number(p.percentual || 0),
    0,
  );

  const totalPercentualArredondado = Number(totalPercentual.toFixed(2));
  const diferencaPercentual = Number((100 - totalPercentualArredondado).toFixed(2));
  const totalPercentualFormatado = totalPercentualArredondado.toFixed(2);
  const diferencaPercentualFormatada = Math.abs(diferencaPercentual).toFixed(2);

  async function carregarFormas() {
    try {
      const resp = await fetch('/api/formas_pagamento');
      const data = await resp.json();

      if (Array.isArray(data)) {
        setFormas(data);
      } else if (Array.isArray(data.data)) {
        setFormas(data.data);
      } else {
        setFormas([]);
      }
    } catch (e) {
      console.error('Erro ao carregar formas de pagamento:', e);
      setFormas([]);
    }
  }

  async function carregarCondicoes(filtroLocal) {
    try {
      let url = '/api/condicao_pagamento';

      if (filtroLocal && filtroLocal.trim()) {
        const params = new URLSearchParams();
        params.append('filtro', filtroLocal.trim());
        url += `?${params.toString()}`;
      }

      const resp = await fetch(url);
      const data = await resp.json();

      if (Array.isArray(data)) {
        setCondicoes(data);
      } else if (Array.isArray(data.data)) {
        setCondicoes(data.data);
      } else {
        setCondicoes([]);
      }
    } catch (e) {
      console.error('Erro ao carregar condições de pagamento:', e);
      setCondicoes([]);
    }
  }

  useEffect(() => {
    carregarFormas();
    carregarCondicoes();
  }, []);

  function limparFormulario() {
    setCondPagamento('');
    setNumParcelas(1);
    setTaxaJuros('0');
    setMulta('0');
    setDesconto('0');
    setAtivo(true);
    setParcelas([
      {
        numero_parcela: 1,
        dias_vencimento: 30,
        percentual: 100,
        id_forma_pagamento: '',
      },
    ]);
    setCondicaoEdicao(null);
    setMensagem('');
    setErro('');
  }

  function abrirNovo() {
    limparFormulario();
    setModo('novo');
  }

  async function carregarParcelas(idCondicao) {
    try {
      const params = new URLSearchParams();
      params.append('id_condicao', String(idCondicao));

      const resp = await fetch(
        `/api/condicao_pagamento_parcelas?${params.toString()}`,
      );
      const data = await resp.json();

      if (Array.isArray(data) && data.length > 0) {
        setParcelas(
          data.map((p) => ({
            numero_parcela: p.numero_parcela,
            dias_vencimento: p.dias_vencimento,
            percentual: p.percentual,
            id_forma_pagamento: p.id_forma_pagamento,
          })),
        );
      } else {
        setParcelas([
          {
            numero_parcela: 1,
            dias_vencimento: 30,
            percentual: 100,
            id_forma_pagamento: '',
          },
        ]);
      }
    } catch (e) {
      console.error('Erro ao carregar parcelas da condição:', e);
      setParcelas([
        {
          numero_parcela: 1,
          dias_vencimento: 30,
          percentual: 100,
          id_forma_pagamento: '',
        },
      ]);
    }
  }

  function abrirEdicao(reg) {
    setModo('editar');
    setCondicaoEdicao(reg);
    setCondPagamento(reg.cond_pagamento || '');
    setNumParcelas(reg.num_parcelas || 1);
    setTaxaJuros(reg.taxa_juros != null ? String(reg.taxa_juros) : '0');
    setMulta(reg.multa != null ? String(reg.multa) : '0');
    setDesconto(reg.desconto != null ? String(reg.desconto) : '0');
    setAtivo(reg.ativo ? true : false);
    setMensagem('');
    setErro('');

    carregarParcelas(reg.id_condicao);
  }

  async function excluirCondicao(reg) {
    if (!confirm(`Confirma excluir a condição de pagamento "${reg.cond_pagamento}"?`)) {
      return;
    }

    try {
      const resp = await fetch(`/api/condicao_pagamento/${reg.id_condicao}`, {
        method: 'DELETE',
      });

      const data = await resp.json();

      if (!resp.ok) {
        alert(data.message || 'Erro ao excluir condição de pagamento.');
        return;
      }

      await carregarCondicoes(filtro);
      setMensagem('Condição de pagamento excluída com sucesso.');
      setErro('');
    } catch (error) {
      console.error('Erro ao excluir condição de pagamento:', error);
      alert('Erro de conexão ao excluir condição de pagamento.');
    }
  }

  function fecharForm() {
    limparFormulario();
    setModo('consulta');
  }

  function atualizarParcela(index, campo, valor) {
    setParcelas((prev) => {
      const copia = [...prev];
      copia[index] = {
        ...copia[index],
        [campo]: valor,
      };
      return copia;
    });
  }

  function adicionarParcela() {
    setParcelas((prev) => {
      const proximoNumero =
        prev.length > 0
          ? Number(prev[prev.length - 1].numero_parcela || prev.length) + 1
          : 1;

      return [
        ...prev,
        {
          numero_parcela: proximoNumero,
          dias_vencimento: 30,
          percentual: 0,
          id_forma_pagamento: '',
        },
      ];
    });
  }

  function removerParcela(index) {
    setParcelas((prev) => {
      if (prev.length <= 1) return prev;
      const copia = [...prev];
      copia.splice(index, 1);
      return copia;
    });
  }

  async function salvarCondicao(e) {
    e.preventDefault();
    setErro('');
    setMensagem('');

    if (!condPagamento.trim()) {
      setErro('Condição de pagamento obrigatória.');
      return;
    }

    if (!parcelas || parcelas.length === 0) {
      setErro('Informe ao menos uma parcela.');
      return;
    }

    const totalCalculado = parcelas.reduce(
      (acc, p) => acc + Number(p.percentual || 0),
      0,
    );

    const totalArredondado = Number(totalCalculado.toFixed(2));

    if (totalArredondado !== 100) {
      if (totalArredondado > 100) {
        setErro(
          `A soma dos percentuais das parcelas ultrapassou 100%. Total atual: ${totalArredondado.toFixed(2)}%.`,
        );
      } else {
        setErro(
          `A soma dos percentuais das parcelas não fechou 100%. Total atual: ${totalArredondado.toFixed(2)}%.`,
        );
      }
      return;
    }

    const payloadCabecalho = {
      cond_pagamento: condPagamento.trim().toUpperCase(),
      num_parcelas: Number(numParcelas || parcelas.length),
      taxa_juros: Number(taxaJuros || 0),
      multa: Number(multa || 0),
      desconto: Number(desconto || 0),
      ativo,
      usuario: usuarioPadrao,
    };

    try {
      let respCab;
      let idCondicaoLocal;

      if (modo === 'editar' && condicaoEdicao) {
        respCab = await fetch(
          `/api/condicao_pagamento/${condicaoEdicao.id_condicao}`,
          {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payloadCabecalho),
          },
        );
        const dataCab = await respCab.json();
        if (!respCab.ok) {
          setErro(dataCab.message || 'Erro ao salvar condição.');
          return;
        }
        idCondicaoLocal = condicaoEdicao.id_condicao;
      } else {
        respCab = await fetch('/api/condicao_pagamento', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payloadCabecalho),
        });
        const dataCab = await respCab.json();
        if (!respCab.ok) {
          setErro(dataCab.message || 'Erro ao salvar condição.');
          return;
        }
        idCondicaoLocal = dataCab.id_condicao;
      }

      const payloadParcelas = {
        id_condicao: idCondicaoLocal,
        usuario: usuarioPadrao,
        parcelas: parcelas.map((p) => ({
          numero_parcela: Number(p.numero_parcela || 0),
          dias_vencimento: Number(p.dias_vencimento || 0),
          percentual: Number(p.percentual || 0),
          id_forma_pagamento: Number(p.id_forma_pagamento || 0),
        })),
      };

      const respParc = await fetch('/api/condicao_pagamento_parcelas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payloadParcelas),
      });

      const dataParc = await respParc.json();

      if (!respParc.ok) {
        setErro(dataParc.message || 'Erro ao salvar parcelas.');
        return;
      }

      setMensagem('Condição de pagamento salva com sucesso.');
      await carregarCondicoes(filtro);
      fecharForm();
    } catch (error) {
      console.error('Erro ao salvar condição de pagamento:', error);
      setErro('Erro de conexão com o servidor.');
    }
  }

  function abrirModalForma(index) {
    setIndiceParcelaForma(index);
    setModoModalForma('consulta');
    setFiltroFormaModal('');
    setFormaNova('');
    setFormaEdicaoModal(null);
    setAtivoFormaModal(true);
    setMensagemModalForma('');
    setErroModalForma('');
    setModalFormaAberto(true);
  }

  function fecharModalForma() {
    setModalFormaAberto(false);
    setModoModalForma('consulta');
    setFiltroFormaModal('');
    setFormaNova('');
    setFormaEdicaoModal(null);
    setAtivoFormaModal(true);
    setMensagemModalForma('');
    setErroModalForma('');
    setIndiceParcelaForma(null);
  }

  function editarFormaModal(reg) {
    setModoModalForma('cadastro');
    setFormaEdicaoModal(reg);
    setFormaNova(reg.forma_pagamento || '');
    setAtivoFormaModal(reg.ativo === 0 ? false : true);
    setMensagemModalForma('');
    setErroModalForma('');
  }

  async function excluirFormaModal(reg) {
    if (!confirm(`Confirma excluir a forma de pagamento "${reg.forma_pagamento}"?`))
      return;

    try {
      const resp = await fetch(
        `/api/formas_pagamento/${reg.id_forma_pagamento}`,
        {
          method: 'DELETE',
        },
      );

      const data = await resp.json();

      if (!resp.ok) {
        alert(data.message || 'Erro ao excluir forma de pagamento.');
        return;
      }

      await carregarFormas();
    } catch (error) {
      console.error(error);
      alert('Erro de conexão ao excluir forma de pagamento.');
    }
  }

  async function salvarFormaModal(e) {
    e.preventDefault();
    setMensagemModalForma('');
    setErroModalForma('');

    if (!formaNova.trim()) {
      setErroModalForma('Forma de pagamento obrigatória.');
      return;
    }

    try {
      const url =
        modoModalForma === 'cadastro' && formaEdicaoModal
          ? `/api/formas_pagamento/${formaEdicaoModal.id_forma_pagamento}`
          : '/api/formas_pagamento';

      const metodo =
        modoModalForma === 'cadastro' && formaEdicaoModal ? 'PUT' : 'POST';

      const resp = await fetch(url, {
        method: metodo,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          forma_pagamento: formaNova.trim().toUpperCase(),
          ativo: ativoFormaModal,
          usuario: usuarioPadrao,
        }),
      });

      const data = await resp.json();

      if (!resp.ok) {
        setErroModalForma(
          data.message || 'Erro ao salvar forma de pagamento.',
        );
        return;
      }

      await carregarFormas();

      setMensagemModalForma(
        formaEdicaoModal
          ? 'Forma de pagamento atualizada com sucesso.'
          : 'Forma de pagamento cadastrada com sucesso.',
      );

      setFormaEdicaoModal(null);
      setFormaNova('');
      setAtivoFormaModal(true);
      setModoModalForma('consulta');
    } catch (error) {
      console.error(error);
      setErroModalForma('Erro de conexão ao salvar forma de pagamento.');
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
            Condições de Pagamento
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
              Cadastrar condição
            </button>
          </div>
        </div>

        {mensagem && modo === 'consulta' && (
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

        {erro && modo === 'consulta' && (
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

        {(modo === 'novo' || modo === 'editar') && (
          <form
            onSubmit={salvarCondicao}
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
                ? 'Nova condição de pagamento'
                : 'Editar condição de pagamento'}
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
                gridTemplateColumns: '2.5fr 1fr 1fr 1fr',
                gap: '14px 18px',
                marginBottom: 18,
              }}
            >
              <div style={fieldStyle}>
                <label htmlFor="condPagamento" style={labelStyle}>
                  Condição de pagamento
                </label>
                <input
                  type="text"
                  id="condPagamento"
                  maxLength={50}
                  required
                  value={condPagamento}
                  onChange={(e) =>
                    setCondPagamento(e.target.value.toUpperCase())
                  }
                  style={inputStyle}
                />
              </div>

              <div style={fieldStyle}>
                <label htmlFor="multa" style={labelStyle}>
                  Multa (%)
                </label>
                <input
                  type="number"
                  id="multa"
                  step="0.01"
                  value={multa}
                  onChange={(e) => setMulta(e.target.value)}
                  style={inputStyle}
                />
              </div>

              <div style={fieldStyle}>
                <label htmlFor="taxaJuros" style={labelStyle}>
                  Juros (%)
                </label>
                <input
                  type="number"
                  id="taxaJuros"
                  step="0.01"
                  value={taxaJuros}
                  onChange={(e) => setTaxaJuros(e.target.value)}
                  style={inputStyle}
                />
              </div>

              <div style={fieldStyle}>
                <label htmlFor="desconto" style={labelStyle}>
                  Desconto (%)
                </label>
                <input
                  type="number"
                  id="desconto"
                  step="0.01"
                  value={desconto}
                  onChange={(e) => setDesconto(e.target.value)}
                  style={inputStyle}
                />
              </div>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '14px 18px',
                marginBottom: 18,
              }}
            >
              <div style={fieldStyle}>
                <label htmlFor="numParcelas" style={labelStyle}>
                  Número de parcelas
                </label>
                <input
                  type="number"
                  id="numParcelas"
                  min={1}
                  value={numParcelas}
                  onChange={(e) => setNumParcelas(e.target.value)}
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

            <h4
              style={{
                marginTop: 8,
                marginBottom: 8,
                fontSize: 15,
                color: '#111827',
              }}
            >
              Parcelas
            </h4>

            <div
              style={{
                marginBottom: 10,
                padding: '10px 12px',
                borderRadius: 6,
                backgroundColor:
                  totalPercentualArredondado === 100
                    ? '#ecfdf5'
                    : totalPercentualArredondado > 100
                    ? '#fef2f2'
                    : '#fffbeb',
                border:
                  totalPercentualArredondado === 100
                    ? '1px solid #10b981'
                    : totalPercentualArredondado > 100
                    ? '1px solid #ef4444'
                    : '1px solid #f59e0b',
                color:
                  totalPercentualArredondado === 100
                    ? '#065f46'
                    : totalPercentualArredondado > 100
                    ? '#991b1b'
                    : '#92400e',
                fontSize: 14,
                fontWeight: 600,
              }}
            >
              {totalPercentualArredondado === 100
                ? 'Percentual fechado corretamente em 100,00%.'
                : totalPercentualArredondado > 100
                ? `Percentual ultrapassado: ${totalPercentualFormatado}%. Excesso de ${diferencaPercentualFormatada}%.`
                : `Percentual incompleto: ${totalPercentualFormatado}%. Falta ${diferencaPercentualFormatada}% para fechar 100%.`}
            </div>
                        <div style={{ overflowX: 'auto', marginBottom: 12 }}>
              <table
                style={{
                  width: '100%',
                  borderCollapse: 'collapse',
                  fontSize: 14,
                }}
              >
                <thead>
                  <tr>
                    <th style={thStyle}>Parcela</th>
                    <th style={thStyle}>Dias</th>
                    <th style={thStyle}>Percentual (%)</th>
                    <th style={thStyle}>Forma de pagamento</th>
                    <th style={thStyle}>Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {parcelas.length === 0 && (
                    <tr>
                      <td colSpan={5} style={tdEmptyStyle}>
                        Nenhuma parcela definida.
                      </td>
                    </tr>
                  )}

                  {parcelas.map((p, index) => (
                    <tr key={index}>
                      <td style={tdStyle}>
                        <input
                          type="number"
                          min={1}
                          value={p.numero_parcela}
                          onChange={(e) =>
                            atualizarParcela(
                              index,
                              'numero_parcela',
                              e.target.value,
                            )
                          }
                          style={{ ...inputStyle, width: '100%' }}
                        />
                      </td>
                      <td style={tdStyle}>
                        <input
                          type="number"
                          min={0}
                          value={p.dias_vencimento}
                          onChange={(e) =>
                            atualizarParcela(
                              index,
                              'dias_vencimento',
                              e.target.value,
                            )
                          }
                          style={{ ...inputStyle, width: '100%' }}
                        />
                      </td>
                      <td style={tdStyle}>
                        <input
                          type="number"
                          min={0}
                          step="0.01"
                          value={p.percentual}
                          onChange={(e) =>
                            atualizarParcela(
                              index,
                              'percentual',
                              e.target.value,
                            )
                          }
                          style={{ ...inputStyle, width: '100%' }}
                        />
                      </td>
                      <td style={tdStyle}>
                        <div
                          style={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 6,
                          }}
                        >
                          <select
                            value={p.id_forma_pagamento || ''}
                            onChange={(e) =>
                              atualizarParcela(
                                index,
                                'id_forma_pagamento',
                                e.target.value,
                              )
                            }
                            style={{ ...inputStyle, width: '100%' }}
                          >
                            <option value="">SELECIONE...</option>
                            {formas.map((f) => (
                              <option
                                key={f.id_forma_pagamento}
                                value={f.id_forma_pagamento}
                              >
                                {f.forma_pagamento}
                              </option>
                            ))}
                          </select>

                          <button
                            type="button"
                            onClick={() => abrirModalForma(index)}
                            style={{
                              padding: '6px 10px',
                              fontSize: 12,
                              borderRadius: 4,
                              border: 'none',
                              cursor: 'pointer',
                              backgroundColor: '#2563eb',
                              color: '#ffffff',
                              alignSelf: 'flex-start',
                            }}
                          >
                            Consultar / cadastrar
                          </button>
                        </div>
                      </td>
                      <td style={tdStyle}>
                        <button
                          type="button"
                          onClick={() => removerParcela(index)}
                          style={{
                            padding: '4px 8px',
                            fontSize: 12,
                            borderRadius: 4,
                            border: 'none',
                            cursor: 'pointer',
                            backgroundColor: '#ef4444',
                            color: '#ffffff',
                          }}
                          disabled={parcelas.length <= 1}
                        >
                          Remover
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <button
              type="button"
              onClick={adicionarParcela}
              style={{
                padding: '6px 12px',
                fontSize: 13,
                borderRadius: 4,
                border: 'none',
                cursor: 'pointer',
                backgroundColor: '#10b981',
                color: '#ffffff',
                marginBottom: 12,
              }}
            >
              Adicionar parcela
            </button>

            <div
              style={{
                display: 'flex',
                justifyContent: 'flex-end',
                gap: 8,
                marginTop: 12,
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
                  carregarCondicoes(valor);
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
                  carregarCondicoes('');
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
              Condições de pagamento cadastradas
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
                    <th style={thStyle}>Condição</th>
                    <th style={thStyle}>Parcelas</th>
                    <th style={thStyle}>Multa</th>
                    <th style={thStyle}>Juros</th>
                    <th style={thStyle}>Desconto</th>
                    <th style={thStyle}>Ativo</th>
                    <th style={thStyle}>Inclusão</th>
                    <th style={thStyle}>Última alteração</th>
                    <th style={thStyle}>Usuário</th>
                    <th style={thStyle}>Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {condicoes.length === 0 && (
                    <tr>
                      <td colSpan={11} style={tdEmptyStyle}>
                        Nenhuma condição de pagamento encontrada.
                      </td>
                    </tr>
                  )}

                  {condicoes.map((c) => (
                    <tr key={c.id_condicao}>
                      <td style={tdStyle}>{c.id_condicao}</td>
                      <td style={tdStyle}>{c.cond_pagamento}</td>
                      <td style={tdStyle}>{c.num_parcelas}</td>
                      <td style={tdStyle}>{c.multa}</td>
                      <td style={tdStyle}>{c.taxa_juros}</td>
                      <td style={tdStyle}>{c.desconto}</td>
                      <td style={tdStyle}>{c.ativo ? 'SIM' : 'NÃO'}</td>
                      <td style={tdStyle}>
                        {c.data_inclusao
                          ? new Date(c.data_inclusao).toLocaleString('pt-BR', {
                              day: '2-digit',
                              month: '2-digit',
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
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
                          onClick={() => excluirCondicao(c)}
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

      {modalFormaAberto && (
        <div style={modalOverlayStyle}>
          <div style={modalBoxStyle}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 16,
              }}
            >
              <div>
                <h3 style={{ margin: 0, color: '#111827' }}>
                  Forma de Pagamento
                </h3>
                <p
                  style={{
                    margin: '6px 0 0 0',
                    fontSize: 14,
                    color: '#4b5563',
                  }}
                >
                  {modoModalForma === 'consulta'
                    ? 'Consulta de formas de pagamento'
                    : formaEdicaoModal
                    ? 'Editar forma de pagamento'
                    : 'Cadastrar forma de pagamento'}
                </p>
              </div>

              <button
                type="button"
                onClick={fecharModalForma}
                style={{
                  backgroundColor: '#ef4444',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: 4,
                  padding: '6px 10px',
                  cursor: 'pointer',
                }}
              >
                Fechar
              </button>
            </div>

            <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
              <button
                type="button"
                onClick={() => {
                  setModoModalForma('consulta');
                  setFormaEdicaoModal(null);
                  setFormaNova('');
                  setAtivoFormaModal(true);
                  setMensagemModalForma('');
                  setErroModalForma('');
                }}
                style={{
                  padding: '6px 12px',
                  fontSize: 14,
                  borderRadius: 4,
                  border:
                    modoModalForma === 'consulta'
                      ? '1px solid #2563eb'
                      : '1px solid #d1d5db',
                  backgroundColor: '#ffffff',
                  color: modoModalForma === 'consulta' ? '#2563eb' : '#111827',
                  cursor: 'pointer',
                }}
              >
                Consulta
              </button>

              <button
                type="button"
                onClick={() => {
                  setModoModalForma('cadastro');
                  setFormaEdicaoModal(null);
                  setFormaNova('');
                  setAtivoFormaModal(true);
                  setMensagemModalForma('');
                  setErroModalForma('');
                }}
                style={{
                  padding: '6px 12px',
                  fontSize: 14,
                  borderRadius: 4,
                  border: '1px solid #2563eb',
                  backgroundColor: '#2563eb',
                  color: '#ffffff',
                  cursor: 'pointer',
                }}
              >
                Cadastrar forma de pagamento
              </button>
            </div>

            {erroModalForma && (
              <div style={{ color: 'red', fontSize: 14, marginBottom: 12 }}>
                {erroModalForma}
              </div>
            )}

            {mensagemModalForma && (
              <div style={{ color: 'green', fontSize: 14, marginBottom: 12 }}>
                {mensagemModalForma}
              </div>
            )}

            {modoModalForma === 'consulta' && (
              <>
                <div style={{ marginBottom: 12 }}>
                  <input
                    type="text"
                    placeholder="Filtrar forma de pagamento..."
                    value={filtroFormaModal}
                    onChange={(e) => setFiltroFormaModal(e.target.value)}
                    style={inputStyle}
                  />
                </div>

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
                        <th style={thStyle}>Ações</th>
                      </tr>
                    </thead>
                    <tbody>
                      {formas
                        .filter((f) =>
                          String(f.forma_pagamento || '')
                            .toUpperCase()
                            .includes(
                              filtroFormaModal.trim().toUpperCase(),
                            ),
                        )
                        .map((f) => (
                          <tr key={f.id_forma_pagamento}>
                            <td style={tdStyle}>{f.id_forma_pagamento}</td>
                            <td style={tdStyle}>{f.forma_pagamento}</td>
                            <td style={tdStyle}>{f.ativo ? 'SIM' : 'NÃO'}</td>
                            <td style={tdStyle}>
                              <button
                                type="button"
                                onClick={() => {
                                  if (indiceParcelaForma !== null) {
                                    atualizarParcela(
                                      indiceParcelaForma,
                                      'id_forma_pagamento',
                                      String(f.id_forma_pagamento),
                                    );
                                  }
                                  fecharModalForma();
                                }}
                                style={{
                                  padding: '4px 8px',
                                  fontSize: 12,
                                  marginRight: 4,
                                  borderRadius: 4,
                                  border: 'none',
                                  cursor: 'pointer',
                                  backgroundColor: '#16a34a',
                                  color: '#ffffff',
                                }}
                              >
                                Selecionar
                              </button>

                              <button
                                type="button"
                                onClick={() => editarFormaModal(f)}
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
                                onClick={() => excluirFormaModal(f)}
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

                      {formas.filter((f) =>
                        String(f.forma_pagamento || '')
                          .toUpperCase()
                          .includes(filtroFormaModal.trim().toUpperCase()),
                      ).length === 0 && (
                        <tr>
                          <td colSpan={4} style={tdEmptyStyle}>
                            Nenhuma forma de pagamento encontrada.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </>
            )}

            {modoModalForma === 'cadastro' && (
              <form
                onSubmit={salvarFormaModal}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 12,
                }}
              >
                <div style={fieldStyle}>
                  <label style={labelStyle}>Forma de pagamento *</label>
                  <input
                    type="text"
                    value={formaNova}
                    onChange={(e) =>
                      setFormaNova(e.target.value.toUpperCase())
                    }
                    maxLength={50}
                    style={inputStyle}
                  />
                </div>

                {formaEdicaoModal && (
                  <div style={fieldStyle}>
                    <label style={labelStyle}>Ativo</label>
                    <select
                      value={ativoFormaModal ? 'S' : 'N'}
                      onChange={(e) =>
                        setAtivoFormaModal(e.target.value === 'S')
                      }
                      style={inputStyle}
                    >
                      <option value="S">SIM</option>
                      <option value="N">NÃO</option>
                    </select>
                  </div>
                )}

                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    type="submit"
                    style={{
                      padding: '8px 12px',
                      fontSize: 13,
                      borderRadius: 4,
                      border: 'none',
                      cursor: 'pointer',
                      backgroundColor: '#2563eb',
                      color: '#ffffff',
                    }}
                  >
                    {formaEdicaoModal ? 'Atualizar forma' : 'Salvar forma'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}