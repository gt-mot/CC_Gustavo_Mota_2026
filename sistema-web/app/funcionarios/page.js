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
  verticalAlign: 'top',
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

const optLabel = {
  color: '#6b7280',
  fontWeight: 400,
};

const overlayStyle = {
  position: 'fixed',
  inset: 0,
  backgroundColor: 'rgba(0, 0, 0, 0.45)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: 20,
  zIndex: 9999,
};

const modalStyle = {
  backgroundColor: '#ffffff',
  width: '100%',
  maxWidth: 700,
  borderRadius: 8,
  boxShadow: '0 10px 30px rgba(0,0,0,0.20)',
  padding: 24,
  maxHeight: '90vh',
  overflowY: 'auto',
};

function somenteNumeros(valor) {
  return String(valor || '').replace(/\D/g, '');
}

function limitarNumeros(valor, tamanho) {
  return somenteNumeros(valor).slice(0, tamanho);
}

function formatarDataHora(data) {
  if (!data) return '-';

  const dataObj = new Date(data);

  if (Number.isNaN(dataObj.getTime())) return '-';

  return dataObj.toLocaleString('pt-BR');
}

function formatarDataSimples(data) {
  if (!data) return '-';

  const dataObj = new Date(data);

  if (Number.isNaN(dataObj.getTime())) return '-';

  return dataObj.toLocaleDateString('pt-BR');
}

function formatarMoeda(valor) {
  const numero = Number(valor || 0);

  return numero.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
}

