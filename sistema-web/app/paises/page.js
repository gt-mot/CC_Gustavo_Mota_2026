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

  return dataObj.toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

const colunasPaises = [
  {
    id: 'id_pais',
    titulo: 'ID',
    renderizar: (registro) =>
      registro.idpais || registro.id_pais,
  },
  {
    id: 'pais',
    titulo: 'País',
    renderizar: (registro) => registro.pais,
  },
  {
    id: 'sigla',
    titulo: 'Sigla',
    renderizar: (registro) => registro.sigla,
  },
  {
    id: 'ddi',
    titulo: 'DDI',
    renderizar: (registro) => registro.ddi,
  },
  {
    id: 'moeda',
    titulo: 'Moeda',
    renderizar: (registro) => registro.moeda,
  },
  {
    id: 'data_inclusao',
    titulo: 'Data inclusão',
    renderizar: (registro) =>
      formatarData(
        registro.datainclusao || registro.data_inclusao
      ),
  },
  {
    id: 'data_alteracao',
    titulo: 'Última alteração',
    renderizar: (registro) =>
      formatarData(
        registro.dataalteracao || registro.data_alteracao
      ),
  },
  {
    id: 'usuario',
    titulo: 'Usuário',
    renderizar: (registro) => registro.usuario || '-',
  },
];

