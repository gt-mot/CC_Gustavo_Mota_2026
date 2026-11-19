'use client';

import { useEffect, useMemo, useState } from 'react';
import Botao from '@/components/ui/Botao';
import Campo from '@/components/ui/Campo';
import PainelCadastro from '@/components/ui/PainelCadastro';
import Tabela from '@/components/ui/Tabela';

const selectStyle = {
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
  minWidth: 0,
};

const acoesStyle = {
  display: 'flex',
  alignItems: 'center',
  flexWrap: 'wrap',
  gap: 8,
};

const acoesFormularioStyle = {
  ...acoesStyle,
  justifyContent: 'flex-end',
  marginTop: 16,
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
  maxWidth: 820,
  maxHeight: '90vh',
  overflowY: 'auto',
  backgroundColor: '#ffffff',
  color: '#111827',
  fontFamily: 'Arial, sans-serif',
  borderRadius: 8,
  boxShadow: '0 10px 30px rgba(0,0,0,0.20)',
  padding: 20,
};

function formatarData(data) {
  if (!data) return '-';

  return new Date(data).toLocaleDateString('pt-BR');
}

function formatarMoeda(valor) {
  return Number(valor || 0).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
}

function obterIdMarca(registro) {
  return registro.id_marca ?? registro.idmarca;
}

function obterIdCategoria(registro) {
  return registro.id_categoria ?? registro.idcategoria;
}

const colunasProdutos = [
  {
    id: 'id_produto',
    titulo: 'ID',
    renderizar: (registro) => registro.id_produto,
  },
  {
    id: 'produto',
    titulo: 'Produto',
    renderizar: (registro) => registro.produto,
  },
  {
    id: 'unidade',
    titulo: 'Unidade',
    renderizar: (registro) =>
      registro.unidade || registro.unidade_medida,
  },
  {
    id: 'marca',
    titulo: 'Marca',
    renderizar: (registro) => registro.marca,
  },
  {
    id: 'categoria',
    titulo: 'Categoria',
    renderizar: (registro) => registro.categoria,
  },
  {
    id: 'preco_venda',
    titulo: 'Preço venda',
    renderizar: (registro) =>
      formatarMoeda(registro.preco_venda),
  },
  {
    id: 'saldo',
    titulo: 'Saldo',
    renderizar: (registro) =>
      registro.saldo ?? registro.total,
  },
  {
    id: 'data_alteracao',
    titulo: 'Última alteração',
    renderizar: (registro) =>
      formatarData(registro.data_alteracao),
  },
];

/*
 * Componente local compartilhado pelos dois pop-ups.
 * A tabela interna preserva o destaque da linha selecionada.
 */