export default function FuncionariosPage() {
  const usuarioPadrao = 'ADMIN';

  const [funcionarios, setFuncionarios] = useState([]);
  const [cidades, setCidades] = useState([]);
  const [cargos, setCargos] = useState([]);
  const [estados, setEstados] = useState([]);
  const [paises, setPaises] = useState([]);

  const [funcionario, setFuncionario] = useState('');
  const [apelido, setApelido] = useState('');
  const [cpf, setCpf] = useState('');
  const [rg, setRg] = useState('');
  const [dataNascimento, setDataNascimento] = useState('');
  const [email, setEmail] = useState('');
  const [telefone, setTelefone] = useState('');
  const [idCargo, setIdCargo] = useState('');
  const [salario, setSalario] = useState('');
  const [logradouro, setLogradouro] = useState('');
  const [numero, setNumero] = useState('');
  const [complemento, setComplemento] = useState('');
  const [bairro, setBairro] = useState('');
  const [cep, setCep] = useState('');
  const [idCidade, setIdCidade] = useState('');
  const [dataContratado, setDataContratado] = useState('');
  const [dataDemitido, setDataDemitido] = useState('');

  const [mensagem, setMensagem] = useState('');
  const [erro, setErro] = useState('');
  const [filtro, setFiltro] = useState('');
  const [modo, setModo] = useState('consulta');
  const [funcionarioEdicao, setFuncionarioEdicao] = useState(null);

  const [modalCidadeAberto, setModalCidadeAberto] = useState(false);
  const [modalCargoAberto, setModalCargoAberto] = useState(false);
  const [modalEstadoAberto, setModalEstadoAberto] = useState(false);
  const [modalPaisAberto, setModalPaisAberto] = useState(false);

  const [modoModalCidade, setModoModalCidade] = useState('consulta');
  const [modoModalCargo, setModoModalCargo] = useState('consulta');
  const [modoModalEstado, setModoModalEstado] = useState('consulta');
  const [modoModalPais, setModoModalPais] = useState('consulta');

  const [filtroCidadeModal, setFiltroCidadeModal] = useState('');
  const [filtroCargoModal, setFiltroCargoModal] = useState('');
  const [filtroEstadoModal, setFiltroEstadoModal] = useState('');
  const [filtroPaisModal, setFiltroPaisModal] = useState('');

  const [novaCidade, setNovaCidade] = useState('');
  const [dddCidade, setDddCidade] = useState('');
  const [idEstadoCidade, setIdEstadoCidade] = useState('');
  const [cidadeEdicao, setCidadeEdicao] = useState(null);

  const [cargoNovo, setCargoNovo] = useState('');
  const [cargoEdicao, setCargoEdicao] = useState(null);

  const [novoEstado, setNovoEstado] = useState('');
  const [ufEstado, setUfEstado] = useState('');
  const [idPaisEstado, setIdPaisEstado] = useState('');
  const [estadoEdicao, setEstadoEdicao] = useState(null);

  const [novoPais, setNovoPais] = useState('');
  const [siglaPais, setSiglaPais] = useState('');
  const [ddiPais, setDdiPais] = useState('');
  const [moedaPais, setMoedaPais] = useState('');
  const [paisEdicao, setPaisEdicao] = useState(null);

  const [mensagemModalCidade, setMensagemModalCidade] = useState('');
  const [erroModalCidade, setErroModalCidade] = useState('');
  const [mensagemModalCargo, setMensagemModalCargo] = useState('');
  const [erroModalCargo, setErroModalCargo] = useState('');
  const [mensagemModalEstado, setMensagemModalEstado] = useState('');
  const [erroModalEstado, setErroModalEstado] = useState('');
  const [mensagemModalPais, setMensagemModalPais] = useState('');
  const [erroModalPais, setErroModalPais] = useState('');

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

  async function carregarCargos() {
    try {
      const resp = await fetch('/api/cargos');
      const data = await resp.json();

      if (Array.isArray(data)) setCargos(data);
      else if (data && Array.isArray(data.data)) setCargos(data.data);
      else setCargos([]);
    } catch (e) {
      console.error('Erro ao carregar cargos:', e);
      setCargos([]);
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

  async function carregarFuncionarios(filtroLocal = '') {
    try {
      let url = '/api/funcionarios';

      if (filtroLocal) {
        const params = new URLSearchParams();
        params.append('filtro', filtroLocal);
        url += `?${params.toString()}`;
      }

      const resp = await fetch(url);
      const data = await resp.json();

      if (Array.isArray(data)) setFuncionarios(data);
      else if (data && Array.isArray(data.data)) setFuncionarios(data.data);
      else setFuncionarios([]);
    } catch (e) {
      console.error('Erro ao carregar funcionários:', e);
      setFuncionarios([]);
    }
  }

  useEffect(() => {
    carregarCidades();
    carregarCargos();
    carregarEstados();
    carregarPaises();
    carregarFuncionarios();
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

  const cargosFiltrados = useMemo(() => {
    const termo = filtroCargoModal.trim().toUpperCase();
    if (!termo) return cargos;

    return cargos.filter((c) =>
      [c.cargo]
        .filter(Boolean)
        .some((v) => String(v).toUpperCase().includes(termo))
    );
  }, [cargos, filtroCargoModal]);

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
    setFuncionario('');
    setApelido('');
    setCpf('');
    setRg('');
    setDataNascimento('');
    setEmail('');
    setTelefone('');
    setIdCargo('');
    setSalario('');
    setLogradouro('');
    setNumero('');
    setComplemento('');
    setBairro('');
    setCep('');
    setIdCidade('');
    setDataContratado('');
    setDataDemitido('');
    setErro('');
    setMensagem('');
    setFuncionarioEdicao(null);
  }

  function editarFuncionario(reg) {
    setModo('editar');
    setFuncionarioEdicao(reg);
    setMensagem('');
    setErro('');

    setFuncionario(reg.funcionario || '');
    setApelido(reg.apelido || '');
    setCpf(reg.cpf || '');
    setRg(reg.rg || '');
    setDataNascimento(
      reg.data_nascimento
        ? new Date(reg.data_nascimento).toISOString().slice(0, 10)
        : ''
    );
    setEmail(reg.email || '');
    setTelefone(reg.telefone || '');
    setIdCargo(reg.id_cargo ? String(reg.id_cargo) : '');
    setSalario(
      reg.salario !== null && reg.salario !== undefined ? String(reg.salario) : ''
    );
    setLogradouro(reg.logradouro || '');
    setNumero(reg.numero || '');
    setComplemento(reg.complemento || '');
    setBairro(reg.bairro || '');
    setCep(reg.cep || '');
    setIdCidade(reg.id_cidade ? String(reg.id_cidade) : '');
    setDataContratado(
      reg.data_contratado
        ? new Date(reg.data_contratado).toISOString().slice(0, 10)
        : ''
    );
    setDataDemitido(
      reg.data_demitido
        ? new Date(reg.data_demitido).toISOString().slice(0, 10)
        : ''
    );
  }

  function cancelarEdicao() {
    limparFormulario();
    setModo('consulta');
  }

  async function excluirFuncionario(id) {
    const confirmar = window.confirm('Deseja realmente excluir este funcionário?');

    if (!confirmar) return;

    try {
      const resp = await fetch(`/api/funcionarios?id=${id}`, {
        method: 'DELETE',
      });

      const data = await resp.json();

      if (!resp.ok) {
        alert(data.message || 'Erro ao excluir funcionário.');
        return;
      }

      await carregarFuncionarios(filtro);
      alert('Funcionário excluído com sucesso.');
    } catch (error) {
      console.error('Erro ao excluir funcionário:', error);
      alert('Erro ao excluir funcionário.');
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setMensagem('');
    setErro('');

    if (!funcionario.trim()) {
      setErro('Nome do funcionário é obrigatório.');
      return;
    }

    if (!cpf.trim()) {
      setErro('CPF é obrigatório.');
      return;
    }

    if (cpf.trim().length !== 11) {
      setErro('CPF deve conter 11 números.');
      return;
    }

    if (!email.trim()) {
      setErro('E-mail é obrigatório.');
      return;
    }

    if (!telefone.trim()) {
      setErro('Telefone é obrigatório.');
      return;
    }

    if (!idCargo) {
      setErro('Cargo é obrigatório.');
      return;
    }

    if (!salario) {
      setErro('Salário é obrigatório.');
      return;
    }

    if (!dataContratado) {
      setErro('Data de admissão é obrigatória.');
      return;
    }

    if (!idCidade) {
      setErro('Cidade é obrigatória.');
      return;
    }

    const payload = {
      funcionario: funcionario.trim().toUpperCase(),
      apelido: apelido ? apelido.trim().toUpperCase() : null,
      cpf: limitarNumeros(cpf, 11),
      rg: rg ? rg.trim().toUpperCase() : null,
      data_nascimento: dataNascimento || null,
      email: email.trim(),
      telefone: limitarNumeros(telefone, 15),
      id_cargo: idCargo ? Number(idCargo) : null,
      salario: salario ? Number(salario) : null,
      logradouro: logradouro ? logradouro.trim().toUpperCase() : null,
      numero: numero ? numero.trim().toUpperCase() : null,
      complemento: complemento ? complemento.trim().toUpperCase() : null,
      bairro: bairro ? bairro.trim().toUpperCase() : null,
      cep: cep ? limitarNumeros(cep, 8) : null,
      id_cidade: idCidade ? Number(idCidade) : null,
      data_contratado: dataContratado || null,
      data_demitido: dataDemitido || null,
      usuario: usuarioPadrao,
    };

    try {
      let resp;

      if (modo === 'editar' && funcionarioEdicao) {
        resp = await fetch('/api/funcionarios', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id_funcionario: funcionarioEdicao.id_funcionario,
            ...payload,
          }),
        });
      } else {
        resp = await fetch('/api/funcionarios', {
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

      limparFormulario();
      await carregarFuncionarios(filtro);
      setModo('consulta');
      setMensagem(
        modo === 'editar'
          ? 'Funcionário atualizado com sucesso.'
          : 'Funcionário cadastrado com sucesso.'
      );
    } catch (error) {
      console.error(error);
      setErro('Erro de conexão com o servidor.');
    }
  }

  function limparFiltro() {
    setFiltro('');
    carregarFuncionarios('');
  }

  function abrirModalCidade() {
    setModoModalCidade('consulta');
    setFiltroCidadeModal('');
    setCidadeEdicao(null);
    setNovaCidade('');
    setDddCidade('');
    setIdEstadoCidade('');
    setMensagemModalCidade('');
    setErroModalCidade('');
    setModalCidadeAberto(true);
  }

  function fecharModalCidade() {
    setModalCidadeAberto(false);
    setModoModalCidade('consulta');
    setFiltroCidadeModal('');
    setCidadeEdicao(null);
    setNovaCidade('');
    setDddCidade('');
    setIdEstadoCidade('');
    setMensagemModalCidade('');
    setErroModalCidade('');
  }

  function abrirModalCargo() {
    setModoModalCargo('consulta');
    setFiltroCargoModal('');
    setCargoEdicao(null);
    setCargoNovo('');
    setMensagemModalCargo('');
    setErroModalCargo('');
    setModalCargoAberto(true);
  }

  function fecharModalCargo() {
    setModalCargoAberto(false);
    setModoModalCargo('consulta');
    setFiltroCargoModal('');
    setCargoEdicao(null);
    setCargoNovo('');
    setMensagemModalCargo('');
    setErroModalCargo('');
  }

  function abrirModalEstado() {
    setModoModalEstado('consulta');
    setFiltroEstadoModal('');
    setEstadoEdicao(null);
    setNovoEstado('');
    setUfEstado('');
    setIdPaisEstado('');
    setMensagemModalEstado('');
    setErroModalEstado('');
    setModalEstadoAberto(true);
  }

  function fecharModalEstado() {
    setModalEstadoAberto(false);
    setModoModalEstado('consulta');
    setFiltroEstadoModal('');
    setEstadoEdicao(null);
    setNovoEstado('');
    setUfEstado('');
    setIdPaisEstado('');
    setMensagemModalEstado('');
    setErroModalEstado('');
  }

  function abrirModalPais() {
    setModoModalPais('consulta');
    setFiltroPaisModal('');
    setPaisEdicao(null);
    setNovoPais('');
    setSiglaPais('');
    setDdiPais('');
    setMoedaPais('');
    setMensagemModalPais('');
    setErroModalPais('');
    setModalPaisAberto(true);
  }

  function fecharModalPais() {
    setModalPaisAberto(false);
    setModoModalPais('consulta');
    setFiltroPaisModal('');
    setPaisEdicao(null);
    setNovoPais('');
    setSiglaPais('');
    setDdiPais('');
    setMoedaPais('');
    setMensagemModalPais('');
    setErroModalPais('');
  }

  function editarCidade(reg) {
    setModoModalCidade('cadastro');
    setCidadeEdicao(reg);
    setNovaCidade(reg.cidade || '');
    setDddCidade(reg.ddd || '');
    setIdEstadoCidade(reg.id_estado ? String(reg.id_estado) : '');
    setMensagemModalCidade('');
    setErroModalCidade('');
  }

  function editarCargo(reg) {
    setModoModalCargo('cadastro');
    setCargoEdicao(reg);
    setCargoNovo(reg.cargo || '');
    setMensagemModalCargo('');
    setErroModalCargo('');
  }

  function editarEstado(reg) {
    setModoModalEstado('cadastro');
    setEstadoEdicao(reg);
    setNovoEstado(reg.estado || '');
    setUfEstado(reg.uf || '');
    setIdPaisEstado(reg.id_pais ? String(reg.id_pais) : '');
    setMensagemModalEstado('');
    setErroModalEstado('');
  }

  function editarPais(reg) {
    setModoModalPais('cadastro');
    setPaisEdicao(reg);
    setNovoPais(reg.pais || '');
    setSiglaPais(reg.sigla || '');
    setDdiPais(reg.ddi || '');
    setMoedaPais(reg.moeda || '');
    setMensagemModalPais('');
    setErroModalPais('');
  }

  async function excluirCidade(reg) {
    if (!confirm(`Confirma excluir a cidade "${reg.cidade}"?`)) return;

    try {
      const resp = await fetch(`/api/cidades/${reg.id_cidade}`, {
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

  async function excluirCargo(reg) {
    if (!confirm(`Confirma excluir o cargo "${reg.cargo}"?`)) return;

    try {
      const resp = await fetch(`/api/cargos/${reg.id_cargo}`, {
        method: 'DELETE',
      });

      const data = await resp.json();

      if (!resp.ok) {
        alert(data.message || 'Erro ao excluir cargo.');
        return;
      }

      await carregarCargos();
    } catch (error) {
      console.error(error);
      alert('Erro de conexão ao excluir cargo.');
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
      const resp = await fetch(`/api/paises/${reg.id_pais}`, {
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

  async function salvarCidade(e) {
    e.preventDefault();
    setMensagemModalCidade('');
    setErroModalCidade('');

    if (!novaCidade.trim() || !dddCidade.trim() || !idEstadoCidade) {
      setErroModalCidade('Informe cidade, DDD e estado.');
      return;
    }

    try {
      const url =
        modoModalCidade === 'cadastro' && cidadeEdicao
          ? `/api/cidades/${cidadeEdicao.id_cidade}`
          : '/api/cidades';

      const metodo =
        modoModalCidade === 'cadastro' && cidadeEdicao ? 'PUT' : 'POST';

      const resp = await fetch(url, {
        method: metodo,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cidade: novaCidade.trim().toUpperCase(),
          ddd: dddCidade.trim().toUpperCase(),
          id_estado: Number(idEstadoCidade),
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
      setNovaCidade('');
      setDddCidade('');
      setIdEstadoCidade('');
      setModoModalCidade('consulta');
    } catch (error) {
      console.error(error);
      setErroModalCidade('Erro de conexão ao salvar cidade.');
    }
  }

  async function salvarCargo(e) {
    e.preventDefault();
    setMensagemModalCargo('');
    setErroModalCargo('');

    if (!cargoNovo.trim()) {
      setErroModalCargo('Informe o cargo.');
      return;
    }

    try {
      const url =
        modoModalCargo === 'cadastro' && cargoEdicao
          ? `/api/cargos/${cargoEdicao.id_cargo}`
          : '/api/cargos';

      const metodo =
        modoModalCargo === 'cadastro' && cargoEdicao ? 'PUT' : 'POST';

      const resp = await fetch(url, {
        method: metodo,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cargo: cargoNovo.trim().toUpperCase(),
          usuario: usuarioPadrao,
        }),
      });

      const data = await resp.json();

      if (!resp.ok) {
        setErroModalCargo(data.message || 'Erro ao salvar cargo.');
        return;
      }

      await carregarCargos();

      setMensagemModalCargo(
        cargoEdicao ? 'Cargo atualizado com sucesso.' : 'Cargo cadastrado com sucesso.'
      );

      setCargoEdicao(null);
      setCargoNovo('');
      setModoModalCargo('consulta');
    } catch (error) {
      console.error(error);
      setErroModalCargo('Erro de conexão ao salvar cargo.');
    }
  }

  async function salvarEstado(e) {
    e.preventDefault();
    setMensagemModalEstado('');
    setErroModalEstado('');

    if (!novoEstado.trim() || !ufEstado.trim() || !idPaisEstado) {
      setErroModalEstado('Informe estado, UF e país.');
      return;
    }

    try {
      const url =
        modoModalEstado === 'cadastro' && estadoEdicao
          ? `/api/estados/${estadoEdicao.id_estado}`
          : '/api/estados';

      const metodo =
        modoModalEstado === 'cadastro' && estadoEdicao ? 'PUT' : 'POST';

      const resp = await fetch(url, {
        method: metodo,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          estado: novoEstado.trim().toUpperCase(),
          uf: ufEstado.trim().toUpperCase(),
          id_pais: Number(idPaisEstado),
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
      setNovoEstado('');
      setUfEstado('');
      setIdPaisEstado('');
      setModoModalEstado('consulta');
    } catch (error) {
      console.error(error);
      setErroModalEstado('Erro de conexão ao salvar estado.');
    }
  }

  async function salvarPais(e) {
    e.preventDefault();
    setMensagemModalPais('');
    setErroModalPais('');

    if (!novoPais.trim() || !siglaPais.trim() || !ddiPais.trim() || !moedaPais.trim()) {
      setErroModalPais('Informe país, sigla, DDI e moeda.');
      return;
    }

    try {
      const url =
        modoModalPais === 'cadastro' && paisEdicao
          ? `/api/paises/${paisEdicao.id_pais}`
          : '/api/paises';

      const metodo =
        modoModalPais === 'cadastro' && paisEdicao ? 'PUT' : 'POST';

      const resp = await fetch(url, {
        method: metodo,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pais: novoPais.trim().toUpperCase(),
          sigla: siglaPais.trim().toUpperCase(),
          ddi: ddiPais.trim().toUpperCase(),
          moeda: moedaPais.trim().toUpperCase(),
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
      setNovoPais('');
      setSiglaPais('');
      setDdiPais('');
      setMoedaPais('');
      setModoModalPais('consulta');
    } catch (error) {
      console.error(error);
      setErroModalPais('Erro de conexão ao salvar país.');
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
          maxWidth: 1600,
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
            <h2 style={{ margin: 0, fontSize: 22, color: '#111827' }}>
              Funcionários
            </h2>

            {modo === 'consulta' && (
              <p
                style={{
                  marginTop: 8,
                  marginBottom: 0,
                  fontSize: 14,
                  color: '#111827',
                }}
              >
                Funcionários cadastrados
              </p>
            )}

            {(modo === 'cadastro' || modo === 'editar') && (
              <p
                style={{
                  marginTop: 8,
                  marginBottom: 0,
                  fontSize: 14,
                  color: '#111827',
                }}
              >
                {modo === 'editar'
                  ? 'Editar funcionário'
                  : 'Cadastrar novo funcionário'}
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
                border:
                  modo === 'consulta'
                    ? '1px solid #2563eb'
                    : '1px solid #d1d5db',
                backgroundColor: '#ffffff',
                color: modo === 'consulta' ? '#2563eb' : '#111827',
                cursor: 'pointer',
              }}
            >
              Consulta
            </button>

            <button
              type="button"
              onClick={() => {
                limparFormulario();
                setModo('cadastro');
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
              Cadastrar funcionário
            </button>
          </div>
        </div>

        <hr
          style={{
            border: 0,
            borderTop: '1px solid #e5e7eb',
            margin: '8px 0 16px 0',
          }}
        />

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
            {mensagem && (
              <div style={{ color: 'green', fontSize: 14 }}>{mensagem}</div>
            )}

            <p style={{ marginTop: 0, marginBottom: 4, fontSize: 13, color: '#6b7280' }}>
              Campos marcados com * são obrigatórios.
            </p>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '2fr 1fr 1fr',
                gap: '14px 18px',
              }}
            >
              <div style={fieldStyle}>
                <label htmlFor="funcionario" style={labelStyle}>
                  Funcionário *
                </label>
                <input
                  type="text"
                  id="funcionario"
                  value={funcionario}
                  onChange={(e) => setFuncionario(e.target.value.toUpperCase())}
                  required
                  maxLength={50}
                  style={inputStyle}
                />
              </div>

              <div style={fieldStyle}>
                <label htmlFor="apelido" style={labelStyle}>
                  Apelido <span style={optLabel}>(opcional)</span>
                </label>
                <input
                  type="text"
                  id="apelido"
                  value={apelido}
                  onChange={(e) => setApelido(e.target.value.toUpperCase())}
                  maxLength={50}
                  style={inputStyle}
                />
              </div>

              <div style={fieldStyle}>
                <label htmlFor="idCargo" style={labelStyle}>
                  Cargo *
                </label>
                <select
                  id="idCargo"
                  value={idCargo}
                  onChange={(e) => setIdCargo(e.target.value)}
                  required
                  style={inputNormalStyle}
                >
                  <option value="">Selecione...</option>
                  {cargos.map((c) => (
                    <option key={c.id_cargo} value={c.id_cargo}>
                      {c.cargo}
                    </option>
                  ))}
                </select>

                <div style={{ display: 'flex', justifyContent: 'flex-start', marginTop: 6 }}>
                  <button
                    type="button"
                    onClick={abrirModalCargo}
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
                    Consultar / cadastrar cargo
                  </button>
                </div>
              </div>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr 1.4fr 1fr',
                gap: '14px 18px',
              }}
            >
              <div style={fieldStyle}>
                <label htmlFor="cpf" style={labelStyle}>
                  CPF *
                </label>
                <input
                  type="text"
                  id="cpf"
                  value={cpf}
                  onChange={(e) => setCpf(limitarNumeros(e.target.value, 11))}
                  required
                  maxLength={11}
                  inputMode="numeric"
                  style={inputStyle}
                />
              </div>

              <div style={fieldStyle}>
                <label htmlFor="rg" style={labelStyle}>
                  RG <span style={optLabel}>(opcional)</span>
                </label>
                <input
                  type="text"
                  id="rg"
                  value={rg}
                  onChange={(e) => setRg(e.target.value.toUpperCase())}
                  maxLength={20}
                  style={inputStyle}
                />
              </div>

              <div style={fieldStyle}>
                <label htmlFor="email" style={labelStyle}>
                  E-mail *
                </label>
                <input
                  type="email"
                  id="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  maxLength={50}
                  style={inputNormalStyle}
                />
              </div>

              <div style={fieldStyle}>
                <label htmlFor="telefone" style={labelStyle}>
                  Telefone *
                </label>
                <input
                  type="text"
                  id="telefone"
                  value={telefone}
                  onChange={(e) => setTelefone(limitarNumeros(e.target.value, 15))}
                  required
                  maxLength={15}
                  inputMode="numeric"
                  style={inputStyle}
                />
              </div>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr 1fr 1fr',
                gap: '14px 18px',
              }}
            >
              <div style={fieldStyle}>
                <label htmlFor="dataNascimento" style={labelStyle}>
                  Data de nascimento <span style={optLabel}>(opcional)</span>
                </label>
                <input
                  type="date"
                  id="dataNascimento"
                  value={dataNascimento}
                  onChange={(e) => setDataNascimento(e.target.value)}
                  style={inputNormalStyle}
                />
              </div>

              <div style={fieldStyle}>
                <label htmlFor="dataContratado" style={labelStyle}>
                  Data de admissão *
                </label>
                <input
                  type="date"
                  id="dataContratado"
                  value={dataContratado}
                  onChange={(e) => setDataContratado(e.target.value)}
                  required
                  style={inputNormalStyle}
                />
              </div>

              <div style={fieldStyle}>
                <label htmlFor="dataDemitido" style={labelStyle}>
                  Data de demissão <span style={optLabel}>(opcional)</span>
                </label>
                <input
                  type="date"
                  id="dataDemitido"
                  value={dataDemitido}
                  onChange={(e) => setDataDemitido(e.target.value)}
                  style={inputNormalStyle}
                />
              </div>

              <div style={fieldStyle}>
                <label htmlFor="salario" style={labelStyle}>
                  Salário *
                </label>
                <input
                  type="number"
                  step="0.01"
                  id="salario"
                  value={salario}
                  onChange={(e) => setSalario(e.target.value)}
                  required
                  style={inputNormalStyle}
                />
              </div>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '2fr 0.8fr 1fr 1fr',
                gap: '14px 18px',
              }}
            >
              <div style={fieldStyle}>
                <label htmlFor="logradouro" style={labelStyle}>
                  Logradouro <span style={optLabel}>(opcional)</span>
                </label>
                <input
                  type="text"
                  id="logradouro"
                  value={logradouro}
                  onChange={(e) => setLogradouro(e.target.value.toUpperCase())}
                  maxLength={50}
                  style={inputStyle}
                />
              </div>

              <div style={fieldStyle}>
                <label htmlFor="numero" style={labelStyle}>
                  Número <span style={optLabel}>(opcional)</span>
                </label>
                <input
                  type="text"
                  id="numero"
                  value={numero}
                  onChange={(e) => setNumero(e.target.value.toUpperCase())}
                  maxLength={10}
                  style={inputStyle}
                />
              </div>

              <div style={fieldStyle}>
                <label htmlFor="bairro" style={labelStyle}>
                  Bairro <span style={optLabel}>(opcional)</span>
                </label>
                <input
                  type="text"
                  id="bairro"
                  value={bairro}
                  onChange={(e) => setBairro(e.target.value.toUpperCase())}
                  maxLength={50}
                  style={inputStyle}
                />
              </div>

              <div style={fieldStyle}>
                <label htmlFor="cep" style={labelStyle}>
                  CEP <span style={optLabel}>(opcional)</span>
                </label>
                <input
                  type="text"
                  id="cep"
                  value={cep}
                  onChange={(e) => setCep(limitarNumeros(e.target.value, 8))}
                  maxLength={8}
                  inputMode="numeric"
                  style={inputStyle}
                />
              </div>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1.5fr 1fr',
                gap: '14px 18px',
              }}
            >
              <div style={fieldStyle}>
                <label htmlFor="complemento" style={labelStyle}>
                  Complemento <span style={optLabel}>(opcional)</span>
                </label>
                <input
                  type="text"
                  id="complemento"
                  value={complemento}
                  onChange={(e) => setComplemento(e.target.value.toUpperCase())}
                  maxLength={50}
                  style={inputStyle}
                />
              </div>

              <div style={fieldStyle}>
                <label htmlFor="idCidade" style={labelStyle}>
                  Cidade *
                </label>
                <select
                  id="idCidade"
                  value={idCidade}
                  onChange={(e) => setIdCidade(e.target.value)}
                  required
                  style={inputNormalStyle}
                >
                  <option value="">Selecione...</option>
                  {cidades.map((cidade) => (
                    <option key={cidade.id_cidade} value={cidade.id_cidade}>
                      {cidade.cidade}
                      {cidade.estado ? ` - ${cidade.estado}` : ''}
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
              Funcionários cadastrados
            </h3>

            <div style={{ marginBottom: 16, display: 'flex', gap: 8, alignItems: 'center' }}>
              <input
                type="text"
                placeholder="Digite nome, e-mail, CPF ou cargo..."
                value={filtro}
                onChange={(e) => {
                  const valor = e.target.value;
                  setFiltro(valor);
                  carregarFuncionarios(valor);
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
                    <th style={thStyle}>Funcionário</th>
                    <th style={thStyle}>Cargo</th>
                    <th style={thStyle}>CPF</th>
                    <th style={thStyle}>Telefone</th>
                    <th style={thStyle}>E-mail</th>
                    <th style={thStyle}>Cidade</th>
                    <th style={thStyle}>Salário</th>
                    <th style={thStyle}>Data admissão</th>
                    <th style={thStyle}>Data inclusão</th>
                    <th style={thStyle}>Última alteração</th>
                    <th style={thStyle}>Usuário</th>
                    <th style={thStyle}>Ações</th>
                  </tr>
                </thead>

                <tbody>
                  {funcionarios.length === 0 && (
                    <tr>
                      <td colSpan={13} style={tdEmptyStyle}>
                        Nenhum funcionário cadastrado.
                      </td>
                    </tr>
                  )}

                  {funcionarios.map((f, index) => (
                    <tr key={f.id_funcionario ?? index}>
                      <td style={tdStyle}>{f.id_funcionario}</td>
                      <td style={tdStyle}>{f.funcionario || '-'}</td>
                      <td style={tdStyle}>{f.cargo || '-'}</td>
                      <td style={tdStyle}>{f.cpf || '-'}</td>
                      <td style={tdStyle}>{f.telefone || '-'}</td>
                      <td style={tdStyle}>{f.email || '-'}</td>
                      <td style={tdStyle}>
                        {f.cidade
                          ? `${f.cidade}${f.estado ? ` - ${f.estado}` : ''}${f.uf ? ` (${f.uf})` : ''}`
                          : '-'}
                      </td>
                      <td style={tdStyle}>{formatarMoeda(f.salario)}</td>
                      <td style={tdStyle}>{formatarDataSimples(f.data_contratado)}</td>
                      <td style={tdStyle}>{formatarDataHora(f.data_inclusao)}</td>
                      <td style={tdStyle}>{formatarDataHora(f.data_alteracao)}</td>
                      <td style={tdStyle}>{f.usuario || '-'}</td>
                      <td style={tdStyle}>
                        <button
                          type="button"
                          onClick={() => editarFuncionario(f)}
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
                          onClick={() => excluirFuncionario(f.id_funcionario)}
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
        <div style={overlayStyle}>
          <div style={{ ...modalStyle, maxWidth: 900 }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 16,
              }}
            >
              <div>
                <h3 style={{ margin: 0, color: '#111827' }}>Cidade</h3>
                <p style={{ margin: '6px 0 0 0', fontSize: 14, color: '#4b5563' }}>
                  {modoModalCidade === 'consulta'
                    ? 'Consulta de cidades'
                    : cidadeEdicao
                    ? 'Editar cidade'
                    : 'Cadastrar cidade'}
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
                  border:
                    modoModalCidade === 'consulta'
                      ? '1px solid #2563eb'
                      : '1px solid #d1d5db',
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
                  setNovaCidade('');
                  setDddCidade('');
                  setIdEstadoCidade('');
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

            {erroModalCidade && (
              <div style={{ color: 'red', fontSize: 14, marginBottom: 12 }}>
                {erroModalCidade}
              </div>
            )}

            {mensagemModalCidade && (
              <div style={{ color: 'green', fontSize: 14, marginBottom: 12 }}>
                {mensagemModalCidade}
              </div>
            )}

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
                          <td colSpan={5} style={tdEmptyStyle}>
                            Nenhuma cidade encontrada.
                          </td>
                        </tr>
                      )}

                      {cidadesFiltradas.map((c) => (
                        <tr key={c.id_cidade}>
                          <td style={tdStyle}>{c.id_cidade}</td>
                          <td style={tdStyle}>{c.cidade}</td>
                          <td style={tdStyle}>{c.ddd || '-'}</td>
                          <td style={tdStyle}>
                            {c.estado ? `${c.estado}${c.uf ? ` - ${c.uf}` : ''}` : '-'}
                          </td>
                          <td style={tdStyle}>
                            <button
                              type="button"
                              onClick={() => {
                                setIdCidade(String(c.id_cidade));
                                fecharModalCidade();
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
                      value={novaCidade}
                      onChange={(e) => setNovaCidade(e.target.value.toUpperCase())}
                      maxLength={60}
                      style={inputStyle}
                    />
                  </div>

                  <div style={fieldStyle}>
                    <label style={labelStyle}>DDD *</label>
                    <input
                      type="text"
                      value={dddCidade}
                      onChange={(e) => setDddCidade(e.target.value.toUpperCase())}
                      maxLength={5}
                      style={inputStyle}
                    />
                  </div>
                </div>

                <div style={fieldStyle}>
                  <label style={labelStyle}>Estado *</label>
                  <select
                    value={idEstadoCidade}
                    onChange={(e) => setIdEstadoCidade(e.target.value)}
                    style={inputNormalStyle}
                  >
                    <option value="">SELECIONE...</option>
                    {estados.map((e) => (
                      <option key={e.id_estado} value={e.id_estado}>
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

      {modalCargoAberto && (
        <div style={overlayStyle}>
          <div style={{ ...modalStyle, maxWidth: 900 }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 16,
              }}
            >
              <div>
                <h3 style={{ margin: 0, color: '#111827' }}>Cargo</h3>
                <p style={{ margin: '6px 0 0 0', fontSize: 14, color: '#4b5563' }}>
                  {modoModalCargo === 'consulta'
                    ? 'Consulta de cargos'
                    : cargoEdicao
                    ? 'Editar cargo'
                    : 'Cadastrar cargo'}
                </p>
              </div>

              <button
                type="button"
                onClick={fecharModalCargo}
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
                  setModoModalCargo('consulta');
                  setCargoEdicao(null);
                  setMensagemModalCargo('');
                  setErroModalCargo('');
                }}
                style={{
                  padding: '6px 12px',
                  fontSize: 14,
                  borderRadius: 4,
                  border:
                    modoModalCargo === 'consulta'
                      ? '1px solid #2563eb'
                      : '1px solid #d1d5db',
                  backgroundColor: '#ffffff',
                  color: modoModalCargo === 'consulta' ? '#2563eb' : '#111827',
                  cursor: 'pointer',
                }}
              >
                Consulta
              </button>

              <button
                type="button"
                onClick={() => {
                  setModoModalCargo('cadastro');
                  setCargoEdicao(null);
                  setCargoNovo('');
                  setMensagemModalCargo('');
                  setErroModalCargo('');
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
                Cadastrar cargo
              </button>
            </div>

            {erroModalCargo && (
              <div style={{ color: 'red', fontSize: 14, marginBottom: 12 }}>
                {erroModalCargo}
              </div>
            )}

            {mensagemModalCargo && (
              <div style={{ color: 'green', fontSize: 14, marginBottom: 12 }}>
                {mensagemModalCargo}
              </div>
            )}

            {modoModalCargo === 'consulta' && (
              <>
                <div style={{ marginBottom: 12 }}>
                  <input
                    type="text"
                    placeholder="Filtrar cargo..."
                    value={filtroCargoModal}
                    onChange={(e) => setFiltroCargoModal(e.target.value)}
                    style={inputStyle}
                  />
                </div>

                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
                    <thead>
                      <tr>
                        <th style={thStyle}>ID</th>
                        <th style={thStyle}>Cargo</th>
                        <th style={thStyle}>Ações</th>
                      </tr>
                    </thead>

                    <tbody>
                      {cargosFiltrados.length === 0 && (
                        <tr>
                          <td colSpan={3} style={tdEmptyStyle}>
                            Nenhum cargo encontrado.
                          </td>
                        </tr>
                      )}

                      {cargosFiltrados.map((c) => (
                        <tr key={c.id_cargo}>
                          <td style={tdStyle}>{c.id_cargo}</td>
                          <td style={tdStyle}>{c.cargo}</td>
                          <td style={tdStyle}>
                            <button
                              type="button"
                              onClick={() => {
                                setIdCargo(String(c.id_cargo));
                                fecharModalCargo();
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
                              onClick={() => editarCargo(c)}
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

            {modoModalCargo === 'cadastro' && (
              <form onSubmit={salvarCargo} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={fieldStyle}>
                  <label style={labelStyle}>Cargo *</label>
                  <input
                    type="text"
                    value={cargoNovo}
                    onChange={(e) => setCargoNovo(e.target.value.toUpperCase())}
                    maxLength={60}
                    style={inputStyle}
                  />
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
                    {cargoEdicao ? 'Atualizar cargo' : 'Salvar cargo'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {modalEstadoAberto && (
        <div style={overlayStyle}>
          <div style={{ ...modalStyle, maxWidth: 900 }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 16,
              }}
            >
              <div>
                <h3 style={{ margin: 0, color: '#111827' }}>Estado</h3>
                <p style={{ margin: '6px 0 0 0', fontSize: 14, color: '#4b5563' }}>
                  {modoModalEstado === 'consulta'
                    ? 'Consulta de estados'
                    : estadoEdicao
                    ? 'Editar estado'
                    : 'Cadastrar estado'}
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
                  border:
                    modoModalEstado === 'consulta'
                      ? '1px solid #2563eb'
                      : '1px solid #d1d5db',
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
                  setNovoEstado('');
                  setUfEstado('');
                  setIdPaisEstado('');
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

            {erroModalEstado && (
              <div style={{ color: 'red', fontSize: 14, marginBottom: 12 }}>
                {erroModalEstado}
              </div>
            )}

            {mensagemModalEstado && (
              <div style={{ color: 'green', fontSize: 14, marginBottom: 12 }}>
                {mensagemModalEstado}
              </div>
            )}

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
                          <td colSpan={5} style={tdEmptyStyle}>
                            Nenhum estado encontrado.
                          </td>
                        </tr>
                      )}

                      {estadosFiltrados.map((e) => (
                        <tr key={e.id_estado}>
                          <td style={tdStyle}>{e.id_estado}</td>
                          <td style={tdStyle}>{e.estado}</td>
                          <td style={tdStyle}>{e.uf || '-'}</td>
                          <td style={tdStyle}>
                            {e.pais ? `${e.pais}${e.sigla ? ` - ${e.sigla}` : ''}` : '-'}
                          </td>
                          <td style={tdStyle}>
                            <button
                              type="button"
                              onClick={() => {
                                setIdEstadoCidade(String(e.id_estado));
                                setModalEstadoAberto(false);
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
                      value={novoEstado}
                      onChange={(e) => setNovoEstado(e.target.value.toUpperCase())}
                      maxLength={50}
                      style={inputStyle}
                    />
                  </div>

                  <div style={fieldStyle}>
                    <label style={labelStyle}>UF *</label>
                    <input
                      type="text"
                      value={ufEstado}
                      onChange={(e) => setUfEstado(e.target.value.toUpperCase())}
                      maxLength={2}
                      style={inputStyle}
                    />
                  </div>
                </div>

                <div style={fieldStyle}>
                  <label style={labelStyle}>País *</label>
                  <select
                    value={idPaisEstado}
                    onChange={(e) => setIdPaisEstado(e.target.value)}
                    style={inputNormalStyle}
                  >
                    <option value="">SELECIONE...</option>
                    {paises.map((pais) => (
                      <option key={pais.id_pais} value={pais.id_pais}>
                        {pais.pais} - {pais.sigla}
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
        <div style={overlayStyle}>
          <div style={{ ...modalStyle, maxWidth: 900 }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 16,
              }}
            >
              <div>
                <h3 style={{ margin: 0, color: '#111827' }}>País</h3>
                <p style={{ margin: '6px 0 0 0', fontSize: 14, color: '#4b5563' }}>
                  {modoModalPais === 'consulta'
                    ? 'Consulta de países'
                    : paisEdicao
                    ? 'Editar país'
                    : 'Cadastrar país'}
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
                  border:
                    modoModalPais === 'consulta'
                      ? '1px solid #2563eb'
                      : '1px solid #d1d5db',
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
                  setNovoPais('');
                  setSiglaPais('');
                  setDdiPais('');
                  setMoedaPais('');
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

            {erroModalPais && (
              <div style={{ color: 'red', fontSize: 14, marginBottom: 12 }}>
                {erroModalPais}
              </div>
            )}

            {mensagemModalPais && (
              <div style={{ color: 'green', fontSize: 14, marginBottom: 12 }}>
                {mensagemModalPais}
              </div>
            )}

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
                          <td colSpan={6} style={tdEmptyStyle}>
                            Nenhum país encontrado.
                          </td>
                        </tr>
                      )}

                      {paisesFiltrados.map((p) => (
                        <tr key={p.id_pais}>
                          <td style={tdStyle}>{p.id_pais}</td>
                          <td style={tdStyle}>{p.pais}</td>
                          <td style={tdStyle}>{p.sigla || '-'}</td>
                          <td style={tdStyle}>{p.ddi || '-'}</td>
                          <td style={tdStyle}>{p.moeda || '-'}</td>
                          <td style={tdStyle}>
                            <button
                              type="button"
                              onClick={() => {
                                setIdPaisEstado(String(p.id_pais));
                                setModalPaisAberto(false);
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
                      value={novoPais}
                      onChange={(e) => setNovoPais(e.target.value.toUpperCase())}
                      maxLength={60}
                      style={inputStyle}
                    />
                  </div>

                  <div style={fieldStyle}>
                    <label style={labelStyle}>Sigla *</label>
                    <input
                      type="text"
                      value={siglaPais}
                      onChange={(e) => setSiglaPais(e.target.value.toUpperCase())}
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
                      value={ddiPais}
                      onChange={(e) => setDdiPais(e.target.value.toUpperCase())}
                      maxLength={5}
                      style={inputStyle}
                    />
                  </div>

                  <div style={fieldStyle}>
                    <label style={labelStyle}>Moeda *</label>
                    <input
                      type="text"
                      value={moedaPais}
                      onChange={(e) => setMoedaPais(e.target.value.toUpperCase())}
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
    </div>
  );
}