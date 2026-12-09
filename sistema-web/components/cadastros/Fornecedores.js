'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { buscarCep, AVISO_CONSULTANDO } from '@/lib/cep';
import { erroCpfCnpj, erroSite, erroSiglaDdi, erroTelefone, limitarCnpj } from '@/lib/validacoes';
import Botao from '@/components/ui/Botao';
import Campo, { larguraCh } from '@/components/ui/Campo';
import CampoMoeda, { numeroMoeda } from '@/components/ui/CampoMoeda';
import PainelCadastro from '@/components/ui/PainelCadastro';
import Tabela from '@/components/ui/Tabela';
import CondicaoPagamento from '@/components/cadastros/CondicaoPagamento';
import { formatarDocumento, formatarTelefone } from '@/lib/formatos';

const selectStyle = {
  padding: '6px 8px', fontSize: 14, border: '1px solid #9ca3af', borderRadius: 4,
  color: '#000000', backgroundColor: '#ffffff', width: '100%',
  boxSizing: 'border-box', textTransform: 'uppercase',
};
const fieldStyle = { display: 'flex', flexDirection: 'column', minWidth: 0, gap: 4 };
const labelStyle = { fontSize: 13, color: '#111111', fontWeight: 500 };
const acoesStyle = { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 8 };
const formularioStyle = { display: 'flex', flexDirection: 'column', gap: 14 };
const erroStyle = { color: '#dc2626', fontSize: 14, margin: '0 0 12px' };
const mensagemStyle = { color: '#15803d', fontSize: 14, margin: '0 0 12px' };

const obterIdFornecedor = (r) => r.id_fornecedor ?? r.idfornecedor;
const obterIdCidade = (r) => r.id_cidade ?? r.idcidade;
const obterIdEstado = (r) => r.id_estado ?? r.idestado;
const obterIdPais = (r) => r.id_pais ?? r.idpais;
const obterIdCondicao = (r) => r.id_condicao ?? r.idcondicao;

function Seletor({
  id, rotulo, value, onChange, dados, obterId, obterTexto, required = false, acao, maxCh,
}) {
  // maxCh = maior opção exibida (+ seta)
  const tamanho = larguraCh(maxCh, { maiusculas: true, icone: true });
  return (
    <div className={tamanho.className || undefined} style={{ ...fieldStyle, ...tamanho.style }}>
      <label htmlFor={id} style={labelStyle}>{rotulo}</label>
      <select id={id} required={required} value={value} onChange={(e) => onChange(e.target.value)} style={selectStyle}>
        <option value="">SELECIONE...</option>
        {dados.map((registro, indice) => (
          <option key={obterId(registro) ?? indice} value={obterId(registro)}>{obterTexto(registro)}</option>
        ))}
      </select>
      {acao && <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 6 }}>{acao}</div>}
    </div>
  );
}

function AcoesRegistro({ registro, onSelecionar, onEditar, onExcluir }) {
  return (
    <>
      {onSelecionar && (
        <Botao type="button" variante="sucesso" tamanho="pequeno" onClick={() => onSelecionar(registro)}>Selecionar</Botao>
      )}
      <Botao type="button" tamanho="pequeno" onClick={() => onEditar(registro)}>Editar</Botao>
      <Botao type="button" variante="perigo" tamanho="pequeno" onClick={() => onExcluir(registro)}>Excluir</Botao>
    </>
  );
}

function ModalCadastro({
  id, titulo, descricao, modo, rotuloNovo, onFechar, onConsulta, onNovo,
  erro, mensagem, consulta, children, nivel = 2000,
}) {
  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: nivel, padding: 16,
      backgroundColor: 'rgba(0,0,0,0.45)', display: 'flex',
      alignItems: 'center', justifyContent: 'center',
    }}>
      <div role="dialog" aria-modal="true" aria-labelledby={`titulo-${id}`} aria-describedby={`descricao-${id}`} style={{
        width: modo === 'cadastro' ? 'auto' : '100%', minWidth: 'min(100%, 420px)',
        maxWidth: 980, maxHeight: '90vh', overflowY: 'auto',
        backgroundColor: '#ffffff', color: '#111827', fontFamily: 'Arial, sans-serif',
        borderRadius: 10, padding: 20, boxShadow: '0 10px 30px rgba(0,0,0,0.20)',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, marginBottom: 18 }}>
          <div style={{ minWidth: 0 }}>
            <h3 id={`titulo-${id}`} style={{ margin: 0, fontSize: 18 }}>{titulo}</h3>
            <p id={`descricao-${id}`} style={{ margin: '6px 0 0', fontSize: 14, color: '#4b5563' }}>{descricao}</p>
          </div>
          <div style={{ flexShrink: 0 }}>
            <Botao type="button" variante="perigo" tamanho="pequeno" onClick={onFechar}>Fechar</Botao>
          </div>
        </div>
        <div style={{ ...acoesStyle, justifyContent: 'flex-start', marginBottom: 16 }}>
          <Botao type="button" variante={modo === 'consulta' ? 'primario' : 'secundario'} onClick={onConsulta}>Consulta</Botao>
          <Botao type="button" onClick={onNovo}>{rotuloNovo}</Botao>
        </div>
        {erro && <p role="alert" style={erroStyle}>{erro}</p>}
        {mensagem && <p role="status" style={mensagemStyle}>{mensagem}</p>}
        {modo === 'consulta' ? consulta : children}
      </div>
    </div>
  );
}

