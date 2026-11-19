'use client';

import { useEffect, useState } from 'react';
import Botao from '@/components/ui/Botao';
import Campo from '@/components/ui/Campo';
import PainelCadastro from '@/components/ui/PainelCadastro';
import Tabela from '@/components/ui/Tabela';

function formatarData(data) {
  if (!data) return '-';

  return new Date(data).toLocaleDateString('pt-BR');
}

const colunasCategorias = [
  {
    id: 'id_categoria',
    titulo: 'ID',
    renderizar: (registro) => registro.id_categoria,
  },
  {
    id: 'categoria',
    titulo: 'Categoria',
    renderizar: (registro) => registro.categoria,
  },
  {
    id: 'descricao',
    titulo: 'Descrição',
    renderizar: (registro) => registro.descricao || '-',
  },
  {
    id: 'data_inclusao',
    titulo: 'Data inclusão',
    renderizar: (registro) =>
      formatarData(registro.data_inclusao),
  },
  {
    id: 'data_alteracao',
    titulo: 'Última alteração',
    renderizar: (registro) =>
      formatarData(registro.data_alteracao),
  },
  {
    id: 'usuario',
    titulo: 'Usuário',
    renderizar: (registro) => registro.usuario || '-',
  },
];

export default function CategoriasPage() {
  const usuarioPadrao = 'ADMIN';

  const [categorias, setCategorias] = useState([]);
  const [filtro, setFiltro] = useState('');
  const [modo, setModo] = useState('consulta');
  const [categoriaEdicao, setCategoriaEdicao] = useState(null);

  const [categoria, setCategoria] = useState('');
  const [descricao, setDescricao] = useState('');
  const [mensagem, setMensagem] = useState('');
  const [erro, setErro] = useState('');

  async function carregarCategorias(filtroLocal = '') {
    try {
      let url = '/api/categorias';

      if (filtroLocal.trim()) {
        const params = new URLSearchParams();
        params.append('filtro', filtroLocal.trim());
        url += `?${params.toString()}`;
      }

      const resp = await fetch(url);
      const data = await resp.json();

      if (Array.isArray(data)) {
        setCategorias(data);
      } else {
        setCategorias([]);
      }
    } catch (error) {
      console.error('Erro ao carregar categorias:', error);
      setCategorias([]);
    }
  }

  useEffect(() => {
    carregarCategorias();
  }, []);

  function abrirNovo() {
    setModo('novo');
    setCategoriaEdicao(null);
    setCategoria('');
    setDescricao('');
    setMensagem('');
    setErro('');
  }

  function abrirEdicao(reg) {
    setModo('editar');
    setCategoriaEdicao(reg);
    setCategoria(reg.categoria || '');
    setDescricao(reg.descricao || '');
    setMensagem('');
    setErro('');
  }

  function fecharForm() {
    setModo('consulta');
    setCategoriaEdicao(null);
    setCategoria('');
    setDescricao('');
    setMensagem('');
    setErro('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setMensagem('');
    setErro('');

    if (!categoria.trim()) {
      setErro('Informe o nome da categoria.');
      return;
    }

    const payload = {
      categoria: categoria.trim().toUpperCase(),
      descricao: descricao
        ? descricao.trim().toUpperCase()
        : null,
      usuario: usuarioPadrao,
    };

    try {
      let resp;

      if (modo === 'novo') {
        resp = await fetch('/api/categorias', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      } else if (modo === 'editar' && categoriaEdicao) {
        resp = await fetch(
          `/api/categorias/${categoriaEdicao.id_categoria}`,
          {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          }
        );
      } else {
        return;
      }

      const data = await resp.json();

      if (!resp.ok) {
        setErro(data.message || 'Erro ao salvar categoria.');
        return;
      }

      await carregarCategorias(filtro);
      fecharForm();
    } catch (error) {
      console.error('Erro ao salvar categoria:', error);
      setErro('Erro de conexão com o servidor.');
    }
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
      const resp = await fetch(
        `/api/categorias/${reg.id_categoria}`,
        {
          method: 'DELETE',
        }
      );

      const data = await resp.json();

      if (!resp.ok) {
        alert(data.message || 'Erro ao excluir categoria.');
        return;
      }

      await carregarCategorias(filtro);
    } catch (error) {
      console.error('Erro ao excluir categoria:', error);
      alert('Erro de conexão ao excluir.');
    }
  }

  const acoesCabecalho = (
    <>
      <Botao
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

      <Botao onClick={abrirNovo}>
        Cadastrar categoria
      </Botao>
    </>
  );

  return (
    <PainelCadastro
      titulo="Categorias"
      acoes={acoesCabecalho}
    >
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
            {modo === 'novo'
              ? 'Nova categoria'
              : 'Editar categoria'}
          </h3>

          {erro && (
            <p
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
              style={{
                marginBottom: 12,
                fontSize: 14,
                color: '#16a34a',
              }}
            >
              {mensagem}
            </p>
          )}

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '14px 18px',
            }}
          >
            <div
              style={{
                flex: '1 1 260px',
                minWidth: 0,
                maxWidth: 420,
              }}
            >
              <Campo
                rotulo="Categoria"
                id="categoria"
                name="categoria"
                maxLength={50}
                required
                maiusculas
                value={categoria}
                onChange={(e) =>
                  setCategoria(e.target.value.toUpperCase())
                }
              />
            </div>

            <div
              style={{
                flex: '1 1 260px',
                minWidth: 0,
                maxWidth: 420,
              }}
            >
              <Campo
                rotulo="Descrição"
                id="descricao"
                name="descricao"
                maxLength={50}
                value={descricao}
                onChange={(e) =>
                  setDescricao(e.target.value.toUpperCase())
                }
              />
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'flex-end',
              flexWrap: 'wrap',
              gap: 8,
              marginTop: 16,
            }}
          >
            <Botao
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
              marginBottom: 16,
              display: 'flex',
              flexWrap: 'wrap',
              gap: 8,
              alignItems: 'center',
            }}
          >
            <div
              style={{
                width: 280,
                maxWidth: '100%',
                minWidth: 0,
              }}
            >
              <Campo
                id="filtro-categorias"
                aria-label="Pesquisar categorias"
                placeholder="Digite a categoria ou descrição..."
                value={filtro}
                onChange={(e) => {
                  const valor = e.target.value;
                  setFiltro(valor);
                  carregarCategorias(valor);
                }}
              />
            </div>

            <Botao
              variante="secundario"
              tamanho="pequeno"
              onClick={() => {
                setFiltro('');
                carregarCategorias('');
              }}
            >
              Limpar
            </Botao>
          </div>

          <Tabela
            titulo="Categorias cadastradas"
            colunas={colunasCategorias}
            dados={categorias}
            chaveLinha={(registro) => registro.id_categoria}
            mensagemVazia="Nenhuma categoria encontrada."
            renderizarAcoes={(registro) => (
              <>
                <Botao
                  tamanho="pequeno"
                  onClick={() => abrirEdicao(registro)}
                >
                  Editar
                </Botao>

                <Botao
                  variante="perigo"
                  tamanho="pequeno"
                  onClick={() => excluirCategoria(registro)}
                >
                  Excluir
                </Botao>
              </>
            )}
          />
        </>
      )}
    </PainelCadastro>
  );
}