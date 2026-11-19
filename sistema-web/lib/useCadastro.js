import { useCallback, useEffect, useState } from 'react';
import { requisitar } from '@/lib/http';

export function formatarData(data) {
  if (!data) return '-';
  const d = new Date(data);
  if (Number.isNaN(d.getTime())) return '-';
  return d.toLocaleString('pt-BR', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit', second: '2-digit',
  });
}

export const colunasAuditoria = [
  { id: 'data_inclusao', titulo: 'Data inclusão', renderizar: (r) => formatarData(r.data_inclusao) },
  { id: 'data_alteracao', titulo: 'Última alteração', renderizar: (r) => formatarData(r.data_alteracao) },
  { id: 'usuario', titulo: 'Usuário', renderizar: (r) => r.usuario || '-' },
];

export const normalizar = (s) =>
  String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().trim();

export function useCadastro(endpoint) {
  const [registros, setRegistros] = useState([]);
  const [filtro, setFiltro] = useState('');
  const [erroLista, setErroLista] = useState('');

  const carregar = useCallback(async (valor = '') => {
    try {
      const q = valor.trim() ? `?filtro=${encodeURIComponent(valor.trim())}` : '';
      setRegistros(await requisitar(`${endpoint}${q}`));
      setErroLista('');
    } catch (error) {
      setRegistros([]);
      setErroLista(error.message);
    }
  }, [endpoint]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  async function salvar(id, payload) {
    const resposta = await requisitar(id ? `${endpoint}/${id}` : endpoint, {
      method: id ? 'PUT' : 'POST',
      body: JSON.stringify(payload),
    });
    await carregar(filtro);
    return resposta;
  }

  async function excluir(id) {
    const resposta = await requisitar(`${endpoint}/${id}`, { method: 'DELETE' });
    await carregar(filtro);
    return resposta;
  }

  function pesquisar(valor) {
    setFiltro(valor);
    carregar(valor);
  }

  return { registros, filtro, pesquisar, salvar, excluir, erroLista };
}

export function useOpcoes(tipo) {
  const [lista, setLista] = useState([]);

  const recarregar = useCallback(async () => {
    try {
      const dados = await requisitar(`/api/opcoes/${tipo}`);
      setLista(dados);
      return dados;
    } catch (error) {
      console.error(`Erro ao carregar ${tipo}:`, error);
      return [];
    }
  }, [tipo]);

  useEffect(() => {
    recarregar();
  }, [recarregar]);

  return { lista, recarregar };
}