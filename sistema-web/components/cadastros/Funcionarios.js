'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { buscarCep, AVISO_CONSULTANDO } from '@/lib/cep';
import { erroCpfCnpj, erroIdadeMinima, erroSiglaDdi, erroTelefone, hojeISO } from '@/lib/validacoes';
import Botao from '@/components/ui/Botao';
import Campo, { larguraCh } from '@/components/ui/Campo';
import CampoMoeda, { numeroMoeda } from '@/components/ui/CampoMoeda';
import PainelCadastro from '@/components/ui/PainelCadastro';
import Tabela from '@/components/ui/Tabela';
import { formatarDocumento, formatarTelefone } from '@/lib/formatos';

const selectStyle = {
  padding: '6px 8px', fontSize: 14, border: '1px solid #9ca3af', borderRadius: 4,
  color: '#000000', backgroundColor: '#ffffff', width: '100%', boxSizing: 'border-box',
};
const fieldStyle = { display: 'flex', flexDirection: 'column', minWidth: 0, gap: 4 };
const labelStyle = { fontSize: 13, color: '#111111', fontWeight: 500 };
const acoesStyle = { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 8 };
const formularioStyle = { display: 'flex', flexDirection: 'column', gap: 14 };
const erroStyle = { color: '#dc2626', fontSize: 14, margin: '0 0 12px' };
const mensagemStyle = { color: '#15803d', fontSize: 14, margin: '0 0 12px' };

