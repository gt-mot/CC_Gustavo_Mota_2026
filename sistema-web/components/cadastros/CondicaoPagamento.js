'use client';

import { useEffect, useState } from 'react';
import Botao from '@/components/ui/Botao';
import Campo from '@/components/ui/Campo';
import CampoMoeda, { numeroMoeda } from '@/components/ui/CampoMoeda';
import PainelCadastro from '@/components/ui/PainelCadastro';
import Tabela from '@/components/ui/Tabela';
import { MAX_DIAS, MAX_PARCELAS } from '@/lib/condicao-pagamento';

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

const fieldStyle = {
  display: 'flex',
  flexDirection: 'column',
  minWidth: 0,
  gap: 4,
};

const labelStyle = {
  fontSize: 13,
  color: '#111111',
  fontWeight: 500,
};

const acoesStyle = {
  display: 'flex',
  alignItems: 'center',
  flexWrap: 'wrap',
  gap: 8,
};

const modalOverlayStyle = {
  position: 'fixed',
  inset: 0,
  backgroundColor: 'rgba(0,0,0,0.45)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  zIndex: 2400,
  padding: 16,
};

const modalBoxStyle = {
  width: '100%',
  maxWidth: 1000,
  backgroundColor: '#ffffff',
  color: '#111827',
  fontFamily: 'Arial, sans-serif',
  borderRadius: 10,
  boxShadow: '0 10px 30px rgba(0,0,0,0.20)',
  padding: 20,
  maxHeight: '90vh',
  overflowY: 'auto',
};

