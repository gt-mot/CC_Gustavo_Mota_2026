'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { buscarCep, AVISO_CONSULTANDO } from '@/lib/cep';
import { erroCpfCnpj, erroSiglaDdi, erroTelefone, hojeISO, limitarCnpj } from '@/lib/validacoes';
import Botao from '@/components/ui/Botao';
import Campo, { larguraCh } from '@/components/ui/Campo';
import CampoMoeda, { numeroMoeda } from '@/components/ui/CampoMoeda';
import PainelCadastro from '@/components/ui/PainelCadastro';
import Tabela from '@/components/ui/Tabela';
import CondicaoPagamento from '@/components/cadastros/CondicaoPagamento';
import { formatarDocumento, formatarTelefone } from '@/lib/formatos';

const selectStyle = {
  padding: '6px 8px',
  fontSize: 14,
  border: '1px solid #9ca3af',
  borderRadius: 4,
  color: '#000000',
  backgroundColor: '#ffffff',
  width: '100%',
  boxSizing: 'border-box',
  textTransform: 'uppercase',
};

const fieldStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: 4,
  minWidth: 0,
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

const formularioStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: 14,
};

const mensagemStyle = {
  margin: '0 0 12px',
  fontSize: 14,
  color: '#15803d',
};

const erroStyle = {
  ...mensagemStyle,
  color: '#dc2626',
};

function Seletor({
  id, rotulo, value, onChange, dados, obterId, obterTexto,
  required = false, acao, maxCh,
}) {
  // maxCh = maior opção exibida (+ seta)
  const tamanho = larguraCh(maxCh, { maiusculas: true, icone: true });
  return (
    <div className={tamanho.className || undefined} style={{ ...fieldStyle, ...tamanho.style }}>
      <label htmlFor={id} style={labelStyle}>{rotulo}</label>
      {/* com ação: a lista e o botão ficam na mesma linha, com a mesma altura */}
      <div className={acao ? 'campo-com-botao' : undefined}>
        <select
          id={id}
          required={required}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          style={selectStyle}
        >
          <option value="">SELECIONE...</option>
          {dados.map((registro, indice) => (
            <option
              key={obterId(registro) ?? indice}
              value={obterId(registro)}
            >
              {obterTexto(registro)}
            </option>
          ))}
        </select>
        {acao}
      </div>
    </div>
  );
}

function AcoesRegistro({ registro, onSelecionar, onEditar, onExcluir }) {
  return (
    <>
      {onSelecionar && (
        <Botao type="button" variante="sucesso" tamanho="pequeno" onClick={() => onSelecionar(registro)}>
          Selecionar
        </Botao>
      )}
      <Botao type="button" tamanho="pequeno" onClick={() => onEditar(registro)}>
        Editar
      </Botao>
      <Botao type="button" variante="perigo" tamanho="pequeno" onClick={() => onExcluir(registro)}>
        Excluir
      </Botao>
    </>
  );
}

function ModalCadastro({
  id, titulo, descricao, modo, rotuloNovo, onFechar, onConsulta,
  onNovo, erro, mensagem, consulta, children, nivel = 2000, largura = 900,
}) {
  return (
    <div style={{
      position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.45)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      zIndex: nivel, padding: 16,
    }}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={`titulo-${id}`}
        style={{
          // cadastro: largura fixa para a grade de 12 colunas; consulta: larga por causa da tabela
          width: '100%',
          maxWidth: modo === 'cadastro' ? Math.min(largura, 640) : largura, maxHeight: '90vh', overflowY: 'auto',
          backgroundColor: '#ffffff', color: '#111827', fontFamily: 'Arial, sans-serif',
          borderRadius: 10, boxShadow: '0 10px 30px rgba(0,0,0,0.20)', padding: 20,
        }}
      >
        <div style={{ ...acoesStyle, justifyContent: 'space-between', marginBottom: 16 }}>
          <div>
            <h3 id={`titulo-${id}`} style={{ margin: 0 }}>{titulo}</h3>
            <p style={{ margin: '6px 0 0', fontSize: 14, color: '#4b5563' }}>{descricao}</p>
          </div>
          <Botao type="button" variante="perigo" tamanho="pequeno" onClick={onFechar}>
            Fechar
          </Botao>
        </div>
        <div style={{ ...acoesStyle, marginBottom: 16 }}>
          <Botao type="button" variante={modo === 'consulta' ? 'primario' : 'secundario'} onClick={onConsulta}>
            Consulta
          </Botao>
          <Botao type="button" onClick={onNovo}>{rotuloNovo}</Botao>
        </div>
        {erro && <p role="alert" style={erroStyle}>{erro}</p>}
        {mensagem && <p role="status" style={mensagemStyle}>{mensagem}</p>}
        {modo === 'consulta' ? consulta : children}
      </div>
    </div>
  );
}

const idCliente = (registro) => registro.id_cliente ?? registro.idcliente;
const idCidadeRegistro = (registro) => registro.id_cidade ?? registro.idcidade;
const idEstadoRegistro = (registro) => registro.id_estado ?? registro.idestado;
const idPaisRegistro = (registro) => registro.id_pais ?? registro.idpais;
const idCondicaoRegistro = (registro) => registro.id_condicao ?? registro.idcondicao;

const colunasClientes = [
  { id: 'id', titulo: 'ID', renderizar: idCliente },
  { id: 'cliente', titulo: 'Nome', renderizar: (c) => c.cliente },
  { id: 'tipo', titulo: 'Tipo', renderizar: (c) => c.tipo === 'J' ? 'Jurídica' : 'Física' },
  { id: 'documento', titulo: 'CPF/CNPJ', renderizar: (c) => formatarDocumento(c.cpf || c.cnpj) },
  { id: 'cidade', titulo: 'Cidade', renderizar: (c) => c.cidade ? `${c.cidade} - ${c.estado} (${c.uf})` : '-' },
  { id: 'telefone', titulo: 'Telefone', renderizar: (c) => formatarTelefone(c.telefone) },
  { id: 'email', titulo: 'E-mail', renderizar: (c) => c.email || '-' },
  { id: 'limite', titulo: 'Limite crédito', renderizar: (c) => formatarMoeda(c.limiteCredito) },
  { id: 'inclusao', titulo: 'Data inclusão', renderizar: (c) => formatarDataSimples(c.data_inclusao ?? c.datainclusao) },
  { id: 'alteracao', titulo: 'Última alteração', renderizar: (c) => formatarDataSimples(c.data_alteracao ?? c.dataalteracao) },
  { id: 'usuario', titulo: 'Usuário', renderizar: (c) => c.usuario || '-' },
];

const colunasCidades = [
  { id: 'id', titulo: 'ID', renderizar: idCidadeRegistro },
  { id: 'cidade', titulo: 'Cidade', renderizar: (c) => c.cidade },
  { id: 'ddd', titulo: 'DDD', renderizar: (c) => c.ddd || '-' },
  { id: 'estado', titulo: 'Estado', renderizar: (c) => c.estado ? `${c.estado}${c.uf ? ` - ${c.uf}` : ''}` : '-' },
];

