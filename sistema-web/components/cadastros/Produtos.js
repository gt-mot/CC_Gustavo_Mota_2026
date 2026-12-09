'use client';

import { useEffect, useMemo, useState } from 'react';
import Botao from '@/components/ui/Botao';
import Campo from '@/components/ui/Campo';
import CampoMoeda, { numeroMoeda } from '@/components/ui/CampoMoeda';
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

// Saldo no padrão brasileiro: 35 -> "35,00"
function formatarQuantidade(valor) {
  return Number(valor || 0).toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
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
    id: 'preco_compra',
    titulo: 'Últ. preço compra',
    renderizar: (registro) =>
      formatarMoeda(registro.preco_compra),
  },
  {
    id: 'custo_medio',
    titulo: 'Custo médio',
    renderizar: (registro) =>
      formatarMoeda(registro.custo_medio),
  },
  {
    id: 'saldo',
    titulo: 'Saldo',
    renderizar: (registro) =>
      formatarQuantidade(registro.saldo),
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
        style={
          modo === 'cadastro'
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
              maxCh={50}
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

    if (!/^[A-Z]{1,3}$/.test(unidade.trim().toUpperCase())) {
      setErro('A unidade deve ter de 1 a 3 letras (ex.: UN, KG, CX).');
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
      preco_venda: numeroMoeda(precoVenda),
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

    setErroModalMarca('');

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

    setErroModalCategoria('');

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
              className="linha-campos"
              style={{ marginBottom: 34 }}
            >
              <div>
                <Campo
                  rotulo="Produto"
                  id="produto"
                  maxLength={50}
                  maxCh={50}
                  required
                  maiusculas
                  value={produto}
                  onChange={(e) =>
                    setProduto(e.target.value.toUpperCase())
                  }
                />
              </div>

              <div>
                <Campo
                  rotulo="Unidade"
                  id="unidade"
                  maxLength={3}
                  maxCh={3}
                  required
                  maiusculas
                  value={unidade}
                  onChange={(e) =>
                    setUnidade(e.target.value.toUpperCase().replace(/[^A-Z]/g, ''))
                  }
                />
              </div>

              <div
                className="campo-ch campo-ch-maiusculas campo-ch-icone"
                style={{ ...fieldStyle, '--max-ch': 50 }}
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
                className="campo-ch campo-ch-maiusculas campo-ch-icone"
                style={{ ...fieldStyle, '--max-ch': 50 }}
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

            <div className="linha-campos">
              <Campo
                rotulo="Peso bruto"
                id="pesoBruto"
                type="number"
                maxCh={13}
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
                maxCh={13}
                min="0"
                max={pesoBruto || undefined}
                step="0.001"
                required
                value={pesoLiquido}
                onChange={(e) =>
                  setPesoLiquido(e.target.value)
                }
              />

              <CampoMoeda
                rotulo="Preço venda"
                id="precoVenda"
                maxCh={13}
                nomeCampo="O preço de venda"
                required
                value={precoVenda}
                onChange={setPrecoVenda}
              />

            </div>

            {/* Somente leitura: calculados pelas compras (e vendas) em lib/estoque.js */}
            <div className="linha-campos" style={{ marginTop: 12 }}>
              <Campo
                rotulo="Saldo"
                id="saldo"
                maxCh={13}
                readOnly
                tabIndex={-1}
                value={formatarQuantidade(produtoEdicao?.saldo)}
              />

              <Campo
                rotulo="Último preço de compra"
                id="precoCompra"
                maxCh={13}
                readOnly
                tabIndex={-1}
                value={formatarMoeda(produtoEdicao?.preco_compra ?? 0)}
              />

              <Campo
                rotulo="Custo médio"
                id="custoMedio"
                maxCh={13}
                readOnly
                tabIndex={-1}
                value={formatarMoeda(produtoEdicao?.custo_medio ?? 0)}
              />
            </div>
            <p style={{ margin: '4px 0 0', fontSize: 13, color: '#6b7280' }}>
              Saldo, último preço de compra e custo médio são calculados automaticamente
              pelas compras e não podem ser editados.
            </p>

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