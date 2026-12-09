'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Botao from '@/components/ui/Botao';
import Campo, { larguraCh } from '@/components/ui/Campo';
import PainelCadastro from '@/components/ui/PainelCadastro';
import Tabela from '@/components/ui/Tabela';

import {
  hojeBrasil,
  calcularItens,
  calcularTotais,
  gerarParcelas,
  validarDatas,
  moeda,
  decimalEscalado,
  MODALIDADES_FRETE,
  modalidadeExibida,
  problemaTransporte,
  paramsCompra,
  mesmaCompra,
  descricaoCompra,
} from '@/lib/compras-regras';

import Fornecedores from '@/components/cadastros/Fornecedores';
import Funcionarios from '@/components/cadastros/Funcionarios';
import Produtos from '@/components/cadastros/Produtos';
import Transportadores from '@/components/cadastros/Transportadores';
import Veiculos from '@/components/cadastros/Veiculos';

import s from './compras.module.css';

// Telas de cadastro abertas pelo botão "Cadastrar ..." da consulta
const cadastrosModal = {
  fornecedores: Fornecedores,
  funcionarios: Funcionarios,
  produtos: Produtos,
  transportadores: Transportadores,
  veiculos: Veiculos,
};

// As datas começam vazias: só são liberadas depois que a chave da nota
// (modelo, série, número e fornecedor) estiver preenchida.
const inicial = () => ({
  modelo_nota: '55',
  serie_nota: '',
  numero_nota: '',
  data_emissao: '',
  data_entrada: '',
  base_vencimento: 'EMISSAO',
  valor_frete: '0.00',
  valor_seguro: '0.00',
  outras_despesas: '0.00',
  modalidade_frete: 'SEM_FRETE',
  observacoes: '',
});

const itemInicial = () => ({
  produto: null,
  quantidade: '1',
  valor_unitario: '',
  // desconto digitado POR UNIDADE; o desconto da linha (valor_desconto) é quantidade x este valor
  desconto_unitario: '0.00',
  // true quando o valor unitário veio do cadastro do produto (o usuário ainda não mexeu)
  precoAutomatico: false,
});

const dinheiro = (valor) =>
  Number(valor || 0).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });

const dataHoraBR = (valor) => {
  if (!valor) return '-';
  const data = new Date(valor);
  if (Number.isNaN(data.getTime())) return '-';
  return data.toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const dataBR = (valor) =>
  valor
    ? String(valor).slice(0, 10).split('-').reverse().join('/')
    : '-';

const nome = (registro) =>
  registro ? `${registro.id} - ${registro.nome}` : '';

const titulos = {
  fornecedores: 'fornecedor',
  funcionarios: 'funcionário',
  produtos: 'produto',
  transportadores: 'transportador',
  veiculos: 'veículo',
};

const acoesStyle = {
  display: 'flex',
  alignItems: 'center',
  flexWrap: 'wrap',
  gap: 8,
};

async function requisicao(url, opcoes) {
  const resp = await fetch(url, {
    cache: 'no-store',
    ...opcoes,
  });

  const data = await resp.json();

  if (!resp.ok) {
    throw new Error(
      data.message || 'Não foi possível concluir a solicitação.'
    );
  }

  return data;
}

function GrupoCampo({ id, rotulo, children, maxCh, className = '' }) {
  // maxCh = maior opção da lista (+ seta)
  const tamanho = larguraCh(maxCh, { icone: true });
  return (
    <div className={`${s.campo} ${tamanho.className} ${className}`} style={tamanho.style}>
      <label htmlFor={id}>{rotulo}</label>
      {children}
    </div>
  );
}

function Secao({ titulo, children }) {
  return (
    <section className={s.secao}>
      <h3>{titulo}</h3>
      {children}
    </section>
  );
}

// A compra é identificada pela nota (modelo / série / número + fornecedor).
// "Nº" é só de exibição: a ordem de lançamento, calculada pela API (não existe no banco).
const colunasCompras = [
  {
    id: 'numero_compra',
    titulo: 'Nº',
    renderizar: (registro) => registro.numero_compra,
  },
  {
    id: 'nota',
    titulo: 'Modelo / série / nota',
    renderizar: (registro) =>
      `${registro.modelo_nota} / ${registro.serie_nota} / ${registro.numero_nota}`,
  },
  {
    id: 'fornecedor',
    titulo: 'Fornecedor',
    renderizar: (registro) =>
      `${registro.id_fornecedor} - ${registro.fornecedor}`,
  },
  {
    id: 'data_emissao',
    titulo: 'Emissão',
    renderizar: (registro) => dataBR(registro.data_emissao),
  },
  {
    id: 'data_entrada',
    titulo: 'Chegada',
    renderizar: (registro) => dataBR(registro.data_entrada),
  },
  {
    id: 'valor_total',
    titulo: 'Total',
    renderizar: (registro) => dinheiro(registro.valor_total),
  },
  {
    id: 'status',
    titulo: 'Status',
    renderizar: (registro) => registro.status,
  },
  {
    id: 'data_inclusao',
    titulo: 'Data inclusão',
    renderizar: (registro) => dataHoraBR(registro.data_inclusao),
  },
  {
    id: 'data_alteracao',
    titulo: 'Última alteração',
    renderizar: (registro) => dataHoraBR(registro.data_alteracao),
  },
  {
    id: 'usuario',
    titulo: 'Usuário',
    renderizar: (registro) => registro.usuario || '-',
  },
];

export default function ComprasPage() {
  const [dados, setDados] = useState(inicial);
  const [fornecedor, setFornecedor] = useState(null);
  const [funcionario, setFuncionario] = useState(null);
  const [transportador, setTransportador] = useState(null);
  const [veiculo, setVeiculo] = useState(null);
  const [condicao, setCondicao] = useState(null);
  const [configuracao, setConfiguracao] = useState([]);

  const [item, setItem] = useState(itemInicial);
  const [itens, setItens] = useState([]);

  const [modo, setModo] = useState('cadastro');
  const [salva, setSalva] = useState(null);
  const [lista, setLista] = useState([]);
  const [filtro, setFiltro] = useState('');

  const [modal, setModal] = useState(null);
  const [cadastroModal, setCadastroModal] = useState(false);
  const [termo, setTermo] = useState('');
  const [resultados, setResultados] = useState([]);
  const [erroBusca, setErroBusca] = useState('');
  const [buscando, setBuscando] = useState(false);

  const [ocupado, setOcupado] = useState(false);
  const [mensagem, setMensagem] = useState('');
  const [erro, setErro] = useState('');

  const [erroItem, setErroItem] = useState('');
  const [listaCarregada, setListaCarregada] = useState(false);

  const requisicaoBusca = useRef(0);
  const requisicaoLista = useRef(0);
  const travaSalvar = useRef(false);

  const hoje = hojeBrasil();
  const bloqueado = Boolean(salva) || ocupado;
  const semFrete = dados.modalidade_frete === 'SEM_FRETE';
  // Data incompleta/inválida digitada (o navegador devolve '' nesse caso):
  // marcada ao sair do campo e desmarcada assim que o usuário mexe nele
  const [datasIncompletas, setDatasIncompletas] = useState({
    data_emissao: false,
    data_entrada: false,
  });

  // As mensagens das datas são calculadas a partir do valor atual do campo,
  // então somem sozinhas assim que a data fica válida
  const errosDatas = useMemo(() => {
    const problema = (campo, rotulo) => {
      if (datasIncompletas[campo]) return `Data de ${rotulo} inválida.`;
      const valor = dados[campo];
      if (!valor) return '';
      if (valor > hoje) return `A data de ${rotulo} não pode ser maior que hoje.`;
      if (valor < '1000-01-01') return `Data de ${rotulo} inválida.`;
      if (campo === 'data_entrada' && dados.data_emissao && valor < dados.data_emissao) {
        return 'A data de chegada não pode ser menor que a data de emissão.';
      }
      return '';
    };
    return {
      data_emissao: problema('data_emissao', 'emissão'),
      data_entrada: problema('data_entrada', 'chegada'),
    };
  }, [dados, datasIncompletas, hoje]);

  // Chave da nota: modelo + série + número + fornecedor
  const chavePreenchida = Boolean(
    String(dados.modelo_nota).trim() &&
      String(dados.serie_nota).trim() &&
      String(dados.numero_nota).trim() &&
      fornecedor
  );

  // Depois de informar a data de emissão, a chave fica travada
  const chaveBloqueada = bloqueado || Boolean(dados.data_emissao);

  // Assim que a chave da nota é preenchida, confere se essa nota já foi lançada
  const chaveNota = chavePreenchida
    ? JSON.stringify([
        String(fornecedor.id),
        String(dados.modelo_nota).trim(),
        String(dados.serie_nota).trim(),
        String(dados.numero_nota).trim(),
      ])
    : '';
  const [verificacaoNota, setVerificacaoNota] = useState({ chave: '', existe: false });
  const notaDuplicada =
    !salva && chaveNota && verificacaoNota.chave === chaveNota && verificacaoNota.existe
      ? verificacaoNota
      : null;

  useEffect(() => {
    if (!chaveNota || salva) return undefined;

    const [idFornecedor, modelo, serie, numero] = JSON.parse(chaveNota);
    let valido = true;

    const espera = setTimeout(async () => {
      try {
        const params = new URLSearchParams({
          verificar: '1',
          id_fornecedor: idFornecedor,
          modelo,
          serie,
          numero,
        });
        const resposta = await requisicao(`/api/compras?${params}`);
        if (valido) setVerificacaoNota({ chave: chaveNota, ...resposta });
      } catch {
        // Se a verificação falhar, o salvar confere a duplicidade de novo no servidor
        if (valido) setVerificacaoNota({ chave: chaveNota, existe: false, falhou: true });
      }
    }, 400);

    return () => {
      valido = false;
      clearTimeout(espera);
    };
  }, [chaveNota, salva]);

  const calculo = useMemo(() => {
    try {
      return {
        ...calcularTotais(itens, dados),
        erro: '',
      };
    } catch (e) {
      return {
        linhas: [],
        produtos: 0,
        total: 0,
        erro: e.message,
      };
    }
  }, [itens, dados]);

  const previa = useMemo(() => {
    if (salva) {
      return {
        parcelas: salva.parcelas || [],
        erro: '',
      };
    }

    if (
      !condicao ||
      !dados.data_emissao ||
      !dados.data_entrada ||
      errosDatas.data_emissao ||
      errosDatas.data_entrada
    ) {
      return {
        parcelas: [],
        erro: '',
      };
    }

    try {
      if (calculo.erro) {
        return {
          parcelas: [],
          erro: '',
        };
      }

      validarDatas(dados.data_emissao, dados.data_entrada);

      const base =
        dados.base_vencimento === 'EMISSAO'
          ? dados.data_emissao
          : dados.data_entrada;

      return {
        parcelas: gerarParcelas(
          configuracao,
          calculo.total,
          base,
          condicao.num_parcelas
        ),
        erro: '',
      };
    } catch (e) {
      return {
        parcelas: [],
        erro: e.message,
      };
    }
  }, [salva, condicao, configuracao, calculo, dados, errosDatas]);

  // Confere a data digitada à mão (o calendário já respeita min/max,
  // mas a digitação não). Ao sair do campo, data inválida é apagada.
  // Ao sair do campo: marca data incompleta (ex.: só o dia preenchido)
  function conferirData(event) {
    const { name, validity } = event.target;
    setDatasIncompletas((atual) => ({ ...atual, [name]: Boolean(validity?.badInput) }));
  }

  function alterar(event) {
    const { name, value } = event.target;

    // A data fica no campo mesmo inválida (ex.: futura): a mensagem aparece
    // embaixo dele e some assim que o usuário corrigir
    if (name === 'data_emissao' || name === 'data_entrada') {
      setDatasIncompletas((atual) => ({ ...atual, [name]: false }));
    }

    // Modelo e número da nota aceitam só números
    const valor = name === 'modelo_nota' || name === 'numero_nota' ? value.replace(/\D/g, '') : value;

    setDados((anterior) => {
      const novo = {
        ...anterior,
        [name]: valor,
      };

      // Se a emissão for apagada ou ficar depois da chegada, limpa a chegada
      if (
        name === 'data_emissao' &&
        (!value || (novo.data_entrada && novo.data_entrada < value))
      ) {
        novo.data_entrada = '';
      }

      // "Sem frete" zera o frete (o campo fica bloqueado)
      if (name === 'modalidade_frete' && value === 'SEM_FRETE') {
        novo.valor_frete = '0.00';
      }

      return novo;
    });

    // ... e tira transportador e veículo, que não se aplicam
    if (name === 'modalidade_frete' && value === 'SEM_FRETE') {
      setTransportador(null);
      setVeiculo(null);
    }

    setErro('');
    setMensagem('');
  }

  // Veículos: só os da transportadora selecionada
  function filtroVeiculos(tipo) {
    if (tipo !== 'veiculos' || !transportador) return '';
    return String(transportador.id);
  }

  async function buscar(tipo, valor = '') {
    const versao = ++requisicaoBusca.current;

    setBuscando(true);
    setErroBusca('');

    try {
      const params = new URLSearchParams({
        tipo,
        filtro: valor,
      });
      const donoVeiculo = filtroVeiculos(tipo);
      if (donoVeiculo) params.set('transportador', donoVeiculo);

      const rows = await requisicao(
        `/api/compras/auxiliares?${params}`
      );

      if (versao === requisicaoBusca.current) {
        setResultados(rows);
      }
    } catch (e) {
      if (versao === requisicaoBusca.current) {
        setErroBusca(e.message);
        setResultados([]);
      }
    } finally {
      if (versao === requisicaoBusca.current) {
        setBuscando(false);
      }
    }
  }

  function abrirBusca(tipo) {
    setModal(tipo);
    setCadastroModal(false);
    setTermo('');
    setResultados([]);
    setErroBusca('');
    buscar(tipo);
  }

  function fecharBusca() {
    requisicaoBusca.current++;
    setModal(null);
    setCadastroModal(false);
    setBuscando(false);
  }

  // Depois de cadastrar pelo botão "Cadastrar ...", já seleciona o novo registro
  async function selecionarCadastrado(id) {
    setCadastroModal(false);

    if (!id) {
      setTermo('');
      buscar(modal, '');
      return;
    }

    const versao = ++requisicaoBusca.current;
    setTermo(String(id));
    setBuscando(true);
    setErroBusca('');

    try {
      const params = new URLSearchParams({ tipo: modal, filtro: String(id) });
      const donoVeiculo = filtroVeiculos(modal);
      if (donoVeiculo) params.set('transportador', donoVeiculo);
      const rows = await requisicao(`/api/compras/auxiliares?${params}`);
      if (versao !== requisicaoBusca.current) return;

      setResultados(rows);
      setBuscando(false);

      const registro = rows.find((r) => String(r.id) === String(id));
      if (registro) {
        await selecionar(registro);
      } else if (modal === 'veiculos') {
        // salvo com outra transportadora (ou frota própria): não serve para esta compra
        setErroBusca(
          'O veículo foi cadastrado, mas é de outra transportadora (ou da frota própria) e não pode ser usado com o transportador desta compra.'
        );
      }
    } catch (e) {
      if (versao === requisicaoBusca.current) {
        setErroBusca(e.message);
        setBuscando(false);
      }
    }
  }

  async function selecionar(registro) {
    setErroBusca('');

    if (modal === 'fornecedores') {
      setBuscando(true);

      try {
        if (!registro.id_condicao) {
          throw new Error(
            'Fornecedor sem condição de pagamento. Cadastre a condição no fornecedor antes de continuar.'
          );
        }

        const params = new URLSearchParams({
          tipo: 'condicao',
          id_condicao: String(registro.id_condicao),
        });

        const cond = await requisicao(
          `/api/compras/auxiliares?${params}`
        );

        const parcelas = await requisicao(
          `/api/compras/auxiliares?tipo=parcelas&id_condicao=${registro.id_condicao}`
        );

        if (!parcelas.length) {
          throw new Error(
            'A condição do fornecedor não possui parcelas configuradas.'
          );
        }

        setFornecedor(registro);
        setCondicao(cond);
        setConfiguracao(parcelas);
        fecharBusca();
      } catch (e) {
        setErroBusca(e.message);
      } finally {
        setBuscando(false);
      }

      return;
    }

    if (modal === 'funcionarios') {
      setFuncionario(registro);
    }

    if (modal === 'transportadores') {
      setTransportador(registro);
      // Veículo de outra transportadora (ou da frota própria) não vale mais
      setVeiculo((atual) =>
        atual && Number(atual.id_transportador) !== Number(registro.id) ? null : atual
      );
    }

    if (modal === 'veiculos') {
      setVeiculo(registro);
    }

    if (modal === 'produtos') {
      // Só preenche o preço do cadastro se o usuário ainda não digitou um valor
      setItem((atual) => {
        const valorDigitado =
          String(atual.valor_unitario).trim() !== '' && !atual.precoAutomatico;
        if (valorDigitado) return { ...atual, produto: registro };

        const preco = Number(registro.preco_compra) > 0 ? String(registro.preco_compra) : '';
        return {
          ...atual,
          produto: registro,
          valor_unitario: preco,
          precoAutomatico: preco !== '',
        };
      });
      setErroItem('');
    }

    fecharBusca();
  }

  // Regra do transporte, conferida enquanto o usuário preenche
  const erroTransporte = salva
    ? ''
    : problemaTransporte({
        modalidade: dados.modalidade_frete,
        transportador: transportador?.id ?? null,
        veiculo: veiculo?.id ?? null,
        donoVeiculo: veiculo ? (veiculo.id_transportador ?? null) : undefined,
        frete: (() => {
          try {
            return moeda(dados.valor_frete || '0', 'Frete');
          } catch {
            return undefined; // valor inválido: a mensagem vem do cálculo dos totais
          }
        })(),
      });

  // Aparece ao escolher um produto que já está na lista e some ao trocar o produto ou remover o item
  const produtoRepetido = Boolean(
    item.produto && itens.some((registro) => registro.id_produto === item.produto.id)
  );
  const mensagemItem =
    erroItem ||
    (produtoRepetido
      ? 'Este produto já foi adicionado. Remova-o da lista para lançar outra quantidade.'
      : '');

  function alterarItem(campo, valor) {
    setItem((atual) => ({
      ...atual,
      [campo]: valor,
      ...(campo === 'valor_unitario' ? { precoAutomatico: false } : {}),
    }));
    setErroItem('');
  }

  function adicionarItem() {
    try {
      if (!item.produto) {
        throw new Error('Selecione um produto pelo botão de consulta antes de adicionar.');
      }

      // Campos type="number" devolvem '' quando o valor digitado é inválido
      const quantidade = String(item.quantidade ?? '').trim();
      if (!quantidade) throw new Error('Informe a quantidade do produto.');
      if (!(Number(quantidade) > 0)) throw new Error('A quantidade deve ser maior que zero.');

      const unitario = String(item.valor_unitario ?? '').trim();
      if (!unitario) throw new Error('Informe o valor unitário do produto.');
      if (!(Number(unitario) > 0)) throw new Error('O valor unitário deve ser maior que zero.');

      // A mensagem de produto repetido já está na tela (mensagemItem)
      if (produtoRepetido) return;

      const nova = {
        id_produto: item.produto.id,
        produto: item.produto.nome,
        peso_bruto: item.produto.peso_bruto,
        quantidade,
        valor_unitario: unitario,
      };

      // Formato e limites de quantidade e valor
      calcularItens([{ ...nova, valor_desconto: '0' }]);

      // Desconto por unidade: menor que o valor unitário; o da linha = quantidade x desconto por unidade
      const descontoUnitario = moeda(String(item.desconto_unitario ?? '').trim() || '0', 'Desconto por unidade');
      const unitarioCentavos = moeda(unitario, 'Valor unitário');
      if (descontoUnitario >= unitarioCentavos) {
        throw new Error(
          `O desconto por unidade deve ser menor que o valor unitário (${dinheiro(unitarioCentavos / 100)}).`
        );
      }
      const quantidadeCentesimos = decimalEscalado(quantidade, 2, 'Quantidade');
      const descontoLinha = Math.round((quantidadeCentesimos * descontoUnitario) / 100);
      nova.desconto_unitario = descontoUnitario / 100;
      nova.valor_desconto = (descontoLinha / 100).toFixed(2);

      // Confere a compra inteira com o novo item (limite de itens, total)
      calcularItens([...itens, nova]);

      setItens((anteriores) => [...anteriores, nova]);
      setItem(itemInicial());
      setErroItem('');
    } catch (e) {
      setErroItem(e.message);
    }
  }

  // Só a resposta da consulta mais recente é usada (uma resposta antiga não sobrescreve a nova)
  async function consultarCompras(valor = '') {
    const versao = ++requisicaoLista.current;
    setOcupado(true);
    setErro('');

    try {
      const params = new URLSearchParams({
        filtro: valor,
      });

      const rows = await requisicao(`/api/compras?${params}`);

      if (versao === requisicaoLista.current) setLista(rows);
    } catch (e) {
      if (versao === requisicaoLista.current) setErro(e.message);
    } finally {
      if (versao === requisicaoLista.current) {
        setListaCarregada(true);
        setOcupado(false);
      }
    }
  }

  function abrirConsulta() {
    setModo('consulta');
    consultarCompras(filtro);
  }

  function novaCompra() {
    const possuiPreenchimento =
      itens.length ||
      fornecedor ||
      dados.numero_nota ||
      dados.serie_nota;

    if (
      !salva &&
      possuiPreenchimento &&
      !window.confirm(
        'Descartar o preenchimento atual e iniciar outra compra?'
      )
    ) {
      return;
    }

    setDados(inicial());
    setFornecedor(null);
    setFuncionario(null);
    setTransportador(null);
    setVeiculo(null);
    setCondicao(null);
    setConfiguracao([]);
    setItens([]);
    setItem(itemInicial());
    setErroItem('');
    setDatasIncompletas({ data_emissao: false, data_entrada: false });
    setSalva(null);
    setMensagem('');
    setErro('');
    setModo('cadastro');
  }

  async function abrirCompra(registro) {
    const possuiPreenchimento =
      itens.length ||
      fornecedor ||
      dados.numero_nota ||
      dados.serie_nota;

    if (
      !salva &&
      possuiPreenchimento &&
      !window.confirm(
        'Descartar o preenchimento atual e consultar a compra selecionada?'
      )
    ) {
      return;
    }

    setOcupado(true);
    setErro('');

    try {
      const compra = await requisicao(`/api/compras?${paramsCompra(registro)}`);

      setDados({
        ...inicial(),
        ...compra,
        modalidade_frete: modalidadeExibida(compra.modalidade_frete),
        base_vencimento: compra.base_vencimento || '',
      });

      setFornecedor({
        id: compra.id_fornecedor,
        nome: compra.fornecedor,
      });

      setFuncionario({
        id: compra.id_funcionario,
        nome: compra.funcionario,
      });

      setTransportador(
        compra.id_transportador
          ? {
              id: compra.id_transportador,
              nome: compra.transportador,
            }
          : null
      );

      setVeiculo(
        compra.id_veiculo
          ? {
              id: compra.id_veiculo,
              nome: compra.veiculo,
            }
          : null
      );

      setCondicao({
        id: compra.id_condicao,
        nome: compra.cond_pagamento,
      });

      setConfiguracao([]);
      setItens(compra.itens);
      setSalva(compra);
      setMensagem('');
      setModo('cadastro');
    } catch (e) {
      setErro(e.message);
    } finally {
      setOcupado(false);
    }
  }

  async function cancelarCompra(registro) {
    if (
      !window.confirm(
        `Cancelar a ${descricaoCompra(registro).replace('Compra', 'compra')} de ${registro.fornecedor}?\n\n` +
          'O estoque dos produtos será estornado e as contas a pagar serão canceladas.'
      )
    ) {
      return;
    }

    setOcupado(true);
    setErro('');
    setMensagem('');

    try {
      await requisicao(`/api/compras?${paramsCompra(registro)}`, {
        method: 'PATCH',
      });

      // Recarrega do servidor: status, última alteração, usuário e parcelas atualizados
      if (mesmaCompra(salva, registro)) {
        setSalva(await requisicao(`/api/compras?${paramsCompra(registro)}`));
      }

      if (modo === 'consulta') await consultarCompras(filtro);
      setMensagem(`${descricaoCompra(registro)} cancelada.`);
    } catch (e) {
      setErro(e.message);
    } finally {
      setOcupado(false);
    }
  }

  async function salvar(event) {
    event.preventDefault();

    if (salva || travaSalvar.current) return;

    setErro('');
    setMensagem('');

    try {
      if (!chavePreenchida) {
        throw new Error(
          'Preencha modelo, série, número da nota e fornecedor.'
        );
      }

      if (!/^\d+$/.test(String(dados.modelo_nota).trim())) {
        throw new Error('O modelo da nota deve conter apenas números.');
      }

      if (!/^\d+$/.test(String(dados.numero_nota).trim())) {
        throw new Error('O número da nota deve conter apenas números.');
      }

      if (notaDuplicada) {
        throw new Error(
          'Esta nota deste fornecedor já foi lançada.'
        );
      }

      const erroData = errosDatas.data_emissao || errosDatas.data_entrada;
      if (erroData) throw new Error(erroData);

      validarDatas(dados.data_emissao, dados.data_entrada);

      if (!fornecedor || !funcionario || !condicao) {
        throw new Error('Selecione fornecedor e funcionário.');
      }

      if (erroTransporte) throw new Error(erroTransporte);

      if (calculo.erro) {
        throw new Error(calculo.erro);
      }

      if (previa.erro || !previa.parcelas.length) {
        throw new Error(
          previa.erro || 'Confira a configuração das parcelas.'
        );
      }

      if (
        dados.modalidade_frete === 'SEM_FRETE' &&
        moeda(dados.valor_frete || '0') > 0
      ) {
        throw new Error(
          'Selecione uma modalidade de frete para informar seu valor.'
        );
      }

      if (
        dados.modalidade_frete === 'SEM_FRETE' &&
        (transportador || veiculo)
      ) {
        throw new Error(
          'Com "SEM FRETE" não informe transportador nem veículo. Troque a modalidade ou clique em Limpar.'
        );
      }

      if (
        !window.confirm(
          'Registrar a compra e gerar as contas a pagar? Os dados ficarão bloqueados após salvar.'
        )
      ) {
        return;
      }

      travaSalvar.current = true;
      setOcupado(true);

      const retorno = await requisicao('/api/compras', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...dados,
          id_fornecedor: fornecedor.id,
          id_funcionario: funcionario.id,
          id_condicao: condicao.id,
          id_transportador: transportador?.id || null,
          id_veiculo: veiculo?.id || null,
          itens: itens.map((registro) => ({
            id_produto: registro.id_produto,
            quantidade: registro.quantidade,
            valor_unitario: registro.valor_unitario,
            valor_desconto: registro.valor_desconto || '0',
          })),
        }),
      });

      setSalva({
        ...retorno,
        status: 'REGISTRADA',
      });

      setItens(
        calculo.linhas.map((linha) => ({
          ...linha,
          valor_desconto: linha.desconto_centavos / 100,
          valor_total: linha.total_centavos / 100,
        }))
      );

      setDados((atual) => ({
        ...atual,
        valor_produtos: calculo.produtos / 100,
      }));

      setMensagem(
        `${descricaoCompra(retorno)} registrada. ${retorno.parcelas.length} conta(s) a pagar gerada(s).`
      );
    } catch (e) {
      setErro(e.message);
    } finally {
      travaSalvar.current = false;
      setOcupado(false);
    }
  }

  function seletor(rotulo, registro, tipo, limpar, travado = bloqueado, compacto = false) {
    const id = `seletor-${tipo}`;
    // texto exibido "ID - NOME": 6 + 3 + nome (veículo: "VEICULO - PLACA" = 41)
    const tamanho = larguraCh(tipo === 'veiculos' ? 50 : 59, { maiusculas: true });
    // compacto: o campo divide a linha com os vizinhos e encolhe para caber
    const caixa = compacto
      ? { className: s.seletorCaixa, style: undefined }
      : { className: tamanho.className, style: { ...tamanho.style, flex: '0 1 auto' } };

    return (
      <GrupoCampo id={id} rotulo={rotulo} className={compacto ? s.seletorCompacto : ''}>
        <div className={s.buscaCampo}>
          <div className={caixa.className} style={caixa.style}>
            <Campo
              id={id}
              aria-label={rotulo}
              value={nome(registro)}
              readOnly
              placeholder="Selecione na consulta"
            />
          </div>

          <Botao
            type="button"
            disabled={travado}
            onClick={() => abrirBusca(tipo)}
          >
            Consultar
          </Botao>

          {limpar && registro && (
            <Botao
              type="button"
              variante="secundario"
              disabled={travado}
              onClick={limpar}
            >
              Limpar
            </Botao>
          )}
        </div>
      </GrupoCampo>
    );
  }

  const listaItens = salva
    ? itens
    : (() => {
        try {
          return calcularItens(itens);
        } catch {
          return [];
        }
      })();

  const itensTabela = listaItens.map((registro, indice) => ({
    ...registro,
    indice,
  }));

  const total = salva
    ? Number(salva.valor_total)
    : calculo.total / 100;

  const colunasItens = [
    {
      id: 'indice',
      titulo: 'Item',
      renderizar: (registro) => registro.indice + 1,
    },
    {
      id: 'produto',
      titulo: 'Produto',
      renderizar: (registro) =>
        `${registro.id_produto} - ${registro.produto}`,
    },
    {
      id: 'quantidade',
      titulo: 'Quantidade',
      renderizar: (registro) =>
        Number(registro.quantidade).toLocaleString('pt-BR'),
    },
    {
      id: 'valor_unitario',
      titulo: 'Unitário',
      renderizar: (registro) => dinheiro(registro.valor_unitario),
    },
    {
      id: 'desconto_unitario',
      titulo: 'Desc. por unidade',
      // compra salva: o banco guarda o desconto da linha, então divide pela quantidade
      renderizar: (registro) =>
        dinheiro(
          registro.desconto_unitario ??
            Number(registro.valor_desconto || 0) / Number(registro.quantidade || 1)
        ),
    },
    {
      id: 'desconto',
      titulo: 'Desconto total',
      renderizar: (registro) =>
        dinheiro(
          salva
            ? registro.valor_desconto
            : registro.desconto_centavos / 100
        ),
    },
    {
      id: 'total',
      titulo: 'Total',
      renderizar: (registro) =>
        dinheiro(
          salva
            ? registro.valor_total
            : registro.total_centavos / 100
        ),
    },
  ];

  // Desconto da nota: soma dos descontos dos itens
  const descontoItens = salva
    ? itens.reduce((soma, registro) => soma + Number(registro.valor_desconto || 0), 0)
    : listaItens.reduce((soma, registro) => soma + registro.desconto_centavos, 0) / 100;
  // Peso bruto total da carga (quantidade x peso bruto do cadastro), só para conferir o frete
  const pesoBrutoTotal = listaItens.reduce(
    (soma, registro) => soma + Number(registro.quantidade || 0) * Number(registro.peso_bruto || 0),
    0
  );
  const totalProdutos = salva
    ? Number(dados.valor_produtos || 0)
    : listaItens.reduce((soma, registro) => soma + registro.bruto_centavos, 0) / 100;

  const colunasParcelas = [
    {
      id: 'numero_parcela',
      titulo: 'Parcela',
      renderizar: (registro) => registro.numero_parcela,
    },
    {
      id: 'dias_vencimento',
      titulo: 'Dias',
      renderizar: (registro) => registro.dias_vencimento ?? '-',
    },
    {
      id: 'percentual',
      titulo: 'Percentual',
      renderizar: (registro) =>
        registro.percentual == null
          ? '-'
          : `${Number(registro.percentual).toLocaleString('pt-BR')}%`,
    },
    {
      id: 'forma_pagamento',
      titulo: 'Forma de pagamento',
      renderizar: (registro) =>
        `${registro.id_forma_pagamento} - ${registro.forma_pagamento}`,
    },
    {
      id: 'vencimento',
      titulo: 'Vencimento',
      renderizar: (registro) => dataBR(registro.vencimento),
    },
    {
      id: 'valor',
      titulo: 'Valor',
      renderizar: (registro) => dinheiro(registro.valor),
    },
    ...(salva
      ? [
          {
            id: 'status',
            titulo: 'Status',
            renderizar: (registro) => registro.status || 'ABERTA',
          },
        ]
      : []),
  ];

  const colunasAuxiliares = [
    {
      id: 'id',
      titulo: 'Código',
      renderizar: (registro) => registro.id,
    },
    {
      id: 'nome',
      titulo: 'Nome / descrição',
      renderizar: (registro) => (
        <>
          {registro.nome}

          {modal === 'fornecedores' && (
            <div className={s.ajuda}>
              {registro.cnpj || registro.cpf || ''}
            </div>
          )}
        </>
      ),
    },
  ];

  const acoesCabecalho = (
    <>
      <Botao
        type="button"
        variante="secundario"
        disabled={ocupado}
        onClick={abrirConsulta}
      >
        Consulta
      </Botao>

      <Botao
        type="button"
        variante="secundario"
        disabled={ocupado}
        onClick={() => setModo('cadastro')}
      >
        Cadastro
      </Botao>

      <Botao
        type="button"
        disabled={ocupado}
        onClick={novaCompra}
      >
        Nova compra
      </Botao>
    </>
  );

  return (
    <>
      <PainelCadastro
        titulo="Compras"
        acoes={acoesCabecalho}
      >
        <p className={s.ajuda}>
          Compras de fornecedores e contas a pagar
        </p>

        {erro && (
          <div
            role="alert"
            className={`${s.mensagem} ${s.erro}`}
          >
            {erro}
          </div>
        )}

        {mensagem && (
          <div role="status" className={s.mensagem}>
            {mensagem}
          </div>
        )}

        {modo === 'consulta' ? (
          <>
            <form
              className={s.filtro}
              onSubmit={(e) => {
                e.preventDefault();
                consultarCompras(filtro);
              }}
            >
              <div style={{ flex: 1, minWidth: 0 }}>
                <Campo
                  id="filtro-compras"
                  aria-label="Pesquisar compras"
                  placeholder="Nota, fornecedor ou código da compra..."
                  value={filtro}
                  onChange={(e) => setFiltro(e.target.value)}
                />
              </div>

              <Botao type="submit" disabled={ocupado}>
                Pesquisar
              </Botao>
            </form>

            <Tabela
              titulo="Compras cadastradas"
              colunas={colunasCompras}
              dados={lista}
              chaveLinha={(registro) => paramsCompra(registro)}
              mensagemVazia={
                ocupado || !listaCarregada
                  ? 'Carregando...'
                  : 'Nenhuma compra encontrada.'
              }
              renderizarAcoes={(registro) => (
                <div style={acoesStyle}>
                  <Botao
                    type="button"
                    tamanho="pequeno"
                    disabled={ocupado}
                    onClick={() => abrirCompra(registro)}
                  >
                    Consultar
                  </Botao>

                  <Botao
                    type="button"
                    variante="perigo"
                    tamanho="pequeno"
                    disabled={ocupado || registro.status === 'CANCELADA'}
                    onClick={() => cancelarCompra(registro)}
                  >
                    Cancelar
                  </Botao>
                </div>
              )}
            />

            <p className={s.ajuda}>
              A consulta exibe até 100 compras por pesquisa.
            </p>
          </>
        ) : (
          <form onSubmit={salvar}>
            <div className={s.cabecalho}>
              <span>
                {salva
                  ? descricaoCompra(salva)
                  : 'Nova compra'}
              </span>

              <span className={s.badge}>
                {salva ? salva.status : 'NÃO SALVA'}
              </span>
            </div>

            <Secao titulo="Identificação da compra">
              <div className={s.grade}>
                <Campo
                  rotulo="Modelo da nota *"
                  id="modelo_nota" maxCh={2}
                  aria-label="Modelo da nota"
                  name="modelo_nota"
                  maxLength={2}
                  inputMode="numeric"
                  value={dados.modelo_nota}
                  onChange={alterar}
                  required
                  disabled={chaveBloqueada}
                />

                <Campo
                  rotulo="Série *"
                  id="serie_nota" maxCh={3}
                  aria-label="Série"
                  name="serie_nota"
                  maxLength={3}
                  value={dados.serie_nota}
                  onChange={alterar}
                  required
                  disabled={chaveBloqueada}
                />

                <Campo
                  rotulo="Número da nota *"
                  id="numero_nota" maxCh={20}
                  aria-label="Número da nota"
                  name="numero_nota"
                  maxLength={20}
                  inputMode="numeric"
                  value={dados.numero_nota}
                  onChange={alterar}
                  required
                  disabled={chaveBloqueada}
                />
              </div>

              <div style={{ marginTop: 16 }}>
                {seletor(
                  'Fornecedor *',
                  fornecedor,
                  'fornecedores',
                  null,
                  chaveBloqueada
                )}
              </div>

              {notaDuplicada && (
                <div role="alert" className={`${s.mensagem} ${s.erro}`}>
                  Esta nota deste fornecedor já foi lançada
                  {notaDuplicada.status ? ` (status ${notaDuplicada.status})` : ''}.
                  Altere o modelo, a série, o número ou o fornecedor.
                </div>
              )}
            </Secao>

            <Secao titulo="Datas e responsável">
              <div className={s.grade}>
                <Campo
                  rotulo="Data de emissão *"
                  id="data_emissao" maxCh={10}
                  aria-label="Data de emissão"
                  type="date"
                  name="data_emissao"
                  min="1000-01-01"
                  max={hoje}
                  value={dados.data_emissao}
                  onChange={alterar}
                  onBlur={conferirData}
                  erro={errosDatas.data_emissao}
                  required
                  disabled={bloqueado || !chavePreenchida || Boolean(notaDuplicada)}
                />

                <Campo
                  rotulo="Data de chegada *"
                  id="data_entrada" maxCh={10}
                  aria-label="Data de chegada"
                  type="date"
                  name="data_entrada"
                  min={dados.data_emissao || '1000-01-01'}
                  max={hoje}
                  value={dados.data_entrada}
                  onChange={alterar}
                  onBlur={conferirData}
                  erro={errosDatas.data_entrada}
                  required
                  disabled={bloqueado || !dados.data_emissao || Boolean(errosDatas.data_emissao)}
                />

                {seletor(
                  'Funcionário responsável *',
                  funcionario,
                  'funcionarios'
                )}
              </div>

              {!salva && !chavePreenchida && (
                <p className={s.ajuda}>
                  Preencha modelo, série, número da nota e fornecedor para
                  liberar as datas.
                </p>
              )}

              {notaDuplicada && (
                <p className={s.ajuda}>
                  Datas bloqueadas: esta nota deste fornecedor já foi lançada.
                  Altere a identificação da compra para continuar.
                </p>
              )}

              {!salva && chavePreenchida && !dados.data_emissao && !notaDuplicada &&
                verificacaoNota.chave !== chaveNota && (
                <p className={s.ajuda}>Conferindo se esta nota já foi lançada...</p>
              )}

              {!salva && verificacaoNota.chave === chaveNota && verificacaoNota.falhou && (
                <p className={s.ajuda}>
                  Não foi possível conferir se a nota já existe. Ela será conferida
                  de novo ao salvar.
                </p>
              )}

              {!salva && dados.data_emissao && (
                <p className={s.ajuda}>
                  Chave da nota bloqueada. Para alterar modelo, série, número
                  ou fornecedor, apague a data de emissão.
                </p>
              )}
            </Secao>

            <Secao titulo="Produtos da compra">
              {!salva && (
                <>
                  <div>
                    {seletor(
                      'Produto',
                      item.produto,
                      'produtos'
                    )}
                  </div>

                  <div
                    className={s.grade}
                    style={{ marginTop: 16 }}
                  >
                    <Campo
                      rotulo="Quantidade"
                      id="quantidade-item" maxCh={13}
                      aria-label="Quantidade"
                      type="number"
                      min="0.01"
                      max="99999999.99"
                      step="0.01"
                      value={item.quantidade}
                      onChange={(e) => alterarItem('quantidade', e.target.value)}
                      disabled={bloqueado}
                    />

                    <Campo
                      rotulo="Valor unitário (R$)"
                      id="valor-unitario-item" maxCh={16}
                      aria-label="Valor unitário"
                      type="number"
                      min="0.01"
                      max="99999999.99"
                      step="0.01"
                      value={item.valor_unitario}
                      onChange={(e) => alterarItem('valor_unitario', e.target.value)}
                      disabled={bloqueado}
                    />

                    <Campo
                      rotulo="Desconto por unidade (R$)"
                      id="desconto-item" maxCh={16}
                      aria-label="Desconto por unidade"
                      type="number"
                      min="0"
                      max="99999999.99"
                      step="0.01"
                      value={item.desconto_unitario}
                      onChange={(e) => alterarItem('desconto_unitario', e.target.value)}
                      disabled={bloqueado}
                    />

                    <div className={s.acoes} style={{ alignSelf: 'flex-end' }}>
                      <Botao
                        type="button"
                        disabled={bloqueado}
                        onClick={adicionarItem}
                      >
                        Adicionar produto
                      </Botao>
                    </div>
                  </div>

                  {mensagemItem && (
                    <div role="alert" className={`${s.mensagem} ${s.erro}`}>
                      {mensagemItem}
                    </div>
                  )}
                </>
              )}

              <div style={{ marginTop: 16 }}>
                <Tabela
                  titulo="Itens da compra"
                  colunas={colunasItens}
                  dados={itensTabela}
                  chaveLinha={(registro) => registro.id_produto}
                  mensagemVazia="Nenhum produto adicionado."
                  renderizarAcoes={
                    salva
                      ? undefined
                      : (registro) => (
                          <Botao
                            type="button"
                            variante="perigo"
                            tamanho="pequeno"
                            disabled={bloqueado}
                            onClick={() => {
                              setItens(
                                itens.filter(
                                  (produto) =>
                                    produto.id_produto !==
                                    registro.id_produto
                                )
                              );
                              setErroItem('');
                            }}
                          >
                            Remover
                          </Botao>
                        )
                  }
                />
              </div>
            </Secao>

            <Secao titulo="Transporte">
              <div className={`${s.grade} ${s.linhaTransporte}`}>
                <GrupoCampo
                  id="modalidade_frete"
                  rotulo="Modalidade de frete"
                  maxCh={22}
                >
                  <select
                    id="modalidade_frete"
                    aria-label="Modalidade de frete"
                    name="modalidade_frete"
                    value={dados.modalidade_frete}
                    onChange={alterar}
                    disabled={bloqueado}
                  >
                    {Object.entries(MODALIDADES_FRETE).map(([valor, rotulo]) => (
                      <option key={valor} value={valor}>{rotulo}</option>
                    ))}
                  </select>
                </GrupoCampo>

                {seletor(
                  semFrete ? 'Transportadora' : 'Transportadora *',
                  transportador,
                  'transportadores',
                  () => {
                    setTransportador(null);
                    setVeiculo(null);
                  },
                  bloqueado || semFrete,
                  true
                )}

                {seletor(
                  'Veículo',
                  veiculo,
                  'veiculos',
                  () => setVeiculo(null),
                  bloqueado || semFrete || !transportador,
                  true
                )}
              </div>

              {erroTransporte && (
                <div role="alert" className={`${s.mensagem} ${s.erro}`}>
                  {erroTransporte}
                </div>
              )}

              {!salva && !erroTransporte && !semFrete && (
                <p className={s.ajuda}>
                  A consulta de veículos mostra só os veículos da transportadora selecionada.
                </p>
              )}
            </Secao>

            <Secao titulo="Totais da compra">
              <div className={s.grade}>
                <Campo
                  rotulo="Total dos produtos"
                  id="total-produtos" maxCh={16}
                  aria-label="Total dos produtos"
                  readOnly
                  value={dinheiro(totalProdutos)}
                />

                <Campo
                  rotulo="Desconto (soma dos itens)"
                  id="desconto-itens" maxCh={16}
                  aria-label="Desconto dos itens"
                  readOnly
                  value={dinheiro(descontoItens)}
                />

                <Campo
                  rotulo="Peso bruto total (kg)"
                  id="peso-bruto-total" maxCh={16}
                  aria-label="Peso bruto total"
                  readOnly
                  value={pesoBrutoTotal.toLocaleString('pt-BR', { minimumFractionDigits: 3, maximumFractionDigits: 3 })}
                />

                {[
                  ['valor_frete', 'Frete'],
                  ['valor_seguro', 'Seguro'],
                  ['outras_despesas', 'Outras despesas'],
                ].map(([chave, rotulo]) => (
                  <Campo
                    key={chave}
                    rotulo={`${rotulo} (R$)`}
                    id={chave} maxCh={16}
                    aria-label={rotulo}
                    type="number"
                    name={chave}
                    min="0"
                    max="9999999999.99"
                    step="0.01"
                    value={dados[chave]}
                    onChange={alterar}
                    disabled={bloqueado || (chave === 'valor_frete' && semFrete)}
                  />
                ))}

                <Campo
                  rotulo="Total da nota"
                  id="total-nota" maxCh={24}
                  aria-label="Total da nota"
                  className={s.total}
                  readOnly
                  value={dinheiro(total)}
                />
              </div>

              {!salva && itens.length > 0 && calculo.erro && (
                <p role="alert" className={`${s.mensagem} ${s.erro}`}>
                  {calculo.erro}
                </p>
              )}
            </Secao>

            <Secao titulo="Condição de pagamento e contas a pagar">
              <div className={s.grade}>
                <Campo
                  rotulo="Condição cadastrada no fornecedor"
                  id="condicao-fornecedor" maxCh={59}
                  aria-label="Condição de pagamento"
                  readOnly
                  value={nome(condicao)}
                />

                <GrupoCampo
                  id="base_vencimento"
                  rotulo="Calcular vencimentos a partir de"
                  maxCh={15}
                >
                  <select
                    id="base_vencimento"
                    aria-label="Data-base dos vencimentos"
                    name="base_vencimento"
                    value={dados.base_vencimento}
                    onChange={alterar}
                    disabled={bloqueado}
                  >
                    <option value="EMISSAO">
                      Data de emissão
                    </option>

                    <option value="CHEGADA">
                      Data de chegada
                    </option>

                    {salva && !dados.base_vencimento && (
                      <option value="">
                        Não registrada (compra antiga)
                      </option>
                    )}
                  </select>
                </GrupoCampo>
              </div>

              {previa.erro && (
                <p
                  role="alert"
                  className={`${s.mensagem} ${s.erro}`}
                >
                  {previa.erro}
                </p>
              )}

              <div style={{ marginTop: 16 }}>
                <Tabela
                  titulo="Parcelas e contas a pagar"
                  colunas={colunasParcelas}
                  dados={previa.parcelas}
                  chaveLinha={(registro) =>
                    registro.numero_parcela
                  }
                  mensagemVazia="Selecione o fornecedor, informe as datas e adicione os produtos para calcular as parcelas."
                />
              </div>
            </Secao>

            <Secao titulo="Observações">
              <textarea
                id="observacoes"
                aria-label="Observações"
                name="observacoes"
                rows={3}
                maxLength={5000}
                value={dados.observacoes || ''}
                onChange={alterar}
                disabled={bloqueado}
              />
            </Secao>

            <div className={s.rodape}>
              {!salva && (
                <Botao type="submit" disabled={ocupado}>
                  {ocupado
                    ? 'Salvando...'
                    : 'Registrar compra e gerar contas a pagar'}
                </Botao>
              )}
            </div>
          </form>
        )}
      </PainelCadastro>

      {modal && (
        <div className={s.overlay}>
          <div
            className={s.modal}
            role="dialog"
            aria-modal="true"
            aria-labelledby="titulo-consulta"
            aria-describedby="descricao-consulta"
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
                  id="titulo-consulta"
                  style={{
                    margin: 0,
                    fontSize: 18,
                    color: '#111827',
                  }}
                >
                  Consultar {titulos[modal]}
                </h3>

                <p
                  id="descricao-consulta"
                  style={{
                    margin: '6px 0 0',
                    fontSize: 14,
                    color: '#4b5563',
                  }}
                >
                  Pesquise e selecione um registro para a compra.
                </p>
              </div>

              <div style={{ flexShrink: 0 }}>
                <Botao
                  type="button"
                  variante="perigo"
                  tamanho="pequeno"
                  disabled={buscando}
                  onClick={fecharBusca}
                >
                  Fechar
                </Botao>
              </div>
            </div>

            <div
              style={{
                ...acoesStyle,
                justifyContent: 'flex-start',
                marginBottom: 16,
              }}
            >
              <Botao
                type="button"
                variante={cadastroModal ? 'secundario' : 'primario'}
                disabled={buscando}
                onClick={() => {
                  setCadastroModal(false);
                  setTermo('');
                  buscar(modal, '');
                }}
              >
                Consulta
              </Botao>

              <Botao
                type="button"
                disabled={buscando}
                onClick={() => {
                  setErroBusca('');
                  setCadastroModal(true);
                }}
              >
                Cadastrar {titulos[modal]}
              </Botao>
            </div>

            {cadastroModal && (() => {
              const Cadastro = cadastrosModal[modal];
              return (
                <Cadastro
                  embutido
                  // o veículo novo já vem com a transportadora da compra
                  iniciais={modal === 'veiculos' && transportador
                    ? { id_transportador: String(transportador.id) }
                    : undefined}
                  onSalvo={selecionarCadastrado}
                  onCancelar={() => setCadastroModal(false)}
                />
              );
            })()}

            {!cadastroModal && (
            <>
            <form
              className={s.filtro}
              onSubmit={(e) => {
                e.preventDefault();
                buscar(modal, termo);
              }}
            >
              <div style={{ flex: 1, minWidth: 0 }}>
                <Campo
                  id="pesquisa-auxiliar-compra"
                  aria-label="Pesquisar no cadastro"
                  autoFocus
                  placeholder="Digite o código ou nome..."
                  value={termo}
                  onChange={(e) => setTermo(e.target.value)}
                />
              </div>

              <Botao type="submit" disabled={buscando}>
                {buscando ? 'Aguarde...' : 'Pesquisar'}
              </Botao>
            </form>

            {erroBusca && (
              <p
                role="alert"
                className={`${s.mensagem} ${s.erro}`}
              >
                {erroBusca}
              </p>
            )}

            <Tabela
              titulo="Resultados da consulta"
              colunas={colunasAuxiliares}
              dados={resultados}
              chaveLinha={(registro) => registro.id}
              mensagemVazia={
                buscando
                  ? 'Consultando...'
                  : 'Nenhum registro encontrado.'
              }
              renderizarAcoes={(registro) => (
                <Botao
                  type="button"
                  variante="sucesso"
                  tamanho="pequeno"
                  disabled={buscando}
                  onClick={() => selecionar(registro)}
                >
                  Selecionar
                </Botao>
              )}
            />

            <p className={s.ajuda}>
              Até 100 resultados por pesquisa. Refine o nome ou
              informe o código.
            </p>
            </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