function formatarData(data) {
  if (!data) return '-';

  return new Date(data).toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

const colunasCondicoes = [
  {
    id: 'id_condicao',
    titulo: 'ID',
    renderizar: (registro) => registro.id_condicao,
  },
  {
    id: 'cond_pagamento',
    titulo: 'Condição',
    renderizar: (registro) => registro.cond_pagamento,
  },
  {
    id: 'num_parcelas',
    titulo: 'Parcelas',
    renderizar: (registro) => registro.num_parcelas,
  },
  {
    id: 'multa',
    titulo: 'Multa',
    renderizar: (registro) => registro.multa,
  },
  {
    id: 'taxa_juros',
    titulo: 'Juros',
    renderizar: (registro) => registro.taxa_juros,
  },
  {
    id: 'desconto',
    titulo: 'Desconto',
    renderizar: (registro) => registro.desconto,
  },
  {
    id: 'ativo',
    titulo: 'Ativo',
    renderizar: (registro) => (registro.ativo ? 'SIM' : 'NÃO'),
  },
  {
    id: 'data_inclusao',
    titulo: 'Data inclusão',
    renderizar: (registro) => formatarData(registro.data_inclusao),
  },
  {
    id: 'data_alteracao',
    titulo: 'Última alteração',
    renderizar: (registro) => formatarData(registro.data_alteracao),
  },
  {
    id: 'usuario',
    titulo: 'Usuário',
    renderizar: (registro) => registro.usuario || '-',
  },
];

const colunasFormas = [
  {
    id: 'id_forma_pagamento',
    titulo: 'ID',
    renderizar: (registro) => registro.id_forma_pagamento,
  },
  {
    id: 'forma_pagamento',
    titulo: 'Forma de pagamento',
    renderizar: (registro) => registro.forma_pagamento,
  },
  {
    id: 'ativo',
    titulo: 'Ativo',
    renderizar: (registro) => (registro.ativo ? 'SIM' : 'NÃO'),
  },
];

function EstruturaCondicao({
  emModal,
  acoes,
  onFechar,
  children,
}) {
  if (!emModal) {
    return (
      <PainelCadastro
        titulo="Condições de Pagamento"
        acoes={acoes}
      >
        {children}
      </PainelCadastro>
    );
  }

  return (
    <div
      style={{
        ...modalOverlayStyle,
        zIndex: 2300,
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="titulo-modal-condicao"
        aria-describedby="descricao-modal-condicao"
        style={{
          ...modalBoxStyle,
          maxWidth: 1400,
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 16,
            marginBottom: 18,
          }}
        >
          <div style={{ minWidth: 0 }}>
            <h3
              id="titulo-modal-condicao"
              style={{
                margin: 0,
                fontSize: 18,
                color: '#111827',
              }}
            >
              Condições de Pagamento
            </h3>

            <p
              id="descricao-modal-condicao"
              style={{
                margin: '6px 0 0',
                fontSize: 14,
                color: '#4b5563',
              }}
            >
              Consulta e cadastro de condições de pagamento
            </p>
          </div>

          <div style={{ flexShrink: 0 }}>
            <Botao
              type="button"
              variante="perigo"
              tamanho="pequeno"
              onClick={onFechar}
            >
              Fechar
            </Botao>
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'flex-start',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 8,
            marginBottom: 16,
          }}
        >
          {acoes}
        </div>

        {children}
      </div>
    </div>
  );
}

export default function CondicaoPagamento({
  emModal = false,
  onFechar,
  onSelecionar,
  onAtualizar,
}) {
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
    (soma, parcela) => soma + Number(parcela.percentual || 0),
    0
  );

  const totalPercentualArredondado = Number(
    totalPercentual.toFixed(2)
  );

  const diferencaPercentual = Number(
    (100 - totalPercentualArredondado).toFixed(2)
  );

  const totalPercentualFormatado =
    totalPercentualArredondado.toFixed(2).replace('.', ',');

  const diferencaPercentualFormatada =
    Math.abs(diferencaPercentual).toFixed(2).replace('.', ',');

  async function avisarAtualizacao(evento) {
    if (!onAtualizar) return;

    try {
      await onAtualizar(evento);
    } catch (error) {
      console.error(
        'Erro ao atualizar a tela de origem:',
        error
      );

      setErro(
        'A operação foi concluída, mas não foi possível atualizar a lista da tela de origem.'
      );
    }
  }

  async function carregarFormas() {
    try {
      const resp = await fetch('/api/formas_pagamento');
      const data = await resp.json();

      if (Array.isArray(data)) {
        setFormas(data);
      } else if (data && Array.isArray(data.data)) {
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
      } else if (data && Array.isArray(data.data)) {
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
        `/api/condicao_pagamento_parcelas?${params.toString()}`
      );

      const data = await resp.json();

      if (Array.isArray(data) && data.length > 0) {
        setParcelas(
          data.map((parcela) => ({
            numero_parcela: parcela.numero_parcela,
            dias_vencimento: parcela.dias_vencimento,
            percentual: parcela.percentual,
            id_forma_pagamento: parcela.id_forma_pagamento,
          }))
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
    setTaxaJuros(
      reg.taxa_juros != null ? String(reg.taxa_juros) : '0'
    );
    setMulta(reg.multa != null ? String(reg.multa) : '0');
    setDesconto(
      reg.desconto != null ? String(reg.desconto) : '0'
    );
    setAtivo(reg.ativo ? true : false);
    setMensagem('');
    setErro('');

    carregarParcelas(reg.id_condicao);
  }

  async function excluirCondicao(reg) {
    if (
      !confirm(
        `Confirma excluir a condição de pagamento "${reg.cond_pagamento}"?`
      )
    ) {
      return;
    }

    try {
      const resp = await fetch(
        `/api/condicao_pagamento/${reg.id_condicao}`,
        {
          method: 'DELETE',
        }
      );

      const data = await resp.json();

      if (!resp.ok) {
        alert(
          data.message || 'Erro ao excluir condição de pagamento.'
        );
        return;
      }

      await carregarCondicoes(filtro);
      setMensagem('Condição de pagamento excluída com sucesso.');
      setErro('');

      await avisarAtualizacao({
        tipo: 'exclusao',
        id: reg.id_condicao,
      });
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
    setParcelas((anteriores) =>
      anteriores.map((parcela, indice) =>
        indice === index
          ? { ...parcela, [campo]: valor }
          : parcela
      )
    );
  }

  // O campo "Número de parcelas" e a tabela andam juntos:
  // mudar o número monta a tabela (30, 60, 90... dias e percentuais iguais que somam 100%),
  // e adicionar/remover linhas atualiza o número.
  function mudarNumParcelas(valor) {
    setNumParcelas(valor);
    const n = Number(valor);
    if (!Number.isInteger(n) || n < 1 || n > MAX_PARCELAS) return;

    setParcelas((anteriores) => {
      if (anteriores.length === n) return anteriores;
      const forma = anteriores[0]?.id_forma_pagamento || '';
      // percentual em centésimos para fechar 100,00% exatos (a diferença vai na última)
      const base = Math.floor(10000 / n);
      return Array.from({ length: n }, (_, i) => ({
        numero_parcela: i + 1,
        dias_vencimento: n === 1 ? Number(anteriores[0]?.dias_vencimento ?? 0) : 30 * (i + 1),
        percentual: (i === n - 1 ? 10000 - base * (n - 1) : base) / 100,
        id_forma_pagamento: forma,
      }));
    });
  }

  function adicionarParcela() {
    if (parcelas.length < MAX_PARCELAS) setNumParcelas(parcelas.length + 1);
    setParcelas((anteriores) => {
      if (anteriores.length >= MAX_PARCELAS) return anteriores;
      const proximoNumero =
        anteriores.length > 0
          ? Number(
              anteriores[anteriores.length - 1].numero_parcela ||
                anteriores.length
            ) + 1
          : 1;

      return [
        ...anteriores,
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
    if (parcelas.length > 1) setNumParcelas(parcelas.length - 1);
    setParcelas((anteriores) => {
      if (anteriores.length <= 1) return anteriores;

      return anteriores.filter((_, indice) => indice !== index);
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

    // Limites: até 99 parcelas, dias de 0 a 999, percentual entre 0 e 100
    if (parcelas.length > MAX_PARCELAS) {
      setErro(`Limite de ${MAX_PARCELAS} parcelas.`);
      return;
    }

    if (numParcelas !== '' && (Number(numParcelas) < 1 || Number(numParcelas) > MAX_PARCELAS)) {
      setErro(`O número de parcelas deve ficar entre 1 e ${MAX_PARCELAS}.`);
      return;
    }

    for (const parcela of parcelas) {
      const n = Number(parcela.numero_parcela);
      const dias = Number(parcela.dias_vencimento || 0);
      const perc = Number(parcela.percentual || 0);
      if (!Number.isInteger(n) || n < 1 || n > MAX_PARCELAS) {
        setErro(`O número da parcela deve ficar entre 1 e ${MAX_PARCELAS}.`);
        return;
      }
      if (!Number.isInteger(dias) || dias < 0 || dias > MAX_DIAS) {
        setErro(`Parcela ${n}: os dias devem ser um número inteiro entre 0 e ${MAX_DIAS}.`);
        return;
      }
      if (!Number.isFinite(perc) || perc < 0 || perc > 100) {
        setErro(`Parcela ${n}: o percentual deve ficar entre 0 e 100.`);
        return;
      }
    }

    const totalCalculado = parcelas.reduce(
      (soma, parcela) => soma + Number(parcela.percentual || 0),
      0
    );

    const totalArredondado = Number(totalCalculado.toFixed(2));

    if (totalArredondado !== 100) {
      if (totalArredondado > 100) {
        setErro(
          `A soma dos percentuais das parcelas ultrapassou 100%. Total atual: ${totalArredondado.toFixed(2).replace('.', ',')}%.`
        );
      } else {
        setErro(
          `A soma dos percentuais das parcelas não fechou 100%. Total atual: ${totalArredondado.toFixed(2).replace('.', ',')}%.`
        );
      }

      return;
    }

    for (const [valor, nome] of [
      [taxaJuros, 'A taxa de juros'],
      [multa, 'A multa'],
      [desconto, 'O desconto'],
    ]) {
      const numero = numeroMoeda(valor);
      if (!Number.isFinite(numero) || numero < 0 || numero > 100) {
        setErro(`${nome} deve ficar entre 0% e 100%.`);
        return;
      }
    }

    // Condição e parcelas vão juntas: o servidor grava tudo na mesma transação
    const payload = {
      cond_pagamento: condPagamento.trim().toUpperCase(),
      num_parcelas: parcelas.length,
      taxa_juros: numeroMoeda(taxaJuros),
      multa: numeroMoeda(multa),
      desconto: numeroMoeda(desconto),
      ativo,
      usuario: usuarioPadrao,
      parcelas: parcelas.map((parcela) => ({
        numero_parcela: Number(parcela.numero_parcela || 0),
        dias_vencimento: Number(parcela.dias_vencimento || 0),
        percentual: Number(parcela.percentual || 0),
        id_forma_pagamento: Number(parcela.id_forma_pagamento || 0),
      })),
    };

    try {
      const editando = modo === 'editar' && condicaoEdicao;

      const resp = await fetch(
        editando
          ? `/api/condicao_pagamento/${condicaoEdicao.id_condicao}`
          : '/api/condicao_pagamento',
        {
          method: editando ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        }
      );

      const data = await resp.json();

      if (!resp.ok) {
        setErro(data.message || 'Erro ao salvar condição.');
        return;
      }

      const idCondicaoLocal = editando
        ? condicaoEdicao.id_condicao
        : data.id_condicao;

      await carregarCondicoes(filtro);
      fecharForm();
      setMensagem('Condição de pagamento salva com sucesso.');

      await avisarAtualizacao({
        tipo: 'salvamento',
        id: idCondicaoLocal,
      });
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
    if (
      !confirm(
        `Confirma excluir a forma de pagamento "${reg.forma_pagamento}"?`
      )
    ) {
      return;
    }

    try {
      const resp = await fetch(
        `/api/formas_pagamento/${reg.id_forma_pagamento}`,
        {
          method: 'DELETE',
        }
      );

      const data = await resp.json();

      if (!resp.ok) {
        alert(
          data.message || 'Erro ao excluir forma de pagamento.'
        );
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
      const emEdicao =
        modoModalForma === 'cadastro' && formaEdicaoModal;

      const url = emEdicao
        ? `/api/formas_pagamento/${formaEdicaoModal.id_forma_pagamento}`
        : '/api/formas_pagamento';

      const resp = await fetch(url, {
        method: emEdicao ? 'PUT' : 'POST',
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
          data.message || 'Erro ao salvar forma de pagamento.'
        );
        return;
      }

      await carregarFormas();

      setMensagemModalForma(
        formaEdicaoModal
          ? 'Forma de pagamento atualizada com sucesso.'
          : 'Forma de pagamento cadastrada com sucesso.'
      );

      setFormaEdicaoModal(null);
      setFormaNova('');
      setAtivoFormaModal(true);
      setModoModalForma('consulta');
    } catch (error) {
      console.error(error);
      setErroModalForma(
        'Erro de conexão ao salvar forma de pagamento.'
      );
    }
  }

  const parcelasTabela = parcelas.map((parcela, indice) => ({
    ...parcela,
    indice,
  }));

  const colunasParcelas = [
    {
      id: 'numero_parcela',
      titulo: 'Parcela',
      renderizar: (registro) => (
        <Campo
          id={`numero-parcela-${registro.indice}`}
          aria-label={`Número da parcela na linha ${registro.indice + 1}`}
          type="number"
          maxCh={3}
          min={1}
          max={MAX_PARCELAS}
          value={registro.numero_parcela}
          onChange={(e) =>
            atualizarParcela(
              registro.indice,
              'numero_parcela',
              e.target.value
            )
          }
        />
      ),
    },
    {
      id: 'dias_vencimento',
      titulo: 'Dias',
      renderizar: (registro) => (
        <Campo
          id={`dias-parcela-${registro.indice}`}
          aria-label={`Dias da parcela na linha ${registro.indice + 1}`}
          type="number"
          maxCh={4}
          min={0}
          max={MAX_DIAS}
          value={registro.dias_vencimento}
          onChange={(e) =>
            atualizarParcela(
              registro.indice,
              'dias_vencimento',
              e.target.value
            )
          }
        />
      ),
    },
    {
      id: 'percentual',
      titulo: 'Percentual (%)',
      renderizar: (registro) => (
        <Campo
          id={`percentual-parcela-${registro.indice}`}
          aria-label={`Percentual da parcela na linha ${registro.indice + 1}`}
          type="number"
          maxCh={6}
          min={0}
          max={100}
          step="0.01"
          value={registro.percentual}
          onChange={(e) =>
            atualizarParcela(
              registro.indice,
              'percentual',
              e.target.value
            )
          }
        />
      ),
    },
    {
      id: 'id_forma_pagamento',
      titulo: 'Forma de pagamento',
      renderizar: (registro) => (
        // lista de formas: até 50 caracteres + seta
        <div
          className="campo-ch campo-ch-maiusculas campo-ch-icone"
          style={{
            '--max-ch': 50,
            display: 'flex',
            flexDirection: 'column',
            gap: 6,
          }}
        >
          <select
            aria-label={`Forma de pagamento da parcela na linha ${registro.indice + 1}`}
            value={registro.id_forma_pagamento || ''}
            onChange={(e) =>
              atualizarParcela(
                registro.indice,
                'id_forma_pagamento',
                e.target.value
              )
            }
            style={{
              ...selectStyle,
              marginTop: 40,
            }}
          >
            <option value="">SELECIONE...</option>

            {formas.map((forma) => (
              <option
                key={forma.id_forma_pagamento}
                value={forma.id_forma_pagamento}
              >
                {forma.forma_pagamento}
              </option>
            ))}
          </select>

          <div
            style={{
              display: 'flex',
              justifyContent: 'flex-end',
            }}
          >
            <Botao
              type="button"
              tamanho="pequeno"
              onClick={() => abrirModalForma(registro.indice)}
            >
              Consultar / cadastrar
            </Botao>
          </div>
        </div>
      ),
    },
  ];

  const formasFiltradas = formas.filter((forma) =>
    String(forma.forma_pagamento || '')
      .toUpperCase()
      .includes(filtroFormaModal.trim().toUpperCase())
  );

  const acoesCabecalho = (
    <>
      <Botao
        type="button"
        variante={
          modo === 'consulta' ? 'primario' : 'secundario'
        }
        onClick={() => {
          setModo('consulta');
          setMensagem('');
          setErro('');
        }}
      >
        Consulta
      </Botao>

      <Botao type="button" onClick={abrirNovo}>
        Cadastrar condição
      </Botao>
    </>
  );

  const percentualFechado = totalPercentualArredondado === 100;
  const percentualExcedido = totalPercentualArredondado > 100;

  return (
    <>
      <EstruturaCondicao
        emModal={emModal}
        acoes={acoesCabecalho}
        onFechar={onFechar}
      >
        {mensagem && modo === 'consulta' && (
          <p
            role="status"
            style={{
              marginBottom: 12,
              fontSize: 14,
              color: '#15803d',
            }}
          >
            {mensagem}
          </p>
        )}

        {erro && modo === 'consulta' && (
          <p
            role="alert"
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
                role="alert"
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
                role="status"
                style={{
                  marginBottom: 12,
                  fontSize: 14,
                  color: '#15803d',
                }}
              >
                {mensagem}
              </p>
            )}

            <div className="linha-campos" style={{ marginBottom: 18 }}>
              <div>
                <Campo
                  rotulo="Condição de pagamento"
                  id="condPagamento"
                  maxLength={50}
                  maxCh={50}
                  required
                  maiusculas
                  value={condPagamento}
                  onChange={(e) =>
                    setCondPagamento(e.target.value.toUpperCase())
                  }
                />
              </div>

              <div>
                <CampoMoeda
                  rotulo="Multa (%)"
                  id="multa"
                  maxCh={6}
                  nomeCampo="A multa"
                  maximo={100}
                  value={multa}
                  onChange={setMulta}
                />
              </div>

              <div>
                <CampoMoeda
                  rotulo="Juros (%)"
                  id="taxaJuros"
                  maxCh={6}
                  nomeCampo="A taxa de juros"
                  maximo={100}
                  value={taxaJuros}
                  onChange={setTaxaJuros}
                />
              </div>

              <div>
                <CampoMoeda
                  rotulo="Desconto (%)"
                  id="desconto"
                  maxCh={6}
                  nomeCampo="O desconto"
                  maximo={100}
                  value={desconto}
                  onChange={setDesconto}
                />
              </div>
            </div>

            <div className="linha-campos" style={{ marginBottom: 18 }}>
              <div>
                <Campo
                  rotulo="Número de parcelas"
                  id="numParcelas"
                  type="number"
                  maxCh={3}
                  min={1}
                  max={MAX_PARCELAS}
                  value={numParcelas}
                  onChange={(e) => mudarNumParcelas(e.target.value)}
                />
              </div>

              {modo === 'editar' && (
                <div
                  className="campo-ch campo-ch-icone"
                  style={{ ...fieldStyle, '--max-ch': 3 }}
                >
                  <label htmlFor="ativo" style={labelStyle}>
                    Ativo
                  </label>

                  <select
                    id="ativo"
                    value={ativo ? 'S' : 'N'}
                    onChange={(e) =>
                      setAtivo(e.target.value === 'S')
                    }
                    style={selectStyle}
                  >
                    <option value="S">SIM</option>
                    <option value="N">NÃO</option>
                  </select>
                </div>
              )}
            </div>

            <div
              role="status"
              style={{
                marginBottom: 12,
                padding: '10px 12px',
                borderRadius: 6,
                backgroundColor: percentualFechado
                  ? '#ecfdf5'
                  : percentualExcedido
                    ? '#fef2f2'
                    : '#fffbeb',
                border: `1px solid ${
                  percentualFechado
                    ? '#10b981'
                    : percentualExcedido
                      ? '#ef4444'
                      : '#f59e0b'
                }`,
                color: percentualFechado
                  ? '#065f46'
                  : percentualExcedido
                    ? '#991b1b'
                    : '#92400e',
                fontSize: 14,
                fontWeight: 600,
              }}
            >
              {percentualFechado
                ? 'Percentual fechado corretamente em 100,00%.'
                : percentualExcedido
                  ? `Percentual ultrapassado: ${totalPercentualFormatado}%. Excesso de ${diferencaPercentualFormatada}%.`
                  : `Percentual incompleto: ${totalPercentualFormatado}%. Falta ${diferencaPercentualFormatada}% para fechar 100%.`}
            </div>

            <Tabela
              titulo="Parcelas"
              colunas={colunasParcelas}
              dados={parcelasTabela}
              chaveLinha={(registro) => registro.indice}
              mensagemVazia="Nenhuma parcela definida."
              renderizarAcoes={(registro) => (
                <Botao
                  type="button"
                  variante="perigo"
                  tamanho="pequeno"
                  disabled={parcelas.length <= 1}
                  onClick={() => removerParcela(registro.indice)}
                >
                  Remover
                </Botao>
              )}
            />

            <div style={{ marginTop: 12 }}>
              <Botao
                type="button"
                variante="sucesso"
                tamanho="pequeno"
                onClick={adicionarParcela}
              >
                Adicionar parcela
              </Botao>
            </div>

            <div
              style={{
                ...acoesStyle,
                justifyContent: 'flex-end',
                marginTop: 16,
              }}
            >
              <Botao
                type="button"
                variante="secundario"
                onClick={fecharForm}
              >
                Cancelar
              </Botao>

              <Botao type="submit">
                Salvar
              </Botao>
            </div>
          </form>
        )}

        {modo === 'consulta' && (
          <>
            <div
              style={{
                ...acoesStyle,
                marginBottom: 16,
              }}
            >
              <Campo
                id="filtro-condicoes"
                aria-label="Pesquisar condições de pagamento"
                largura="compacto"
                placeholder="Digite descrição ou usuário..."
                value={filtro}
                onChange={(e) => {
                  const valor = e.target.value;
                  setFiltro(valor);
                  carregarCondicoes(valor);
                }}
              />

              <Botao
                type="button"
                variante="secundario"
                tamanho="pequeno"
                onClick={() => {
                  setFiltro('');
                  carregarCondicoes('');
                }}
              >
                Limpar
              </Botao>
            </div>

            <Tabela
              titulo="Condições de pagamento cadastradas"
              colunas={colunasCondicoes}
              dados={condicoes}
              chaveLinha={(registro) => registro.id_condicao}
              mensagemVazia="Nenhuma condição de pagamento encontrada."
              renderizarAcoes={(registro) => (
                <>
                  {onSelecionar && (
                    <Botao
                      type="button"
                      variante="sucesso"
                      tamanho="pequeno"
                      onClick={() => onSelecionar(registro)}
                    >
                      Selecionar
                    </Botao>
                  )}

                  <Botao
                    type="button"
                    tamanho="pequeno"
                    onClick={() => abrirEdicao(registro)}
                  >
                    Editar
                  </Botao>

                  <Botao
                    type="button"
                    variante="perigo"
                    tamanho="pequeno"
                    onClick={() => excluirCondicao(registro)}
                  >
                    Excluir
                  </Botao>
                </>
              )}
            />
          </>
        )}
      </EstruturaCondicao>

      {modalFormaAberto && (
        <div style={modalOverlayStyle}>
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="titulo-modal-forma"
            // no cadastro encolhe para o tamanho dos campos; na consulta fica largo por causa da tabela
            style={
              modoModalForma === 'cadastro'
                ? { ...modalBoxStyle, width: 'auto', minWidth: 'min(100%, 420px)' }
                : modalBoxStyle
            }
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 12,
                marginBottom: 16,
              }}
            >
              <div>
                <h3
                  id="titulo-modal-forma"
                  style={{ margin: 0, color: '#111827' }}
                >
                  Forma de Pagamento
                </h3>

                <p
                  style={{
                    margin: '6px 0 0',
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

              <Botao
                type="button"
                variante="perigo"
                tamanho="pequeno"
                onClick={fecharModalForma}
              >
                Fechar
              </Botao>
            </div>

            <div
              style={{
                ...acoesStyle,
                marginBottom: 16,
              }}
            >
              <Botao
                type="button"
                variante={
                  modoModalForma === 'consulta'
                    ? 'primario'
                    : 'secundario'
                }
                onClick={() => {
                  setModoModalForma('consulta');
                  setFormaEdicaoModal(null);
                  setFormaNova('');
                  setAtivoFormaModal(true);
                  setMensagemModalForma('');
                  setErroModalForma('');
                }}
              >
                Consulta
              </Botao>

              <Botao
                type="button"
                onClick={() => {
                  setModoModalForma('cadastro');
                  setFormaEdicaoModal(null);
                  setFormaNova('');
                  setAtivoFormaModal(true);
                  setMensagemModalForma('');
                  setErroModalForma('');
                }}
              >
                Cadastrar forma de pagamento
              </Botao>
            </div>

            {erroModalForma && (
              <p
                role="alert"
                style={{
                  color: '#dc2626',
                  fontSize: 14,
                  marginBottom: 12,
                }}
              >
                {erroModalForma}
              </p>
            )}

            {mensagemModalForma && (
              <p
                role="status"
                style={{
                  color: '#15803d',
                  fontSize: 14,
                  marginBottom: 12,
                }}
              >
                {mensagemModalForma}
              </p>
            )}

            {modoModalForma === 'consulta' && (
              <>
                <div style={{ marginBottom: 12 }}>
                  <Campo
                    id="filtro-formas-modal"
                    aria-label="Pesquisar formas de pagamento no pop-up"
                    placeholder="Filtrar forma de pagamento..."
                    value={filtroFormaModal}
                    onChange={(e) =>
                      setFiltroFormaModal(e.target.value)
                    }
                  />
                </div>

                <Tabela
                  titulo="Formas de pagamento"
                  colunas={colunasFormas}
                  dados={formasFiltradas}
                  chaveLinha={(registro) =>
                    registro.id_forma_pagamento
                  }
                  mensagemVazia="Nenhuma forma de pagamento encontrada."
                  renderizarAcoes={(registro) => (
                    <>
                      <Botao
                        type="button"
                        variante="sucesso"
                        tamanho="pequeno"
                        onClick={() => {
                          if (indiceParcelaForma !== null) {
                            atualizarParcela(
                              indiceParcelaForma,
                              'id_forma_pagamento',
                              String(registro.id_forma_pagamento)
                            );
                          }

                          fecharModalForma();
                        }}
                      >
                        Selecionar
                      </Botao>

                      <Botao
                        type="button"
                        tamanho="pequeno"
                        onClick={() => editarFormaModal(registro)}
                      >
                        Editar
                      </Botao>

                      <Botao
                        type="button"
                        variante="perigo"
                        tamanho="pequeno"
                        onClick={() => excluirFormaModal(registro)}
                      >
                        Excluir
                      </Botao>
                    </>
                  )}
                />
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
                <Campo
                  rotulo="Forma de pagamento *"
                  id="forma-pagamento-modal"
                  maxLength={50}
                  maxCh={50}
                  maiusculas
                  value={formaNova}
                  onChange={(e) =>
                    setFormaNova(e.target.value.toUpperCase())
                  }
                />

                {formaEdicaoModal && (
                  <div
                    className="campo-ch campo-ch-icone"
                    style={{ ...fieldStyle, '--max-ch': 3 }}
                  >
                    <label
                      htmlFor="ativo-forma-modal"
                      style={labelStyle}
                    >
                      Ativo
                    </label>

                    <select
                      id="ativo-forma-modal"
                      value={ativoFormaModal ? 'S' : 'N'}
                      onChange={(e) =>
                        setAtivoFormaModal(e.target.value === 'S')
                      }
                      style={selectStyle}
                    >
                      <option value="S">SIM</option>
                      <option value="N">NÃO</option>
                    </select>
                  </div>
                )}

                <div style={acoesStyle}>
                  <Botao type="submit">
                    {formaEdicaoModal
                      ? 'Atualizar forma'
                      : 'Salvar forma'}
                  </Botao>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}