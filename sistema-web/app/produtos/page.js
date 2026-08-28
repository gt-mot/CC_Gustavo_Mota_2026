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

const inputNumeroStyle = {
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
  maxWidth: 420,
  backgroundColor: '#ffffff',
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

export default function ProdutosPage() {
  const usuarioPadrao = 'ADMIN';

  const [produtos, setProdutos] = useState([]);
  const [marcas, setMarcas] = useState([]);
  const [categorias, setCategorias] = useState([]);

  const [filtro, setFiltro] = useState('');
  const [modo, setModo] = useState('consulta');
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
  const [modalCategoriaAberto, setModalCategoriaAberto] = useState(false);

  const [marcaNova, setMarcaNova] = useState('');
  const [categoriaNova, setCategoriaNova] = useState('');

  const [erroModalMarca, setErroModalMarca] = useState('');
  const [erroModalCategoria, setErroModalCategoria] = useState('');

  const [modoModalMarca, setModoModalMarca] = useState('consulta');
  const [modoModalCategoria, setModoModalCategoria] = useState('consulta');

  const [filtroMarcaModal, setFiltroMarcaModal] = useState('');
  const [filtroCategoriaModal, setFiltroCategoriaModal] = useState('');

  const [marcaEdicao, setMarcaEdicao] = useState(null);
  const [categoriaEdicao, setCategoriaEdicao] = useState(null);

  const [marcaSelecionadaModal, setMarcaSelecionadaModal] = useState(null);
  const [categoriaSelecionadaModal, setCategoriaSelecionadaModal] = useState(null);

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

    return marcas.filter((m) =>
      String(m.marca || '').toUpperCase().includes(termo)
    );
  }, [marcas, filtroMarcaModal]);

  const categoriasFiltradas = useMemo(() => {
    const termo = filtroCategoriaModal.trim().toUpperCase();
    if (!termo) return categorias;

    return categorias.filter((c) =>
      String(c.categoria || '').toUpperCase().includes(termo)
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
    setIdCategoria(reg.id_categoria ? String(reg.id_categoria) : '');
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
        resp = await fetch(`/api/produtos/${produtoEdicao.id_produto}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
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

      await carregarProdutos(filtro);
      fecharForm();
    } catch (error) {
      console.error('Erro ao salvar produto:', error);
      setErro('Erro de conexão com o servidor.');
    }
  }

  async function excluirProduto(reg) {
    if (!confirm(`Confirma excluir o produto "${reg.produto}"?`)) return;

    try {
      const resp = await fetch(`/api/produtos/${reg.id_produto}`, {
        method: 'DELETE',
      });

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

  function abrirModalMarca() {
    setModoModalMarca('consulta');
    setFiltroMarcaModal('');
    setMarcaNova('');
    setMarcaEdicao(null);
    setErroModalMarca('');
    setMarcaSelecionadaModal(idMarca || null);
    setModalMarcaAberto(true);
  }

  function fecharModalMarca() {
    setModalMarcaAberto(false);
    setModoModalMarca('consulta');
    setFiltroMarcaModal('');
    setMarcaNova('');
    setMarcaEdicao(null);
    setErroModalMarca('');
  }

  function abrirModalCategoria() {
    setModoModalCategoria('consulta');
    setFiltroCategoriaModal('');
    setCategoriaNova('');
    setCategoriaEdicao(null);
    setErroModalCategoria('');
    setCategoriaSelecionadaModal(idCategoria || null);
    setModalCategoriaAberto(true);
  }

  function fecharModalCategoria() {
    setModalCategoriaAberto(false);
    setModoModalCategoria('consulta');
    setFiltroCategoriaModal('');
    setCategoriaNova('');
    setCategoriaEdicao(null);
    setErroModalCategoria('');
  }

  function selecionarMarca(reg) {
    const id = String(reg.id_marca ?? '');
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
    if (!confirm(`Confirma excluir a marca "${reg.marca}"?`)) return;

    try {
      const resp = await fetch(`/api/marcas/${reg.id_marca}`, {
        method: 'DELETE',
      });

      const data = await resp.json();

      if (!resp.ok) {
        setErroModalMarca(data.message || 'Erro ao excluir marca.');
        return;
      }

      if (String(idMarca) === String(reg.id_marca)) {
        setIdMarca('');
      }

      await carregarMarcas();
    } catch (error) {
      console.error(error);
      setErroModalMarca('Erro de conexão ao excluir marca.');
    }
  }

  function selecionarCategoria(reg) {
    const id = String(reg.id_categoria ?? '');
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
    if (!confirm(`Confirma excluir a categoria "${reg.categoria}"?`)) return;

    try {
      const resp = await fetch(`/api/categorias/${reg.id_categoria}`, {
        method: 'DELETE',
      });

      const data = await resp.json();

      if (!resp.ok) {
        setErroModalCategoria(data.message || 'Erro ao excluir categoria.');
        return;
      }

      if (String(idCategoria) === String(reg.id_categoria)) {
        setIdCategoria('');
      }

      await carregarCategorias();
    } catch (error) {
      console.error(error);
      setErroModalCategoria('Erro de conexão ao excluir categoria.');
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
      const resp = await fetch(
        emEdicao ? `/api/marcas/${marcaEdicao.id_marca}` : '/api/marcas',
        {
          method: emEdicao ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            marca: marcaNova.trim().toUpperCase(),
            usuario: usuarioPadrao,
          }),
        }
      );

      const data = await resp.json();

      if (!resp.ok) {
        setErroModalMarca(data.message || 'Erro ao salvar marca.');
        return;
      }

      await carregarMarcas();
      setMarcaNova('');
      setMarcaEdicao(null);
      setModoModalMarca('consulta');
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
      const resp = await fetch(
        emEdicao
          ? `/api/categorias/${categoriaEdicao.id_categoria}`
          : '/api/categorias',
        {
          method: emEdicao ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            categoria: categoriaNova.trim().toUpperCase(),
            usuario: usuarioPadrao,
          }),
        }
      );

      const data = await resp.json();

      if (!resp.ok) {
        setErroModalCategoria(data.message || 'Erro ao salvar categoria.');
        return;
      }

      await carregarCategorias();
      setCategoriaNova('');
      setCategoriaEdicao(null);
      setModoModalCategoria('consulta');
    } catch (error) {
      console.error(error);
      setErroModalCategoria('Erro de conexão ao salvar categoria.');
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
          maxWidth: 1500,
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
            Produtos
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
              Cadastrar produto
            </button>
          </div>
        </div>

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
              <p style={{ marginBottom: 12, fontSize: 14, color: '#dc2626' }}>
                {erro}
              </p>
            )}

            {mensagem && (
              <p style={{ marginBottom: 12, fontSize: 14, color: '#16a34a' }}>
                {mensagem}
              </p>
            )}

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '2fr 0.8fr 1fr 1fr',
                gap: '14px 18px',
                marginBottom: 34,
                alignItems: 'start',
              }}
            >
              <div style={fieldStyle}>
                <label htmlFor="produto" style={labelStyle}>
                  Produto
                </label>
                <input
                  type="text"
                  id="produto"
                  maxLength={50}
                  required
                  value={produto}
                  onChange={(e) => setProduto(e.target.value.toUpperCase())}
                  style={inputStyle}
                />
              </div>

              <div style={fieldStyle}>
                <label htmlFor="unidade" style={labelStyle}>
                  Unidade
                </label>
                <input
                  type="text"
                  id="unidade"
                  maxLength={3}
                  required
                  value={unidade}
                  onChange={(e) => setUnidade(e.target.value.toUpperCase())}
                  style={inputStyle}
                />
              </div>

              <div style={fieldStyle}>
                <label htmlFor="idMarca" style={labelStyle}>
                  Marca
                </label>
                <select
                  id="idMarca"
                  required
                  value={idMarca}
                  onChange={(e) => setIdMarca(e.target.value)}
                  style={inputStyle}
                >
                  <option value="">SELECIONE...</option>
                  {marcas.map((m) => (
                    <option key={m.id_marca} value={m.id_marca}>
                      {m.marca}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={abrirModalMarca}
                  style={{
                    marginTop: 6,
                    padding: '4px 10px',
                    fontSize: 12,
                    borderRadius: 4,
                    border: '1px solid #2563eb',
                    backgroundColor: '#ffffff',
                    color: '#2563eb',
                    cursor: 'pointer',
                    width: 'fit-content',
                  }}
                >
                  Consultar / Cadastrar
                </button>
              </div>

              <div style={fieldStyle}>
                <label htmlFor="idCategoria" style={labelStyle}>
                  Categoria
                </label>
                <select
                  id="idCategoria"
                  required
                  value={idCategoria}
                  onChange={(e) => setIdCategoria(e.target.value)}
                  style={inputStyle}
                >
                  <option value="">SELECIONE...</option>
                  {categorias.map((c) => (
                    <option key={c.id_categoria} value={c.id_categoria}>
                      {c.categoria}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={abrirModalCategoria}
                  style={{
                    marginTop: 6,
                    padding: '4px 10px',
                    fontSize: 12,
                    borderRadius: 4,
                    border: '1px solid #2563eb',
                    backgroundColor: '#ffffff',
                    color: '#2563eb',
                    cursor: 'pointer',
                    width: 'fit-content',
                  }}
                >
                  Consultar / Cadastrar
                </button>
              </div>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr 1fr 1fr 1fr',
                gap: '14px 18px',
              }}
            >
              <div style={fieldStyle}>
                <label htmlFor="pesoBruto" style={labelStyle}>
                  Peso bruto
                </label>
                <input
                  type="number"
                  step="0.001"
                  id="pesoBruto"
                  required
                  value={pesoBruto}
                  onChange={(e) => setPesoBruto(e.target.value)}
                  style={inputNumeroStyle}
                />
              </div>

              <div style={fieldStyle}>
                <label htmlFor="pesoLiquido" style={labelStyle}>
                  Peso líquido
                </label>
                <input
                  type="number"
                  step="0.001"
                  id="pesoLiquido"
                  required
                  value={pesoLiquido}
                  onChange={(e) => setPesoLiquido(e.target.value)}
                  style={inputNumeroStyle}
                />
              </div>

              <div style={fieldStyle}>
                <label htmlFor="precoVenda" style={labelStyle}>
                  Preço venda
                </label>
                <input
                  type="number"
                  step="0.01"
                  id="precoVenda"
                  required
                  value={precoVenda}
                  onChange={(e) => setPrecoVenda(e.target.value)}
                  style={inputNumeroStyle}
                />
              </div>

              <div style={fieldStyle}>
                <label htmlFor="precoCompra" style={labelStyle}>
                  Preço compra
                </label>
                <input
                  type="number"
                  step="0.01"
                  id="precoCompra"
                  value={precoCompra}
                  onChange={(e) => setPrecoCompra(e.target.value)}
                  style={inputNumeroStyle}
                />
              </div>

              <div style={fieldStyle}>
                <label htmlFor="saldo" style={labelStyle}>
                  Saldo
                </label>
                <input
                  type="number"
                  step="0.01"
                  id="saldo"
                  required
                  value={saldo}
                  onChange={(e) => setSaldo(e.target.value)}
                  style={inputNumeroStyle}
                />
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'flex-end',
                gap: 8,
                marginTop: 16,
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
                placeholder="Digite produto, unidade, marca ou categoria..."
                value={filtro}
                onChange={(e) => {
                  const valor = e.target.value;
                  setFiltro(valor);
                  carregarProdutos(valor);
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
                onClick={() => {
                  setFiltro('');
                  carregarProdutos('');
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
              Produtos cadastrados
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
                    <th style={thStyle}>Produto</th>
                    <th style={thStyle}>Unidade</th>
                    <th style={thStyle}>Marca</th>
                    <th style={thStyle}>Categoria</th>
                    <th style={thStyle}>Preço venda</th>
                    <th style={thStyle}>Saldo</th>
                    <th style={thStyle}>Última alteração</th>
                    <th style={thStyle}>Ações</th>
                  </tr>
                </thead>

                <tbody>
                  {produtos.length === 0 && (
                    <tr>
                      <td colSpan={9} style={tdEmptyStyle}>
                        Nenhum produto encontrado.
                      </td>
                    </tr>
                  )}

                  {produtos.map((p) => (
                    <tr key={p.id_produto}>
                      <td style={tdStyle}>{p.id_produto}</td>
                      <td style={tdStyle}>{p.produto}</td>
                      <td style={tdStyle}>{p.unidade || p.unidade_medida}</td>
                      <td style={tdStyle}>{p.marca}</td>
                      <td style={tdStyle}>{p.categoria}</td>
                      <td style={tdStyle}>{formatarMoeda(p.preco_venda)}</td>
                      <td style={tdStyle}>{p.saldo ?? p.total}</td>
                      <td style={tdStyle}>{formatarData(p.data_alteracao)}</td>
                      <td style={tdStyle}>
                        <button
                          type="button"
                          onClick={() => abrirEdicao(p)}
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
                          onClick={() => excluirProduto(p)}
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

      {modalMarcaAberto && (
        <div style={modalOverlayStyle}>
          <div style={{ ...modalBoxStyle, maxWidth: 820 }}>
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
                <h3 style={{ margin: 0, color: '#111827' }}>Marca</h3>
                <p style={{ margin: '6px 0 0 0', fontSize: 13, color: '#6b7280' }}>
                  Consulta e cadastro de marcas
                </p>
              </div>

              <button
                type="button"
                onClick={fecharModalMarca}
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
                  setModoModalMarca('consulta');
                  setMarcaNova('');
                  setMarcaEdicao(null);
                  setErroModalMarca('');
                }}
                style={{
                  padding: '6px 12px',
                  fontSize: 14,
                  borderRadius: 4,
                  border:
                    modoModalMarca === 'consulta'
                      ? '1px solid #2563eb'
                      : '1px solid #d1d5db',
                  backgroundColor: '#ffffff',
                  color: modoModalMarca === 'consulta' ? '#2563eb' : '#111827',
                  cursor: 'pointer',
                }}
              >
                Consulta
              </button>

              <button
                type="button"
                onClick={() => {
                  setModoModalMarca('cadastro');
                  setMarcaNova('');
                  setMarcaEdicao(null);
                  setErroModalMarca('');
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
                Cadastrar marca
              </button>
            </div>

            {erroModalMarca && (
              <p style={{ marginBottom: 12, fontSize: 14, color: '#dc2626' }}>
                {erroModalMarca}
              </p>
            )}

            {modoModalMarca === 'consulta' && (
              <div>
                <div style={{ marginBottom: 16 }}>
                  <input
                    type="text"
                    placeholder="Filtrar marca..."
                    value={filtroMarcaModal}
                    onChange={(e) => setFiltroMarcaModal(e.target.value)}
                    style={{
                      padding: '6px 8px',
                      fontSize: 14,
                      borderRadius: 4,
                      border: '1px solid #9ca3af',
                      minWidth: 280,
                      color: '#000000',
                      backgroundColor: '#ffffff',
                    }}
                  />
                </div>

                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
                    <thead>
                      <tr>
                        <th style={thStyle}>ID</th>
                        <th style={thStyle}>Marca</th>
                        <th style={thStyle}>Ações</th>
                      </tr>
                    </thead>

                    <tbody>
                      {marcasFiltradas.length === 0 && (
                        <tr>
                          <td colSpan={3} style={tdEmptyStyle}>
                            Nenhuma marca encontrada.
                          </td>
                        </tr>
                      )}

                      {marcasFiltradas.map((m, index) => (
                        <tr
                          key={m.id_marca ?? index}
                          style={{
                            backgroundColor:
                              String(marcaSelecionadaModal) === String(m.id_marca) ||
                              String(idMarca) === String(m.id_marca)
                                ? '#dbeafe'
                                : '#ffffff',
                          }}
                        >
                          <td style={tdStyle}>{m.id_marca}</td>
                          <td style={tdStyle}>{m.marca}</td>
                          <td style={tdStyle}>
                            <button
                              type="button"
                              onClick={() => selecionarMarca(m)}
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
                              onClick={() => editarMarca(m)}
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
                              onClick={() => excluirMarca(m)}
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

            {modoModalMarca === 'cadastro' && (
              <form onSubmit={salvarMarca}>
                <div style={fieldStyle}>
                  <label htmlFor="marcaNova" style={labelStyle}>
                    Marca
                  </label>
                  <input
                    type="text"
                    id="marcaNova"
                    value={marcaNova}
                    onChange={(e) => setMarcaNova(e.target.value.toUpperCase())}
                    style={inputStyle}
                  />
                </div>

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'flex-end',
                    gap: 8,
                    marginTop: 16,
                  }}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setModoModalMarca('consulta');
                      setMarcaNova('');
                      setMarcaEdicao(null);
                      setErroModalMarca('');
                    }}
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
                    {marcaEdicao ? 'Atualizar' : 'Salvar'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {modalCategoriaAberto && (
        <div style={modalOverlayStyle}>
          <div style={{ ...modalBoxStyle, maxWidth: 820 }}>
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
                <h3 style={{ margin: 0, color: '#111827' }}>Categoria</h3>
                <p style={{ margin: '6px 0 0 0', fontSize: 13, color: '#6b7280' }}>
                  Consulta e cadastro de categorias
                </p>
              </div>

              <button
                type="button"
                onClick={fecharModalCategoria}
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
                  setModoModalCategoria('consulta');
                  setCategoriaNova('');
                  setCategoriaEdicao(null);
                  setErroModalCategoria('');
                }}
                style={{
                  padding: '6px 12px',
                  fontSize: 14,
                  borderRadius: 4,
                  border:
                    modoModalCategoria === 'consulta'
                      ? '1px solid #2563eb'
                      : '1px solid #d1d5db',
                  backgroundColor: '#ffffff',
                  color:
                    modoModalCategoria === 'consulta' ? '#2563eb' : '#111827',
                  cursor: 'pointer',
                }}
              >
                Consulta
              </button>

              <button
                type="button"
                onClick={() => {
                  setModoModalCategoria('cadastro');
                  setCategoriaNova('');
                  setCategoriaEdicao(null);
                  setErroModalCategoria('');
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
                Cadastrar categoria
              </button>
            </div>

            {erroModalCategoria && (
              <p style={{ marginBottom: 12, fontSize: 14, color: '#dc2626' }}>
                {erroModalCategoria}
              </p>
            )}

            {modoModalCategoria === 'consulta' && (
              <div>
                <div style={{ marginBottom: 16 }}>
                  <input
                    type="text"
                    placeholder="Filtrar categoria..."
                    value={filtroCategoriaModal}
                    onChange={(e) => setFiltroCategoriaModal(e.target.value)}
                    style={{
                      padding: '6px 8px',
                      fontSize: 14,
                      borderRadius: 4,
                      border: '1px solid #9ca3af',
                      minWidth: 280,
                      color: '#000000',
                      backgroundColor: '#ffffff',
                    }}
                  />
                </div>

                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
                    <thead>
                      <tr>
                        <th style={thStyle}>ID</th>
                        <th style={thStyle}>Categoria</th>
                        <th style={thStyle}>Ações</th>
                      </tr>
                    </thead>

                    <tbody>
                      {categoriasFiltradas.length === 0 && (
                        <tr>
                          <td colSpan={3} style={tdEmptyStyle}>
                            Nenhuma categoria encontrada.
                          </td>
                        </tr>
                      )}

                      {categoriasFiltradas.map((c, index) => (
                        <tr
                          key={c.id_categoria ?? index}
                          style={{
                            backgroundColor:
                              String(categoriaSelecionadaModal) ===
                                String(c.id_categoria) ||
                              String(idCategoria) === String(c.id_categoria)
                                ? '#dbeafe'
                                : '#ffffff',
                          }}
                        >
                          <td style={tdStyle}>{c.id_categoria}</td>
                          <td style={tdStyle}>{c.categoria}</td>
                          <td style={tdStyle}>
                            <button
                              type="button"
                              onClick={() => selecionarCategoria(c)}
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
                              onClick={() => editarCategoria(c)}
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
                              onClick={() => excluirCategoria(c)}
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

            {modoModalCategoria === 'cadastro' && (
              <form onSubmit={salvarCategoria}>
                <div style={fieldStyle}>
                  <label htmlFor="categoriaNova" style={labelStyle}>
                    Categoria
                  </label>
                  <input
                    type="text"
                    id="categoriaNova"
                    value={categoriaNova}
                    onChange={(e) =>
                      setCategoriaNova(e.target.value.toUpperCase())
                    }
                    style={inputStyle}
                  />
                </div>

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'flex-end',
                    gap: 8,
                    marginTop: 16,
                  }}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setModoModalCategoria('consulta');
                      setCategoriaNova('');
                      setCategoriaEdicao(null);
                      setErroModalCategoria('');
                    }}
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
                    {categoriaEdicao ? 'Atualizar' : 'Salvar'}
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