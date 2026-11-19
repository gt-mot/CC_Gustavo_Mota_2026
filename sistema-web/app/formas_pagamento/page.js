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

  return new Date(data).toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

const colunasFormas = [
  {
    id: 'id_forma_pagamento',
    titulo: 'ID',
    renderizar: (registro) => registro.id_forma_pagamento,
  },
  {
    id: 'forma_pagamento',
    titulo: 'Forma de pagamento',
    renderizar: (registro) => registro.forma_pagamento,
  },
  {
    id: 'ativo',
    titulo: 'Ativo',
    renderizar: (registro) => (registro.ativo ? 'SIM' : 'NÃO'),
  },
  {
    id: 'data_inclusao',
    titulo: 'Data Inclusão',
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

export default function FormasPagamentoPage() {
  const usuarioPadrao = 'ADMIN';

  const [formas, setFormas] = useState([]);
  const [filtro, setFiltro] = useState('');
  const [modo, setModo] = useState('consulta');
  const [formaEdicao, setFormaEdicao] = useState(null);

  const [formaPagamento, setFormaPagamento] = useState('');
  const [ativo, setAtivo] = useState(true);
  const [mensagem, setMensagem] = useState('');
  const [erro, setErro] = useState('');

  async function carregarFormas(filtroLocal) {
    try {
      let url = '/api/formas_pagamento';

      if (filtroLocal && filtroLocal.trim()) {
        const params = new URLSearchParams();
        params.append('filtro', filtroLocal.trim());
        url += `?${params.toString()}`;
      }

      const resp = await fetch(url);
      const data = await resp.json();

      if (Array.isArray(data)) {
        setFormas(data);
      } else if (data && Array.isArray(data.data)) {
        setFormas(data.data);
      } else {
        setFormas([]);
      }
    } catch (error) {
      console.error('Erro ao carregar formas de pagamento:', error);
      setFormas([]);
    }
  }

  useEffect(() => {
    carregarFormas();
  }, []);

  function limparFormulario() {
    setFormaPagamento('');
    setAtivo(true);
    setMensagem('');
    setErro('');
    setFormaEdicao(null);
  }

  function abrirNovo() {
    limparFormulario();
    setModo('novo');
  }

  function abrirEdicao(reg) {
    setModo('editar');
    setFormaEdicao(reg);
    setFormaPagamento(reg.forma_pagamento || '');
    setAtivo(reg.ativo === 0 ? false : true);
    setMensagem('');
    setErro('');
  }

  function fecharForm() {
    limparFormulario();
    setModo('consulta');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setMensagem('');
    setErro('');

    if (!formaPagamento.trim()) {
      setErro('Forma de pagamento obrigatória.');
      return;
    }

    const payload = {
      forma_pagamento: formaPagamento.trim().toUpperCase(),
      ativo,
      usuario: usuarioPadrao,
    };

    try {
      let resp;

      if (modo === 'editar' && formaEdicao) {
        resp = await fetch(
          `/api/formas_pagamento/${formaEdicao.id_forma_pagamento}`,
          {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          }
        );
      } else {
        resp = await fetch('/api/formas_pagamento', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      }

      const data = await resp.json();

      if (!resp.ok) {
        setErro(data.message || 'Erro ao salvar forma de pagamento.');
        return;
      }

      const mensagemSucesso =
        modo === 'editar'
          ? 'Forma de pagamento atualizada com sucesso!'
          : 'Forma de pagamento cadastrada com sucesso!';

      await carregarFormas(filtro);
      fecharForm();
      setMensagem(mensagemSucesso);
    } catch (error) {
      console.error('Erro ao salvar forma de pagamento:', error);
      setErro('Erro de conexão com o servidor.');
    }
  }

  async function excluirForma(reg) {
    if (
      !confirm(
        `Confirma excluir a forma de pagamento "${reg.forma_pagamento}"?`
      )
    ) {
      return;
    }

    try {
      const resp = await fetch(
        `/api/formas_pagamento/${reg.id_forma_pagamento}`,
        {
          method: 'DELETE',
        }
      );

      const data = await resp.json();

      if (!resp.ok) {
        alert(data.message || 'Erro ao excluir forma de pagamento.');
        return;
      }

      await carregarFormas(filtro);
    } catch (error) {
      console.error('Erro ao excluir forma de pagamento:', error);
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
        Cadastrar forma de pagamento
      </Botao>
    </>
  );

  return (
    <PainelCadastro
      titulo="Formas de Pagamento"
      acoes={acoesCabecalho}
    >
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
              ? 'Nova forma de pagamento'
              : 'Editar forma de pagamento'}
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
                rotulo="Forma de pagamento"
                id="formaPagamento"
                name="forma_pagamento"
                maxLength={50}
                required
                maiusculas
                value={formaPagamento}
                onChange={(e) =>
                  setFormaPagamento(e.target.value.toUpperCase())
                }
              />
            </div>

            {modo === 'editar' && (
              <div
                style={{
                  flex: '1 1 160px',
                  minWidth: 0,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 4,
                }}
              >
                <label
                  htmlFor="ativo"
                  style={{
                    fontSize: 13,
                    color: '#111111',
                    fontWeight: 500,
                  }}
                >
                  Ativo
                </label>

                <select
                  id="ativo"
                  name="ativo"
                  value={ativo ? 'S' : 'N'}
                  onChange={(e) =>
                    setAtivo(e.target.value === 'S')
                  }
                  style={selectStyle}
                >
                  <option value="S">SIM</option>
                  <option value="N">NÃO</option>
                </select>
              </div>
            )}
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
            <Campo
              id="filtro-formas-pagamento"
              aria-label="Pesquisar formas de pagamento"
              placeholder="Digite descrição ou usuário..."
              largura="compacto"
              value={filtro}
              onChange={(e) => {
                const valor = e.target.value;
                setFiltro(valor);
                carregarFormas(valor);
              }}
            />

            <Botao
              variante="secundario"
              tamanho="pequeno"
              onClick={() => {
                setFiltro('');
                carregarFormas('');
              }}
            >
              Limpar
            </Botao>
          </div>

          <Tabela
            titulo="Formas de pagamento cadastradas"
            colunas={colunasFormas}
            dados={formas}
            chaveLinha={(registro) =>
              registro.id_forma_pagamento
            }
            mensagemVazia="Nenhuma forma de pagamento encontrada."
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
                  onClick={() => excluirForma(registro)}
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