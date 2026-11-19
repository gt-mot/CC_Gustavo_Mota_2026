'use client';

import { useEffect, useState } from 'react';
import Botao from '@/components/ui/Botao';
import Campo from '@/components/ui/Campo';
import PainelCadastro from '@/components/ui/PainelCadastro';
import Tabela from '@/components/ui/Tabela';

function formatarData(data) {
  if (!data) return '-';

  const dataObj = new Date(data);

  if (Number.isNaN(dataObj.getTime())) return '-';

  return dataObj.toLocaleDateString('pt-BR');
}

const colunasCargos = [
  {
    id: 'id_cargo',
    titulo: 'ID',
    renderizar: (registro) => registro.id_cargo,
  },
  {
    id: 'cargo',
    titulo: 'Cargo',
    renderizar: (registro) => registro.cargo,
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

export default function CargosPage() {
  const usuario = 'ADMIN';

  const [cargos, setCargos] = useState([]);
  const [filtro, setFiltro] = useState('');
  const [modo, setModo] = useState('consulta');
  const [cargoEdicao, setCargoEdicao] = useState(null);
  const [cargo, setCargo] = useState('');
  const [mensagem, setMensagem] = useState('');

  async function lerResposta(resp) {
    const contentType = resp.headers.get('content-type') || '';
    const texto = await resp.text();

    if (!contentType.includes('application/json')) {
      console.error('Resposta não JSON:', texto);
      throw new Error('A API retornou HTML/texto em vez de JSON.');
    }

    return JSON.parse(texto);
  }

  async function carregarCargos(filtroLocal = '') {
    try {
      let url = '/api/cargos';

      if (filtroLocal.trim()) {
        const params = new URLSearchParams();
        params.append('filtro', filtroLocal);
        url += `?${params.toString()}`;
      }

      const resp = await fetch(url, {
        cache: 'no-store',
      });

      const data = await lerResposta(resp);

      if (!resp.ok) {
        console.error('Erro da API /api/cargos:', data);
        setCargos([]);
        return;
      }

      if (Array.isArray(data)) {
        setCargos(data);
      } else {
        console.error('Resposta inesperada de /api/cargos:', data);
        setCargos([]);
      }
    } catch (e) {
      console.error('Erro ao carregar cargos:', e);
      setCargos([]);
    }
  }

  useEffect(() => {
    carregarCargos();
  }, []);

  function abrirNovo() {
    setModo('novo');
    setCargoEdicao(null);
    setCargo('');
    setMensagem('');
  }

  function abrirEdicao(reg) {
    setModo('editar');
    setCargoEdicao(reg);
    setCargo(reg.cargo || '');
    setMensagem('');
  }

  function fecharForm() {
    setModo('consulta');
    setCargo('');
    setCargoEdicao(null);
    setMensagem('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setMensagem('');

    try {
      if (!cargo.trim()) {
        setMensagem('Informe o cargo.');
        return;
      }

      if (modo === 'novo') {
        const resp = await fetch('/api/cargos', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ cargo, usuario }),
        });

        const data = await lerResposta(resp);

        if (!resp.ok) {
          setMensagem(data.message || 'Erro ao salvar.');
          return;
        }
      } else if (modo === 'editar' && cargoEdicao) {
        const resp = await fetch(
          `/api/cargos/${cargoEdicao.id_cargo}`,
          {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ cargo, usuario }),
          }
        );

        const data = await lerResposta(resp);

        if (!resp.ok) {
          setMensagem(data.message || 'Erro ao atualizar.');
          return;
        }
      }

      await carregarCargos(filtro);
      fecharForm();
    } catch (error) {
      console.error('Erro ao salvar cargo:', error);
      setMensagem(error.message || 'Erro ao salvar cargo.');
    }
  }

  async function excluirCargo(reg) {
    if (!confirm(`Confirma excluir o cargo "${reg.cargo}"?`)) {
      return;
    }

    try {
      const resp = await fetch(`/api/cargos/${reg.id_cargo}`, {
        method: 'DELETE',
      });

      const data = await lerResposta(resp);

      if (!resp.ok) {
        alert(data.message || 'Erro ao excluir cargo.');
        return;
      }

      await carregarCargos(filtro);
    } catch (error) {
      console.error('Erro ao excluir cargo:', error);
      alert(error.message || 'Erro ao excluir cargo.');
    }
  }

  function limparFiltro() {
    setFiltro('');
    carregarCargos('');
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
        }}
      >
        Consulta
      </Botao>

      <Botao onClick={abrirNovo}>
        Cadastrar cargo
      </Botao>
    </>
  );

  return (
    <PainelCadastro
      titulo="Cargos"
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
            {modo === 'novo' ? 'Novo cargo' : 'Editar cargo'}
          </h3>

          <Campo
            rotulo="Cargo"
            id="cargo"
            name="cargo"
            largura="compacto"
            maxLength={30}
            required
            maiusculas
            value={cargo}
            onChange={(e) =>
              setCargo(e.target.value.toUpperCase())
            }
          />

          <div
            style={{
              display: 'flex',
              justifyContent: 'flex-end',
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
              gap: 8,
              alignItems: 'center',
            }}
          >
            <Campo
              id="filtro-cargos"
              aria-label="Pesquisar cargos"
              largura="compacto"
              maiusculas
              value={filtro}
              onChange={(e) => {
                const valor = e.target.value.toUpperCase();
                setFiltro(valor);
                carregarCargos(valor);
              }}
            />

            <Botao
              variante="secundario"
              tamanho="pequeno"
              onClick={limparFiltro}
            >
              Limpar
            </Botao>
          </div>

          <Tabela
            titulo="Cargos cadastrados"
            colunas={colunasCargos}
            dados={cargos}
            chaveLinha={(registro) => registro.id_cargo}
            mensagemVazia="Nenhum cargo encontrado."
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
                  onClick={() => excluirCargo(registro)}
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