const colunasEstados = [
  { id: 'id', titulo: 'ID', renderizar: idEstadoRegistro },
  { id: 'estado', titulo: 'Estado', renderizar: (e) => e.estado },
  { id: 'uf', titulo: 'UF', renderizar: (e) => e.uf },
  { id: 'pais', titulo: 'País', renderizar: (e) => e.pais || '-' },
];

const colunasPaises = [
  { id: 'id', titulo: 'ID', renderizar: idPaisRegistro },
  { id: 'pais', titulo: 'País', renderizar: (p) => p.pais },
  { id: 'sigla', titulo: 'Sigla', renderizar: (p) => p.sigla || '-' },
  { id: 'ddi', titulo: 'DDI', renderizar: (p) => p.ddi || '-' },
  { id: 'moeda', titulo: 'Moeda', renderizar: (p) => p.moeda || '-' },
];

const colunasCondicoes = [
  { id: 'id', titulo: 'ID', renderizar: idCondicaoRegistro },
  { id: 'condicao', titulo: 'Condição', renderizar: (c) => c.cond_pagamento ?? c.condpagamento },
  { id: 'parcelas', titulo: 'Parcelas', renderizar: (c) => c.num_parcelas ?? c.parcelas ?? '0' },
  { id: 'juros', titulo: 'Juros', renderizar: (c) => c.taxa_juros ?? c.juros ?? '0.00' },
  { id: 'multa', titulo: 'Multa', renderizar: (c) => c.multa ?? '0.00' },
  { id: 'desconto', titulo: 'Desconto', renderizar: (c) => c.desconto ?? '0.00' },
];

function somenteNumeros(valor) {
  return String(valor || '').replace(/\D/g, '');
}

function limitarNumeros(valor, tamanho) {
  return somenteNumeros(valor).slice(0, tamanho);
}

function formatarDataSimples(data) {
  if (!data) return '-';
  return new Date(data).toLocaleDateString('pt-BR');
}

function formatarMoeda(valor) {
  const numero = Number(valor || 0);
  return numero.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
}