const colunasFornecedores = [
  { id: 'id', titulo: 'ID', renderizar: obterIdFornecedor },
  { id: 'fornecedor', titulo: 'Razão Social', renderizar: (r) => r.fornecedor },
  { id: 'fantasia', titulo: 'Nome Fantasia', renderizar: (r) => r.nome_fantasia ?? r.nomefantasia ?? '-' },
  { id: 'tipo', titulo: 'Tipo', renderizar: (r) => r.tipo === 'F' ? 'Física' : 'Jurídica' },
  { id: 'documento', titulo: 'CPF/CNPJ', renderizar: (r) => formatarDocumento(r.cpf || r.cnpj) },
  { id: 'cidade', titulo: 'Cidade', renderizar: (r) => r.cidade ? `${r.cidade}${r.estado ? ` - ${r.estado}` : ''}${r.uf ? ` (${r.uf})` : ''}` : '-' },
  { id: 'telefone', titulo: 'Telefone', renderizar: (r) => formatarTelefone(r.telefone) },
  { id: 'email', titulo: 'E-mail', renderizar: (r) => r.email || '-' },
  { id: 'limite', titulo: 'Limite crédito', renderizar: (r) => formatarMoeda(r.limiteCredito) },
  { id: 'inclusao', titulo: 'Data inclusão', renderizar: (r) => formatarDataSimples(r.data_inclusao ?? r.datainclusao) },
  { id: 'alteracao', titulo: 'Última alteração', renderizar: (r) => formatarDataSimples(r.data_alteracao ?? r.dataalteracao) },
  { id: 'usuario', titulo: 'Usuário', renderizar: (r) => r.usuario || '-' },
];
const colunasCidades = [
  { id: 'id', titulo: 'ID', renderizar: obterIdCidade },
  { id: 'cidade', titulo: 'Cidade', renderizar: (r) => r.cidade },
  { id: 'ddd', titulo: 'DDD', renderizar: (r) => r.ddd || '-' },
  { id: 'estado', titulo: 'Estado', renderizar: (r) => r.estado || '-' },
  { id: 'uf', titulo: 'UF', renderizar: (r) => r.uf || '-' },
  { id: 'pais', titulo: 'País', renderizar: (r) => r.pais || '-' },
];
const colunasEstados = [
  { id: 'id', titulo: 'ID', renderizar: obterIdEstado },
  { id: 'estado', titulo: 'Estado', renderizar: (r) => r.estado },
  { id: 'uf', titulo: 'UF', renderizar: (r) => r.uf || '-' },
  { id: 'pais', titulo: 'País', renderizar: (r) => r.pais || '-' },
];
const colunasPaises = [
  { id: 'id', titulo: 'ID', renderizar: obterIdPais },
  { id: 'pais', titulo: 'País', renderizar: (r) => r.pais },
  { id: 'sigla', titulo: 'Sigla', renderizar: (r) => r.sigla || '-' },
  { id: 'ddi', titulo: 'DDI', renderizar: (r) => r.ddi || '-' },
  { id: 'moeda', titulo: 'Moeda', renderizar: (r) => r.moeda || '-' },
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

export default function Fornecedores({ embutido = false, onSalvo, onCancelar } = {}) {
  const usuarioPadrao = 'ADMIN';

  const [fornecedores, setFornecedores] = useState([]);
  const [cidades, setCidades] = useState([]);
  const [estados, setEstados] = useState([]);
  const [paises, setPaises] = useState([]);

  const [tipo, setTipo] = useState('J');
  const [fornecedor, setFornecedor] = useState('');
  const [nomeFantasia, setNomeFantasia] = useState('');
  const [email, setEmail] = useState('');
  const [telefone, setTelefone] = useState('');
  const [site, setSite] = useState('');
  const [logradouro, setLogradouro] = useState('');
  const [numero, setNumero] = useState('');
  const [complemento, setComplemento] = useState('');
  const [bairro, setBairro] = useState('');
  const [cep, setCep] = useState('');
  const [avisoCep, setAvisoCep] = useState('');
  const [sugestaoCidade, setSugestaoCidade] = useState(null);
  const consultaCep = useRef(0);
  const [cpfCnpj, setCpfCnpj] = useState('');
  const [rg, setRg] = useState('');
  const [limiteCredito, setLimiteCredito] = useState('0');
  const [condicoes, setCondicoes] = useState([]);
  const [idCondicao, setIdCondicao] = useState('');
  const [idCidade, setIdCidade] = useState('');

  const [mensagem, setMensagem] = useState('');
  const [erro, setErro] = useState('');
  const [filtro, setFiltro] = useState('');
  const [modo, setModo] = useState(embutido ? 'cadastro' : 'consulta');
  const [fornecedorEdicao, setFornecedorEdicao] = useState(null);

  const [modalCidadeAberto, setModalCidadeAberto] = useState(false);
  const [modalEstadoAberto, setModalEstadoAberto] = useState(false);
  const [modalPaisAberto, setModalPaisAberto] = useState(false);
  const [modalCondicaoAberto, setModalCondicaoAberto] = useState(false);

  const [modoModalCidade, setModoModalCidade] = useState('consulta');
  const [modoModalEstado, setModoModalEstado] = useState('consulta');
  const [modoModalPais, setModoModalPais] = useState('consulta');

  const [filtroCidadeModal, setFiltroCidadeModal] = useState('');
  const [filtroEstadoModal, setFiltroEstadoModal] = useState('');
  const [filtroPaisModal, setFiltroPaisModal] = useState('');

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


  const [mensagemModalCidade, setMensagemModalCidade] = useState('');
  const [erroModalCidade, setErroModalCidade] = useState('');
  const [mensagemModalEstado, setMensagemModalEstado] = useState('');
  const [erroModalEstado, setErroModalEstado] = useState('');
  const [mensagemModalPais, setMensagemModalPais] = useState('');
  const [erroModalPais, setErroModalPais] = useState('');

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

  async function carregarFornecedores(filtroLocal = '') {
    try {
      let url = '/api/fornecedores';

      if (filtroLocal) {
        const params = new URLSearchParams();
        params.append('filtro', filtroLocal);
        url += `?${params.toString()}`;
      }

      const resp = await fetch(url);
      const data = await resp.json();

      if (Array.isArray(data)) setFornecedores(data);
      else if (data && Array.isArray(data.data)) setFornecedores(data.data);
      else setFornecedores([]);
    } catch (e) {
      console.error('Erro ao carregar fornecedores:', e);
      setFornecedores([]);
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
    carregarFornecedores();
    carregarCondicoes();
  }, []);



  const cidadesFiltradas = useMemo(() => {
    const termo = filtroCidadeModal.trim().toUpperCase();
    if (!termo) return cidades;

    return cidades.filter((c) =>
      [c.cidade, c.ddd, c.estado, c.uf, c.pais]
        .filter(Boolean)
        .some((v) => String(v).toUpperCase().includes(termo))
    );
  }, [cidades, filtroCidadeModal]);

  const estadosFiltrados = useMemo(() => {
    const termo = filtroEstadoModal.trim().toUpperCase();
    if (!termo) return estados;

    return estados.filter((e) =>
      [e.estado, e.uf, e.pais, e.sigla]
        .filter(Boolean)
        .some((v) => String(v).toUpperCase().includes(termo))
    );
  }, [estados, filtroEstadoModal]);

  const paisesFiltrados = useMemo(() => {
    const termo = filtroPaisModal.trim().toUpperCase();
    if (!termo) return paises;

    return paises.filter((p) =>
      [p.pais, p.sigla, p.ddi, p.moeda]
        .filter(Boolean)
        .some((v) => String(v).toUpperCase().includes(termo))
    );
  }, [paises, filtroPaisModal]);



  function limparFormulario() {
    setTipo('J');
    setFornecedor('');
    setNomeFantasia('');
    setEmail('');
    setTelefone('');
    setSite('');
    setLogradouro('');
    setNumero('');
    setComplemento('');
    setBairro('');
    setCep('');
    setAvisoCep('');
    setSugestaoCidade(null);
    setCpfCnpj('');
    setRg('');
    setLimiteCredito('0');
    setIdCondicao('');
    setIdCidade('');
    setMensagem('');
    setErro('');
    setFornecedorEdicao(null);
  }

  function abrirNovo() {
    limparFormulario();
    setModo('cadastro');
  }

  function abrirEdicaoFornecedor(reg) {
    setModo('editar');
    setFornecedorEdicao(reg);
    setMensagem('');
    setErro('');
    setTipo(reg.tipo || 'J');
    setFornecedor(reg.fornecedor || '');
    setNomeFantasia(reg.nome_fantasia || reg.nomefantasia || '');
    setEmail(reg.email || '');
    setTelefone(reg.telefone || '');
    setSite(reg.site || '');
    setLogradouro(reg.logradouro || '');
    setNumero(reg.numero || '');
    setComplemento(reg.complemento || '');
    setBairro(reg.bairro || '');
    setCep(reg.cep || '');
    setAvisoCep('');
    setSugestaoCidade(null);
    setRg(reg.rg || '');
    setLimiteCredito(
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
    setIdCidade(
      reg.id_cidade
        ? String(reg.id_cidade)
        : reg.idcidade
          ? String(reg.idcidade)
          : ''
    );

    if (reg.tipo === 'F') setCpfCnpj(reg.cpf || '');
    else setCpfCnpj(reg.cnpj || '');
  }

  function cancelarEdicao() {
    limparFormulario();
    setModo('consulta');
  }

  async function excluirFornecedor(reg) {
    if (!confirm(`Confirma excluir o fornecedor "${reg.fornecedor}"?`)) return;

    // a mensagem da última gravação não vale mais
    setMensagem('');
    setErro('');

    try {
      const resp = await fetch(`/api/fornecedores/${reg.id_fornecedor ?? reg.idfornecedor}`, {
        method: 'DELETE',
      });

      const data = await resp.json();

      if (!resp.ok) {
        alert(data.message || 'Erro ao excluir fornecedor.');
        return;
      }

      await carregarFornecedores(filtro);
    } catch (error) {
      console.error(error);
      alert('Erro de conexão ao excluir.');
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setMensagem('');
    setErro('');

    if (!fornecedor.trim()) {
      setErro('Razão Social é obrigatória.');
      return;
    }

    if (!nomeFantasia.trim()) {
      setErro('Nome Fantasia é obrigatório.');
      return;
    }

    if (!idCidade) {
      setErro('Cidade é obrigatória.');
      return;
    }

    if (!cep.trim()) {
      setErro('CEP é obrigatório.');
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

    if (!cpfCnpj.trim()) {
      setErro(tipo === 'F' ? 'CPF é obrigatório.' : 'CNPJ é obrigatório.');
      return;
    }

    if (tipo === 'F' && limitarNumeros(cpfCnpj, 11).length !== 11) {
      setErro('CPF deve conter 11 números.');
      return;
    }

    if (tipo === 'J' && limitarCnpj(cpfCnpj).length !== 14) {
      setErro('CNPJ deve conter 14 caracteres.');
      return;
    }

   const payload = {
  tipo,
  fornecedor: fornecedor.trim().toUpperCase(),
  nome_fantasia: nomeFantasia.trim().toUpperCase(),
  email: email.trim(),
  telefone: limitarNumeros(telefone, 15),
  site: site.trim(),
  logradouro: logradouro.trim().toUpperCase(),
  numero: numero.trim().toUpperCase(),
  complemento: complemento.trim().toUpperCase(),
  bairro: bairro.trim().toUpperCase(),
  cep: limitarNumeros(cep, 8),
  cnpj: tipo === 'J' ? limitarCnpj(cpfCnpj) : null,
  cpf: tipo === 'F' ? limitarNumeros(cpfCnpj, 11) : null,
  rg: rg ? rg.trim().toUpperCase() : null,
  limiteCredito: numeroMoeda(limiteCredito),
  id_cidade: idCidade ? Number(idCidade) : null,
  id_condicao: idCondicao ? Number(idCondicao) : null,
  usuario: usuarioPadrao,
};

    try {
      let resp;

      if (modo === 'editar' && fornecedorEdicao) {
        resp = await fetch(`/api/fornecedores/${fornecedorEdicao.id_fornecedor ?? fornecedorEdicao.idfornecedor}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      } else {
        resp = await fetch('/api/fornecedores', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      }

      const data = await resp.json();

      if (!resp.ok) {
        setErro(data.message || 'Erro ao salvar fornecedor.');
        return;
      }

      const mensagemSucesso =
        modo === 'editar'
          ? 'Fornecedor atualizado com sucesso!'
          : 'Fornecedor cadastrado com sucesso!';

      if (embutido && onSalvo) {
        limparFormulario();
        onSalvo(data.id);
        return;
      }

      limparFormulario();
      await carregarFornecedores(filtro);
      setModo('consulta');
      setMensagem(mensagemSucesso);
    } catch (error) {
      console.error(error);
      setErro('Erro de conexão com o servidor.');
    }
  }

  function limparFiltro() {
    setFiltro('');
    carregarFornecedores('');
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

    const r = await buscarCep(novo, cidades, estados, { logradouro: 50, bairro: 50 });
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
    setCidadeNova('');
    setDddNovaCidade('');
    setIdEstadoNovaCidade('');
    setCidadeEdicao(null);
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
    setCidadeNova('');
    setDddNovaCidade('');
    setIdEstadoNovaCidade('');
    setCidadeEdicao(null);
    setMensagemModalCidade('');
    setErroModalCidade('');
  }

  function abrirModalEstado() {
    setModoModalEstado('consulta');
    setFiltroEstadoModal('');
    setEstadoNovo('');
    setUfNovoEstado('');
    setIdPaisNovoEstado('');
    setEstadoEdicao(null);
    setMensagemModalEstado('');
    setErroModalEstado('');
    setModalEstadoAberto(true);
  }

  function fecharModalEstado() {
    setModalEstadoAberto(false);
    setModoModalEstado('consulta');
    setFiltroEstadoModal('');
    setEstadoNovo('');
    setUfNovoEstado('');
    setIdPaisNovoEstado('');
    setEstadoEdicao(null);
    setMensagemModalEstado('');
    setErroModalEstado('');
  }

  function abrirModalPais() {
    setModoModalPais('consulta');
    setFiltroPaisModal('');
    setPaisNovo('');
    setSiglaNovoPais('');
    setDdiNovoPais('');
    setMoedaNovoPais('');
    setPaisEdicao(null);
    setMensagemModalPais('');
    setErroModalPais('');
    setModalPaisAberto(true);
  }

  function fecharModalPais() {
    setModalPaisAberto(false);
    setModoModalPais('consulta');
    setFiltroPaisModal('');
    setPaisNovo('');
    setSiglaNovoPais('');
    setDdiNovoPais('');
    setMoedaNovoPais('');
    setPaisEdicao(null);
    setMensagemModalPais('');
    setErroModalPais('');
  }

  function abrirModalCondicao() {
    setModalCondicaoAberto(true);
  }

  function fecharModalCondicao() {
    setModalCondicaoAberto(false);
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

  function editarCidade(reg) {
    setModoModalCidade('cadastro');
    setCidadeEdicao(reg);
    setCidadeNova(reg.cidade || '');
    setDddNovaCidade(reg.ddd || '');
    setIdEstadoNovaCidade(reg.id_estado ? String(reg.id_estado) : reg.idestado ? String(reg.idestado) : '');
    setMensagemModalCidade('');
    setErroModalCidade('');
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



  const acoesCabecalho = (
    <>
      <Botao type="button" variante={modo === 'consulta' ? 'primario' : 'secundario'} onClick={() => {
        setModo('consulta'); setMensagem(''); setErro('');
      }}>Consulta</Botao>
      <Botao type="button" onClick={abrirNovo}>Cadastrar fornecedor</Botao>
    </>
  );

  return (
    <>
      <PainelCadastro titulo="Fornecedores" acoes={acoesCabecalho} embutido={embutido}>
        {modo === 'consulta' && erro && <p role="alert" style={erroStyle}>{erro}</p>}
        {modo === 'consulta' && mensagem && <p role="status" style={mensagemStyle}>{mensagem}</p>}
        {(modo === 'cadastro' || modo === 'editar') && (
          <form onSubmit={handleSubmit} style={{
            ...formularioStyle, padding: 16, border: '1px solid #e5e7eb',
            borderRadius: 8, backgroundColor: '#f9fafb', marginBottom: 24,
          }}>
            <h3 style={{ margin: 0, fontSize: 18, color: '#111827' }}>
              {modo === 'editar' ? 'Editar fornecedor' : 'Cadastrar novo fornecedor'}
            </h3>
            {erro && <p role="alert" style={erroStyle}>{erro}</p>}
            {mensagem && <p role="status" style={mensagemStyle}>{mensagem}</p>}
            <p style={{ margin: 0, fontSize: 13, color: '#6b7280' }}>Campos marcados com * são obrigatórios.</p>

            <div className="linha-campos">
              <div className="campo-ch campo-ch-maiusculas campo-ch-icone" style={{ ...fieldStyle, '--max-ch': 15 }}>
                <label htmlFor="tipo" style={labelStyle}>Tipo</label>
                <select id="tipo" value={tipo} onChange={(e) => {
                  setTipo(e.target.value);
                  setCpfCnpj('');
                }} style={selectStyle}>
                  <option value="J">PESSOA JURÍDICA</option>
                  <option value="F">PESSOA FÍSICA</option>
                </select>
              </div>
              <Campo rotulo="Razão Social *" id="fornecedor" maxLength={50} maxCh={50} required maiusculas
                value={fornecedor} onChange={(e) => setFornecedor(e.target.value.toUpperCase())} />
              <Campo rotulo="Nome Fantasia *" id="nomeFantasia" maxLength={50} maxCh={50} required maiusculas
                value={nomeFantasia} onChange={(e) => setNomeFantasia(e.target.value.toUpperCase())} />
              <CampoMoeda rotulo="Limite de crédito" id="limiteCredito" maxCh={13} nomeCampo="O limite de crédito"
                value={limiteCredito} onChange={setLimiteCredito} />
              <Seletor id="idCondicao" rotulo="Condição de pagamento *" required maxCh={50} value={idCondicao}
                onChange={setIdCondicao} dados={condicoes} obterId={obterIdCondicao}
                obterTexto={(r) => r.cond_pagamento ?? r.condpagamento}
                acao={<Botao type="button" tamanho="pequeno" onClick={abrirModalCondicao}>Consultar / cadastrar condição</Botao>} />
            </div>

            <div className="linha-campos">
              <Campo rotulo="Logradouro" id="logradouro" maxLength={50} maxCh={50} maiusculas
                value={logradouro} onChange={(e) => setLogradouro(e.target.value.toUpperCase())} />
              <Campo rotulo="Número" id="numero" maxLength={10} maxCh={10} maiusculas
                value={numero} onChange={(e) => setNumero(e.target.value.toUpperCase())} />
              <Campo rotulo="Complemento" id="complemento" maxLength={60} maxCh={60} maiusculas
                value={complemento} onChange={(e) => setComplemento(e.target.value.toUpperCase())} />
              <Campo rotulo="Bairro" id="bairro" maxLength={50} maxCh={50} maiusculas
                value={bairro} onChange={(e) => setBairro(e.target.value.toUpperCase())} />
            </div>

            <div className="linha-campos">
              <Campo rotulo="CEP *" id="cep" inputMode="numeric" minLength={8} maxLength={8} maxCh={9} required
                value={cep} onChange={(e) => alterarCep(e.target.value)} />
              {avisoCep && (
                <p role="status" className="linha-inteira" style={{ margin: 0, fontSize: 13, color: '#2563eb' }}>
                  {avisoCep}
                </p>
              )}
              <Seletor id="idCidade" rotulo="Cidade *" required maxCh={118} value={idCidade} onChange={setIdCidade}
                dados={cidades} obterId={obterIdCidade}
                obterTexto={(r) => `${r.cidade}${r.estado ? ` - ${r.estado}` : ''}${r.uf ? ` (${r.uf})` : ''}`}
                acao={<Botao type="button" tamanho="pequeno" onClick={abrirModalCidade}>Consultar / cadastrar cidade</Botao>} />
            </div>

            <div className="linha-campos">
              <Campo rotulo="E-mail" id="email" type="email" maxLength={50} maxCh={50}
                value={email} onChange={(e) => setEmail(e.target.value)} />
              <Campo rotulo="Telefone *" id="telefone" inputMode="numeric" maxLength={15} maxCh={15} required
                value={telefone} onChange={(e) => setTelefone(limitarNumeros(e.target.value, 15))} />
              <Campo rotulo="Site" id="site" maxLength={50} maxCh={50} placeholder="www.empresa.com.br" value={site}
                onChange={(e) => setSite(e.target.value)} erro={erroSite(site)} />
              <Campo rotulo={tipo === 'F' ? 'CPF *' : 'CNPJ *'} id="cpfcnpj" inputMode={tipo === 'F' ? 'numeric' : 'text'} maxCh={18}
                maxLength={tipo === 'F' ? 11 : 14} required value={cpfCnpj}
                erro={erroCpfCnpj(cpfCnpj, tipo)}
                onChange={(e) => setCpfCnpj(tipo === 'F' ? limitarNumeros(e.target.value, 11) : limitarCnpj(e.target.value))} />
              <Campo rotulo={tipo === 'F' ? 'RG' : 'Inscrição Estadual'} id="rg" maxLength={20} maxCh={20} maiusculas
                value={rg} onChange={(e) => setRg(e.target.value.toUpperCase())} />
            </div>

            <div style={{ ...acoesStyle, justifyContent: 'flex-end', marginTop: 12 }}>
              {embutido && (
                <Botao type="button" variante="secundario" onClick={onCancelar}>Cancelar</Botao>
              )}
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
              <div style={{ width: 480, maxWidth: '100%' }}>
                <Campo id="filtro-fornecedores" aria-label="Pesquisar fornecedores"
                  placeholder="Digite razão social, nome fantasia, CPF/CNPJ ou cidade..."
                  value={filtro} onChange={(e) => {
                    const valor = e.target.value; setFiltro(valor); carregarFornecedores(valor);
                  }} />
              </div>
              <Botao type="button" variante="secundario" tamanho="pequeno" onClick={limparFiltro}>Limpar</Botao>
            </div>
            <Tabela titulo="Fornecedores cadastrados" colunas={colunasFornecedores} dados={fornecedores}
              chaveLinha={obterIdFornecedor} mensagemVazia="Nenhum fornecedor cadastrado."
              renderizarAcoes={(registro) => <AcoesRegistro registro={registro} onEditar={abrirEdicaoFornecedor} onExcluir={excluirFornecedor} />} />
          </>
        )}
      </PainelCadastro>

      {modalCidadeAberto && (
        <ModalCadastro id="modal-cidade-fornecedor" titulo="Cidade" modo={modoModalCidade}
          descricao="Consulta e cadastro de cidades" rotuloNovo="Cadastrar cidade" onFechar={fecharModalCidade}
          onConsulta={() => { setModoModalCidade('consulta'); setMensagemModalCidade(''); setErroModalCidade(''); }}
          onNovo={() => {
            setModoModalCidade('cadastro'); setCidadeEdicao(null); setCidadeNova(''); setDddNovaCidade('');
            setIdEstadoNovaCidade(''); setMensagemModalCidade(''); setErroModalCidade('');
          }}
          erro={erroModalCidade} mensagem={mensagemModalCidade}
          consulta={
            <>
              <div style={{ marginBottom: 16 }}>
                <Campo id="filtro-cidade-fornecedor" aria-label="Pesquisar cidades" placeholder="Filtrar cidade, DDD, estado, UF ou país..."
                  value={filtroCidadeModal} onChange={(e) => setFiltroCidadeModal(e.target.value)} />
              </div>
              <Tabela titulo="Cidades" colunas={colunasCidades} dados={cidadesFiltradas} chaveLinha={obterIdCidade}
                mensagemVazia="Nenhuma cidade encontrada."
                renderizarAcoes={(registro) => <AcoesRegistro registro={registro} onSelecionar={selecionarCidade} onEditar={editarCidade} onExcluir={excluirCidade} />} />
            </>
          }
        >
          <form onSubmit={salvarCidade} style={formularioStyle}>
            <div className="linha-campos">
              <Campo rotulo="Cidade" id="cidade-nova-fornecedor" maxLength={60} maxCh={60} maiusculas
                value={cidadeNova} onChange={(e) => setCidadeNova(e.target.value.toUpperCase())} />
              <Campo rotulo="DDD *" id="ddd-cidade-fornecedor" maxLength={3} maxCh={3} inputMode="numeric"
                value={dddNovaCidade} onChange={(e) => setDddNovaCidade(e.target.value.replace(/\D/g, '').slice(0, 3))} />
            </div>
            <Seletor id="estado-cidade-fornecedor" rotulo="Estado" maxCh={118} value={idEstadoNovaCidade}
              onChange={setIdEstadoNovaCidade} dados={estados} obterId={obterIdEstado}
              obterTexto={(r) => `${r.estado}${r.uf ? ` - ${r.uf}` : ''}${r.pais ? ` / ${r.pais}` : ''}`} />
            <div style={acoesStyle}>
              <Botao type="button" onClick={abrirModalEstado}>Consultar / cadastrar estado</Botao>
              <Botao type="submit">{cidadeEdicao ? 'Atualizar cidade' : 'Salvar cidade'}</Botao>
            </div>
          </form>
        </ModalCadastro>
      )}

      {modalEstadoAberto && (
        <ModalCadastro id="modal-estado-fornecedor" titulo="Estado" modo={modoModalEstado} nivel={2100}
          descricao="Consulta e cadastro de estados" rotuloNovo="Cadastrar estado" onFechar={fecharModalEstado}
          onConsulta={() => { setModoModalEstado('consulta'); setMensagemModalEstado(''); setErroModalEstado(''); }}
          onNovo={() => {
            setModoModalEstado('cadastro'); setEstadoEdicao(null); setEstadoNovo(''); setUfNovoEstado('');
            setIdPaisNovoEstado(''); setMensagemModalEstado(''); setErroModalEstado('');
          }}
          erro={erroModalEstado} mensagem={mensagemModalEstado}
          consulta={
            <>
              <div style={{ marginBottom: 16 }}>
                <Campo id="filtro-estado-fornecedor" aria-label="Pesquisar estados" placeholder="Filtrar estado, UF ou país..."
                  value={filtroEstadoModal} onChange={(e) => setFiltroEstadoModal(e.target.value)} />
              </div>
              <Tabela titulo="Estados" colunas={colunasEstados} dados={estadosFiltrados} chaveLinha={obterIdEstado}
                mensagemVazia="Nenhum estado encontrado."
                renderizarAcoes={(registro) => <AcoesRegistro registro={registro} onSelecionar={selecionarEstado} onEditar={editarEstado} onExcluir={excluirEstado} />} />
            </>
          }
        >
          <form onSubmit={salvarEstado} style={formularioStyle}>
            <Seletor id="pais-estado-fornecedor" rotulo="País" maxCh={60} value={idPaisNovoEstado}
              onChange={setIdPaisNovoEstado} dados={paises} obterId={obterIdPais} obterTexto={(r) => r.pais} />
            <div className="linha-campos">
              <Campo rotulo="Estado" id="estado-novo-fornecedor" maxLength={50} maxCh={50} maiusculas
                value={estadoNovo} onChange={(e) => setEstadoNovo(e.target.value.toUpperCase())} />
              <Campo rotulo="UF" id="uf-estado-fornecedor" maxLength={3} maxCh={2} maiusculas
                value={ufNovoEstado} onChange={(e) => setUfNovoEstado(e.target.value.toUpperCase())} />
            </div>
            <div style={acoesStyle}>
              <Botao type="button" onClick={abrirModalPais}>Consultar / cadastrar país</Botao>
              <Botao type="submit">{estadoEdicao ? 'Atualizar estado' : 'Salvar estado'}</Botao>
            </div>
          </form>
        </ModalCadastro>
      )}

      {modalPaisAberto && (
        <ModalCadastro id="modal-pais-fornecedor" titulo="País" modo={modoModalPais} nivel={2200}
          descricao="Consulta e cadastro de países" rotuloNovo="Cadastrar país" onFechar={fecharModalPais}
          onConsulta={() => { setModoModalPais('consulta'); setMensagemModalPais(''); setErroModalPais(''); }}
          onNovo={() => {
            setModoModalPais('cadastro'); setPaisEdicao(null); setPaisNovo(''); setSiglaNovoPais('');
            setDdiNovoPais(''); setMoedaNovoPais(''); setMensagemModalPais(''); setErroModalPais('');
          }}
          erro={erroModalPais} mensagem={mensagemModalPais}
          consulta={
            <>
              <div style={{ marginBottom: 16 }}>
                <Campo id="filtro-pais-fornecedor" aria-label="Pesquisar países" placeholder="Filtrar país, sigla, DDI ou moeda..."
                  value={filtroPaisModal} onChange={(e) => setFiltroPaisModal(e.target.value)} />
              </div>
              <Tabela titulo="Países" colunas={colunasPaises} dados={paisesFiltrados} chaveLinha={obterIdPais}
                mensagemVazia="Nenhum país encontrado."
                renderizarAcoes={(registro) => <AcoesRegistro registro={registro} onSelecionar={selecionarPais} onEditar={editarPais} onExcluir={excluirPais} />} />
            </>
          }
        >
          <form onSubmit={salvarPais} style={formularioStyle}>
            <div className="linha-campos">
              <Campo rotulo="País" id="pais-novo-fornecedor" maxLength={60} maxCh={60} maiusculas
                value={paisNovo} onChange={(e) => setPaisNovo(e.target.value.toUpperCase())} />
              <Campo rotulo="Sigla" id="sigla-pais-fornecedor" maxLength={3} maxCh={3} maiusculas
                value={siglaNovoPais} onChange={(e) => setSiglaNovoPais(e.target.value.toUpperCase().replace(/[^A-Z]/g, ''))} />
            </div>
            <div className="linha-campos">
              <Campo rotulo="DDI *" id="ddi-pais-fornecedor" maxLength={5} maxCh={10} inputMode="numeric"
                value={ddiNovoPais} onChange={(e) => setDdiNovoPais(e.target.value.replace(/[^\d+]/g, '').slice(0, 5))} />
              <Campo rotulo="Moeda" id="moeda-pais-fornecedor" maxLength={40} maxCh={30} maiusculas
                value={moedaNovoPais} onChange={(e) => setMoedaNovoPais(e.target.value.toUpperCase())} />
            </div>
            <div style={acoesStyle}>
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
            if (evento?.tipo === 'exclusao' && String(idCondicao) === String(evento.id)) {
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
