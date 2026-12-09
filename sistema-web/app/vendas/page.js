'use client';

import { useEffect, useMemo, useState } from 'react';
import Botao from '@/components/ui/Botao';
import Campo from '@/components/ui/Campo';
import CampoMoeda, { numeroMoeda } from '@/components/ui/CampoMoeda';
import ConsultaModal from '@/components/ui/ConsultaModal';
import PainelCadastro from '@/components/ui/PainelCadastro';
import Selecao from '@/components/ui/Selecao';
import Tabela from '@/components/ui/Tabela';
import { requisitar } from '@/lib/http';
import { formatarData } from '@/lib/useCadastro';
import { gerarParcelas, hojeBrasil } from '@/lib/compras-regras';
import { condicaoAVista, valorAPrazoCentavos, custoItemCentavos, reais } from '@/lib/vendas-regras';
import styles from './vendas.module.css';
import { formatarDocumento } from '@/lib/formatos';

// Tela de vendas. As regras valem também no servidor (app/api/vendas/route.js):
//   - não vende mais do que o saldo;
//   - sem cliente (consumidor final) só à vista;
//   - a prazo respeita o limite de crédito;
//   - preço do cadastro, desconto POR UNIDADE (o da linha é quantidade x desconto), sem vender abaixo do custo médio.

const aux = (tipo) => (filtro) =>
  requisitar(`/api/vendas/auxiliares?tipo=${tipo}&filtro=${encodeURIComponent(filtro)}`);
const buscarClientes = aux('clientes');
const buscarVendedores = aux('funcionarios');
const buscarProdutos = aux('produtos');