function ModalCadastroAuxiliar({
  identificador,
  titulo,
  descricao,
  nomeCampo,
  modo,
  erro,
  filtro,
  onFiltroChange,
  dados,
  obterId,
  idsSelecionados,
  mensagemVazia,
  onFechar,
  onConsulta,
  onNovo,
  onSelecionar,
  onEditar,
  onExcluir,
  onSalvar,
  valor,
  onValorChange,
  emEdicao,
}) {
  return (
    <div style={modalOverlayStyle}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={`titulo-modal-${identificador}`}
        style={modalBoxStyle}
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
              id={`titulo-modal-${identificador}`}
              style={{ margin: 0, color: '#111827' }}
            >
              {titulo}
            </h3>

            <p
              style={{
                margin: '6px 0 0',
                fontSize: 13,
                color: '#6b7280',
              }}
            >
              {descricao}
            </p>
          </div>

          <Botao
            type="button"
            variante="perigo"
            tamanho="pequeno"
            onClick={onFechar}
          >
            Fechar
          </Botao>
        </div>

        <div style={{ ...acoesStyle, marginBottom: 16 }}>
          <Botao
            type="button"
            variante={
              modo === 'consulta' ? 'primario' : 'secundario'
            }
            onClick={onConsulta}
          >
            Consulta
          </Botao>

          <Botao type="button" onClick={onNovo}>
            Cadastrar {nomeCampo}
          </Botao>
        </div>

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

        {modo === 'consulta' && (
          <>
            <div style={{ marginBottom: 16 }}>
              <Campo
                id={`filtro-modal-${identificador}`}
                aria-label={`Pesquisar ${nomeCampo}`}
                placeholder={`Filtrar ${nomeCampo}...`}
                value={filtro}
                onChange={(e) =>
                  onFiltroChange(e.target.value)
                }
              />
            </div>

            <div style={{ overflowX: 'auto' }}>
              <table
                aria-label={`Consulta de ${nomeCampo}`}
                style={{
                  width: '100%',
                  borderCollapse: 'collapse',
                  fontSize: 14,
                }}
              >
                <thead>
                  <tr>
                    <th scope="col" style={thStyle}>
                      ID
                    </th>

                    <th scope="col" style={thStyle}>
                      {titulo}
                    </th>

                    <th scope="col" style={thStyle}>
                      Ações
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {dados.length === 0 && (
                    <tr>
                      <td
                        colSpan={3}
                        style={{
                          padding: 8,
                          color: '#6b7280',
                          fontStyle: 'italic',
                        }}
                      >
                        {mensagemVazia}
                      </td>
                    </tr>
                  )}

                  {dados.map((registro, index) => {
                    const id = obterId(registro);

                    const selecionado = idsSelecionados.some(
                      (idSelecionado) =>
                        idSelecionado !== null &&
                        idSelecionado !== undefined &&
                        idSelecionado !== '' &&
                        String(idSelecionado) === String(id)
                    );

                    return (
                      <tr
                        key={id ?? index}
                        style={{
                          backgroundColor: selecionado
                            ? '#dbeafe'
                            : '#ffffff',
                        }}
                      >
                        <td style={tdStyle}>{id}</td>

                        <td style={tdStyle}>
                          {registro[nomeCampo]}
                        </td>

                        <td style={tdStyle}>
                          <div style={acoesStyle}>
                            <Botao
                              type="button"
                              variante="sucesso"
                              tamanho="pequeno"
                              onClick={() =>
                                onSelecionar(registro)
                              }
                            >
                              Selecionar
                            </Botao>

                            <Botao
                              type="button"
                              tamanho="pequeno"
                              onClick={() => onEditar(registro)}
                            >
                              Editar
                            </Botao>

                            <Botao
                              type="button"
                              variante="perigo"
                              tamanho="pequeno"
                              onClick={() => onExcluir(registro)}
                            >
                              Excluir
                            </Botao>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}

        {modo === 'cadastro' && (
          <form onSubmit={onSalvar}>
            <Campo
              rotulo={titulo}
              id={`cadastro-modal-${identificador}`}
              maiusculas
              value={valor}
              onChange={(e) =>
                onValorChange(e.target.value.toUpperCase())
              }
            />

            <div style={acoesFormularioStyle}>
              <Botao
                type="button"
                variante="secundario"
                onClick={onConsulta}
              >
                Cancelar
              </Botao>

              <Botao type="submit">
                {emEdicao ? 'Atualizar' : 'Salvar'}
              </Botao>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default function Produtos({ embutido = false, onSalvo, onCancelar } = {}) {
  const usuarioPadrao = 'ADMIN';

  const [produtos, setProdutos] = useState([]);
  const [marcas, setMarcas] = useState([]);
  const [categorias, setCategorias] = useState([]);

  const [filtro, setFiltro] = useState('');
  const [modo, setModo] = useState(embutido ? 'novo' : 'consulta');
  const [produtoEdicao, setProdutoEdicao] = useState(null);

  const [produto, setProduto] = useState('');
  const [unidade, setUnidade] = useState('');
  const [pesoBruto, setPesoBruto] = useState('');
  const [pesoLiquido, setPesoLiquido] = useState('');
  const [precoVenda, setPrecoVenda] = useState('');
  const [precoCompra, setPrecoCompra] = useState('0');
  const [saldo, setSaldo] = useState('');
  const [idMarca, setIdMarca] = useState('');
  const [idCategoria, setIdCategoria] = useState('');

  const [mensagem, setMensagem] = useState('');
  const [erro, setErro] = useState('');

  const [modalMarcaAberto, setModalMarcaAberto] = useState(false);
  const [modalCategoriaAberto, setModalCategoriaAberto] =
    useState(false);

  const [marcaNova, setMarcaNova] = useState('');
  const [categoriaNova, setCategoriaNova] = useState('');

  const [erroModalMarca, setErroModalMarca] = useState('');
  const [erroModalCategoria, setErroModalCategoria] = useState('');

  const [modoModalMarca, setModoModalMarca] = useState('consulta');
  const [modoModalCategoria, setModoModalCategoria] =
    useState('consulta');

  const [filtroMarcaModal, setFiltroMarcaModal] = useState('');
  const [filtroCategoriaModal, setFiltroCategoriaModal] =
    useState('');

  const [marcaEdicao, setMarcaEdicao] = useState(null);
  const [categoriaEdicao, setCategoriaEdicao] = useState(null);

  const [marcaSelecionadaModal, setMarcaSelecionadaModal] =
    useState(null);

  const [
    categoriaSelecionadaModal,
    setCategoriaSelecionadaModal,
  ] = useState(null);

  async function carregarProdutos(filtroLocal = '') {
    try {
      let url = '/api/produtos';

      if (filtroLocal.trim()) {
        const params = new URLSearchParams();
        params.append('filtro', filtroLocal.trim());
        url += `?${params.toString()}`;
      }

      const resp = await fetch(url);
      const data = await resp.json();

      if (Array.isArray(data)) {
        setProdutos(data);
      } else if (data && Array.isArray(data.data)) {
        setProdutos(data.data);
      } else {
        setProdutos([]);
      }
    } catch (error) {
      console.error('Erro ao carregar produtos:', error);
      setProdutos([]);
    }
  }

  async function carregarMarcas() {
    try {
      const resp = await fetch('/api/marcas');
      const data = await resp.json();

      if (Array.isArray(data)) {
        setMarcas(data);
      } else if (data && Array.isArray(data.data)) {
        setMarcas(data.data);
      } else {
        setMarcas([]);
      }
    } catch (error) {
      console.error('Erro ao carregar marcas:', error);
      setMarcas([]);
    }
  }

  async function carregarCategorias() {
    try {
      const resp = await fetch('/api/categorias');
      const data = await resp.json();

      if (Array.isArray(data)) {
        setCategorias(data);
      } else if (data && Array.isArray(data.data)) {
        setCategorias(data.data);
      } else {
        setCategorias([]);
      }
    } catch (error) {
      console.error('Erro ao carregar categorias:', error);
      setCategorias([]);
    }
  }

  useEffect(() => {
    carregarProdutos();
    carregarMarcas();
    carregarCategorias();
  }, []);

  const marcasFiltradas = useMemo(() => {
    const termo = filtroMarcaModal.trim().toUpperCase();

    if (!termo) return marcas;

    return marcas.filter((registro) =>
      String(registro.marca || '')
        .toUpperCase()
        .includes(termo)
    );
  }, [marcas, filtroMarcaModal]);

  const categoriasFiltradas = useMemo(() => {
    const termo = filtroCategoriaModal.trim().toUpperCase();

    if (!termo) return categorias;

    return categorias.filter((registro) =>
      String(registro.categoria || '')
        .toUpperCase()
        .includes(termo)
    );
  }, [categorias, filtroCategoriaModal]);

  function limparFormulario() {
    setProduto('');
    setUnidade('');
    setPesoBruto('');
    setPesoLiquido('');
    setPrecoVenda('');
    setPrecoCompra('0');
    setSaldo('');
    setIdMarca('');
    setIdCategoria('');
    setMensagem('');
    setErro('');
    setProdutoEdicao(null);
  }

  function abrirNovo() {
    limparFormulario();
    setModo('novo');
  }

  function fecharForm() {
    limparFormulario();
    setModo('consulta');
  }

  function abrirEdicao(reg) {
    setModo('editar');
    setProdutoEdicao(reg);
    setProduto(reg.produto || '');
    setUnidade(reg.unidade || reg.unidade_medida || '');
    setPesoBruto(reg.peso_bruto ?? '');
    setPesoLiquido(reg.peso_liquido ?? '');
    setPrecoVenda(reg.preco_venda ?? '');
    setPrecoCompra(reg.preco_compra ?? '0');
    setSaldo(reg.saldo ?? reg.total ?? '');
    setIdMarca(reg.id_marca ? String(reg.id_marca) : '');

    setIdCategoria(
      reg.id_categoria ? String(reg.id_categoria) : ''
    );

    setMensagem('');
    setErro('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setMensagem('');
    setErro('');

    if (!produto.trim()) {
      setErro('Produto é obrigatório.');
      return;
    }

    if (!unidade.trim()) {
      setErro('Unidade é obrigatória.');
      return;
    }

    if (!pesoBruto) {
      setErro('Peso bruto é obrigatório.');
      return;
    }

    if (!pesoLiquido) {
      setErro('Peso líquido é obrigatório.');
      return;
    }

    if (!precoVenda) {
      setErro('Preço de venda é obrigatório.');
      return;
    }

    if (!saldo) {
      setErro('Saldo é obrigatório.');
      return;
    }

    if (!idMarca) {
      setErro('Marca é obrigatória.');
      return;
    }

    if (!idCategoria) {
      setErro('Categoria é obrigatória.');
      return;
    }

    const payload = {
      produto: produto.trim().toUpperCase(),
      unidade: unidade.trim().toUpperCase(),
      peso_bruto: pesoBruto,
      peso_liquido: pesoLiquido,
      preco_venda: precoVenda,
      preco_compra: precoCompra || 0,
      saldo,
      id_marca: Number(idMarca),
      id_categoria: Number(idCategoria),
      usuario: usuarioPadrao,
    };

    try {
      let resp;

      if (modo === 'editar' && produtoEdicao) {
        resp = await fetch(
          `/api/produtos/${produtoEdicao.id_produto}`,
          {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          }
        );
      } else {
        resp = await fetch('/api/produtos', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      }

      const data = await resp.json();

      if (!resp.ok) {
        setErro(data.message || 'Erro ao salvar produto.');
        return;
      }

      const mensagemSucesso =
        modo === 'editar'
          ? 'Produto atualizado com sucesso.'
          : 'Produto cadastrado com sucesso.';

      if (embutido && onSalvo) {
        onSalvo(data.id);
        return;
      }

      await carregarProdutos(filtro);
      fecharForm();
      setMensagem(mensagemSucesso);
    } catch (error) {
      console.error('Erro ao salvar produto:', error);
      setErro('Erro de conexão com o servidor.');
    }
  }

  async function excluirProduto(reg) {
    if (!confirm(`Confirma excluir o produto "${reg.produto}"?`)) {
      return;
    }

    try {
      const resp = await fetch(
        `/api/produtos/${reg.id_produto}`,
        {
          method: 'DELETE',
        }
      );

      const data = await resp.json();

      if (!resp.ok) {
        alert(data.message || 'Erro ao excluir produto.');
        return;
      }

      await carregarProdutos(filtro);
    } catch (error) {
      console.error('Erro ao excluir produto:', error);
      alert('Erro de conexão ao excluir.');
    }
  }

  function alterarModoMarca(novoModo) {
    setModoModalMarca(novoModo);
    setMarcaNova('');
    setMarcaEdicao(null);
    setErroModalMarca('');
  }

  function alterarModoCategoria(novoModo) {
    setModoModalCategoria(novoModo);
    setCategoriaNova('');
    setCategoriaEdicao(null);
    setErroModalCategoria('');
  }

  function abrirModalMarca() {
    alterarModoMarca('consulta');
    setFiltroMarcaModal('');
    setMarcaSelecionadaModal(idMarca || null);
    setModalMarcaAberto(true);
  }

  function fecharModalMarca() {
    setModalMarcaAberto(false);
    alterarModoMarca('consulta');
    setFiltroMarcaModal('');
  }

  function abrirModalCategoria() {
    alterarModoCategoria('consulta');
    setFiltroCategoriaModal('');
    setCategoriaSelecionadaModal(idCategoria || null);
    setModalCategoriaAberto(true);
  }

  function fecharModalCategoria() {
    setModalCategoriaAberto(false);
    alterarModoCategoria('consulta');
    setFiltroCategoriaModal('');
  }

  function selecionarMarca(reg) {
    const id = String(obterIdMarca(reg) ?? '');

    setIdMarca(id);
    setMarcaSelecionadaModal(id);
    fecharModalMarca();
  }

  function editarMarca(reg) {
    setModoModalMarca('cadastro');
    setMarcaEdicao(reg);
    setMarcaNova(reg.marca || '');
    setErroModalMarca('');
  }

  async function excluirMarca(reg) {
    if (!confirm(`Confirma excluir a marca "${reg.marca}"?`)) {
      return;
    }

    try {
      const id = obterIdMarca(reg);

      const resp = await fetch(`/api/marcas/${id}`, {
        method: 'DELETE',
      });

      const data = await resp.json();

      if (!resp.ok) {
        setErroModalMarca(
          data.message || 'Erro ao excluir marca.'
        );
        return;
      }

      if (String(idMarca) === String(id)) {
        setIdMarca('');
      }

      await carregarMarcas();
    } catch (error) {
      console.error(error);
      setErroModalMarca('Erro de conexão ao excluir marca.');
    }
  }

  function selecionarCategoria(reg) {
    const id = String(obterIdCategoria(reg) ?? '');

    setIdCategoria(id);
    setCategoriaSelecionadaModal(id);
    fecharModalCategoria();
  }

  function editarCategoria(reg) {
    setModoModalCategoria('cadastro');
    setCategoriaEdicao(reg);
    setCategoriaNova(reg.categoria || '');
    setErroModalCategoria('');
  }

  async function excluirCategoria(reg) {
    if (
      !confirm(
        `Confirma excluir a categoria "${reg.categoria}"?`
      )
    ) {
      return;
    }

    try {
      const id = obterIdCategoria(reg);

      const resp = await fetch(`/api/categorias/${id}`, {
        method: 'DELETE',
      });

      const data = await resp.json();

      if (!resp.ok) {
        setErroModalCategoria(
          data.message || 'Erro ao excluir categoria.'
        );
        return;
      }

      if (String(idCategoria) === String(id)) {
        setIdCategoria('');
      }

      await carregarCategorias();
    } catch (error) {
      console.error(error);
      setErroModalCategoria(
        'Erro de conexão ao excluir categoria.'
      );
    }
  }

  async function salvarMarca(e) {
    e.preventDefault();
    setErroModalMarca('');

    if (!marcaNova.trim()) {
      setErroModalMarca('Informe a marca.');
      return;
    }

    try {
      const emEdicao = !!marcaEdicao;

      const url = emEdicao
        ? `/api/marcas/${obterIdMarca(marcaEdicao)}`
        : '/api/marcas';

      const resp = await fetch(url, {
        method: emEdicao ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          marca: marcaNova.trim().toUpperCase(),
          usuario: usuarioPadrao,
        }),
      });

      const data = await resp.json();

      if (!resp.ok) {
        setErroModalMarca(
          data.message || 'Erro ao salvar marca.'
        );
        return;
      }

      await carregarMarcas();
      alterarModoMarca('consulta');
    } catch (error) {
      console.error(error);
      setErroModalMarca('Erro de conexão ao salvar marca.');
    }
  }

  async function salvarCategoria(e) {
    e.preventDefault();
    setErroModalCategoria('');

    if (!categoriaNova.trim()) {
      setErroModalCategoria('Informe a categoria.');
      return;
    }

    try {
      const emEdicao = !!categoriaEdicao;

      const url = emEdicao
        ? `/api/categorias/${obterIdCategoria(categoriaEdicao)}`
        : '/api/categorias';

      const resp = await fetch(url, {
        method: emEdicao ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          categoria: categoriaNova.trim().toUpperCase(),
          usuario: usuarioPadrao,
        }),
      });

      const data = await resp.json();

      if (!resp.ok) {
        setErroModalCategoria(
          data.message || 'Erro ao salvar categoria.'
        );
        return;
      }

      await carregarCategorias();
      alterarModoCategoria('consulta');
    } catch (error) {
      console.error(error);
      setErroModalCategoria(
        'Erro de conexão ao salvar categoria.'
      );
    }
  }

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
        Cadastrar produto
      </Botao>
    </>
  );

  return (
    <>
      <PainelCadastro
        titulo="Produtos"
        acoes={acoesCabecalho}
        embutido={embutido}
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
              {modo === 'novo' ? 'Novo produto' : 'Editar produto'}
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

            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'flex-start',
                gap: '14px 18px',
                marginBottom: 34,
              }}
            >
              <div
                style={{
                  flex: '2 1 260px',
                  minWidth: 0,
                }}
              >
                <Campo
                  rotulo="Produto"
                  id="produto"
                  maxLength={50}
                  required
                  maiusculas
                  value={produto}
                  onChange={(e) =>
                    setProduto(e.target.value.toUpperCase())
                  }
                />
              </div>

              <div
                style={{
                  flex: '0.8 1 100px',
                  minWidth: 0,
                }}
              >
                <Campo
                  rotulo="Unidade"
                  id="unidade"
                  maxLength={3}
                  required
                  maiusculas
                  value={unidade}
                  onChange={(e) =>
                    setUnidade(e.target.value.toUpperCase())
                  }
                />
              </div>

              <div
                style={{
                  ...fieldStyle,
                  flex: '1 1 220px',
                }}
              >
                <label htmlFor="idmarca" style={labelStyle}>
                  Marca *
                </label>

                <select
                  id="idmarca"
                  required
                  value={idMarca}
                  onChange={(e) => setIdMarca(e.target.value)}
                  style={selectStyle}
                >
                  <option value="">SELECIONE...</option>

                  {marcas.map((registro, index) => (
                    <option
                      key={obterIdMarca(registro) ?? index}
                      value={obterIdMarca(registro)}
                    >
                      {registro.marca}
                    </option>
                  ))}
                </select>

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'flex-end',
                    marginTop: 8,
                  }}
                >
                  <Botao
                    type="button"
                    tamanho="pequeno"
                    onClick={abrirModalMarca}
                  >
                    Consultar / cadastrar marca
                  </Botao>
                </div>
              </div>

              <div
                style={{
                  ...fieldStyle,
                  flex: '1 1 220px',
                }}
              >
                <label htmlFor="idcategoria" style={labelStyle}>
                  Categoria *
                </label>

                <select
                  id="idcategoria"
                  required
                  value={idCategoria}
                  onChange={(e) =>
                    setIdCategoria(e.target.value)
                  }
                  style={selectStyle}
                >
                  <option value="">SELECIONE...</option>

                  {categorias.map((registro, index) => (
                    <option
                      key={obterIdCategoria(registro) ?? index}
                      value={obterIdCategoria(registro)}
                    >
                      {registro.categoria}
                    </option>
                  ))}
                </select>

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'flex-end',
                    marginTop: 8,
                  }}
                >
                  <Botao
                    type="button"
                    tamanho="pequeno"
                    onClick={abrirModalCategoria}
                  >
                    Consultar / cadastrar categoria
                  </Botao>
                </div>
              </div>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns:
                  'repeat(auto-fit, minmax(min(100%, 150px), 1fr))',
                gap: '14px 18px',
              }}
            >
              <Campo
                rotulo="Peso bruto"
                id="pesoBruto"
                type="number"
                min="0"
                step="0.001"
                required
                value={pesoBruto}
                onChange={(e) => setPesoBruto(e.target.value)}
              />

              <Campo
                rotulo="Peso líquido"
                id="pesoLiquido"
                type="number"
                min="0"
                max={pesoBruto || undefined}
                step="0.001"
                required
                value={pesoLiquido}
                onChange={(e) =>
                  setPesoLiquido(e.target.value)
                }
              />

              <Campo
                rotulo="Preço venda"
                id="precoVenda"
                type="number"
                min="0"
                max="99999999.99"
                step="0.01"
                required
                value={precoVenda}
                onChange={(e) => setPrecoVenda(e.target.value)}
              />

              <Campo
                rotulo="Preço compra"
                id="precoCompra"
                type="number"
                min="0"
                max="99999999.99"
                step="0.01"
                value={precoCompra}
                onChange={(e) =>
                  setPrecoCompra(e.target.value)
                }
              />

              <Campo
                rotulo="Saldo"
                id="saldo"
                type="number"
                min="0"
                max="99999999.99"
                step="0.01"
                required
                value={saldo}
                onChange={(e) => setSaldo(e.target.value)}
              />
            </div>

            <div style={acoesFormularioStyle}>
              <Botao
                type="button"
                variante="secundario"
                onClick={embutido ? onCancelar : fecharForm}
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
              <div
                style={{
                  width: 420,
                  maxWidth: '100%',
                }}
              >
                <Campo
                  id="filtro-produtos"
                  aria-label="Pesquisar produtos"
                  placeholder="Digite produto, unidade, marca ou categoria..."
                  value={filtro}
                  onChange={(e) => {
                    const valor = e.target.value;

                    setFiltro(valor);
                    carregarProdutos(valor);
                  }}
                />
              </div>

              <Botao
                type="button"
                variante="secundario"
                tamanho="pequeno"
                onClick={() => {
                  setFiltro('');
                  carregarProdutos('');
                }}
              >
                Limpar
              </Botao>
            </div>

            <Tabela
              titulo="Produtos cadastrados"
              colunas={colunasProdutos}
              dados={produtos}
              chaveLinha={(registro) => registro.id_produto}
              mensagemVazia="Nenhum produto encontrado."
              renderizarAcoes={(registro) => (
                <>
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
                    onClick={() => excluirProduto(registro)}
                  >
                    Excluir
                  </Botao>
                </>
              )}
            />
          </>
        )}
      </PainelCadastro>

      {modalMarcaAberto && (
        <ModalCadastroAuxiliar
          identificador="marca"
          titulo="Marca"
          descricao="Consulta e cadastro de marcas"
          nomeCampo="marca"
          modo={modoModalMarca}
          erro={erroModalMarca}
          filtro={filtroMarcaModal}
          onFiltroChange={setFiltroMarcaModal}
          dados={marcasFiltradas}
          obterId={obterIdMarca}
          idsSelecionados={[marcaSelecionadaModal, idMarca]}
          mensagemVazia="Nenhuma marca encontrada."
          onFechar={fecharModalMarca}
          onConsulta={() => alterarModoMarca('consulta')}
          onNovo={() => alterarModoMarca('cadastro')}
          onSelecionar={selecionarMarca}
          onEditar={editarMarca}
          onExcluir={excluirMarca}
          onSalvar={salvarMarca}
          valor={marcaNova}
          onValorChange={setMarcaNova}
          emEdicao={!!marcaEdicao}
        />
      )}

      {modalCategoriaAberto && (
        <ModalCadastroAuxiliar
          identificador="categoria"
          titulo="Categoria"
          descricao="Consulta e cadastro de categorias"
          nomeCampo="categoria"
          modo={modoModalCategoria}
          erro={erroModalCategoria}
          filtro={filtroCategoriaModal}
          onFiltroChange={setFiltroCategoriaModal}
          dados={categoriasFiltradas}
          obterId={obterIdCategoria}
          idsSelecionados={[
            categoriaSelecionadaModal,
            idCategoria,
          ]}
          mensagemVazia="Nenhuma categoria encontrada."
          onFechar={fecharModalCategoria}
          onConsulta={() => alterarModoCategoria('consulta')}
          onNovo={() => alterarModoCategoria('cadastro')}
          onSelecionar={selecionarCategoria}
          onEditar={editarCategoria}
          onExcluir={excluirCategoria}
          onSalvar={salvarCategoria}
          valor={categoriaNova}
          onValorChange={setCategoriaNova}
          emEdicao={!!categoriaEdicao}
        />
      )}
    </>
  );
}