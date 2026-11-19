'use client';

import { useEffect, useState } from 'react';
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
};

function formatarData(data) {
  if (!data) return '-';

  const dataObj = new Date(data);

  if (Number.isNaN(dataObj.getTime())) return '-';

  return dataObj.toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

const colunasEstados = [
  {
    id: 'id_estado',
    titulo: 'ID',
    renderizar: (registro) => registro.id_estado,
  },
  {
    id: 'estado',
    titulo: 'Estado',
    renderizar: (registro) => registro.estado,
  },
  {
    id: 'uf',
    titulo: 'UF',
    renderizar: (registro) => registro.uf,
  },
  {
    id: 'pais',
    titulo: 'País',
    renderizar: (registro) => registro.pais,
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

export default function EstadosPage() {
  const usuario = 'ADMIN';

  const [estados, setEstados] = useState([]);
  const [paises, setPaises] = useState([]);
  const [filtro, setFiltro] = useState('');
  const [modo, setModo] = useState('consulta');
  const [estadoEdicao, setEstadoEdicao] = useState(null);

  const [estado, setEstado] = useState('');
  const [uf, setUf] = useState('');
  const [idPais, setIdPais] = useState('');

  const [mensagem, setMensagem] = useState('');
  const [erro, setErro] = useState('');

  async function carregarEstados(filtroLocal = '') {
    try {
      let url = '/api/estados';

      if (filtroLocal.trim()) {
        const params = new URLSearchParams();
        params.append('filtro', filtroLocal.trim());
        url = `/api/estados?${params.toString()}`;
      }

      const resp = await fetch(url);
      const data = await resp.json();

      if (!resp.ok) {
        console.error('Erro da API /api/estados:', data);
        setEstados([]);
        return;
      }

      if (Array.isArray(data)) {
        setEstados(data);
      } else if (data && Array.isArray(data.data)) {
        setEstados(data.data);
      } else {
        console.error(
          'Resposta inesperada de /api/estados:',
          data
        );
        setEstados([]);
      }
    } catch (e) {
      console.error('Erro ao carregar estados:', e);
      setEstados([]);
    }
  }

  async function carregarPaises() {
    try {
      const resp = await fetch('/api/paises');
      const data = await resp.json();

      if (!resp.ok) {
        console.error('Erro da API /api/paises:', data);
        setPaises([]);
        return;
      }

      if (Array.isArray(data)) {
        setPaises(data);
      } else if (data && Array.isArray(data.data)) {
        setPaises(data.data);
      } else {
        console.error(
          'Resposta inesperada de /api/paises:',
          data
        );
        setPaises([]);
      }
    } catch (e) {
      console.error('Erro ao carregar países:', e);
      setPaises([]);
    }
  }

  useEffect(() => {
    carregarEstados();
    carregarPaises();
  }, []);

  function limparFormulario() {
    setEstado('');
    setUf('');
    setIdPais('');
    setEstadoEdicao(null);
    setMensagem('');
    setErro('');
  }

  function abrirNovo() {
    limparFormulario();
    setModo('novo');
  }

  function abrirEdicao(reg) {
    setModo('editar');
    setEstadoEdicao(reg);
    setEstado(reg.estado || '');
    setUf(reg.uf || '');
    setIdPais(reg.id_pais ? String(reg.id_pais) : '');
    setMensagem('');
    setErro('');
  }

  function fecharForm() {
    setModo('consulta');
    limparFormulario();
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setMensagem('');
    setErro('');

    if (!estado.trim()) {
      setErro('Estado é obrigatório.');
      return;
    }

    if (!uf.trim()) {
      setErro('UF é obrigatória.');
      return;
    }

    if (!idPais) {
      setErro('País é obrigatório.');
      return;
    }

    try {
      const payload = {
        estado: estado.trim().toUpperCase(),
        uf: uf.trim().toUpperCase(),
        id_pais: Number(idPais),
        usuario,
      };

      let resp;

      if (modo === 'editar' && estadoEdicao) {
        resp = await fetch(
          `/api/estados/${estadoEdicao.id_estado}`,
          {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          }
        );
      } else {
        resp = await fetch('/api/estados', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      }

      const data = await resp.json();

      if (!resp.ok) {
        setErro(data.message || 'Erro ao salvar estado.');
        return;
      }

      await carregarEstados(filtro);
      fecharForm();
    } catch (error) {
      console.error('Erro ao salvar estado:', error);
      setErro('Erro de conexão com o servidor.');
    }
  }

  async function excluirEstado(reg) {
    if (
      !confirm(`Confirma excluir o estado "${reg.estado}"?`)
    ) {
      return;
    }

    try {
      const resp = await fetch(
        `/api/estados/${reg.id_estado}`,
        {
          method: 'DELETE',
        }
      );

      const data = await resp.json();

      if (!resp.ok) {
        alert(data.message || 'Erro ao excluir estado.');
        return;
      }

      await carregarEstados(filtro);
    } catch (error) {
      console.error('Erro ao excluir estado:', error);
      alert('Erro de conexão ao excluir.');
    }
  }

  function limparFiltro() {
    setFiltro('');
    carregarEstados('');
  }

  const estadosFiltrados = estados.filter((registro) => {
    if (!filtro.trim()) return true;

    const texto = filtro.trim().toLowerCase();

    return (
      (registro.estado || '').toLowerCase().includes(texto) ||
      (registro.uf || '').toLowerCase().includes(texto) ||
      (registro.pais || '').toLowerCase().includes(texto) ||
      (registro.usuario || '').toLowerCase().includes(texto)
    );
  });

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
        Cadastrar estado
      </Botao>
    </>
  );

  return (
    <PainelCadastro
      titulo="Estados"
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
            {modo === 'novo' ? 'Novo estado' : 'Editar estado'}
          </h3>

          <p
            style={{
              marginTop: 0,
              marginBottom: 16,
              fontSize: 13,
              color: '#6b7280',
            }}
          >
            Campos marcados com * são obrigatórios.
          </p>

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
                flex: '2 1 260px',
                minWidth: 0,
              }}
            >
              <Campo
                rotulo="Estado *"
                id="estado"
                name="estado"
                maxLength={50}
                required
                maiusculas
                value={estado}
                onChange={(e) =>
                  setEstado(e.target.value.toUpperCase())
                }
              />
            </div>

            <div
              style={{
                flex: '1 1 120px',
                minWidth: 0,
              }}
            >
              <Campo
                rotulo="UF *"
                id="uf"
                name="uf"
                maxLength={3}
                required
                maiusculas
                value={uf}
                onChange={(e) =>
                  setUf(e.target.value.toUpperCase())
                }
              />
            </div>

            <div
              style={{
                flex: '2 1 260px',
                minWidth: 0,
                display: 'flex',
                flexDirection: 'column',
                gap: 4,
              }}
            >
              <label
                htmlFor="id_pais"
                style={{
                  fontSize: 13,
                  color: '#111111',
                  fontWeight: 500,
                }}
              >
                País *
              </label>

              <select
                id="id_pais"
                name="id_pais"
                required
                value={idPais}
                onChange={(e) => setIdPais(e.target.value)}
                style={selectStyle}
              >
                <option value="">
                  Selecione...
                </option>

                {paises.map((registro) => (
                  <option
                    key={registro.id_pais || registro.idpais}
                    value={registro.id_pais || registro.idpais}
                  >
                    {registro.pais}
                  </option>
                ))}
              </select>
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
                width: 420,
                maxWidth: '100%',
                minWidth: 0,
              }}
            >
              <Campo
                id="filtro-estados"
                aria-label="Pesquisar estados"
                placeholder="Digite estado, UF, país ou usuário..."
                maiusculas
                value={filtro}
                onChange={(e) => setFiltro(e.target.value)}
              />
            </div>

            <Botao
              variante="secundario"
              tamanho="pequeno"
              onClick={limparFiltro}
            >
              Limpar
            </Botao>
          </div>

          <Tabela
            titulo="Estados cadastrados"
            colunas={colunasEstados}
            dados={estadosFiltrados}
            chaveLinha={(registro) => registro.id_estado}
            mensagemVazia="Nenhum estado encontrado."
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
                  onClick={() => excluirEstado(registro)}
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