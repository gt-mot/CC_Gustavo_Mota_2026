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

const colunasMarcas = [
  {
    id: 'id_marca',
    titulo: 'ID',
    renderizar: (registro) => registro.id_marca,
  },
  {
    id: 'marca',
    titulo: 'Marca',
    renderizar: (registro) => registro.marca,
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

export default function MarcasPage() {
  const usuarioPadrao = 'ADMIN';

  const [marcas, setMarcas] = useState([]);
  const [filtro, setFiltro] = useState('');
  const [modo, setModo] = useState('consulta');
  const [marcaEdicao, setMarcaEdicao] = useState(null);

  const [marca, setMarca] = useState('');
  const [mensagem, setMensagem] = useState('');
  const [erro, setErro] = useState('');

  async function carregarMarcas(filtroLocal = '') {
    try {
      let url = '/api/marcas';

      if (filtroLocal.trim()) {
        const params = new URLSearchParams();
        params.append('filtro', filtroLocal.trim());
        url += `?${params.toString()}`;
      }

      const resp = await fetch(url);
      const data = await resp.json();

      if (Array.isArray(data)) {
        setMarcas(data);
      } else {
        setMarcas([]);
      }
    } catch (error) {
      console.error('Erro ao carregar marcas:', error);
      setMarcas([]);
    }
  }

  useEffect(() => {
    carregarMarcas();
  }, []);

  function abrirNovo() {
    setModo('novo');
    setMarcaEdicao(null);
    setMarca('');
    setMensagem('');
    setErro('');
  }

  function abrirEdicao(reg) {
    setModo('editar');
    setMarcaEdicao(reg);
    setMarca(reg.marca || '');
    setMensagem('');
    setErro('');
  }

  function fecharForm() {
    setModo('consulta');
    setMarcaEdicao(null);
    setMarca('');
    setMensagem('');
    setErro('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setMensagem('');
    setErro('');

    if (!marca.trim()) {
      setErro('Informe o nome da marca.');
      return;
    }

    const payload = {
      marca: marca.trim().toUpperCase(),
      usuario: usuarioPadrao,
    };

    try {
      let resp;

      if (modo === 'novo') {
        resp = await fetch('/api/marcas', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      } else if (modo === 'editar' && marcaEdicao) {
        resp = await fetch(
          `/api/marcas/${marcaEdicao.id_marca}`,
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
        setErro(data.message || 'Erro ao salvar marca.');
        return;
      }

      await carregarMarcas(filtro);
      fecharForm();
    } catch (error) {
      console.error('Erro ao salvar marca:', error);
      setErro('Erro de conexão com o servidor.');
    }
  }

  async function excluirMarca(reg) {
    if (!confirm(`Confirma excluir a marca "${reg.marca}"?`)) {
      return;
    }

    try {
      const resp = await fetch(`/api/marcas/${reg.id_marca}`, {
        method: 'DELETE',
      });

      const data = await resp.json();

      if (!resp.ok) {
        alert(data.message || 'Erro ao excluir marca.');
        return;
      }

      await carregarMarcas(filtro);
    } catch (error) {
      console.error('Erro ao excluir marca:', error);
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
        Cadastrar marca
      </Botao>
    </>
  );

  return (
    <PainelCadastro
      titulo="Marcas"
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
            {modo === 'novo' ? 'Nova marca' : 'Editar marca'}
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
              width: '100%',
              maxWidth: 420,
            }}
          >
            <Campo
              rotulo="Marca"
              id="marca"
              name="marca"
              maxLength={50}
              required
              maiusculas
              value={marca}
              onChange={(e) =>
                setMarca(e.target.value.toUpperCase())
              }
            />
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
                width: 260,
                maxWidth: '100%',
                minWidth: 0,
              }}
            >
              <Campo
                id="filtro-marcas"
                aria-label="Pesquisar marcas"
                placeholder="Digite o nome da marca..."
                value={filtro}
                onChange={(e) => {
                  const valor = e.target.value;
                  setFiltro(valor);
                  carregarMarcas(valor);
                }}
              />
            </div>

            <Botao
              variante="secundario"
              tamanho="pequeno"
              onClick={() => {
                setFiltro('');
                carregarMarcas('');
              }}
            >
              Limpar
            </Botao>
          </div>

          <Tabela
            titulo="Marcas cadastradas"
            colunas={colunasMarcas}
            dados={marcas}
            chaveLinha={(registro) => registro.id_marca}
            mensagemVazia="Nenhuma marca encontrada."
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
                  onClick={() => excluirMarca(registro)}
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