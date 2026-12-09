'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import Botao from '@/components/ui/Botao';
import Campo from '@/components/ui/Campo';

// Pop-up de consulta com colunas configuráveis (ex.: produto com preço e saldo).
//
// Uso:
//   <ConsultaModal aberto titulo="Consultar produto" onFechar={...}
//     carregar={(filtro) => requisitar(`/api/...&filtro=${filtro}`)}
//     colunas={[{ titulo: 'Saldo', renderizar: (r) => r.saldo }]}
//     bloqueio={(r) => (Number(r.saldo) <= 0 ? 'Sem estoque' : '')}
//     onSelecionar={(registro) => ...} />
//
// bloqueio(registro): texto mostrado no lugar do botão quando o registro não pode ser escolhido.

const overlay = {
  position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.45)',
  display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 3500, padding: 16,
};
const caixa = {
  width: '100%', maxWidth: 900, maxHeight: '90vh', overflowY: 'auto', backgroundColor: '#fff',
  color: '#111827', borderRadius: 8, boxShadow: '0 10px 30px rgba(0,0,0,0.20)', padding: 20,
};
const th = { borderBottom: '1px solid #d1d5db', textAlign: 'left', padding: 8, background: '#eef2f7' };
const td = { borderBottom: '1px solid #e5e7eb', padding: 8, whiteSpace: 'nowrap' };

export default function ConsultaModal({
  aberto, titulo, carregar, colunas, onSelecionar, onFechar, bloqueio, idSelecionado,
}) {
  const [filtro, setFiltro] = useState('');
  const [dados, setDados] = useState([]);
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);

  // Pesquisa ao abrir e a cada letra (com uma pequena espera para não chamar a API a cada tecla)
  useEffect(() => {
    if (!aberto) return undefined;
    let cancelado = false;
    const espera = setTimeout(async () => {
      setCarregando(true);
      try {
        const lista = await carregar(filtro.trim());
        if (!cancelado) { setDados(lista); setErro(''); }
      } catch (e) {
        if (!cancelado) { setDados([]); setErro(e.message); }
      } finally {
        if (!cancelado) setCarregando(false);
      }
    }, 250);
    return () => { cancelado = true; clearTimeout(espera); };
  }, [aberto, filtro, carregar]);

  if (!aberto) return null;

  const modal = (
    <div style={overlay} onClick={onFechar}>
      <div role="dialog" aria-modal="true" aria-label={titulo} style={caixa} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 16 }}>
          <h3 style={{ margin: 0 }}>{titulo}</h3>
          <Botao type="button" variante="perigo" tamanho="pequeno" onClick={onFechar}>Fechar</Botao>
        </div>

        <Campo
          id="consulta-modal-filtro"
          aria-label="Pesquisar"
          placeholder="Digite o código ou o nome..."
          autoFocus
          value={filtro}
          onChange={(e) => setFiltro(e.target.value)}
        />

        {erro && <p role="alert" style={{ color: '#dc2626', fontSize: 14 }}>{erro}</p>}

        <div style={{ overflowX: 'auto', marginTop: 16 }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
            <thead>
              <tr>
                <th style={th}>Código</th>
                {colunas.map((c) => <th key={c.titulo} style={th}>{c.titulo}</th>)}
                <th style={th}>Ações</th>
              </tr>
            </thead>
            <tbody>
              {dados.length === 0 && (
                <tr>
                  <td colSpan={colunas.length + 2} style={{ ...td, color: '#6b7280', textAlign: 'center' }}>
                    {carregando ? 'Consultando...' : 'Nenhum registro encontrado.'}
                  </td>
                </tr>
              )}
              {dados.map((registro) => {
                const motivo = bloqueio ? bloqueio(registro) : '';
                return (
                  <tr key={registro.id}
                    style={{ background: String(registro.id) === String(idSelecionado) ? '#dbeafe' : '#fff' }}>
                    <td style={td}>{registro.id}</td>
                    {colunas.map((c) => <td key={c.titulo} style={td}>{c.renderizar(registro)}</td>)}
                    <td style={td}>
                      {motivo ? (
                        <span style={{ color: '#b91c1c', fontSize: 13 }}>{motivo}</span>
                      ) : (
                        <Botao type="button" variante="sucesso" tamanho="pequeno" onClick={() => onSelecionar(registro)}>
                          Selecionar
                        </Botao>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p style={{ fontSize: 12, color: '#6b7280', marginTop: 8 }}>Até 100 resultados por pesquisa.</p>
      </div>
    </div>
  );

  return createPortal(modal, document.body);
}