export default function PaisesPage() {
  const usuario = 'ADMIN';

  const [paises, setPaises] = useState([]);
  const [filtro, setFiltro] = useState('');
  const [modo, setModo] = useState('consulta');
  const [paisEdicao, setPaisEdicao] = useState(null);

  const [pais, setPais] = useState('');
  const [sigla, setSigla] = useState('');
  const [ddi, setDdi] = useState('');
  const [moeda, setMoeda] = useState('');

  const [mensagem, setMensagem] = useState('');
  const [erro, setErro] = useState('');

  async function carregarPaises(filtroLocal = '') {
    try {
      let url = '/api/paises';

      if (filtroLocal.trim()) {
        const params = new URLSearchParams();
        params.append('filtro', filtroLocal.trim());
        url = `/api/paises?${params.toString()}`;
      }

      const resp = await fetch(url);
      const data = await resp.json();

      if (!resp.ok) {
        console.error('Erro da API /api/paises', data);
        setPaises([]);
        return;
      }

      if (Array.isArray(data)) {
        setPaises(data);
      } else if (data && Array.isArray(data.data)) {
        setPaises(data.data);
      } else {
        console.error('Resposta inesperada de /api/paises', data);
        setPaises([]);
      }
    } catch (e) {
      console.error('Erro ao carregar países', e);
      setPaises([]);
    }
  }

  useEffect(() => {
    carregarPaises();
  }, []);

  function limparFormulario() {
    setPais('');
    setSigla('');
    setDdi('');
    setMoeda('');
    setPaisEdicao(null);
    setMensagem('');
    setErro('');
  }

  function abrirNovo() {
    limparFormulario();
    setModo('novo');
  }

  function abrirEdicao(reg) {
    setModo('editar');
    setPaisEdicao(reg);
    setPais(reg.pais || '');
    setSigla(reg.sigla || '');
    setDdi(reg.ddi || '');
    setMoeda(reg.moeda || '');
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

    if (!pais.trim()) {
      setErro('País é obrigatório.');
      return;
    }

    if (!sigla.trim()) {
      setErro('Sigla é obrigatória.');
      return;
    }

    if (!ddi.trim()) {
      setErro('DDI é obrigatório.');
      return;
    }

    if (!moeda.trim()) {
      setErro('Moeda é obrigatória.');
      return;
    }

    try {
      const payload = {
        pais: pais.trim().toUpperCase(),
        sigla: sigla.trim().toUpperCase(),
        ddi: ddi.trim().toUpperCase(),
        moeda: moeda.trim().toUpperCase(),
        usuario,
      };

      let resp;

      if (modo === 'editar' && paisEdicao) {
        const id = paisEdicao.idpais || paisEdicao.id_pais;

        resp = await fetch(`/api/paises/${id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      } else {
        resp = await fetch('/api/paises', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      }

      const data = await resp.json();

      if (!resp.ok) {
        setErro(data.message || 'Erro ao salvar país.');
        return;
      }

      await carregarPaises(filtro);
      fecharForm();
    } catch (error) {
      console.error('Erro ao salvar país', error);
      setErro('Erro de conexão com o servidor.');
    }
  }

  async function excluirPais(reg) {
  const id = Number(reg.id_pais ?? reg.idpais);

  if (!Number.isSafeInteger(id) || id <= 0) {
    console.error('Registro com ID inválido:', reg);
    alert('Não foi possível identificar o país para excluir.');
    return;
  }

  if (!window.confirm(`Confirma excluir o país ${reg.pais}?`)) {
    return;
  }

  const url = `/api/paises/${id}`;

  try {
    const resp = await fetch(url, {
      method: 'DELETE',
      headers: {
        Accept: 'application/json',
      },
    });

    const tipoConteudo = resp.headers.get('content-type') || '';

    if (!tipoConteudo.includes('application/json')) {
      const respostaTexto = await resp.text();

      console.error('Resposta inesperada ao excluir país:', {
        urlSolicitada: url,
        urlResposta: resp.url,
        status: resp.status,
        tipoConteudo,
        resposta: respostaTexto.slice(0, 1000),
      });

      throw new Error(
        `A exclusão recebeu uma resposta que não é JSON ` +
        `(HTTP ${resp.status}). Confira o terminal e a rota ${url}.`
      );
    }

    const data = await resp.json();

    if (!resp.ok) {
      alert(data?.message || `Erro ao excluir país (HTTP ${resp.status}).`);
      return;
    }

    await carregarPaises(filtro);
    alert(data?.message || 'País excluído com sucesso.');
  } catch (error) {
    console.error('Erro ao excluir país:', error);
    alert(error.message || 'Não foi possível concluir a exclusão.');
  }
}

  function limparFiltro() {
    setFiltro('');
    carregarPaises('');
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
        Cadastrar país
      </Botao>
    </>
  );

  return (
    <PainelCadastro
      titulo="Países"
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
            {modo === 'novo' ? 'Novo país' : 'Editar país'}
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
                flex: '2 1 240px',
                minWidth: 0,
              }}
            >
              <Campo
                rotulo="País *"
                id="pais"
                name="pais"
                maxLength={50}
                required
                maiusculas
                value={pais}
                onChange={(e) =>
                  setPais(e.target.value.toUpperCase())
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
                rotulo="Sigla *"
                id="sigla"
                name="sigla"
                maxLength={3}
                required
                maiusculas
                value={sigla}
                onChange={(e) =>
                  setSigla(e.target.value.toUpperCase())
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
                rotulo="DDI *"
                id="ddi"
                name="ddi"
                maxLength={5}
                inputMode="numeric"
                required
                value={ddi}
                onChange={(e) =>
                  setDdi(e.target.value.replace(/[^\d+]/g, '').slice(0, 5))
                }
              />
            </div>

            <div
              style={{
                flex: '1.5 1 180px',
                minWidth: 0,
              }}
            >
              <Campo
                rotulo="Moeda *"
                id="moeda"
                name="moeda"
                maxLength={25}
                required
                maiusculas
                value={moeda}
                onChange={(e) =>
                  setMoeda(e.target.value.toUpperCase())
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
                width: 420,
                maxWidth: '100%',
                minWidth: 0,
              }}
            >
              <Campo
                id="filtro-paises"
                aria-label="Pesquisar países"
                placeholder="Digite país, sigla, ddi, moeda ou usuário..."
                maiusculas
                value={filtro}
                onChange={(e) => {
                  const valor = e.target.value;
                  setFiltro(valor);
                  carregarPaises(valor);
                }}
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
            titulo="Países cadastrados"
            colunas={colunasPaises}
            dados={paises}
            chaveLinha={(registro) =>
              registro.idpais || registro.id_pais
            }
            mensagemVazia="Nenhum país encontrado."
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
                  onClick={() => excluirPais(registro)}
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