const qtdTexto = (v) =>
  Number(v || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const dataBR = (iso) => (iso ? String(iso).slice(0, 10).split('-').reverse().join('/') : '-');
const centavos = (valor) => Math.round(Number(valor || 0) * 100);

// Mesmo arredondamento da API (lib/compras-regras.js -> calcularItens)
function calcularItem(item) {
  const qtd = Math.round(Number(item.quantidade) * 100);
  const preco = centavos(item.preco_venda);
  const bruto = Math.floor((qtd * preco + 50) / 100);
  // item.desconto é o desconto de CADA unidade; o desconto da linha é quantidade x esse valor
  const descontoUnitario = centavos(item.desconto);
  const desconto = Math.round((qtd * descontoUnitario) / 100);
  return {
    bruto, preco, descontoUnitario, desconto, total: bruto - desconto,
    custo: custoItemCentavos(item.custo_medio, item.quantidade),
  };
}

const colunasCliente = [
  { titulo: 'Cliente', renderizar: (r) => r.nome },
  { titulo: 'CPF/CNPJ', renderizar: (r) => formatarDocumento(r.cpf || r.cnpj) },
  { titulo: 'Limite', renderizar: (r) => reais(centavos(r.limite)) },
  { titulo: 'Em aberto', renderizar: (r) => reais(centavos(r.em_aberto)) },
];
const colunasVendedor = [{ titulo: 'Vendedor', renderizar: (r) => r.nome }];
const colunasProduto = [
  { titulo: 'Produto', renderizar: (r) => r.nome },
  { titulo: 'Unid.', renderizar: (r) => r.unidade },
  { titulo: 'Preço', renderizar: (r) => reais(centavos(r.preco_venda)) },
  { titulo: 'Saldo', renderizar: (r) => qtdTexto(r.saldo) },
];
const bloqueioProduto = (r) => {
  if (Number(r.saldo) <= 0) return 'Sem estoque';
  if (Number(r.preco_venda) <= 0) return 'Sem preço de venda';
  return '';
};

export default function VendasPage() {
  const [modo, setModo] = useState('nova');
  const [consulta, setConsulta] = useState(null); // 'cliente' | 'vendedor' | 'produto'

  // Nova venda
  const [cliente, setCliente] = useState(null);
  const [vendedor, setVendedor] = useState(null);
  const [condicoes, setCondicoes] = useState([]);
  const [idCondicao, setIdCondicao] = useState('');
  const [configParcelas, setConfigParcelas] = useState([]);
  const [produto, setProduto] = useState(null);
  const [quantidade, setQuantidade] = useState('1');
  const [desconto, setDesconto] = useState('');
  const [itens, setItens] = useState([]);
  const [observacoes, setObservacoes] = useState('');
  const [erroItem, setErroItem] = useState('');
  const [mensagem, setMensagem] = useState('');
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);

  // Consulta
  const [vendas, setVendas] = useState([]);
  const [filtro, setFiltro] = useState('');
  const [detalhe, setDetalhe] = useState(null);
  const [cancelando, setCancelando] = useState(null);

  useEffect(() => {
    requisitar('/api/vendas/auxiliares?tipo=condicoes&filtro=')
      .then(setCondicoes)
      .catch((e) => setErro(e.message));
  }, []);

  async function escolherCondicao(id) {
    setIdCondicao(id ? String(id) : '');
    setConfigParcelas([]);
    if (!id) return;
    try {
      setConfigParcelas(await requisitar(`/api/vendas/auxiliares?tipo=parcelas&id_condicao=${id}`));
    } catch (e) {
      setErro(e.message);
    }
  }

  // ---------- Cálculos da tela (os mesmos da API) ----------
  const linhas = useMemo(() => itens.map((i) => ({ ...i, ...calcularItem(i) })), [itens]);
  const totalProdutos = linhas.reduce((s, l) => s + l.bruto, 0);
  const totalDesconto = linhas.reduce((s, l) => s + l.desconto, 0);
  const total = totalProdutos - totalDesconto;
  const custoTotal = linhas.reduce((s, l) => s + l.custo, 0);

  const condicao = condicoes.find((c) => String(c.id) === idCondicao);
  const aVista = condicaoAVista(configParcelas);

  const previa = useMemo(() => {
    if (!condicao || !configParcelas.length || total <= 0) return { parcelas: [], erro: '' };
    try {
      return { parcelas: gerarParcelas(configParcelas, total, hojeBrasil(), condicao.num_parcelas), erro: '' };
    } catch (e) {
      return { parcelas: [], erro: e.message };
    }
  }, [condicao, configParcelas, total]);

  const aPrazo = valorAPrazoCentavos(previa.parcelas);
  const disponivel = cliente ? centavos(cliente.limite) - centavos(cliente.em_aberto) : 0;

  let avisoPagamento = '';
  if (condicao && configParcelas.length) {
    if (!cliente && !aVista) avisoPagamento = 'Venda a prazo exige cliente. Selecione um cliente ou uma condição à vista.';
    else if (cliente && aPrazo > 0 && aPrazo > disponivel) {
      avisoPagamento = `Limite de crédito insuficiente: disponível ${reais(Math.max(disponivel, 0))}, ` +
        `esta venda a prazo ${reais(aPrazo)}.`;
    }
  }

  // ---------- Itens ----------
  const itemAtual = produto ? calcularItem({ ...produto, quantidade: numeroMoeda(quantidade), desconto: numeroMoeda(desconto) }) : null;

  function adicionarItem() {
    setErroItem('');
    if (!produto) return setErroItem('Selecione um produto.');
    const qtd = numeroMoeda(quantidade);
    if (!(qtd > 0)) return setErroItem('Informe a quantidade.');
    if (itens.some((i) => i.id_produto === produto.id)) {
      return setErroItem('Este produto já está na venda. Remova-o para lançar com outra quantidade.');
    }
    if (qtd > Number(produto.saldo)) {
      return setErroItem(`Estoque insuficiente: saldo de ${qtdTexto(produto.saldo)} ${produto.unidade}.`);
    }
    const calc = itemAtual;
    if (calc.descontoUnitario >= calc.preco) {
      return setErroItem(`O desconto por unidade deve ser menor que o preço (${reais(calc.preco)}).`);
    }
    if (calc.total < calc.custo) {
      return setErroItem(`Com esse desconto o item fica abaixo do custo (${reais(calc.custo)}). Diminua o desconto.`);
    }
    setItens((atual) => [...atual, {
      id_produto: produto.id, nome: produto.nome, unidade: produto.unidade,
      preco_venda: produto.preco_venda, custo_medio: produto.custo_medio, saldo: produto.saldo,
      quantidade: qtd, desconto: numeroMoeda(desconto),
    }]);
    setProduto(null);
    setQuantidade('1');
    setDesconto('');
  }

  function limparVenda() {
    setCliente(null);
    setVendedor(null);
    setIdCondicao('');
    setConfigParcelas([]);
    setProduto(null);
    setQuantidade('1');
    setDesconto('');
    setItens([]);
    setObservacoes('');
    setErroItem('');
    setErro('');
  }

  async function registrar() {
    setErro('');
    setMensagem('');
    if (!vendedor) return setErro('Selecione o vendedor.');
    if (!condicao) return setErro('Selecione a condição de pagamento.');
    if (!itens.length) return setErro('Adicione pelo menos um produto.');
    if (previa.erro) return setErro(previa.erro);
    if (avisoPagamento) return setErro(avisoPagamento);

    setSalvando(true);
    try {
      const resposta = await requisitar('/api/vendas', {
        method: 'POST',
        body: JSON.stringify({
          id_cliente: cliente?.id || null,
          id_funcionario: vendedor.id,
          id_condicao: condicao.id,
          observacoes,
          // a API recebe o desconto da linha (quantidade x desconto por unidade), como fica gravado
          itens: linhas.map((l) => ({
            id_produto: l.id_produto,
            quantidade: Number(l.quantidade).toFixed(2),
            valor_desconto: (l.desconto / 100).toFixed(2),
          })),
        }),
      });
      limparVenda();
      setMensagem(`${resposta.message} Total ${reais(centavos(resposta.valor_total))}, lucro ${reais(centavos(resposta.lucro))}.`);
    } catch (e) {
      setErro(e.message);
    } finally {
      setSalvando(false);
    }
  }

  // ---------- Consulta ----------
  async function carregarVendas(valor = filtro) {
    try {
      setVendas(await requisitar(`/api/vendas?filtro=${encodeURIComponent(valor.trim())}`));
    } catch (e) {
      setErro(e.message);
    }
  }

  function abrirConsulta() {
    setModo('consulta');
    setDetalhe(null);
    setCancelando(null);
    setMensagem('');
    setErro('');
    carregarVendas('');
    setFiltro('');
  }

  async function verVenda(id) {
    setErro('');
    setCancelando(null);
    try {
      setDetalhe(await requisitar(`/api/vendas?id=${id}`));
    } catch (e) {
      setErro(e.message);
    }
  }

  async function confirmarCancelamento() {
    setErro('');
    setMensagem('');
    try {
      const r = await requisitar(`/api/vendas?id=${cancelando.id_venda}`, { method: 'PATCH' });
      setMensagem(r.message);
      setCancelando(null);
      if (detalhe?.id_venda === cancelando.id_venda) await verVenda(cancelando.id_venda);
      await carregarVendas();
    } catch (e) {
      setErro(e.message);
    }
  }

  const colunasVendas = [
    { id: 'id', titulo: 'Nº', renderizar: (v) => v.id_venda },
    { id: 'data', titulo: 'Data', renderizar: (v) => dataBR(v.data_venda) },
    { id: 'cliente', titulo: 'Cliente', renderizar: (v) => v.cliente },
    { id: 'vendedor', titulo: 'Vendedor', renderizar: (v) => v.funcionario },
    { id: 'condicao', titulo: 'Condição', renderizar: (v) => v.cond_pagamento },
    { id: 'total', titulo: 'Total', renderizar: (v) => reais(centavos(v.valor_total)) },
    { id: 'lucro', titulo: 'Lucro', renderizar: (v) => reais(centavos(v.lucro)) },
    {
      id: 'status', titulo: 'Status',
      renderizar: (v) => (
        <span className={`${styles.status} ${v.status === 'CANCELADA' ? styles.cancelada : styles.registrada}`}>
          {v.status}
        </span>
      ),
    },
    { id: 'inclusao', titulo: 'Data inclusão', renderizar: (v) => formatarData(v.data_inclusao) },
  ];

  const acoes = (
    <>
      <Botao variante={modo === 'consulta' ? 'primario' : 'secundario'} onClick={abrirConsulta}>Consulta</Botao>
      <Botao variante={modo === 'nova' ? 'primario' : 'secundario'}
        onClick={() => { setModo('nova'); setMensagem(''); setErro(''); }}>
        Nova venda
      </Botao>
    </>
  );

  return (
    <PainelCadastro titulo="Vendas" tituloPagina="Vendas - Sistema da Loja" acoes={acoes}>
      {mensagem && <div className={styles.mensagem} role="status">{mensagem}</div>}
      {erro && <div className={styles.erro} role="alert">{erro}</div>}

      {modo === 'nova' && (
        <>
          <section className={styles.secao}>
            <h3>Cliente, vendedor e pagamento</h3>
            <div className={styles.gradeCabecalho}>
              <div className={styles.selecionado}>
                <label htmlFor="venda-cliente">Cliente</label>
                <div className={styles.caixaSelecao}>
                  <input id="venda-cliente" readOnly value={cliente ? `${cliente.id} - ${cliente.nome}` : 'CONSUMIDOR FINAL'} />
                  <Botao type="button" tamanho="pequeno" onClick={() => setConsulta('cliente')}>Consultar</Botao>
                  {cliente && (
                    <Botao type="button" tamanho="pequeno" variante="secundario" onClick={() => setCliente(null)}>
                      Limpar
                    </Botao>
                  )}
                </div>
                <span className={styles.info}>
                  {cliente
                    ? <>Limite <strong>{reais(centavos(cliente.limite))}</strong> · em aberto{' '}
                        <strong>{reais(centavos(cliente.em_aberto))}</strong> · disponível{' '}
                        <strong>{reais(Math.max(disponivel, 0))}</strong></>
                    : 'Sem cliente: só condição à vista.'}
                </span>
              </div>

              <div className={styles.selecionado}>
                <label htmlFor="venda-vendedor">Vendedor *</label>
                <div className={styles.caixaSelecao}>
                  <input id="venda-vendedor" readOnly value={vendedor ? `${vendedor.id} - ${vendedor.nome}` : ''}
                    placeholder="Selecione na consulta" />
                  <Botao type="button" tamanho="pequeno" onClick={() => setConsulta('vendedor')}>Consultar</Botao>
                </div>
              </div>

              <Selecao
                rotulo="Condição de pagamento *" id="venda-condicao" maxCh={20}
                value={idCondicao} onChange={(e) => escolherCondicao(e.target.value)}
                opcoes={condicoes.map((c) => ({ valor: String(c.id), rotulo: c.nome }))}
              />

              <Campo rotulo="Data da venda" id="venda-data" readOnly maxCh={10} value={dataBR(hojeBrasil())} />
            </div>
          </section>

          <section className={styles.secao}>
            <h3>Produtos</h3>
            <div className={styles.grade}>
              <div className={styles.selecionado}>
                <label htmlFor="venda-produto">Produto</label>
                <div className={styles.caixaSelecao}>
                  <input id="venda-produto" readOnly value={produto ? `${produto.id} - ${produto.nome}` : ''}
                    placeholder="Selecione na consulta" />
                  <Botao type="button" tamanho="pequeno" onClick={() => setConsulta('produto')}>Consultar</Botao>
                </div>
                {produto && (
                  <span className={styles.info}>
                    Preço <strong>{reais(centavos(produto.preco_venda))}</strong> · saldo disponível{' '}
                    <strong>{qtdTexto(produto.saldo)} {produto.unidade}</strong>
                  </span>
                )}
              </div>
              <CampoMoeda rotulo="Quantidade" id="venda-quantidade" maxCh={10} nomeCampo="A quantidade"
                value={quantidade} onChange={setQuantidade} />
              <CampoMoeda rotulo="Desconto por unidade (R$)" id="venda-desconto" maxCh={12} nomeCampo="O desconto por unidade"
                value={desconto} onChange={setDesconto} />
              <Campo rotulo="Total do item" id="venda-total-item" readOnly maxCh={13}
                value={itemAtual ? reais(itemAtual.total) : ''} />
              <Botao type="button" onClick={adicionarItem}>Adicionar produto</Botao>
            </div>
            {erroItem && <p className={styles.alerta} role="alert">{erroItem}</p>}

            <div className={styles.tabela}>
              <table aria-label="Itens da venda">
                <thead>
                  <tr>
                    <th>Item</th><th>Produto</th><th className={styles.num}>Quantidade</th>
                    <th className={styles.num}>Preço</th><th className={styles.num}>Desc. por unidade</th>
                    <th className={styles.num}>Desconto total</th><th className={styles.num}>Total</th><th>Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {linhas.length === 0 && (
                    <tr><td colSpan={8} className={styles.vazio}>Nenhum produto adicionado.</td></tr>
                  )}
                  {linhas.map((l, i) => (
                    <tr key={l.id_produto}>
                      <td>{i + 1}</td>
                      <td>{l.id_produto} - {l.nome}</td>
                      <td className={styles.num}>{qtdTexto(l.quantidade)} {l.unidade}</td>
                      <td className={styles.num}>{reais(centavos(l.preco_venda))}</td>
                      <td className={styles.num}>{reais(l.descontoUnitario)}</td>
                      <td className={styles.num}>{reais(l.desconto)}</td>
                      <td className={styles.num}>{reais(l.total)}</td>
                      <td>
                        <Botao type="button" variante="perigo" tamanho="pequeno"
                          onClick={() => setItens((atual) => atual.filter((x) => x.id_produto !== l.id_produto))}>
                          Remover
                        </Botao>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className={styles.totais}>
              <div>Produtos<strong>{reais(totalProdutos)}</strong></div>
              <div>Desconto<strong>{reais(totalDesconto)}</strong></div>
              <div>Lucro estimado<strong>{reais(total - custoTotal)}</strong></div>
              <div className={styles.totalGeral}>Total da venda<strong>{reais(total)}</strong></div>
            </div>
          </section>

          <section className={styles.secao}>
            <h3>Parcelas a receber</h3>
            <div className={styles.tabela}>
              <table aria-label="Parcelas da venda">
                <thead>
                  <tr><th>Parcela</th><th>Dias</th><th>Percentual</th><th>Forma de pagamento</th><th>Vencimento</th><th className={styles.num}>Valor</th></tr>
                </thead>
                <tbody>
                  {previa.parcelas.length === 0 && (
                    <tr><td colSpan={6} className={styles.vazio}>
                      {previa.erro || 'Selecione a condição de pagamento e adicione os produtos para calcular as parcelas.'}
                    </td></tr>
                  )}
                  {previa.parcelas.map((p) => (
                    <tr key={p.numero_parcela}>
                      <td>{p.numero_parcela}</td>
                      <td>{p.dias_vencimento}</td>
                      <td>{Number(p.percentual).toLocaleString('pt-BR')}%</td>
                      <td>{p.forma_pagamento}</td>
                      <td>{dataBR(p.vencimento)}</td>
                      <td className={styles.num}>{reais(centavos(p.valor))}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {avisoPagamento && <p className={styles.alerta}>{avisoPagamento}</p>}
            {!avisoPagamento && cliente && aPrazo > 0 && (
              <p className={styles.ok}>Dentro do limite: a prazo {reais(aPrazo)} de {reais(Math.max(disponivel, 0))} disponível.</p>
            )}
          </section>

          <section className={styles.secao}>
            <h3>Observações</h3>
            <textarea className={styles.observacoes} aria-label="Observações" maxLength={5000}
              value={observacoes} onChange={(e) => setObservacoes(e.target.value)} />
          </section>

          <div className={styles.rodape}>
            <Botao type="button" variante="secundario" onClick={limparVenda}>Limpar</Botao>
            <Botao type="button" onClick={registrar} carregando={salvando} textoCarregando="Registrando...">
              Registrar venda
            </Botao>
          </div>
        </>
      )}

      {modo === 'consulta' && (
        <>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginBottom: 16 }}>
            <div style={{ width: 420, maxWidth: '100%' }}>
              <Campo id="filtro-vendas" aria-label="Pesquisar vendas"
                placeholder="Nº da venda, cliente ou vendedor..." value={filtro}
                onChange={(e) => { setFiltro(e.target.value); carregarVendas(e.target.value); }} />
            </div>
            <Botao variante="secundario" tamanho="pequeno" onClick={() => { setFiltro(''); carregarVendas(''); }}>
              Limpar
            </Botao>
          </div>

          {cancelando && (
            <div className={styles.confirmacao}>
              <p>
                Cancelar a venda nº <strong>{cancelando.id_venda}</strong> ({cancelando.cliente},{' '}
                {reais(centavos(cancelando.valor_total))})? Os produtos voltam ao estoque e as parcelas em aberto são canceladas.
              </p>
              <div style={{ display: 'flex', gap: 8 }}>
                <Botao variante="perigo" onClick={confirmarCancelamento}>Sim, cancelar venda</Botao>
                <Botao variante="secundario" onClick={() => setCancelando(null)}>Voltar</Botao>
              </div>
            </div>
          )}

          <Tabela
            titulo="Vendas registradas"
            colunas={colunasVendas}
            dados={vendas}
            chaveLinha={(v) => v.id_venda}
            mensagemVazia="Nenhuma venda encontrada."
            renderizarAcoes={(v) => (
              <>
                <Botao tamanho="pequeno" onClick={() => verVenda(v.id_venda)}>Ver</Botao>
                {v.status === 'REGISTRADA' && (
                  <Botao tamanho="pequeno" variante="perigo" onClick={() => { setCancelando(v); setMensagem(''); setErro(''); }}>
                    Cancelar
                  </Botao>
                )}
              </>
            )}
          />

          {detalhe && (
            <section className={styles.secao}>
              <h3>
                Venda nº {detalhe.id_venda} — {dataBR(detalhe.data_venda)}{' '}
                <span className={`${styles.status} ${detalhe.status === 'CANCELADA' ? styles.cancelada : styles.registrada}`}>
                  {detalhe.status}
                </span>
              </h3>
              <p className={styles.info}>
                Cliente <strong>{detalhe.cliente}</strong> · vendedor <strong>{detalhe.funcionario}</strong> ·
                condição <strong>{detalhe.cond_pagamento}</strong>
                {detalhe.data_cancelamento && <> · cancelada em <strong>{formatarData(detalhe.data_cancelamento)}</strong></>}
              </p>
              {detalhe.observacoes && <p className={styles.info}>Observações: {detalhe.observacoes}</p>}

              <div className={styles.tabela}>
                <table aria-label="Itens da venda consultada">
                  <thead>
                    <tr><th>Item</th><th>Produto</th><th className={styles.num}>Quantidade</th><th className={styles.num}>Preço</th>
                      <th className={styles.num}>Desc. por unidade</th><th className={styles.num}>Desconto total</th>
                      <th className={styles.num}>Total</th><th className={styles.num}>Custo</th></tr>
                  </thead>
                  <tbody>
                    {detalhe.itens.map((i) => (
                      <tr key={i.numero_item}>
                        <td>{i.numero_item}</td>
                        <td>{i.id_produto} - {i.produto}</td>
                        <td className={styles.num}>{qtdTexto(i.quantidade)} {i.unidade}</td>
                        <td className={styles.num}>{reais(centavos(i.valor_unitario))}</td>
                        {/* o banco guarda o desconto da linha; por unidade = linha ÷ quantidade */}
                        <td className={styles.num}>{reais(Math.round(centavos(i.valor_desconto) / Number(i.quantidade || 1)))}</td>
                        <td className={styles.num}>{reais(centavos(i.valor_desconto))}</td>
                        <td className={styles.num}>{reais(centavos(i.valor_total))}</td>
                        <td className={styles.num}>{reais(custoItemCentavos(i.custo_unitario, i.quantidade))}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className={styles.tabela}>
                <table aria-label="Parcelas da venda consultada">
                  <thead>
                    <tr><th>Parcela</th><th>Forma</th><th>Vencimento</th><th className={styles.num}>Valor</th><th>Status</th></tr>
                  </thead>
                  <tbody>
                    {detalhe.parcelas.map((p) => (
                      <tr key={p.numero_parcela}>
                        <td>{p.numero_parcela}</td>
                        <td>{p.forma_pagamento}</td>
                        <td>{dataBR(p.vencimento)}</td>
                        <td className={styles.num}>{reais(centavos(p.valor))}</td>
                        <td>{p.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className={styles.totais}>
                <div>Desconto<strong>{reais(centavos(detalhe.valor_desconto))}</strong></div>
                <div>Custo<strong>{reais(centavos(detalhe.custo_total))}</strong></div>
                <div>Lucro<strong>{reais(centavos(detalhe.lucro))}</strong></div>
                <div className={styles.totalGeral}>Total<strong>{reais(centavos(detalhe.valor_total))}</strong></div>
              </div>
            </section>
          )}
        </>
      )}

      <ConsultaModal
        aberto={consulta === 'cliente'} titulo="Consultar cliente" carregar={buscarClientes}
        colunas={colunasCliente} idSelecionado={cliente?.id} onFechar={() => setConsulta(null)}
        onSelecionar={(r) => {
          setCliente(r);
          setConsulta(null);
          if (r.id_condicao) escolherCondicao(r.id_condicao); // sugere a condição do cadastro do cliente
        }}
      />
      <ConsultaModal
        aberto={consulta === 'vendedor'} titulo="Consultar vendedor" carregar={buscarVendedores}
        colunas={colunasVendedor} idSelecionado={vendedor?.id} onFechar={() => setConsulta(null)}
        onSelecionar={(r) => { setVendedor(r); setConsulta(null); }}
      />
      <ConsultaModal
        aberto={consulta === 'produto'} titulo="Consultar produto" carregar={buscarProdutos}
        colunas={colunasProduto} idSelecionado={produto?.id} bloqueio={bloqueioProduto}
        onFechar={() => setConsulta(null)}
        onSelecionar={(r) => { setProduto(r); setErroItem(''); setConsulta(null); }}
      />
    </PainelCadastro>
  );
}