function Seletor({
  id, rotulo, value, onChange, dados, obterId, obterTexto, required = false, acao, maxCh,
}) {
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

function ConsultaModal({ id, filtro, onFiltroChange, placeholder, titulo, colunas, dados, chaveLinha, mensagemVazia, renderizarAcoes }) {
  return (
    <>
      <div style={{ marginBottom: 12 }}>
        <Campo id={id} aria-label={placeholder} placeholder={placeholder}
          value={filtro} onChange={(e) => onFiltroChange(e.target.value)} />
      </div>
      <Tabela titulo={titulo} colunas={colunas} dados={dados} chaveLinha={chaveLinha}
        mensagemVazia={mensagemVazia} renderizarAcoes={renderizarAcoes} />
    </>
  );
}

function ModalCadastro({
  id, titulo, descricao, modo, rotuloNovo, onFechar, onConsulta, onNovo,
  erro, mensagem, consulta, children, nivel = 2000,
}) {
  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: nivel, padding: 20,
      backgroundColor: 'rgba(0,0,0,0.45)', display: 'flex',
      alignItems: 'center', justifyContent: 'center',
    }}>
      <div role="dialog" aria-modal="true" aria-labelledby={`titulo-${id}`} aria-describedby={`descricao-${id}`} style={{
        width: modo === 'cadastro' ? 'auto' : '100%', minWidth: 'min(100%, 420px)',
        maxWidth: 900, maxHeight: '90vh', overflowY: 'auto',
        backgroundColor: '#ffffff', color: '#111827', fontFamily: 'Arial, sans-serif',
        borderRadius: 8, padding: 24, boxShadow: '0 10px 30px rgba(0,0,0,0.20)',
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

function coluna(id, titulo, renderizar = (registro) => registro[id]) {
  return { id, titulo, renderizar };
}

const chaveFuncionario = (registro) => registro.id_funcionario;
const chaveCidade = (registro) => registro.id_cidade;
const chaveCargo = (registro) => registro.id_cargo;
const chaveEstado = (registro) => registro.id_estado;
const chavePais = (registro) => registro.id_pais;

const colunasFuncionarios = [
  coluna('id_funcionario', 'ID'),
  coluna('funcionario', 'Funcionário', (r) => r.funcionario || '-'),
  coluna('cargo', 'Cargo', (r) => r.cargo || '-'),
  coluna('cpf', 'CPF', (r) => formatarDocumento(r.cpf)),
  coluna('telefone', 'Telefone', (r) => formatarTelefone(r.telefone)),
  coluna('email', 'E-mail', (r) => r.email || '-'),
  coluna('cidade', 'Cidade', (r) => r.cidade ? `${r.cidade}${r.estado ? ` - ${r.estado}` : ''}${r.uf ? ` (${r.uf})` : ''}` : '-'),
  coluna('salario', 'Salário', (r) => formatarMoeda(r.salario)),
  coluna('data_contratado', 'Data admissão', (r) => formatarDataSimples(r.data_contratado)),
  coluna('data_inclusao', 'Data inclusão', (r) => formatarDataHora(r.data_inclusao)),
  coluna('data_alteracao', 'Última alteração', (r) => formatarDataHora(r.data_alteracao)),
  coluna('usuario', 'Usuário', (r) => r.usuario || '-'),
];
const colunasCidades = [
  coluna('id_cidade', 'ID'),
  coluna('cidade', 'Cidade'),
  coluna('ddd', 'DDD', (r) => r.ddd || '-'),
  coluna('estado', 'Estado', (r) => r.estado ? `${r.estado}${r.uf ? ` - ${r.uf}` : ''}` : '-'),
];
const colunasCargos = [coluna('id_cargo', 'ID'), coluna('cargo', 'Cargo')];
const colunasEstados = [
  coluna('id_estado', 'ID'),
  coluna('estado', 'Estado'),
  coluna('uf', 'UF', (r) => r.uf || '-'),
  coluna('pais', 'País', (r) => r.pais ? `${r.pais}${r.sigla ? ` - ${r.sigla}` : ''}` : '-'),
];
const colunasPaises = [
  coluna('id_pais', 'ID'),
  coluna('pais', 'País'),
  coluna('sigla', 'Sigla', (r) => r.sigla || '-'),
  coluna('ddi', 'DDI', (r) => r.ddi || '-'),
  coluna('moeda', 'Moeda', (r) => r.moeda || '-'),
];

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

export default function Funcionarios({ embutido = false, onSalvo, onCancelar } = {}) {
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
  const [avisoCep, setAvisoCep] = useState('');
  const [sugestaoCidade, setSugestaoCidade] = useState(null);
  const consultaCep = useRef(0);
  const [idCidade, setIdCidade] = useState('');
  const [dataContratado, setDataContratado] = useState('');
  const [dataDemitido, setDataDemitido] = useState('');

  const [mensagem, setMensagem] = useState('');
  const [erro, setErro] = useState('');
  const [filtro, setFiltro] = useState('');
  const [modo, setModo] = useState(embutido ? 'cadastro' : 'consulta');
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
    setAvisoCep('');
    setSugestaoCidade(null);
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
    setAvisoCep('');
    setSugestaoCidade(null);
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

    // a mensagem da última gravação não vale mais
    setMensagem('');
    setErro('');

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

    if (erroTelefone(telefone)) {
      setErro(erroTelefone(telefone));
      return;
    }

    if (erroIdadeMinima(dataNascimento, 14)) {
      setErro(erroIdadeMinima(dataNascimento, 14));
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
      salario: numeroMoeda(salario, null),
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

      if (embutido && onSalvo) {
        limparFormulario();
        onSalvo(data.id);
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
    setCidadeEdicao(null);
    setNovaCidade('');
    setDddCidade('');
    setIdEstadoCidade('');
    setMensagemModalCidade('');
    setErroModalCidade('');
    // Cidade do CEP não cadastrada: já abre o cadastro preenchido
    if (sugestaoCidade) {
      setModoModalCidade('cadastro');
      setNovaCidade(sugestaoCidade.cidade);
      setDddCidade(sugestaoCidade.ddd);
      setIdEstadoCidade(sugestaoCidade.id_estado);
    }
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

    if (erroSiglaDdi(siglaPais, ddiPais)) {
      setErroModalPais(erroSiglaDdi(siglaPais, ddiPais));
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

  const acoesCabecalho = (
    <>
      <Botao type="button" variante={modo === 'consulta' ? 'primario' : 'secundario'} onClick={() => {
        setModo('consulta'); setMensagem(''); setErro('');
      }}>Consulta</Botao>
      <Botao type="button" onClick={() => {
        limparFormulario(); setModo('cadastro');
      }}>Cadastrar funcionário</Botao>
    </>
  );

  return (
    <>
      <PainelCadastro titulo="Funcionários" acoes={acoesCabecalho} embutido={embutido}>
        {modo === 'consulta' && erro && <p role="alert" style={erroStyle}>{erro}</p>}
        {modo === 'consulta' && mensagem && <p role="status" style={mensagemStyle}>{mensagem}</p>}
        {(modo === 'cadastro' || modo === 'editar') && (
          <form onSubmit={handleSubmit} style={{
            ...formularioStyle, padding: 16, borderRadius: 8,
            border: '1px solid #e5e7eb', backgroundColor: '#f9fafb', marginBottom: 24,
          }}>
            <h3 style={{ margin: 0, fontSize: 18, color: '#111827' }}>
              {modo === 'editar' ? 'Editar funcionário' : 'Cadastrar novo funcionário'}
            </h3>
            {erro && <p role="alert" style={erroStyle}>{erro}</p>}
            {mensagem && <p role="status" style={mensagemStyle}>{mensagem}</p>}
            <p style={{ margin: 0, fontSize: 13, color: '#6b7280' }}>Campos marcados com * são obrigatórios.</p>

            <div className="linha-campos">
              <Campo rotulo="Funcionário *" id="funcionario" maxLength={50} maxCh={50} required maiusculas
                value={funcionario} onChange={(e) => setFuncionario(e.target.value.toUpperCase())} />
              <Campo rotulo="Apelido (opcional)" id="apelido" maxLength={50} maxCh={50} maiusculas
                value={apelido} onChange={(e) => setApelido(e.target.value.toUpperCase())} />
              <Seletor id="idCargo" rotulo="Cargo *" required maxCh={30} value={idCargo} onChange={setIdCargo}
                dados={cargos} obterId={chaveCargo} obterTexto={(r) => r.cargo}
                acao={<Botao type="button" tamanho="pequeno" onClick={abrirModalCargo}>Consultar / cadastrar cargo</Botao>} />
            </div>

            <div className="linha-campos">
              <Campo rotulo="CPF *" id="cpf" inputMode="numeric" maxLength={11} maxCh={14} required
                erro={erroCpfCnpj(cpf, 'F')}
                value={cpf} onChange={(e) => setCpf(limitarNumeros(e.target.value, 11))} />
              <Campo rotulo="RG (opcional)" id="rg" maxLength={20} maxCh={20} maiusculas
                value={rg} onChange={(e) => setRg(e.target.value.toUpperCase())} />
              <Campo rotulo="E-mail *" id="email" type="email" maxLength={50} maxCh={50} required
                value={email} onChange={(e) => setEmail(e.target.value)} />
              <Campo rotulo="Telefone *" id="telefone" inputMode="numeric" maxLength={15} maxCh={15} required
                value={telefone} onChange={(e) => setTelefone(limitarNumeros(e.target.value, 15))} />
            </div>

            <div className="linha-campos">
              <Campo rotulo="Data de nascimento (opcional)" id="dataNascimento" type="date" maxCh={10} min="1900-01-01" max={`${Number(hojeISO().slice(0, 4)) - 14}${hojeISO().slice(4)}`}
                value={dataNascimento} onChange={(e) => setDataNascimento(e.target.value)} />
              <Campo rotulo="Data de admissão *" id="dataContratado" type="date" maxCh={10} required
                value={dataContratado} onChange={(e) => setDataContratado(e.target.value)} />
              <Campo rotulo="Data de demissão (opcional)" id="dataDemitido" type="date" maxCh={10} min={dataContratado || undefined}
                value={dataDemitido} onChange={(e) => setDataDemitido(e.target.value)} />
              <CampoMoeda rotulo="Salário *" id="salario" maxCh={13} nomeCampo="O salário" required
                value={salario} onChange={setSalario} />
            </div>

            <div className="linha-campos">
              <Campo rotulo="Logradouro (opcional)" id="logradouro" maxLength={50} maxCh={50} maiusculas
                value={logradouro} onChange={(e) => setLogradouro(e.target.value.toUpperCase())} />
              <Campo rotulo="Número (opcional)" id="numero" maxLength={10} maxCh={10} maiusculas
                value={numero} onChange={(e) => setNumero(e.target.value.toUpperCase())} />
              <Campo rotulo="Bairro (opcional)" id="bairro" maxLength={50} maxCh={50} maiusculas
                value={bairro} onChange={(e) => setBairro(e.target.value.toUpperCase())} />
              <Campo rotulo="CEP (opcional)" id="cep" inputMode="numeric" minLength={8} maxLength={8} maxCh={9}
                value={cep} onChange={(e) => alterarCep(e.target.value)} />
              {avisoCep && (
                <p role="status" className="linha-inteira" style={{ margin: 0, fontSize: 13, color: '#2563eb' }}>
                  {avisoCep}
                </p>
              )}
            </div>

            <div className="linha-campos">
              <Campo rotulo="Complemento (opcional)" id="complemento" maxLength={50} maxCh={50} maiusculas
                value={complemento} onChange={(e) => setComplemento(e.target.value.toUpperCase())} />
              <Seletor id="idCidade" rotulo="Cidade *" required maxCh={113} value={idCidade} onChange={setIdCidade}
                dados={cidades} obterId={chaveCidade} obterTexto={(r) => `${r.cidade}${r.estado ? ` - ${r.estado}` : ''}`}
                acao={<Botao type="button" tamanho="pequeno" onClick={abrirModalCidade}>Consultar / cadastrar cidade</Botao>} />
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
              <div style={{ width: 420, maxWidth: '100%' }}>
                <Campo id="filtro-funcionarios" aria-label="Pesquisar funcionários" placeholder="Digite nome, e-mail, CPF ou cargo..."
                  value={filtro} onChange={(e) => {
                    const valor = e.target.value; setFiltro(valor); carregarFuncionarios(valor);
                  }} />
              </div>
              <Botao type="button" variante="secundario" tamanho="pequeno" onClick={limparFiltro}>Limpar</Botao>
            </div>
            <Tabela titulo="Funcionários cadastrados" colunas={colunasFuncionarios} dados={funcionarios}
              chaveLinha={chaveFuncionario} mensagemVazia="Nenhum funcionário cadastrado."
              renderizarAcoes={(registro) => (
                <AcoesRegistro registro={registro} onEditar={editarFuncionario}
                  onExcluir={(r) => excluirFuncionario(r.id_funcionario)} />
              )} />
          </>
        )}
      </PainelCadastro>

      {modalCidadeAberto && (
        <ModalCadastro id="modal-cidade-funcionario" titulo="Cidade" modo={modoModalCidade}
          descricao={modoModalCidade === 'consulta' ? 'Consulta de cidades' : cidadeEdicao ? 'Editar cidade' : 'Cadastrar cidade'}
          rotuloNovo="Cadastrar cidade" onFechar={fecharModalCidade}
          onConsulta={() => {
            setModoModalCidade('consulta'); setCidadeEdicao(null); setMensagemModalCidade(''); setErroModalCidade('');
          }}
          onNovo={() => {
            setModoModalCidade('cadastro'); setCidadeEdicao(null); setNovaCidade(''); setDddCidade('');
            setIdEstadoCidade(''); setMensagemModalCidade(''); setErroModalCidade('');
          }}
          erro={erroModalCidade} mensagem={mensagemModalCidade}
          consulta={
            <ConsultaModal id="filtro-cidade-funcionario" filtro={filtroCidadeModal} onFiltroChange={setFiltroCidadeModal}
              placeholder="Filtrar cidade..." titulo="Cidades" colunas={colunasCidades} dados={cidadesFiltradas}
              chaveLinha={chaveCidade} mensagemVazia="Nenhuma cidade encontrada."
              renderizarAcoes={(registro) => (
                <AcoesRegistro registro={registro} onSelecionar={(r) => {
                  setIdCidade(String(r.id_cidade)); fecharModalCidade();
                }} onEditar={editarCidade} onExcluir={excluirCidade} />
              )} />
          }
        >
          <form onSubmit={salvarCidade} style={formularioStyle}>
            <div className="linha-campos">
              <Campo rotulo="Cidade *" id="cidade-nova-funcionario" maxLength={60} maxCh={60} maiusculas
                value={novaCidade} onChange={(e) => setNovaCidade(e.target.value.toUpperCase())} />
              <Campo rotulo="DDD *" id="ddd-cidade-funcionario" maxLength={3} maxCh={3} inputMode="numeric"
                value={dddCidade} onChange={(e) => setDddCidade(e.target.value.replace(/\D/g, '').slice(0, 3))} />
            </div>
            <Seletor id="estado-cidade-funcionario" rotulo="Estado *" maxCh={118} value={idEstadoCidade}
              onChange={setIdEstadoCidade} dados={estados} obterId={chaveEstado}
              obterTexto={(r) => `${r.estado} - ${r.uf}${r.pais ? ` / ${r.pais}` : ''}`} />
            <div style={acoesStyle}>
              <Botao type="button" onClick={abrirModalEstado}>Abrir consulta de estado</Botao>
              <Botao type="submit">{cidadeEdicao ? 'Atualizar cidade' : 'Salvar cidade'}</Botao>
            </div>
          </form>
        </ModalCadastro>
      )}

      {modalCargoAberto && (
        <ModalCadastro id="modal-cargo-funcionario" titulo="Cargo" modo={modoModalCargo}
          descricao={modoModalCargo === 'consulta' ? 'Consulta de cargos' : cargoEdicao ? 'Editar cargo' : 'Cadastrar cargo'}
          rotuloNovo="Cadastrar cargo" onFechar={fecharModalCargo}
          onConsulta={() => {
            setModoModalCargo('consulta'); setCargoEdicao(null); setMensagemModalCargo(''); setErroModalCargo('');
          }}
          onNovo={() => {
            setModoModalCargo('cadastro'); setCargoEdicao(null); setCargoNovo(''); setMensagemModalCargo(''); setErroModalCargo('');
          }}
          erro={erroModalCargo} mensagem={mensagemModalCargo}
          consulta={
            <ConsultaModal id="filtro-cargo-funcionario" filtro={filtroCargoModal} onFiltroChange={setFiltroCargoModal}
              placeholder="Filtrar cargo..." titulo="Cargos" colunas={colunasCargos} dados={cargosFiltrados}
              chaveLinha={chaveCargo} mensagemVazia="Nenhum cargo encontrado."
              renderizarAcoes={(registro) => (
                <AcoesRegistro registro={registro} onSelecionar={(r) => {
                  setIdCargo(String(r.id_cargo)); fecharModalCargo();
                }} onEditar={editarCargo} onExcluir={excluirCargo} />
              )} />
          }
        >
          <form onSubmit={salvarCargo} style={formularioStyle}>
            <Campo rotulo="Cargo *" id="cargo-novo-funcionario" maxLength={60} maxCh={30} maiusculas
              value={cargoNovo} onChange={(e) => setCargoNovo(e.target.value.toUpperCase())} />
            <div style={acoesStyle}>
              <Botao type="submit">{cargoEdicao ? 'Atualizar cargo' : 'Salvar cargo'}</Botao>
            </div>
          </form>
        </ModalCadastro>
      )}

      {modalEstadoAberto && (
        <ModalCadastro id="modal-estado-funcionario" titulo="Estado" modo={modoModalEstado} nivel={2100}
          descricao={modoModalEstado === 'consulta' ? 'Consulta de estados' : estadoEdicao ? 'Editar estado' : 'Cadastrar estado'}
          rotuloNovo="Cadastrar estado" onFechar={fecharModalEstado}
          onConsulta={() => {
            setModoModalEstado('consulta'); setEstadoEdicao(null); setMensagemModalEstado(''); setErroModalEstado('');
          }}
          onNovo={() => {
            setModoModalEstado('cadastro'); setEstadoEdicao(null); setNovoEstado(''); setUfEstado('');
            setIdPaisEstado(''); setMensagemModalEstado(''); setErroModalEstado('');
          }}
          erro={erroModalEstado} mensagem={mensagemModalEstado}
          consulta={
            <ConsultaModal id="filtro-estado-funcionario" filtro={filtroEstadoModal} onFiltroChange={setFiltroEstadoModal}
              placeholder="Filtrar estado..." titulo="Estados" colunas={colunasEstados} dados={estadosFiltrados}
              chaveLinha={chaveEstado} mensagemVazia="Nenhum estado encontrado."
              renderizarAcoes={(registro) => (
                <AcoesRegistro registro={registro} onSelecionar={(r) => {
                  setIdEstadoCidade(String(r.id_estado)); setModalEstadoAberto(false);
                }} onEditar={editarEstado} onExcluir={excluirEstado} />
              )} />
          }
        >
          <form onSubmit={salvarEstado} style={formularioStyle}>
            <div className="linha-campos">
              <Campo rotulo="Estado *" id="estado-novo-funcionario" maxLength={50} maxCh={50} maiusculas
                value={novoEstado} onChange={(e) => setNovoEstado(e.target.value.toUpperCase())} />
              <Campo rotulo="UF *" id="uf-estado-funcionario" maxLength={2} maxCh={2} maiusculas
                value={ufEstado} onChange={(e) => setUfEstado(e.target.value.toUpperCase().replace(/[^A-Z]/g, ''))} />
            </div>
            <Seletor id="pais-estado-funcionario" rotulo="País *" maxCh={66} value={idPaisEstado}
              onChange={setIdPaisEstado} dados={paises} obterId={chavePais}
              obterTexto={(r) => `${r.pais} - ${r.sigla}`} />
            <div style={acoesStyle}>
              <Botao type="button" onClick={abrirModalPais}>Abrir consulta de país</Botao>
              <Botao type="submit">{estadoEdicao ? 'Atualizar estado' : 'Salvar estado'}</Botao>
            </div>
          </form>
        </ModalCadastro>
      )}

      {modalPaisAberto && (
        <ModalCadastro id="modal-pais-funcionario" titulo="País" modo={modoModalPais} nivel={2200}
          descricao={modoModalPais === 'consulta' ? 'Consulta de países' : paisEdicao ? 'Editar país' : 'Cadastrar país'}
          rotuloNovo="Cadastrar país" onFechar={fecharModalPais}
          onConsulta={() => {
            setModoModalPais('consulta'); setPaisEdicao(null); setMensagemModalPais(''); setErroModalPais('');
          }}
          onNovo={() => {
            setModoModalPais('cadastro'); setPaisEdicao(null); setNovoPais(''); setSiglaPais('');
            setDdiPais(''); setMoedaPais(''); setMensagemModalPais(''); setErroModalPais('');
          }}
          erro={erroModalPais} mensagem={mensagemModalPais}
          consulta={
            <ConsultaModal id="filtro-pais-funcionario" filtro={filtroPaisModal} onFiltroChange={setFiltroPaisModal}
              placeholder="Filtrar país..." titulo="Países" colunas={colunasPaises} dados={paisesFiltrados}
              chaveLinha={chavePais} mensagemVazia="Nenhum país encontrado."
              renderizarAcoes={(registro) => (
                <AcoesRegistro registro={registro} onSelecionar={(r) => {
                  setIdPaisEstado(String(r.id_pais)); setModalPaisAberto(false);
                }} onEditar={editarPais} onExcluir={excluirPais} />
              )} />
          }
        >
          <form onSubmit={salvarPais} style={formularioStyle}>
            <div className="linha-campos">
              <Campo rotulo="País *" id="pais-novo-funcionario" maxLength={60} maxCh={60} maiusculas
                value={novoPais} onChange={(e) => setNovoPais(e.target.value.toUpperCase())} />
              <Campo rotulo="Sigla *" id="sigla-pais-funcionario" maxLength={3} maxCh={3} maiusculas
                value={siglaPais} onChange={(e) => setSiglaPais(e.target.value.toUpperCase().replace(/[^A-Z]/g, ''))} />
            </div>
            <div className="linha-campos">
              <Campo rotulo="DDI *" id="ddi-pais-funcionario" maxLength={5} maxCh={10} inputMode="numeric"
                value={ddiPais} onChange={(e) => setDdiPais(e.target.value.replace(/[^\d+]/g, '').slice(0, 5))} />
              <Campo rotulo="Moeda *" id="moeda-pais-funcionario" maxLength={40} maxCh={30} maiusculas
                value={moedaPais} onChange={(e) => setMoedaPais(e.target.value.toUpperCase())} />
            </div>
            <div style={acoesStyle}>
              <Botao type="submit">{paisEdicao ? 'Atualizar país' : 'Salvar país'}</Botao>
            </div>
          </form>
        </ModalCadastro>
      )}
    </>
  );
}
