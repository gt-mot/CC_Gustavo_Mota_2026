'use client';

import { useEffect, useMemo, useState } from 'react';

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

const inputNormalStyle = {
  ...inputStyle,
  textTransform: 'none',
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

      if (Array.isArray(data)) setCidades(data);
      else if (data && Array.isArray(data.data)) setCidades(data.data);
      else setCidades([]);
    } catch (e) {
      console.error('Erro ao carregar cidades:', e);
      setCidades([]);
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

  useEffect(() => {
    setCpfcnpj('');
  }, [tipo]);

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
    setIdCidade(
      reg.id_cidade
        ? String(reg.id_cidade)
        : reg.idcidade
          ? String(reg.idcidade)
          : ''
    );
    setEmail(reg.email || '');
    setTelefone(reg.telefone || '');
    setRginsest(reg.rg || '');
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
      setErro('Cliente / Razão Social é obrigatório.');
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

    if (!cpfcnpj.trim()) {
      setErro(tipo === 'F' ? 'CPF é obrigatório.' : 'CNPJ é obrigatório.');
      return;
    }

    if (tipo === 'F' && cpfcnpj.length !== 11) {
      setErro('CPF deve conter 11 números.');
      return;
    }

    if (tipo === 'J' && cpfcnpj.length !== 14) {
      setErro('CNPJ deve conter 14 números.');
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
  cnpj: tipo === 'J' ? limitarNumeros(cpfcnpj, 14) : null,
  rg: rginsest ? rginsest.trim().toUpperCase() : null,
  data_nascimento: datanascimento || null,
  id_condicao: idCondicao ? Number(idCondicao) : null,
  limiteCredito: limitecredito || '0',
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

      setMensagem(
        modo === 'editar'
          ? 'Cliente atualizado com sucesso!'
          : 'Cliente cadastrado com sucesso!'
      );

      limparFormulario();
      await carregarClientes(filtro);
      setModo('consulta');
    } catch (error) {
      console.error(error);
      setErro('Erro de conexão com o servidor.');
    }
  }

  function limparFiltro() {
    setFiltro('');
    carregarClientes('');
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

      await carregarCidades();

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

  return (
    <div
      style={{
        fontFamily: 'Arial, sans-serif',
        backgroundColor: '#f3f4f6',
        minHeight: '100vh',
        margin: 0,
        padding: 24,
      }}
    >
      <div
        style={{
          backgroundColor: '#ffffff',
          maxWidth: 1500,
          margin: '0 auto',
          padding: '24px 28px',
          borderRadius: 8,
          boxShadow: '0 4px 16px rgba(0,0,0,0.05)',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 16,
            gap: 16,
          }}
        >
          <div>
            <h2 style={{ margin: 0, fontSize: 22, color: '#111827' }}>Clientes</h2>
            {modo === 'consulta' && (
              <p style={{ marginTop: 8, marginBottom: 0, fontSize: 14, color: '#111827' }}>
                Clientes cadastrados
              </p>
            )}
            {(modo === 'cadastro' || modo === 'editar') && (
              <p style={{ marginTop: 8, marginBottom: 0, fontSize: 14, color: '#111827' }}>
                {modo === 'editar' ? 'Editar cliente' : 'Cadastrar novo cliente'}
              </p>
            )}
          </div>

          <div style={{ display: 'flex', gap: 8 }}>
            <button
              type="button"
              onClick={() => {
                setModo('consulta');
                setMensagem('');
                setErro('');
              }}
              style={{
                padding: '6px 12px',
                fontSize: 14,
                borderRadius: 4,
                border: modo === 'consulta' ? '1px solid #2563eb' : '1px solid #d1d5db',
                backgroundColor: '#ffffff',
                color: modo === 'consulta' ? '#2563eb' : '#111827',
                cursor: 'pointer',
              }}
            >
              Consulta
            </button>

            <button
              type="button"
              onClick={abrirNovo}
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
              Cadastrar cliente
            </button>
          </div>
        </div>

        <hr style={{ border: 0, borderTop: '1px solid #e5e7eb', margin: '8px 0 16px 0' }} />

        {(modo === 'cadastro' || modo === 'editar') && (
          <form
            onSubmit={handleSubmit}
            style={{
              marginTop: 8,
              padding: 16,
              borderRadius: 8,
              backgroundColor: '#f9fafb',
              border: '1px solid #e5e7eb',
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
            }}
          >
            {erro && <div style={{ color: 'red', fontSize: 14 }}>{erro}</div>}
            {mensagem && <div style={{ color: 'green', fontSize: 14 }}>{mensagem}</div>}

            <p style={{ marginTop: 0, marginBottom: 4, fontSize: 13, color: '#6b7280' }}>
              Campos marcados com * são obrigatórios.
            </p>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '180px minmax(420px, 1fr)',
                gap: '14px 18px',
                alignItems: 'end',
              }}
            >
              <div style={fieldStyle}>
                <label htmlFor="tipo" style={labelStyle}>Tipo</label>
                <select
                  id="tipo"
                  value={tipo}
                  onChange={(e) => setTipo(e.target.value)}
                  style={inputStyle}
                >
                  <option value="F">PESSOA FÍSICA</option>
                  <option value="J">PESSOA JURÍDICA</option>
                </select>
              </div>

              <div style={fieldStyle}>
                <label htmlFor="cliente" style={labelStyle}>Cliente / Razão Social *</label>
                <input
                  type="text"
                  id="cliente"
                  maxLength={50}
                  required
                  value={cliente}
                  onChange={(e) => setCliente(e.target.value.toUpperCase())}
                  style={inputStyle}
                />
              </div>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'minmax(320px, 2.4fr) 110px minmax(220px, 1.5fr) 140px',
                gap: '14px 18px',
                alignItems: 'end',
              }}
            >
              <div style={fieldStyle}>
                <label htmlFor="logradouro" style={labelStyle}>Logradouro</label>
                <input
                  type="text"
                  id="logradouro"
                  maxLength={40}
                  value={logradouro}
                  onChange={(e) => setLogradouro(e.target.value.toUpperCase())}
                  style={inputStyle}
                />
              </div>

              <div style={fieldStyle}>
                <label htmlFor="numero" style={labelStyle}>Número</label>
                <input
                  type="text"
                  id="numero"
                  maxLength={10}
                  value={numero}
                  onChange={(e) => setNumero(e.target.value.toUpperCase())}
                  style={inputStyle}
                />
              </div>

              <div style={fieldStyle}>
                <label htmlFor="bairro" style={labelStyle}>Bairro</label>
                <input
                  type="text"
                  id="bairro"
                  maxLength={40}
                  value={bairro}
                  onChange={(e) => setBairro(e.target.value.toUpperCase())}
                  style={inputStyle}
                />
              </div>

              <div style={fieldStyle}>
                <label htmlFor="cep" style={labelStyle}>CEP</label>
                <input
                  type="text"
                  id="cep"
                  inputMode="numeric"
                  maxLength={8}
                  value={cep}
                  onChange={(e) => setCep(limitarNumeros(e.target.value, 8))}
                  style={inputStyle}
                />
              </div>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'minmax(260px, 0.9fr) minmax(420px, 1.6fr)',
                gap: '14px 18px',
                alignItems: 'start',
              }}
            >
              <div style={fieldStyle}>
                <label htmlFor="complemento" style={labelStyle}>
                  Complemento <span style={{ color: '#6b7280', fontWeight: 400 }}>(opcional)</span>
                </label>
                <input
                  type="text"
                  id="complemento"
                  maxLength={50}
                  value={complemento}
                  onChange={(e) => setComplemento(e.target.value.toUpperCase())}
                  style={inputStyle}
                />
              </div>

              <div style={fieldStyle}>
                <label htmlFor="idcidade" style={labelStyle}>Cidade *</label>
                <select
                  id="idcidade"
                  required
                  value={idCidade}
                  onChange={(e) => setIdCidade(e.target.value)}
                  style={inputStyle}
                >
                  <option value="">SELECIONE...</option>
                  {cidades.map((c, index) => (
                    <option key={c.id_cidade ?? c.idcidade ?? index} value={c.id_cidade ?? c.idcidade}>
                      {c.cidade} - {c.estado}
                    </option>
                  ))}
                </select>

                <div style={{ display: 'flex', justifyContent: 'flex-start', marginTop: 6 }}>
                  <button
                    type="button"
                    onClick={abrirModalCidade}
                    style={{
                      padding: '6px 10px',
                      fontSize: 13,
                      borderRadius: 4,
                      border: 'none',
                      cursor: 'pointer',
                      backgroundColor: '#2563eb',
                      color: '#ffffff',
                    }}
                  >
                    Consultar / cadastrar cidade
                  </button>
                </div>
              </div>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '170px minmax(280px, 1.2fr) 180px 190px 170px',
                gap: '14px 18px',
                alignItems: 'end',
              }}
            >
              <div style={fieldStyle}>
                <label htmlFor="telefone" style={labelStyle}>Telefone *</label>
                <input
                  type="text"
                  id="telefone"
                  inputMode="numeric"
                  maxLength={15}
                  required
                  value={telefone}
                  onChange={(e) => setTelefone(limitarNumeros(e.target.value, 15))}
                  style={inputStyle}
                />
              </div>

              <div style={fieldStyle}>
                <label htmlFor="email" style={labelStyle}>E-mail</label>
                <input
                  type="email"
                  id="email"
                  maxLength={50}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  style={inputNormalStyle}
                />
              </div>

              <div style={fieldStyle}>
                <label htmlFor="cpfcnpj" style={labelStyle}>
                  {tipo === 'F' ? 'CPF *' : 'CNPJ *'}
                </label>
                <input
                  type="text"
                  id="cpfcnpj"
                  inputMode="numeric"
                  maxLength={tipo === 'F' ? 11 : 14}
                  required
                  value={cpfcnpj}
                  onChange={(e) =>
                    setCpfcnpj(limitarNumeros(e.target.value, tipo === 'F' ? 11 : 14))
                  }
                  style={inputStyle}
                />
              </div>

              <div style={fieldStyle}>
                <label htmlFor="rginsest" style={labelStyle}>
                  RG / Insc. Estadual <span style={{ color: '#6b7280', fontWeight: 400 }}>(opcional)</span>
                </label>
                <input
                  type="text"
                  id="rginsest"
                  maxLength={15}
                  value={rginsest}
                  onChange={(e) => setRginsest(e.target.value.toUpperCase())}
                  style={inputStyle}
                />
              </div>

              <div style={fieldStyle}>
                <label htmlFor="datanascimento" style={labelStyle}>
                  Data de nascimento <span style={{ color: '#6b7280', fontWeight: 400 }}>(opcional)</span>
                </label>
                <input
                  type="date"
                  id="datanascimento"
                  value={datanascimento}
                  onChange={(e) => setDatanascimento(e.target.value)}
                  style={inputNormalStyle}
                />
              </div>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '320px 240px',
                gap: '14px 18px',
                alignItems: 'start',
              }}
            >
              <div style={fieldStyle}>
                <label htmlFor="idcondicao" style={labelStyle}>
                  Condição de pagamento
                  <span style={{ color: '#6b7280', fontWeight: 400 }}> (opcional)</span>
                </label>
                <select
                  id="idcondicao"
                  value={idCondicao}
                  onChange={(e) => setIdCondicao(e.target.value)}
                  style={inputStyle}
                >
                  <option value="">SELECIONE...</option>
                  {condicoes.map((c, index) => (
                    <option key={c.id_condicao ?? c.idcondicao ?? index} value={c.id_condicao ?? c.idcondicao}>
                      {c.cond_pagamento ?? c.condpagamento}
                    </option>
                  ))}
                </select>

                <div style={{ display: 'flex', justifyContent: 'flex-start', marginTop: 6 }}>
                  <button
                    type="button"
                    onClick={abrirModalCondicao}
                    style={{
                      padding: '6px 10px',
                      fontSize: 13,
                      borderRadius: 4,
                      border: 'none',
                      cursor: 'pointer',
                      backgroundColor: '#2563eb',
                      color: '#ffffff',
                    }}
                  >
                    Consultar / cadastrar condição
                  </button>
                </div>
              </div>

              <div style={fieldStyle}>
                <label htmlFor="limitecredito" style={labelStyle}>Limite de crédito</label>
                <input
                  type="number"
                  step="0.01"
                  id="limitecredito"
                  value={limitecredito}
                  onChange={(e) => setLimitecredito(e.target.value)}
                  style={inputStyle}
                />
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 12 }}>
              <button
                type="button"
                onClick={modo === 'editar' ? cancelarEdicao : limparFormulario}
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
                {modo === 'editar' ? 'Cancelar' : 'Limpar'}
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
                {modo === 'editar' ? 'Atualizar' : 'Salvar'}
              </button>
            </div>
          </form>
        )}

        {modo === 'consulta' && (
          <div style={{ marginTop: 8 }}>
            <h3 style={{ marginTop: 0, marginBottom: 12, fontSize: 16, color: '#111827' }}>
              Clientes cadastrados
            </h3>

            <div style={{ marginBottom: 16, display: 'flex', gap: 8, alignItems: 'center' }}>
              <input
                type="text"
                placeholder="Digite nome, e-mail ou CPF/CNPJ..."
                value={filtro}
                onChange={(e) => {
                  const valor = e.target.value;
                  setFiltro(valor);
                  carregarClientes(valor);
                }}
                style={{
                  padding: '6px 8px',
                  fontSize: 14,
                  borderRadius: 4,
                  border: '1px solid #9ca3af',
                  minWidth: 320,
                  color: '#000000',
                  backgroundColor: '#ffffff',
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

            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
                <thead>
                  <tr>
                    <th style={thStyle}>ID</th>
                    <th style={thStyle}>Nome</th>
                    <th style={thStyle}>Tipo</th>
                    <th style={thStyle}>CPF/CNPJ</th>
                    <th style={thStyle}>Cidade</th>
                    <th style={thStyle}>Telefone</th>
                    <th style={thStyle}>E-mail</th>
                    <th style={thStyle}>Limite crédito</th>
                    <th style={thStyle}>Inclusão</th>
                    <th style={thStyle}>Última alteração</th>
                    <th style={thStyle}>Usuário</th>
                    <th style={thStyle}>Ações</th>
                  </tr>
                </thead>

                <tbody>
                  {clientes.length === 0 && (
                    <tr>
                      <td colSpan={12} style={tdEmptyStyle}>
                        Nenhum cliente cadastrado.
                      </td>
                    </tr>
                  )}

                  {clientes.map((c, index) => (
                    <tr key={c.id_cliente ?? c.idcliente ?? index}>
                      <td style={tdStyle}>{c.id_cliente ?? c.idcliente}</td>
                      <td style={tdStyle}>{c.cliente}</td>
                      <td style={tdStyle}>{c.tipo === 'J' ? 'Jurídica' : 'Física'}</td>
                      <td style={tdStyle}>{c.cpf || c.cnpj || '-'}</td>
                      <td style={tdStyle}>{c.cidade ? `${c.cidade} - ${c.estado} (${c.uf})` : '-'}</td>
                      <td style={tdStyle}>{c.telefone || '-'}</td>
                      <td style={tdStyle}>{c.email || '-'}</td>
                      <td style={tdStyle}>{formatarMoeda(c.limiteCredito)}</td>
                      <td style={tdStyle}>{formatarDataSimples(c.data_inclusao ?? c.datainclusao)}</td>
                      <td style={tdStyle}>{formatarDataSimples(c.data_alteracao ?? c.dataalteracao)}</td>
                      <td style={tdStyle}>{c.usuario || '-'}</td>
                      <td style={tdStyle}>
                        <button
                          type="button"
                          onClick={() => abrirEdicaoCliente(c)}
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
                          onClick={() => excluirCliente(c)}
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
          </div>
        )}
      </div>

      {modalCidadeAberto && (
        <div style={modalOverlayStyle}>
          <div style={modalBoxStyle}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <div>
                <h3 style={{ margin: 0, color: '#111827' }}>Cidade</h3>
                <p style={{ margin: '6px 0 0 0', fontSize: 14, color: '#4b5563' }}>
                  {modoModalCidade === 'consulta' ? 'Consulta de cidades' : cidadeEdicao ? 'Editar cidade' : 'Cadastrar cidade'}
                </p>
              </div>

              <button
                type="button"
                onClick={fecharModalCidade}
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
                  setModoModalCidade('consulta');
                  setCidadeEdicao(null);
                  setMensagemModalCidade('');
                  setErroModalCidade('');
                }}
                style={{
                  padding: '6px 12px',
                  fontSize: 14,
                  borderRadius: 4,
                  border: modoModalCidade === 'consulta' ? '1px solid #2563eb' : '1px solid #d1d5db',
                  backgroundColor: '#ffffff',
                  color: modoModalCidade === 'consulta' ? '#2563eb' : '#111827',
                  cursor: 'pointer',
                }}
              >
                Consulta
              </button>

              <button
                type="button"
                onClick={() => {
                  setModoModalCidade('cadastro');
                  setCidadeEdicao(null);
                  setCidadeNova('');
                  setDddNovaCidade('');
                  setIdEstadoNovaCidade('');
                  setMensagemModalCidade('');
                  setErroModalCidade('');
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
                Cadastrar cidade
              </button>
            </div>

            {erroModalCidade && <div style={{ color: 'red', fontSize: 14, marginBottom: 12 }}>{erroModalCidade}</div>}
            {mensagemModalCidade && <div style={{ color: 'green', fontSize: 14, marginBottom: 12 }}>{mensagemModalCidade}</div>}

            {modoModalCidade === 'consulta' && (
              <>
                <div style={{ marginBottom: 12 }}>
                  <input
                    type="text"
                    placeholder="Filtrar cidade..."
                    value={filtroCidadeModal}
                    onChange={(e) => setFiltroCidadeModal(e.target.value)}
                    style={inputStyle}
                  />
                </div>

                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
                    <thead>
                      <tr>
                        <th style={thStyle}>ID</th>
                        <th style={thStyle}>Cidade</th>
                        <th style={thStyle}>DDD</th>
                        <th style={thStyle}>Estado</th>
                        <th style={thStyle}>Ações</th>
                      </tr>
                    </thead>
                    <tbody>
                      {cidadesFiltradas.length === 0 && (
                        <tr>
                          <td colSpan={5} style={tdEmptyStyle}>Nenhuma cidade encontrada.</td>
                        </tr>
                      )}

                      {cidadesFiltradas.map((c, index) => (
                        <tr key={c.id_cidade ?? c.idcidade ?? index}>
                          <td style={tdStyle}>{c.id_cidade ?? c.idcidade}</td>
                          <td style={tdStyle}>{c.cidade}</td>
                          <td style={tdStyle}>{c.ddd || '-'}</td>
                          <td style={tdStyle}>{c.estado ? `${c.estado}${c.uf ? ` - ${c.uf}` : ''}` : '-'}</td>
                          <td style={tdStyle}>
                            <button
                              type="button"
                              onClick={() => selecionarCidade(c)}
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
                              onClick={() => editarCidade(c)}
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

            {modoModalCidade === 'cadastro' && (
              <form onSubmit={salvarCidade} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '14px 18px' }}>
                  <div style={fieldStyle}>
                    <label style={labelStyle}>Cidade *</label>
                    <input
                      type="text"
                      value={cidadeNova}
                      onChange={(e) => setCidadeNova(e.target.value.toUpperCase())}
                      maxLength={60}
                      style={inputStyle}
                    />
                  </div>

                  <div style={fieldStyle}>
                    <label style={labelStyle}>DDD *</label>
                    <input
                      type="text"
                      value={dddNovaCidade}
                      onChange={(e) => setDddNovaCidade(e.target.value.toUpperCase())}
                      maxLength={5}
                      style={inputStyle}
                    />
                  </div>
                </div>

                <div style={fieldStyle}>
                  <label style={labelStyle}>Estado *</label>
                  <select
                    value={idEstadoNovaCidade}
                    onChange={(e) => setIdEstadoNovaCidade(e.target.value)}
                    style={inputStyle}
                  >
                    <option value="">SELECIONE...</option>
                    {estados.map((e, index) => (
                      <option key={e.id_estado ?? e.idestado ?? index} value={e.id_estado ?? e.idestado}>
                        {e.estado} - {e.uf} {e.pais ? `/ ${e.pais}` : ''}
                      </option>
                    ))}
                  </select>
                </div>

                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    type="button"
                    onClick={abrirModalEstado}
                    style={{
                      padding: '8px 12px',
                      fontSize: 13,
                      borderRadius: 4,
                      border: 'none',
                      cursor: 'pointer',
                      backgroundColor: '#f59e0b',
                      color: '#ffffff',
                    }}
                  >
                    Abrir consulta de estado
                  </button>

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
                    {cidadeEdicao ? 'Atualizar cidade' : 'Salvar cidade'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {modalEstadoAberto && (
        <div style={modalOverlayStyle}>
          <div style={modalBoxStyle}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <div>
                <h3 style={{ margin: 0, color: '#111827' }}>Estado</h3>
                <p style={{ margin: '6px 0 0 0', fontSize: 14, color: '#4b5563' }}>
                  {modoModalEstado === 'consulta' ? 'Consulta de estados' : estadoEdicao ? 'Editar estado' : 'Cadastrar estado'}
                </p>
              </div>

              <button
                type="button"
                onClick={fecharModalEstado}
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
                  setModoModalEstado('consulta');
                  setEstadoEdicao(null);
                  setMensagemModalEstado('');
                  setErroModalEstado('');
                }}
                style={{
                  padding: '6px 12px',
                  fontSize: 14,
                  borderRadius: 4,
                  border: modoModalEstado === 'consulta' ? '1px solid #2563eb' : '1px solid #d1d5db',
                  backgroundColor: '#ffffff',
                  color: modoModalEstado === 'consulta' ? '#2563eb' : '#111827',
                  cursor: 'pointer',
                }}
              >
                Consulta
              </button>

              <button
                type="button"
                onClick={() => {
                  setModoModalEstado('cadastro');
                  setEstadoEdicao(null);
                  setEstadoNovo('');
                  setUfNovoEstado('');
                  setIdPaisNovoEstado('');
                  setMensagemModalEstado('');
                  setErroModalEstado('');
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
                Cadastrar estado
              </button>
            </div>

            {erroModalEstado && <div style={{ color: 'red', fontSize: 14, marginBottom: 12 }}>{erroModalEstado}</div>}
            {mensagemModalEstado && <div style={{ color: 'green', fontSize: 14, marginBottom: 12 }}>{mensagemModalEstado}</div>}

            {modoModalEstado === 'consulta' && (
              <>
                <div style={{ marginBottom: 12 }}>
                  <input
                    type="text"
                    placeholder="Filtrar estado..."
                    value={filtroEstadoModal}
                    onChange={(e) => setFiltroEstadoModal(e.target.value)}
                    style={inputStyle}
                  />
                </div>

                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
                    <thead>
                      <tr>
                        <th style={thStyle}>ID</th>
                        <th style={thStyle}>Estado</th>
                        <th style={thStyle}>UF</th>
                        <th style={thStyle}>País</th>
                        <th style={thStyle}>Ações</th>
                      </tr>
                    </thead>
                    <tbody>
                      {estadosFiltrados.length === 0 && (
                        <tr>
                          <td colSpan={5} style={tdEmptyStyle}>Nenhum estado encontrado.</td>
                        </tr>
                      )}

                      {estadosFiltrados.map((e, index) => (
                        <tr key={e.id_estado ?? e.idestado ?? index}>
                          <td style={tdStyle}>{e.id_estado ?? e.idestado}</td>
                          <td style={tdStyle}>{e.estado}</td>
                          <td style={tdStyle}>{e.uf}</td>
                          <td style={tdStyle}>{e.pais || '-'}</td>
                          <td style={tdStyle}>
                            <button
                              type="button"
                              onClick={() => selecionarEstado(e)}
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
                              onClick={() => editarEstado(e)}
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
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}

            {modoModalEstado === 'cadastro' && (
              <form onSubmit={salvarEstado} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '14px 18px' }}>
                  <div style={fieldStyle}>
                    <label style={labelStyle}>Estado *</label>
                    <input
                      type="text"
                      value={estadoNovo}
                      onChange={(e) => setEstadoNovo(e.target.value.toUpperCase())}
                      maxLength={50}
                      style={inputStyle}
                    />
                  </div>

                  <div style={fieldStyle}>
                    <label style={labelStyle}>UF *</label>
                    <input
                      type="text"
                      value={ufNovoEstado}
                      onChange={(e) => setUfNovoEstado(e.target.value.toUpperCase())}
                      maxLength={2}
                      style={inputStyle}
                    />
                  </div>
                </div>

                <div style={fieldStyle}>
                  <label style={labelStyle}>País *</label>
                  <select
                    value={idPaisNovoEstado}
                    onChange={(e) => setIdPaisNovoEstado(e.target.value)}
                    style={inputStyle}
                  >
                    <option value="">SELECIONE...</option>
                    {paises.map((p, index) => (
                      <option key={p.id_pais ?? p.idpais ?? index} value={p.id_pais ?? p.idpais}>
                        {p.pais} - {p.sigla}
                      </option>
                    ))}
                  </select>
                </div>

                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    type="button"
                    onClick={abrirModalPais}
                    style={{
                      padding: '8px 12px',
                      fontSize: 13,
                      borderRadius: 4,
                      border: 'none',
                      cursor: 'pointer',
                      backgroundColor: '#f59e0b',
                      color: '#ffffff',
                    }}
                  >
                    Abrir consulta de país
                  </button>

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
                    {estadoEdicao ? 'Atualizar estado' : 'Salvar estado'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {modalPaisAberto && (
        <div style={modalOverlayStyle}>
          <div style={modalBoxStyle}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <div>
                <h3 style={{ margin: 0, color: '#111827' }}>País</h3>
                <p style={{ margin: '6px 0 0 0', fontSize: 14, color: '#4b5563' }}>
                  {modoModalPais === 'consulta' ? 'Consulta de países' : paisEdicao ? 'Editar país' : 'Cadastrar país'}
                </p>
              </div>

              <button
                type="button"
                onClick={fecharModalPais}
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
                  setModoModalPais('consulta');
                  setPaisEdicao(null);
                  setMensagemModalPais('');
                  setErroModalPais('');
                }}
                style={{
                  padding: '6px 12px',
                  fontSize: 14,
                  borderRadius: 4,
                  border: modoModalPais === 'consulta' ? '1px solid #2563eb' : '1px solid #d1d5db',
                  backgroundColor: '#ffffff',
                  color: modoModalPais === 'consulta' ? '#2563eb' : '#111827',
                  cursor: 'pointer',
                }}
              >
                Consulta
              </button>

              <button
                type="button"
                onClick={() => {
                  setModoModalPais('cadastro');
                  setPaisEdicao(null);
                  setPaisNovo('');
                  setSiglaNovoPais('');
                  setDdiNovoPais('');
                  setMoedaNovoPais('');
                  setMensagemModalPais('');
                  setErroModalPais('');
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
                Cadastrar país
              </button>
            </div>

            {erroModalPais && <div style={{ color: 'red', fontSize: 14, marginBottom: 12 }}>{erroModalPais}</div>}
            {mensagemModalPais && <div style={{ color: 'green', fontSize: 14, marginBottom: 12 }}>{mensagemModalPais}</div>}

            {modoModalPais === 'consulta' && (
              <>
                <div style={{ marginBottom: 12 }}>
                  <input
                    type="text"
                    placeholder="Filtrar país..."
                    value={filtroPaisModal}
                    onChange={(e) => setFiltroPaisModal(e.target.value)}
                    style={inputStyle}
                  />
                </div>

                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
                    <thead>
                      <tr>
                        <th style={thStyle}>ID</th>
                        <th style={thStyle}>País</th>
                        <th style={thStyle}>Sigla</th>
                        <th style={thStyle}>DDI</th>
                        <th style={thStyle}>Moeda</th>
                        <th style={thStyle}>Ações</th>
                      </tr>
                    </thead>
                    <tbody>
                      {paisesFiltrados.length === 0 && (
                        <tr>
                          <td colSpan={6} style={tdEmptyStyle}>Nenhum país encontrado.</td>
                        </tr>
                      )}

                      {paisesFiltrados.map((p, index) => (
                        <tr key={p.id_pais ?? p.idpais ?? index}>
                          <td style={tdStyle}>{p.id_pais ?? p.idpais}</td>
                          <td style={tdStyle}>{p.pais}</td>
                          <td style={tdStyle}>{p.sigla || '-'}</td>
                          <td style={tdStyle}>{p.ddi || '-'}</td>
                          <td style={tdStyle}>{p.moeda || '-'}</td>
                          <td style={tdStyle}>
                            <button
                              type="button"
                              onClick={() => selecionarPais(p)}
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
                              onClick={() => editarPais(p)}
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
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}

            {modoModalPais === 'cadastro' && (
              <form onSubmit={salvarPais} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '14px 18px' }}>
                  <div style={fieldStyle}>
                    <label style={labelStyle}>País *</label>
                    <input
                      type="text"
                      value={paisNovo}
                      onChange={(e) => setPaisNovo(e.target.value.toUpperCase())}
                      maxLength={60}
                      style={inputStyle}
                    />
                  </div>

                  <div style={fieldStyle}>
                    <label style={labelStyle}>Sigla *</label>
                    <input
                      type="text"
                      value={siglaNovoPais}
                      onChange={(e) => setSiglaNovoPais(e.target.value.toUpperCase())}
                      maxLength={3}
                      style={inputStyle}
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: '14px 18px' }}>
                  <div style={fieldStyle}>
                    <label style={labelStyle}>DDI *</label>
                    <input
                      type="text"
                      value={ddiNovoPais}
                      onChange={(e) => setDdiNovoPais(e.target.value.toUpperCase())}
                      maxLength={5}
                      style={inputStyle}
                    />
                  </div>

                  <div style={fieldStyle}>
                    <label style={labelStyle}>Moeda *</label>
                    <input
                      type="text"
                      value={moedaNovoPais}
                      onChange={(e) => setMoedaNovoPais(e.target.value.toUpperCase())}
                      maxLength={40}
                      style={inputStyle}
                    />
                  </div>
                </div>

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
                    {paisEdicao ? 'Atualizar país' : 'Salvar país'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {modalCondicaoAberto && (
        <div style={modalOverlayStyle}>
          <div style={{ ...modalBoxStyle, maxWidth: 980 }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 16,
                gap: 12,
              }}
            >
              <div>
                <h3 style={{ margin: 0, color: '#111827' }}>Condição de pagamento</h3>
                <p style={{ margin: '6px 0 0 0', fontSize: 13, color: '#6b7280' }}>
                  Consulta e cadastro de condições de pagamento
                </p>
              </div>

              <button
                type="button"
                onClick={fecharModalCondicao}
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
                  setModoModalCondicao('consulta');
                  setCondicaoEdicao(null);
                  setMensagemModalCondicao('');
                  setErroModalCondicao('');
                }}
                style={{
                  padding: '6px 12px',
                  fontSize: 14,
                  borderRadius: 4,
                  border: modoModalCondicao === 'consulta' ? '1px solid #2563eb' : '1px solid #d1d5db',
                  backgroundColor: '#ffffff',
                  color: modoModalCondicao === 'consulta' ? '#2563eb' : '#111827',
                  cursor: 'pointer',
                }}
              >
                Consulta
              </button>

              <button
                type="button"
                onClick={() => {
                  setModoModalCondicao('cadastro');
                  setCondicaoEdicao(null);
                  setCondicaoNova('');
                  setParcelasNova('');
                  setJurosNova('');
                  setMultaNova('');
                  setDescontoNova('');
                  setMensagemModalCondicao('');
                  setErroModalCondicao('');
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
                Cadastrar condição
              </button>
            </div>

            {erroModalCondicao && (
              <div style={{ color: 'red', fontSize: 14, marginBottom: 12 }}>
                {erroModalCondicao}
              </div>
            )}

            {mensagemModalCondicao && (
              <div style={{ color: 'green', fontSize: 14, marginBottom: 12 }}>
                {mensagemModalCondicao}
              </div>
            )}

            {modoModalCondicao === 'consulta' && (
              <>
                <div style={{ marginBottom: 16 }}>
                  <input
                    type="text"
                    placeholder="Filtrar condição, parcelas, juros, multa ou desconto..."
                    value={filtroCondicaoModal}
                    onChange={(e) => setFiltroCondicaoModal(e.target.value)}
                    style={inputStyle}
                  />
                </div>

                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
                    <thead>
                      <tr>
                        <th style={thStyle}>ID</th>
                        <th style={thStyle}>Condição</th>
                        <th style={thStyle}>Parcelas</th>
                        <th style={thStyle}>Juros</th>
                        <th style={thStyle}>Multa</th>
                        <th style={thStyle}>Desconto</th>
                        <th style={thStyle}>Ações</th>
                      </tr>
                    </thead>
                    <tbody>
  {condicoesFiltradas.length === 0 && (
    <tr>
      <td colSpan={7} style={tdEmptyStyle}>
        Nenhuma condição encontrada.
      </td>
    </tr>
  )}

  {condicoesFiltradas.map((c, index) => (
    <tr key={c.id_condicao ?? c.idcondicao ?? index}>
      <td style={tdStyle}>{c.id_condicao ?? c.idcondicao}</td>
      <td style={tdStyle}>{c.cond_pagamento ?? c.condpagamento}</td>
      <td style={tdStyle}>{c.num_parcelas ?? c.parcelas ?? '0'}</td>
      <td style={tdStyle}>{c.taxa_juros ?? c.juros ?? '0.00'}</td>
      <td style={tdStyle}>{c.multa ?? '0.00'}</td>
      <td style={tdStyle}>{c.desconto ?? '0.00'}</td>
      <td style={tdStyle}>
                            <button
                              type="button"
                              onClick={() => selecionarCondicao(c)}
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
                              onClick={() => editarCondicao(c)}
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

            {modoModalCondicao === 'cadastro' && (
              <form onSubmit={salvarCondicao} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={fieldStyle}>
                  <label style={labelStyle}>Condição de pagamento *</label>
                  <input
                    type="text"
                    value={condicaoNova}
                    onChange={(e) => setCondicaoNova(e.target.value.toUpperCase())}
                    maxLength={60}
                    style={inputStyle}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: '14px 18px' }}>
                  <div style={fieldStyle}>
                    <label style={labelStyle}>Parcelas</label>
                    <input
                      type="number"
                      value={parcelasNova}
                      onChange={(e) => setParcelasNova(e.target.value)}
                      style={inputNormalStyle}
                    />
                  </div>

                  <div style={fieldStyle}>
                    <label style={labelStyle}>Juros</label>
                    <input
                      type="number"
                      step="0.01"
                      value={jurosNova}
                      onChange={(e) => setJurosNova(e.target.value)}
                      style={inputNormalStyle}
                    />
                  </div>

                  <div style={fieldStyle}>
                    <label style={labelStyle}>Multa</label>
                    <input
                      type="number"
                      step="0.01"
                      value={multaNova}
                      onChange={(e) => setMultaNova(e.target.value)}
                      style={inputNormalStyle}
                    />
                  </div>

                  <div style={fieldStyle}>
                    <label style={labelStyle}>Desconto</label>
                    <input
                      type="number"
                      step="0.01"
                      value={descontoNova}
                      onChange={(e) => setDescontoNova(e.target.value)}
                      style={inputNormalStyle}
                    />
                  </div>
                </div>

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
                    {condicaoEdicao ? 'Atualizar condição' : 'Salvar condição'}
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