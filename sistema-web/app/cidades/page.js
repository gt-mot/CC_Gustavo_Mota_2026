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

const requiredMarkStyle = {
  color: '#dc2626',
  fontWeight: 700,
  marginLeft: 4,
};

function formatarData(data) {
  if (!data) return '-';

  return new Date(data).toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

const colunasCidades = [
  {
    id: 'id_cidade',
    titulo: 'ID',
    renderizar: (registro) =>
      registro.id_cidade ?? registro.idcidade,
  },
  {
    id: 'cidade',
    titulo: 'Cidade',
    renderizar: (registro) => registro.cidade,
  },
  {
    id: 'ddd',
    titulo: 'DDD',
    renderizar: (registro) => registro.ddd,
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

export default function CidadesPage() {
  const usuario = 'ADMIN';

  const [cidades, setCidades] = useState([]);
  const [estados, setEstados] = useState([]);
  const [filtro, setFiltro] = useState('');
  const [modo, setModo] = useState('consulta');
  const [cidadeEdicao, setCidadeEdicao] = useState(null);

  const [cidade, setCidade] = useState('');
  const [ddd, setDdd] = useState('');
  const [idEstado, setIdEstado] = useState('');

  const [mensagem, setMensagem] = useState('');

  async function carregarCidades() {
    try {
      const resp = await fetch('/api/cidades');
      const data = await resp.json();

      if (!resp.ok) {
        console.error('Erro da API /api/cidades:', data);
        setCidades([]);
        return;
      }

      if (Array.isArray(data)) {
        setCidades(data);
      } else {
        console.error(
          'Resposta inesperada de /api/cidades:',
          data
        );
        setCidades([]);
      }
    } catch (e) {
      console.error('Erro ao carregar cidades:', e);
      setCidades([]);
    }
  }

  async function carregarEstados() {
    try {
      const resp = await fetch('/api/estados');
      const data = await resp.json();

      if (!resp.ok) {
        console.error('Erro da API /api/estados:', data);
        setEstados([]);
        return;
      }

      if (Array.isArray(data)) {
        setEstados(data);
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

  useEffect(() => {
    carregarCidades();
    carregarEstados();
  }, []);

  function abrirNovo() {
    setModo('novo');
    setCidadeEdicao(null);
    setCidade('');
    setDdd('');
    setIdEstado('');
    setMensagem('');
  }

  function abrirEdicao(reg) {
    setModo('editar');
    setCidadeEdicao(reg);
    setCidade(reg.cidade || '');
    setDdd(reg.ddd || '');

    setIdEstado(
      reg.idestado
        ? String(reg.idestado)
        : reg.id_estado
          ? String(reg.id_estado)
          : ''
    );

    setMensagem('');
  }

  function fecharForm() {
    setModo('consulta');
    setCidade('');
    setDdd('');
    setIdEstado('');
    setCidadeEdicao(null);
    setMensagem('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setMensagem('');

    if (!cidade.trim() || !ddd.trim() || !idEstado) {
      setMensagem('Informe cidade, estado e DDD.');
      return;
    }

    try {
      const payload = {
        cidade: cidade.trim().toUpperCase(),
        ddd: ddd.trim().toUpperCase(),
        idestado: Number(idEstado),
        usuario,
      };

      console.log('PAYLOAD CIDADES:', payload);

      if (modo === 'novo') {
        const resp = await fetch('/api/cidades', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

        const data = await resp.json();

        if (!resp.ok) {
          setMensagem(data.message || 'Erro ao salvar.');
          return;
        }
      } else if (modo === 'editar' && cidadeEdicao) {
        const id =
          cidadeEdicao.idcidade ?? cidadeEdicao.id_cidade;

        const resp = await fetch(`/api/cidades/${id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

        const data = await resp.json();

        if (!resp.ok) {
          setMensagem(data.message || 'Erro ao atualizar.');
          return;
        }
      }

      await carregarCidades();
      fecharForm();
    } catch (error) {
      console.error('Erro ao salvar cidade:', error);
      setMensagem('Erro de conexão com o servidor.');
    }
  }

  async function excluirCidade(reg) {
    if (
      !confirm(`Confirma excluir a cidade "${reg.cidade}"?`)
    ) {
      return;
    }

    try {
      const id = reg.idcidade ?? reg.id_cidade;

      const resp = await fetch(`/api/cidades/${id}`, {
        method: 'DELETE',
      });

      const data = await resp.json();

      if (!resp.ok) {
        alert(data.message || 'Erro ao excluir cidade.');
        return;
      }

      await carregarCidades();
    } catch (error) {
      console.error('Erro ao excluir cidade:', error);
      alert('Erro de conexão ao excluir.');
    }
  }

  const cidadesFiltradas = cidades.filter((registro) => {
    if (!filtro.trim()) return true;

    const texto = filtro.trim().toLowerCase();

    return (
      (registro.cidade || '').toLowerCase().includes(texto) ||
      (registro.ddd || '').toLowerCase().includes(texto) ||
      (registro.estado || '').toLowerCase().includes(texto) ||
      (registro.uf || '').toLowerCase().includes(texto) ||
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
        }}
      >
        Consulta
      </Botao>

      <Botao onClick={abrirNovo}>
        Cadastrar cidade
      </Botao>
    </>
  );

  return (
    <PainelCadastro
      titulo="Cidades"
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
              ? 'Nova cidade'
              : 'Editar cidade'}
          </h3>

          <p
            style={{
              marginTop: 0,
              marginBottom: 16,
              fontSize: 13,
              color: '#6b7280',
            }}
          >
            Campos marcados com
            <span
              aria-hidden="true"
              style={requiredMarkStyle}
            >
              *
            </span>
            {' '}são obrigatórios.
          </p>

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
                rotulo="Cidade *"
                id="cidade"
                name="cidade"
                maxLength={60}
                required
                aria-required="true"
                maiusculas
                value={cidade}
                onChange={(e) =>
                  setCidade(e.target.value.toUpperCase())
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
                rotulo="DDD *"
                id="ddd"
                name="ddd"
                maxLength={3}
                inputMode="numeric"
                required
                aria-required="true"
                value={ddd}
                onChange={(e) =>
                  setDdd(e.target.value.replace(/\D/g, '').slice(0, 3))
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
                htmlFor="idestado"
                style={{
                  fontSize: 13,
                  color: '#111111',
                  fontWeight: 500,
                }}
              >
                Estado
                <span
                  aria-hidden="true"
                  style={requiredMarkStyle}
                >
                  *
                </span>
              </label>

              <select
                id="idestado"
                name="idestado"
                required
                aria-required="true"
                value={idEstado}
                onChange={(e) =>
                  setIdEstado(e.target.value)
                }
                style={selectStyle}
              >
                <option value="">
                  Selecione
                </option>

                {estados.map((registro) => (
                  <option
                    key={registro.id_estado ?? registro.idestado}
                    value={registro.id_estado ?? registro.idestado}
                  >
                    {registro.estado} - {registro.uf}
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

          {mensagem && (
            <p
              style={{
                marginTop: 12,
                fontSize: 14,
                color: '#dc2626',
              }}
            >
              {mensagem}
            </p>
          )}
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
                id="filtro-cidades"
                aria-label="Pesquisar cidades"
                placeholder="Filtrar por cidade, DDD, estado, UF ou usuário"
                value={filtro}
                onChange={(e) =>
                  setFiltro(e.target.value)
                }
              />
            </div>

            <Botao
              variante="secundario"
              tamanho="pequeno"
              onClick={() => setFiltro('')}
            >
              Limpar
            </Botao>
          </div>

          <Tabela
            titulo="Cidades cadastradas"
            colunas={colunasCidades}
            dados={cidadesFiltradas}
            chaveLinha={(registro) =>
              registro.id_cidade ?? registro.idcidade
            }
            mensagemVazia="Nenhuma cidade encontrada."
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
                  onClick={() => excluirCidade(registro)}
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