export default function ClientesPage() {
  const usuarioPadrao = 'ADMIN';

  const [clientes, setClientes] = useState([]);
  const [cidades, setCidades] = useState([]);
  const [estados, setEstados] = useState([]);
  const [paises, setPaises] = useState([]);

  const [tipo, setTipo] = useState('F');
  const [cliente, setCliente] = useState('');
  const [logradouro, setLogradouro] = useState('');
  const [numero, setNumero] = useState('');
  const [complemento, setComplemento] = useState('');
  const [bairro, setBairro] = useState('');
  const [cep, setCep] = useState('');
  const [avisoCep, setAvisoCep] = useState('');
  const [sugestaoCidade, setSugestaoCidade] = useState(null);
  const consultaCep = useRef(0);
  const [idCidade, setIdCidade] = useState('');
  const [email, setEmail] = useState('');
  const [telefone, setTelefone] = useState('');
  const [cpfcnpj, setCpfcnpj] = useState('');
  const [rginsest, setRginsest] = useState('');
  const [datanascimento, setDatanascimento] = useState('');
  const [limitecredito, setLimitecredito] = useState('0');
  const [condicoes, setCondicoes] = useState([]);
  const [idCondicao, setIdCondicao] = useState('');
  const [mensagem, setMensagem] = useState('');
  const [erro, setErro] = useState('');
  const [filtro, setFiltro] = useState('');
  const [modo, setModo] = useState('consulta');
  const [clienteEdicao, setClienteEdicao] = useState(null);

  const [modalCidadeAberto, setModalCidadeAberto] = useState(false);
  const [modalEstadoAberto, setModalEstadoAberto] = useState(false);
  const [modalPaisAberto, setModalPaisAberto] = useState(false);
  const [modalCondicaoAberto, setModalCondicaoAberto] = useState(false);

  const [modoModalCidade, setModoModalCidade] = useState('consulta');
  const [modoModalEstado, setModoModalEstado] = useState('consulta');
  const [modoModalPais, setModoModalPais] = useState('consulta');
  const [modoModalCondicao, setModoModalCondicao] = useState('consulta');

  const [filtroCidadeModal, setFiltroCidadeModal] = useState('');
  const [filtroEstadoModal, setFiltroEstadoModal] = useState('');
  const [filtroPaisModal, setFiltroPaisModal] = useState('');
  const [filtroCondicaoModal, setFiltroCondicaoModal] = useState('');

  const [cidadeNova, setCidadeNova] = useState('');
  const [dddNovaCidade, setDddNovaCidade] = useState('');
  const [idEstadoNovaCidade, setIdEstadoNovaCidade] = useState('');
  const [cidadeEdicao, setCidadeEdicao] = useState(null);

  const [estadoNovo, setEstadoNovo] = useState('');
  const [ufNovoEstado, setUfNovoEstado] = useState('');
  const [idPaisNovoEstado, setIdPaisNovoEstado] = useState('');
  const [estadoEdicao, setEstadoEdicao] = useState(null);

  const [paisNovo, setPaisNovo] = useState('');
  const [siglaNovoPais, setSiglaNovoPais] = useState('');
  const [ddiNovoPais, setDdiNovoPais] = useState('');
  const [moedaNovoPais, setMoedaNovoPais] = useState('');
  const [paisEdicao, setPaisEdicao] = useState(null);

  const [condicaoNova, setCondicaoNova] = useState('');
  const [parcelasNova, setParcelasNova] = useState('');
  const [jurosNova, setJurosNova] = useState('');
  const [multaNova, setMultaNova] = useState('');
  const [descontoNova, setDescontoNova] = useState('');
  const [condicaoEdicao, setCondicaoEdicao] = useState(null);

  const [mensagemModalCidade, setMensagemModalCidade] = useState('');
  const [erroModalCidade, setErroModalCidade] = useState('');
  const [mensagemModalEstado, setMensagemModalEstado] = useState('');
  const [erroModalEstado, setErroModalEstado] = useState('');
  const [mensagemModalPais, setMensagemModalPais] = useState('');
  const [erroModalPais, setErroModalPais] = useState('');
  const [mensagemModalCondicao, setMensagemModalCondicao] = useState('');
  const [erroModalCondicao, setErroModalCondicao] = useState('');

  async function carregarPaises() {
    try {
      const resp = await fetch('/api/paises');
      const data = await resp.json();

      if (Array.isArray(data)) setPaises(data);
      else if (data && Array.isArray(data.data)) setPaises(data.data);
      else setPaises([]);
    } catch (e) {
      console.error('Erro ao carregar países:', e);
      setPaises([]);
    }
  }

  async function carregarEstados() {
    try {
      const resp = await fetch('/api/estados');
      const data = await resp.json();

      if (Array.isArray(data)) setEstados(data);
      else if (data && Array.isArray(data.data)) setEstados(data.data);
      else setEstados([]);
    } catch (e) {
      console.error('Erro ao carregar estados:', e);
      setEstados([]);
    }
  }

  async function carregarCidades() {
    try {
      const resp = await fetch('/api/cidades');
      const data = await resp.json();

      const lista = Array.isArray(data)
        ? data
        : data && Array.isArray(data.data) ? data.data : [];
      setCidades(lista);
      return lista;
    } catch (e) {
      console.error('Erro ao carregar cidades:', e);
      setCidades([]);
      return [];
    }
  }

  async function carregarClientes(filtroLocal = '') {
    try {
      let url = '/api/clientes';

      if (filtroLocal) {
        const params = new URLSearchParams();
        params.append('filtro', filtroLocal);
        url += `?${params.toString()}`;
      }

      const resp = await fetch(url);
      const data = await resp.json();

      if (Array.isArray(data)) setClientes(data);
      else if (data && Array.isArray(data.data)) setClientes(data.data);
      else setClientes([]);
    } catch (e) {
      console.error('Erro ao carregar clientes:', e);
      setClientes([]);
    }
  }

  async function carregarCondicoes() {
    try {
      const resp = await fetch('/api/condicao_pagamento');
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
    carregarPaises();
    carregarEstados();
    carregarCidades();
    carregarClientes();
    carregarCondicoes();
  }, []);


  const paisesFiltrados = useMemo(() => {
    const termo = filtroPaisModal.trim().toUpperCase();
    if (!termo) return paises;

    return paises.filter((p) =>
      [p.pais, p.sigla, p.ddi, p.moeda]
        .filter(Boolean)
        .some((v) => String(v).toUpperCase().includes(termo))
    );
  }, [paises, filtroPaisModal]);

  const estadosFiltrados = useMemo(() => {
    const termo = filtroEstadoModal.trim().toUpperCase();
    if (!termo) return estados;

    return estados.filter((e) =>
      [e.estado, e.uf, e.pais, e.sigla]
        .filter(Boolean)
        .some((v) => String(v).toUpperCase().includes(termo))
    );
  }, [estados, filtroEstadoModal]);

  const cidadesFiltradas = useMemo(() => {
    const termo = filtroCidadeModal.trim().toUpperCase();
    if (!termo) return cidades;

    return cidades.filter((c) =>
      [c.cidade, c.ddd, c.estado, c.uf, c.pais]
        .filter(Boolean)
        .some((v) => String(v).toUpperCase().includes(termo))
    );
  }, [cidades, filtroCidadeModal]);

  const condicoesFiltradas = useMemo(() => {
    const termo = filtroCondicaoModal.trim().toUpperCase();
    if (!termo) return condicoes;

    return condicoes.filter((c) =>
      [c.cond_pagamento, c.parcelas, c.juros, c.multa, c.desconto]
        .filter((v) => v !== null && v !== undefined)
        .some((v) => String(v).toUpperCase().includes(termo))
    );
  }, [condicoes, filtroCondicaoModal]);

  function limparFormulario() {
    setTipo('F');
    setCliente('');
    setLogradouro('');
    setNumero('');
    setComplemento('');
    setBairro('');
    setCep('');
    setAvisoCep('');
    setSugestaoCidade(null);
    setIdCidade('');
    setEmail('');
    setTelefone('');
    setCpfcnpj('');
    setRginsest('');
    setDatanascimento('');
    setLimitecredito('0');
    setIdCondicao('');
    setMensagem('');
    setErro('');
    setClienteEdicao(null);
  }

  function abrirNovo() {
    limparFormulario();
    setModo('cadastro');
  }

  function abrirEdicaoCliente(reg) {
    setModo('editar');
    setClienteEdicao(reg);
    setMensagem('');
    setErro('');
    setTipo(reg.tipo || 'F');
    setCliente(reg.cliente || '');
    setLogradouro(reg.logradouro || '');
    setNumero(reg.numero || '');
    setComplemento(reg.complemento || '');
    setBairro(reg.bairro || '');
    setCep(reg.cep || '');
    setAvisoCep('');
    setSugestaoCidade(null);
    setIdCidade(
      reg.id_cidade
        ? String(reg.id_cidade)
        : reg.idcidade
          ? String(reg.idcidade)
          : ''
    );
    setEmail(reg.email || '');
    setTelefone(reg.telefone || '');
    setRginsest(
      reg.tipo === 'J'
        ? reg.inscricao_estadual || ''
        : reg.rg || ''
    );
    setDatanascimento(
      reg.data_nascimento
        ? new Date(reg.data_nascimento).toISOString().slice(0, 10)
        : ''
    );
    setLimitecredito(
      reg.limiteCredito !== null && reg.limiteCredito !== undefined
        ? String(reg.limiteCredito)
        : '0'
    );
    setIdCondicao(
      reg.id_condicao
        ? String(reg.id_condicao)
        : reg.idcondicao
          ? String(reg.idcondicao)
          : ''
    );

    if (reg.tipo === 'J') {
      setCpfcnpj(reg.cnpj || '');
    } else {
      setCpfcnpj(reg.cpf || '');
    }
  }

  function cancelarEdicao() {
    limparFormulario();
    setModo('consulta');
  }

  async function excluirCliente(reg) {
    if (!confirm(`Confirma excluir o cliente "${reg.cliente}"?`)) return;

    try {
      const resp = await fetch(`/api/clientes/${reg.id_cliente ?? reg.idcliente}`, {
        method: 'DELETE',
      });

      const data = await resp.json();

      if (!resp.ok) {
        alert(data.message || 'Erro ao excluir cliente.');
        return;
      }

      await carregarClientes(filtro);
    } catch (error) {
      console.error(error);
      alert('Erro de conexão ao excluir.');
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setMensagem('');
    setErro('');

    if (!cliente.trim()) {
      setErro(tipo === 'F' ? 'Nome do cliente é obrigatório.' : 'Razão social é obrigatória.');
      return;
    }

    if (!idCidade) {
      setErro('Cidade é obrigatória.');
      return;
    }

    if (!telefone.trim()) {
      setErro('Telefone é obrigatório.');
      return;
    }

    if (erroTelefone(telefone)) {
      setErro(erroTelefone(telefone));
      return;
    }

    if (!cpfcnpj.trim()) {
      setErro(tipo === 'F' ? 'CPF é obrigatório.' : 'CNPJ é obrigatório.');
      return;
    }

    if (tipo === 'F' && cpfcnpj.length !== 11) {
      setErro('CPF deve conter 11 números.');
      return;
    }

    if (tipo === 'J' && cpfcnpj.length !== 14) {
      setErro('CNPJ deve conter 14 caracteres.');
      return;
    }

    const payload = {
  tipo,
  cliente: cliente.trim().toUpperCase(),
  logradouro: logradouro.trim().toUpperCase(),
  numero: numero.trim().toUpperCase(),
  complemento: complemento.trim().toUpperCase(),
  bairro: bairro.trim().toUpperCase(),
  cep: limitarNumeros(cep, 8),
  id_cidade: idCidade ? Number(idCidade) : null,
  email: email.trim(),
  telefone: limitarNumeros(telefone, 15),
  cpf: tipo === 'F' ? limitarNumeros(cpfcnpj, 11) : null,
  cnpj: tipo === 'J' ? limitarCnpj(cpfcnpj) : null,
  rg:
    tipo === 'F' && rginsest.trim()
      ? rginsest.trim().toUpperCase()
      : null,
  inscricao_estadual:
    tipo === 'J' && rginsest.trim()
      ? rginsest.trim().toUpperCase()
      : null,
  data_nascimento: datanascimento || null,
  id_condicao: idCondicao ? Number(idCondicao) : null,
  limiteCredito: numeroMoeda(limitecredito),
  usuario: usuarioPadrao,
};

    try {
      let resp;

      if (modo === 'editar' && clienteEdicao) {
        resp = await fetch(`/api/clientes/${clienteEdicao.id_cliente ?? clienteEdicao.idcliente}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      } else {
        resp = await fetch('/api/clientes', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      }

      const data = await resp.json();

      if (!resp.ok) {
        setErro(data.message || 'Erro ao salvar.');
        return;
      }

      const mensagemSucesso =
        modo === 'editar'
          ? 'Cliente atualizado com sucesso!'
          : 'Cliente cadastrado com sucesso!';

      limparFormulario();
      await carregarClientes(filtro);
      setModo('consulta');
      setMensagem(mensagemSucesso);
    } catch (error) {
      console.error(error);
      setErro('Erro de conexão com o servidor.');
    }
  }

  function limparFiltro() {
    setFiltro('');
    carregarClientes('');
  }

  // Ao completar 8 dígitos, busca o endereço no ViaCEP e preenche os campos
  async function alterarCep(valor) {
    const novo = limitarNumeros(valor, 8);
    setCep(novo);
    setSugestaoCidade(null);

    if (novo.length !== 8) {
      consultaCep.current++;
      setAvisoCep('');
      return;
    }

    const versao = ++consultaCep.current;
    setAvisoCep(AVISO_CONSULTANDO);

    const r = await buscarCep(novo, cidades, estados, { logradouro: 40, bairro: 40 });
    if (versao !== consultaCep.current) return;

    setAvisoCep(r.aviso);
    if (!r.encontrado) return;

    if (r.logradouro) setLogradouro(r.logradouro);
    if (r.bairro) setBairro(r.bairro);
    setIdCidade(r.idCidade);
    setSugestaoCidade(r.sugestaoCidade);
  }

  function abrirModalCidade() {
    setModoModalCidade('consulta');
    setFiltroCidadeModal('');
    setCidadeEdicao(null);
    setCidadeNova('');
    setDddNovaCidade('');
    setIdEstadoNovaCidade('');
    setMensagemModalCidade('');
    setErroModalCidade('');
    // Cidade do CEP não cadastrada: já abre o cadastro preenchido
    if (sugestaoCidade) {
      setModoModalCidade('cadastro');
      setCidadeNova(sugestaoCidade.cidade);
      setDddNovaCidade(sugestaoCidade.ddd);
      setIdEstadoNovaCidade(sugestaoCidade.id_estado);
    }
    setModalCidadeAberto(true);
  }

  function fecharModalCidade() {
    setModalCidadeAberto(false);
    setModoModalCidade('consulta');
    setFiltroCidadeModal('');
    setCidadeEdicao(null);
    setCidadeNova('');
    setDddNovaCidade('');
    setIdEstadoNovaCidade('');
    setMensagemModalCidade('');
    setErroModalCidade('');
  }

  function abrirModalEstado() {
    setModoModalEstado('consulta');
    setFiltroEstadoModal('');
    setEstadoEdicao(null);
    setEstadoNovo('');
    setUfNovoEstado('');
    setIdPaisNovoEstado('');
    setMensagemModalEstado('');
    setErroModalEstado('');
    setModalEstadoAberto(true);
  }

  function fecharModalEstado() {
    setModalEstadoAberto(false);
    setModoModalEstado('consulta');
    setFiltroEstadoModal('');
    setEstadoEdicao(null);
    setEstadoNovo('');
    setUfNovoEstado('');
    setIdPaisNovoEstado('');
    setMensagemModalEstado('');
    setErroModalEstado('');
  }

  function abrirModalPais() {
    setModoModalPais('consulta');
    setFiltroPaisModal('');
    setPaisEdicao(null);
    setPaisNovo('');
    setSiglaNovoPais('');
    setDdiNovoPais('');
    setMoedaNovoPais('');
    setMensagemModalPais('');
    setErroModalPais('');
    setModalPaisAberto(true);
  }

  function fecharModalPais() {
    setModalPaisAberto(false);
    setModoModalPais('consulta');
    setFiltroPaisModal('');
    setPaisEdicao(null);
    setPaisNovo('');
    setSiglaNovoPais('');
    setDdiNovoPais('');
    setMoedaNovoPais('');
    setMensagemModalPais('');
    setErroModalPais('');
  }

  function abrirModalCondicao() {
    setModoModalCondicao('consulta');
    setFiltroCondicaoModal('');
    setCondicaoEdicao(null);
    setCondicaoNova('');
    setParcelasNova('');
    setJurosNova('');
    setMultaNova('');
    setDescontoNova('');
    setMensagemModalCondicao('');
    setErroModalCondicao('');
    setModalCondicaoAberto(true);
  }

  function fecharModalCondicao() {
    setModalCondicaoAberto(false);
    setModoModalCondicao('consulta');
    setFiltroCondicaoModal('');
    setCondicaoEdicao(null);
    setCondicaoNova('');
    setParcelasNova('');
    setJurosNova('');
    setMultaNova('');
    setDescontoNova('');
    setMensagemModalCondicao('');
    setErroModalCondicao('');
  }

  function selecionarCidade(reg) {
    setIdCidade(String(reg.id_cidade ?? reg.idcidade ?? ''));
    fecharModalCidade();
  }

  function selecionarEstado(reg) {
    setIdEstadoNovaCidade(String(reg.id_estado ?? reg.idestado ?? ''));
    fecharModalEstado();
  }

  function selecionarPais(reg) {
    setIdPaisNovoEstado(String(reg.id_pais ?? reg.idpais ?? ''));
    fecharModalPais();
  }

  function selecionarCondicao(reg) {
    setIdCondicao(String(reg.id_condicao ?? reg.idcondicao ?? ''));
    fecharModalCondicao();
  }

  function editarPais(reg) {
    setModoModalPais('cadastro');
    setPaisEdicao(reg);
    setPaisNovo(reg.pais || '');
    setSiglaNovoPais(reg.sigla || '');
    setDdiNovoPais(reg.ddi || '');
    setMoedaNovoPais(reg.moeda || '');
    setMensagemModalPais('');
    setErroModalPais('');
  }

  function editarEstado(reg) {
    setModoModalEstado('cadastro');
    setEstadoEdicao(reg);
    setEstadoNovo(reg.estado || '');
    setUfNovoEstado(reg.uf || '');
    setIdPaisNovoEstado(reg.id_pais ? String(reg.id_pais) : reg.idpais ? String(reg.idpais) : '');
    setMensagemModalEstado('');
    setErroModalEstado('');
  }

  function editarCidade(reg) {
    setModoModalCidade('cadastro');
    setCidadeEdicao(reg);
    setCidadeNova(reg.cidade || '');
    setDddNovaCidade(reg.ddd || '');
    setIdEstadoNovaCidade(reg.id_estado ? String(reg.id_estado) : reg.idestado ? String(reg.idestado) : '');
    setMensagemModalCidade('');
    setErroModalCidade('');
  }

  function editarCondicao(reg) {
  setModoModalCondicao('cadastro');
  setCondicaoEdicao(reg);

  setCondicaoNova(reg.cond_pagamento || reg.condpagamento || '');

  setParcelasNova(
    reg.num_parcelas !== null && reg.num_parcelas !== undefined
      ? String(reg.num_parcelas)
      : reg.parcelas !== null && reg.parcelas !== undefined
        ? String(reg.parcelas)
        : ''
  );

  setJurosNova(
    reg.taxa_juros !== null && reg.taxa_juros !== undefined
      ? String(reg.taxa_juros)
      : reg.juros !== null && reg.juros !== undefined
        ? String(reg.juros)
        : ''
  );

  setMultaNova(
    reg.multa !== null && reg.multa !== undefined ? String(reg.multa) : ''
  );

  setDescontoNova(
    reg.desconto !== null && reg.desconto !== undefined ? String(reg.desconto) : ''
  );

  setMensagemModalCondicao('');
  setErroModalCondicao('');
}

  async function excluirPais(reg) {
    if (!confirm(`Confirma excluir o país "${reg.pais}"?`)) return;

    try {
      const resp = await fetch(`/api/paises/${reg.id_pais ?? reg.idpais}`, {
        method: 'DELETE',
      });

      const data = await resp.json();

      if (!resp.ok) {
        alert(data.message || 'Erro ao excluir país.');
        return;
      }

      await carregarPaises();
      await carregarEstados();
      await carregarCidades();
    } catch (error) {
      console.error(error);
      alert('Erro de conexão ao excluir país.');
    }
  }

  async function excluirEstado(reg) {
    if (!confirm(`Confirma excluir o estado "${reg.estado}"?`)) return;

    try {
      const resp = await fetch(`/api/estados/${reg.id_estado ?? reg.idestado}`, {
        method: 'DELETE',
      });

      const data = await resp.json();

      if (!resp.ok) {
        alert(data.message || 'Erro ao excluir estado.');
        return;
      }

      await carregarEstados();
      await carregarCidades();
    } catch (error) {
      console.error(error);
      alert('Erro de conexão ao excluir estado.');
    }
  }

  async function excluirCidade(reg) {
    if (!confirm(`Confirma excluir a cidade "${reg.cidade}"?`)) return;

    try {
      const resp = await fetch(`/api/cidades/${reg.id_cidade ?? reg.idcidade}`, {
        method: 'DELETE',
      });

      const data = await resp.json();

      if (!resp.ok) {
        alert(data.message || 'Erro ao excluir cidade.');
        return;
      }

      await carregarCidades();
    } catch (error) {
      console.error(error);
      alert('Erro de conexão ao excluir cidade.');
    }
  }

  async function excluirCondicao(reg) {
    if (!confirm(`Confirma excluir a condição "${reg.cond_pagamento || reg.condpagamento}"?`)) return;

    try {
      const resp = await fetch(`/api/condicao_pagamento/${reg.id_condicao ?? reg.idcondicao}`, {
        method: 'DELETE',
      });

      const data = await resp.json();

      if (!resp.ok) {
        alert(data.message || 'Erro ao excluir condição de pagamento.');
        return;
      }

      if (String(idCondicao) === String(reg.id_condicao ?? reg.idcondicao)) {
        setIdCondicao('');
      }

      await carregarCondicoes();
    } catch (error) {
      console.error(error);
      alert('Erro de conexão ao excluir condição de pagamento.');
    }
  }

  async function salvarPais(e) {
    e.preventDefault();
    setMensagemModalPais('');
    setErroModalPais('');

    if (!paisNovo.trim() || !siglaNovoPais.trim() || !ddiNovoPais.trim() || !moedaNovoPais.trim()) {
      setErroModalPais('Informe país, sigla, DDI e moeda.');
      return;
    }

    if (erroSiglaDdi(siglaNovoPais, ddiNovoPais)) {
      setErroModalPais(erroSiglaDdi(siglaNovoPais, ddiNovoPais));
      return;
    }

    try {
      const url =
        modoModalPais === 'cadastro' && paisEdicao
          ? `/api/paises/${paisEdicao.id_pais ?? paisEdicao.idpais}`
          : '/api/paises';

      const metodo =
        modoModalPais === 'cadastro' && paisEdicao ? 'PUT' : 'POST';

      const resp = await fetch(url, {
        method: metodo,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pais: paisNovo.trim().toUpperCase(),
          sigla: siglaNovoPais.trim().toUpperCase(),
          ddi: ddiNovoPais.trim().toUpperCase(),
          moeda: moedaNovoPais.trim().toUpperCase(),
          usuario: usuarioPadrao,
        }),
      });

      const data = await resp.json();

      if (!resp.ok) {
        setErroModalPais(data.message || 'Erro ao salvar país.');
        return;
      }

      await carregarPaises();

      setMensagemModalPais(
        paisEdicao ? 'País atualizado com sucesso.' : 'País cadastrado com sucesso.'
      );

      setPaisEdicao(null);
      setPaisNovo('');
      setSiglaNovoPais('');
      setDdiNovoPais('');
      setMoedaNovoPais('');
      setModoModalPais('consulta');
    } catch (error) {
      console.error(error);
      setErroModalPais('Erro de conexão ao salvar país.');
    }
  }

  async function salvarEstado(e) {
    e.preventDefault();
    setMensagemModalEstado('');
    setErroModalEstado('');

    if (!estadoNovo.trim() || !ufNovoEstado.trim() || !idPaisNovoEstado) {
      setErroModalEstado('Informe estado, UF e país.');
      return;
    }

    try {
      const url =
        modoModalEstado === 'cadastro' && estadoEdicao
          ? `/api/estados/${estadoEdicao.id_estado ?? estadoEdicao.idestado}`
          : '/api/estados';

      const metodo =
        modoModalEstado === 'cadastro' && estadoEdicao ? 'PUT' : 'POST';

      const resp = await fetch(url, {
        method: metodo,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          estado: estadoNovo.trim().toUpperCase(),
          uf: ufNovoEstado.trim().toUpperCase(),
          id_pais: Number(idPaisNovoEstado),
          usuario: usuarioPadrao,
        }),
      });

      const data = await resp.json();

      if (!resp.ok) {
        setErroModalEstado(data.message || 'Erro ao salvar estado.');
        return;
      }

      await carregarEstados();

      setMensagemModalEstado(
        estadoEdicao ? 'Estado atualizado com sucesso.' : 'Estado cadastrado com sucesso.'
      );

      setEstadoEdicao(null);
      setEstadoNovo('');
      setUfNovoEstado('');
      setIdPaisNovoEstado('');
      setModoModalEstado('consulta');
    } catch (error) {
      console.error(error);
      setErroModalEstado('Erro de conexão ao salvar estado.');
    }
  }

  async function salvarCidade(e) {
    e.preventDefault();
    setMensagemModalCidade('');
    setErroModalCidade('');

    if (!cidadeNova.trim() || !dddNovaCidade.trim() || !idEstadoNovaCidade) {
      setErroModalCidade('Informe cidade, DDD e estado.');
      return;
    }

    try {
      const url =
        modoModalCidade === 'cadastro' && cidadeEdicao
          ? `/api/cidades/${cidadeEdicao.id_cidade ?? cidadeEdicao.idcidade}`
          : '/api/cidades';

      const metodo =
        modoModalCidade === 'cadastro' && cidadeEdicao ? 'PUT' : 'POST';

      const resp = await fetch(url, {
        method: metodo,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cidade: cidadeNova.trim().toUpperCase(),
          ddd: dddNovaCidade.trim().toUpperCase(),
          id_estado: Number(idEstadoNovaCidade),
          usuario: usuarioPadrao,
        }),
      });

      const data = await resp.json();

      if (!resp.ok) {
        setErroModalCidade(data.message || 'Erro ao salvar cidade.');
        return;
      }

      const listaCidades = await carregarCidades();

      // Cidade que veio do CEP: seleciona no formulário e fecha a consulta
      if (sugestaoCidade && !cidadeEdicao) {
        const nova = listaCidades.find(
          (c) =>
            String(c.cidade).toUpperCase() === String(sugestaoCidade.cidade).toUpperCase() &&
            String(c.id_estado) === String(sugestaoCidade.id_estado)
        );
        if (nova) {
          setIdCidade(String(nova.id_cidade));
          setSugestaoCidade(null);
          setAvisoCep('Cidade cadastrada e selecionada. Confira o endereço e informe número e complemento.');
          fecharModalCidade();
          return;
        }
      }

      setMensagemModalCidade(
        cidadeEdicao ? 'Cidade atualizada com sucesso.' : 'Cidade cadastrada com sucesso.'
      );

      setCidadeEdicao(null);
      setCidadeNova('');
      setDddNovaCidade('');
      setIdEstadoNovaCidade('');
      setModoModalCidade('consulta');
    } catch (error) {
      console.error(error);
      setErroModalCidade('Erro de conexão ao salvar cidade.');
    }
  }

 async function salvarCondicao(e) {
  e.preventDefault();
  setMensagemModalCondicao('');
  setErroModalCondicao('');

  if (!condicaoNova.trim()) {
    setErroModalCondicao('Informe a condição de pagamento.');
    return;
  }

  try {
    const url =
      modoModalCondicao === 'cadastro' && condicaoEdicao
        ? `/api/condicao_pagamento/${condicaoEdicao.id_condicao ?? condicaoEdicao.idcondicao}`
        : '/api/condicao_pagamento';

    const metodo =
      modoModalCondicao === 'cadastro' && condicaoEdicao ? 'PUT' : 'POST';

    const resp = await fetch(url, {
      method: metodo,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        cond_pagamento: condicaoNova.trim().toUpperCase(),
        num_parcelas: parcelasNova === '' ? 1 : Number(parcelasNova),
        taxa_juros: jurosNova === '' ? 0 : Number(jurosNova),
        multa: multaNova === '' ? 0 : Number(multaNova),
        desconto: descontoNova === '' ? 0 : Number(descontoNova),
        usuario: usuarioPadrao,
      }),
    });

    const data = await resp.json();

    if (!resp.ok) {
      setErroModalCondicao(data.message || 'Erro ao salvar condição de pagamento.');
      return;
    }

    await carregarCondicoes();

    setMensagemModalCondicao(
      condicaoEdicao
        ? 'Condição de pagamento atualizada com sucesso.'
        : 'Condição de pagamento cadastrada com sucesso.'
    );

    setCondicaoEdicao(null);
    setCondicaoNova('');
    setParcelasNova('');
    setJurosNova('');
    setMultaNova('');
    setDescontoNova('');
    setModoModalCondicao('consulta');
  } catch (error) {
    console.error(error);
    setErroModalCondicao('Erro de conexão ao salvar condição de pagamento.');
  }
}

  const acoesCabecalho = (
    <>
      <Botao type="button" variante={modo === 'consulta' ? 'primario' : 'secundario'} onClick={() => {
        setModo('consulta');
        setMensagem('');
        setErro('');
      }}>Consulta</Botao>
      <Botao type="button" onClick={abrirNovo}>Cadastrar cliente</Botao>
    </>
  );

  return (
    <>
      <PainelCadastro titulo="Clientes" acoes={acoesCabecalho}>
        {modo === 'consulta' && mensagem && <p role="status" style={mensagemStyle}>{mensagem}</p>}
        {modo === 'consulta' && erro && <p role="alert" style={erroStyle}>{erro}</p>}

        {(modo === 'cadastro' || modo === 'editar') && (
          <form onSubmit={handleSubmit} style={{
            ...formularioStyle, padding: 16, borderRadius: 8,
            backgroundColor: '#f9fafb', border: '1px solid #e5e7eb', marginBottom: 24,
          }}>
            <h3 style={{ margin: 0, fontSize: 18, color: '#111827' }}>
              {modo === 'editar' ? 'Editar cliente' : 'Cadastrar novo cliente'}
            </h3>
            {erro && <p role="alert" style={erroStyle}>{erro}</p>}
            {mensagem && <p role="status" style={mensagemStyle}>{mensagem}</p>}
            <p className="aviso-obrigatorios">Campos marcados com * são obrigatórios.</p>

            {/* Grade de 12 colunas: cada linha soma 12 */}
            <div className="form-grade">
              {/* [Tipo | Nome | CPF/CNPJ | RG/IE] */}
              <div className="c-3 campo-ch campo-ch-maiusculas campo-ch-icone" style={{ ...fieldStyle, '--max-ch': 15 }}>
                <label htmlFor="tipo" style={labelStyle}>Tipo *</label>
                <select id="tipo" value={tipo} onChange={(e) => {
                  setTipo(e.target.value);
                  setCpfcnpj('');
                  setRginsest('');
                }} style={selectStyle}>
                  <option value="F">PESSOA FÍSICA</option>
                  <option value="J">PESSOA JURÍDICA</option>
                </select>
              </div>
              <div className="c-4">
                <Campo rotulo={tipo === 'F' ? 'Nome do Cliente *' : 'Razão Social *'} id="cliente"
                  maxLength={50} maxCh={50} required maiusculas value={cliente}
                  onChange={(e) => setCliente(e.target.value.toUpperCase())} />
              </div>
              <div className="c-3">
                <Campo rotulo={tipo === 'F' ? 'CPF *' : 'CNPJ *'} id="cpfcnpj" inputMode={tipo === 'F' ? 'numeric' : 'text'} maxCh={18}
                  maxLength={tipo === 'F' ? 11 : 14} required value={cpfcnpj}
                  erro={erroCpfCnpj(cpfcnpj, tipo)}
                  onChange={(e) => setCpfcnpj(tipo === 'F' ? limitarNumeros(e.target.value, 11) : limitarCnpj(e.target.value))} />
              </div>
              <div className="c-2">
                <Campo rotulo={tipo === 'F' ? 'RG' : 'Inscrição Estadual'} id="rginsest" maxCh={30}
                  maxLength={tipo === 'F' ? 20 : 30} maiusculas value={rginsest}
                  onChange={(e) => setRginsest(e.target.value.toUpperCase())} />
              </div>

              {/* [Logradouro | Número | Complemento] */}
              <div className="c-6">
                <Campo rotulo="Logradouro" id="logradouro" maxLength={40} maxCh={40} maiusculas
                  value={logradouro} onChange={(e) => setLogradouro(e.target.value.toUpperCase())} />
              </div>
              <div className="c-2">
                <Campo rotulo="Número" id="numero" maxLength={10} maxCh={10} maiusculas
                  value={numero} onChange={(e) => setNumero(e.target.value.toUpperCase())} />
              </div>
              <div className="c-4">
                <Campo rotulo="Complemento" id="complemento" maxLength={50} maxCh={50} maiusculas
                  value={complemento} onChange={(e) => setComplemento(e.target.value.toUpperCase())} />
              </div>

              {/* [Bairro | CEP | Cidade] */}
              <div className="c-4">
                <Campo rotulo="Bairro" id="bairro" maxLength={40} maxCh={40} maiusculas
                  value={bairro} onChange={(e) => setBairro(e.target.value.toUpperCase())} />
              </div>
              <div className="c-2">
                <Campo rotulo="CEP" id="cep" inputMode="numeric" minLength={8} maxLength={8} maxCh={9}
                  value={cep} onChange={(e) => alterarCep(e.target.value)} />
              </div>
              <div className="c-6">
                <Seletor id="idcidade" rotulo="Cidade *" required maxCh={113} value={idCidade} onChange={setIdCidade}
                  dados={cidades} obterId={idCidadeRegistro} obterTexto={(c) => `${c.cidade} - ${c.estado}`}
                  acao={<Botao type="button" tamanho="pequeno" onClick={abrirModalCidade}>Consultar / cadastrar cidade</Botao>} />
              </div>
              {avisoCep && (
                <p role="status" className="linha-inteira" style={{ margin: 0, fontSize: 13, color: '#2563eb' }}>
                  {avisoCep}
                </p>
              )}

              {/* [Telefone | E-mail | Data de nascimento | Limite de crédito] */}
              <div className="c-2">
                <Campo rotulo="Telefone *" id="telefone" inputMode="numeric" maxLength={15} maxCh={15} required
                  value={telefone} onChange={(e) => setTelefone(limitarNumeros(e.target.value, 15))} />
              </div>
              <div className="c-5">
                <Campo rotulo="E-mail" id="email" type="email" maxLength={50} maxCh={50}
                  value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
              <div className="c-2">
                <Campo rotulo={tipo === 'J' ? 'Data de fundação' : 'Data de nascimento'} id="datanascimento" type="date" maxCh={10} min="1900-01-01" max={hojeISO()}
                  value={datanascimento} onChange={(e) => setDatanascimento(e.target.value)} />
              </div>
              <div className="c-3">
                <CampoMoeda rotulo="Limite de crédito" id="limitecredito" maxCh={13} nomeCampo="O limite de crédito"
                  value={limitecredito} onChange={setLimitecredito} />
              </div>

              {/* [Condição de pagamento] */}
              <div className="c-12">
                <Seletor id="idcondicao" rotulo="Condição de pagamento" maxCh={50} value={idCondicao}
                  onChange={setIdCondicao} dados={condicoes} obterId={idCondicaoRegistro}
                  obterTexto={(c) => c.cond_pagamento ?? c.condpagamento}
                  acao={<Botao type="button" tamanho="pequeno" onClick={abrirModalCondicao}>Consultar / cadastrar condição</Botao>} />
              </div>
            </div>

            <div style={{ ...acoesStyle, justifyContent: 'flex-end', marginTop: 12 }}>
              <Botao type="button" variante="secundario" onClick={modo === 'editar' ? cancelarEdicao : limparFormulario}>
                {modo === 'editar' ? 'Cancelar' : 'Limpar'}
              </Botao>
              <Botao type="submit">{modo === 'editar' ? 'Atualizar' : 'Salvar'}</Botao>
            </div>
          </form>
        )}

        {modo === 'consulta' && (
          <>
            <div style={{ ...acoesStyle, marginBottom: 16 }}>
              <div style={{ width: 420, maxWidth: '100%' }}>
                <Campo id="filtro-clientes" aria-label="Pesquisar clientes" placeholder="Digite nome, e-mail ou CPF/CNPJ..."
                  value={filtro} onChange={(e) => {
                    const valor = e.target.value;
                    setFiltro(valor);
                    carregarClientes(valor);
                  }} />
              </div>
              <Botao type="button" variante="secundario" tamanho="pequeno" onClick={limparFiltro}>Limpar</Botao>
            </div>
            <Tabela titulo="Clientes cadastrados" colunas={colunasClientes} dados={clientes}
              chaveLinha={idCliente} mensagemVazia="Nenhum cliente cadastrado."
              renderizarAcoes={(registro) => <AcoesRegistro registro={registro} onEditar={abrirEdicaoCliente} onExcluir={excluirCliente} />} />
          </>
        )}
      </PainelCadastro>

      {modalCidadeAberto && (
        <ModalCadastro id="modal-cidade" titulo="Cidade" modo={modoModalCidade}
          descricao={modoModalCidade === 'consulta' ? 'Consulta de cidades' : cidadeEdicao ? 'Editar cidade' : 'Cadastrar cidade'}
          rotuloNovo="Cadastrar cidade" onFechar={fecharModalCidade}
          onConsulta={() => {
            setModoModalCidade('consulta'); setCidadeEdicao(null);
            setMensagemModalCidade(''); setErroModalCidade('');
          }}
          onNovo={() => {
            setModoModalCidade('cadastro'); setCidadeEdicao(null); setCidadeNova('');
            setDddNovaCidade(''); setIdEstadoNovaCidade(''); setMensagemModalCidade(''); setErroModalCidade('');
          }}
          erro={erroModalCidade} mensagem={mensagemModalCidade}
          consulta={
            <>
              <div style={{ marginBottom: 12 }}>
                <Campo id="filtro-cidade-modal" aria-label="Pesquisar cidades" placeholder="Filtrar cidade..."
                  value={filtroCidadeModal} onChange={(e) => setFiltroCidadeModal(e.target.value)} />
              </div>
              <Tabela titulo="Cidades" colunas={colunasCidades} dados={cidadesFiltradas}
                chaveLinha={idCidadeRegistro} mensagemVazia="Nenhuma cidade encontrada."
                renderizarAcoes={(registro) => <AcoesRegistro registro={registro} onSelecionar={selecionarCidade} onEditar={editarCidade} onExcluir={excluirCidade} />} />
            </>
          }
        >
          <form onSubmit={salvarCidade} style={formularioStyle}>
            <p className="aviso-obrigatorios">Campos marcados com * são obrigatórios.</p>
            <div className="form-grade">
              <div className="c-9">
                <Campo rotulo="Cidade *" id="cidade-nova" maxLength={60} maxCh={60} maiusculas
                  value={cidadeNova} onChange={(e) => setCidadeNova(e.target.value.toUpperCase())} />
              </div>
              <div className="c-3">
                <Campo rotulo="DDD *" id="ddd-cidade-nova" maxLength={3} maxCh={3} inputMode="numeric"
                  value={dddNovaCidade} onChange={(e) => setDddNovaCidade(e.target.value.replace(/\D/g, '').slice(0, 3))} />
              </div>
              <div className="c-12">
                <Seletor id="estado-cidade-nova" rotulo="Estado *" maxCh={118} value={idEstadoNovaCidade}
                  onChange={setIdEstadoNovaCidade} dados={estados} obterId={idEstadoRegistro}
                  obterTexto={(e) => `${e.estado} - ${e.uf}${e.pais ? ` / ${e.pais}` : ''}`}
                  acao={<Botao type="button" onClick={abrirModalEstado}>Abrir consulta de estado</Botao>} />
              </div>
            </div>
            <div style={{ ...acoesStyle, justifyContent: 'flex-end' }}>
              <Botao type="submit">{cidadeEdicao ? 'Atualizar cidade' : 'Salvar cidade'}</Botao>
            </div>
          </form>
        </ModalCadastro>
      )}

      {modalEstadoAberto && (
        <ModalCadastro id="modal-estado" titulo="Estado" modo={modoModalEstado} nivel={2100}
          descricao={modoModalEstado === 'consulta' ? 'Consulta de estados' : estadoEdicao ? 'Editar estado' : 'Cadastrar estado'}
          rotuloNovo="Cadastrar estado" onFechar={fecharModalEstado}
          onConsulta={() => {
            setModoModalEstado('consulta'); setEstadoEdicao(null);
            setMensagemModalEstado(''); setErroModalEstado('');
          }}
          onNovo={() => {
            setModoModalEstado('cadastro'); setEstadoEdicao(null); setEstadoNovo('');
            setUfNovoEstado(''); setIdPaisNovoEstado(''); setMensagemModalEstado(''); setErroModalEstado('');
          }}
          erro={erroModalEstado} mensagem={mensagemModalEstado}
          consulta={
            <>
              <div style={{ marginBottom: 12 }}>
                <Campo id="filtro-estado-modal" aria-label="Pesquisar estados" placeholder="Filtrar estado..."
                  value={filtroEstadoModal} onChange={(e) => setFiltroEstadoModal(e.target.value)} />
              </div>
              <Tabela titulo="Estados" colunas={colunasEstados} dados={estadosFiltrados}
                chaveLinha={idEstadoRegistro} mensagemVazia="Nenhum estado encontrado."
                renderizarAcoes={(registro) => <AcoesRegistro registro={registro} onSelecionar={selecionarEstado} onEditar={editarEstado} onExcluir={excluirEstado} />} />
            </>
          }
        >
          <form onSubmit={salvarEstado} style={formularioStyle}>
            <p className="aviso-obrigatorios">Campos marcados com * são obrigatórios.</p>
            <div className="form-grade">
              <div className="c-9">
                <Campo rotulo="Estado *" id="estado-novo" maxLength={50} maxCh={50} maiusculas
                  value={estadoNovo} onChange={(e) => setEstadoNovo(e.target.value.toUpperCase())} />
              </div>
              <div className="c-3">
                <Campo rotulo="UF *" id="uf-estado-novo" maxLength={2} maxCh={2} maiusculas
                  value={ufNovoEstado} onChange={(e) => setUfNovoEstado(e.target.value.toUpperCase())} />
              </div>
              <div className="c-12">
                <Seletor id="pais-estado-novo" rotulo="País *" maxCh={66} value={idPaisNovoEstado}
                  onChange={setIdPaisNovoEstado} dados={paises} obterId={idPaisRegistro}
                  obterTexto={(p) => `${p.pais} - ${p.sigla}`}
                  acao={<Botao type="button" onClick={abrirModalPais}>Abrir consulta de país</Botao>} />
              </div>
            </div>
            <div style={{ ...acoesStyle, justifyContent: 'flex-end' }}>
              <Botao type="submit">{estadoEdicao ? 'Atualizar estado' : 'Salvar estado'}</Botao>
            </div>
          </form>
        </ModalCadastro>
      )}

      {modalPaisAberto && (
        <ModalCadastro id="modal-pais" titulo="País" modo={modoModalPais} nivel={2200}
          descricao={modoModalPais === 'consulta' ? 'Consulta de países' : paisEdicao ? 'Editar país' : 'Cadastrar país'}
          rotuloNovo="Cadastrar país" onFechar={fecharModalPais}
          onConsulta={() => {
            setModoModalPais('consulta'); setPaisEdicao(null); setMensagemModalPais(''); setErroModalPais('');
          }}
          onNovo={() => {
            setModoModalPais('cadastro'); setPaisEdicao(null); setPaisNovo(''); setSiglaNovoPais('');
            setDdiNovoPais(''); setMoedaNovoPais(''); setMensagemModalPais(''); setErroModalPais('');
          }}
          erro={erroModalPais} mensagem={mensagemModalPais}
          consulta={
            <>
              <div style={{ marginBottom: 12 }}>
                <Campo id="filtro-pais-modal" aria-label="Pesquisar países" placeholder="Filtrar país..."
                  value={filtroPaisModal} onChange={(e) => setFiltroPaisModal(e.target.value)} />
              </div>
              <Tabela titulo="Países" colunas={colunasPaises} dados={paisesFiltrados}
                chaveLinha={idPaisRegistro} mensagemVazia="Nenhum país encontrado."
                renderizarAcoes={(registro) => <AcoesRegistro registro={registro} onSelecionar={selecionarPais} onEditar={editarPais} onExcluir={excluirPais} />} />
            </>
          }
        >
          <form onSubmit={salvarPais} style={formularioStyle}>
            <p className="aviso-obrigatorios">Campos marcados com * são obrigatórios.</p>
            <div className="form-grade">
              <div className="c-9">
                <Campo rotulo="País *" id="pais-novo" maxLength={60} maxCh={60} maiusculas
                  value={paisNovo} onChange={(e) => setPaisNovo(e.target.value.toUpperCase())} />
              </div>
              <div className="c-3">
                <Campo rotulo="Sigla *" id="sigla-pais-novo" maxLength={3} maxCh={3} maiusculas
                  value={siglaNovoPais} onChange={(e) => setSiglaNovoPais(e.target.value.toUpperCase().replace(/[^A-Z]/g, ''))} />
              </div>
              <div className="c-4">
                <Campo rotulo="DDI *" id="ddi-pais-novo" maxLength={5} maxCh={10} inputMode="numeric"
                  value={ddiNovoPais} onChange={(e) => setDdiNovoPais(e.target.value.replace(/[^\d+]/g, '').slice(0, 5))} />
              </div>
              <div className="c-8">
                <Campo rotulo="Moeda *" id="moeda-pais-novo" maxLength={40} maxCh={30} maiusculas
                  value={moedaNovoPais} onChange={(e) => setMoedaNovoPais(e.target.value.toUpperCase())} />
              </div>
            </div>
            <div style={{ ...acoesStyle, justifyContent: 'flex-end' }}>
              <Botao type="submit">{paisEdicao ? 'Atualizar país' : 'Salvar país'}</Botao>
            </div>
          </form>
        </ModalCadastro>
      )}

      {modalCondicaoAberto && (
  <CondicaoPagamento
    emModal
    onSelecionar={selecionarCondicao}
    onAtualizar={async (evento) => {
      await carregarCondicoes();

      if (
        evento?.tipo === 'exclusao' &&
        String(idCondicao) === String(evento.id)
      ) {
        setIdCondicao('');
      }
    }}
    onFechar={() => {
      fecharModalCondicao();
      carregarCondicoes();
    }}
  />
)}
    </>
  );
}
