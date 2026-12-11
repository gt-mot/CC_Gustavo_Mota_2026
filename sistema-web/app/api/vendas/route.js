import { NextResponse } from 'next/server';
import { getConnection } from '@/lib/db';
import { inteiro, calcularItens, gerarParcelas, valorSQL, hojeBrasil } from '@/lib/compras-regras';
import { condicaoAVista, valorAPrazoCentavos, custoItemCentavos, reais } from '@/lib/vendas-regras';
import { saida, estornoSaida } from '@/lib/estoque';
import { usuarioDaRequisicao } from '@/lib/sessao';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// Regras da venda:
//   1. Não vende mais do que o saldo do produto (lib/estoque.js -> saida).
//   2. Sem cliente ("consumidor final") só à vista.
//   3. Venda a prazo respeita o limite de crédito do cliente
//      (parcelas a prazo em aberto + parcelas a prazo desta venda <= limite).
//   4. O preço vem do cadastro do produto (a tela não manda preço); o desconto é por item
//      e o item não pode ficar abaixo do custo médio.
//   5. Cancelamento devolve ao estoque e cancela as parcelas em aberto
//      (bloqueado se alguma parcela já foi recebida).


const selecionar = `SELECT v.id_venda, DATE_FORMAT(v.data_venda, '%Y-%m-%d') AS data_venda,
  v.id_cliente, COALESCE(c.cliente, 'CONSUMIDOR FINAL') AS cliente,
  v.id_funcionario, f.funcionario, v.id_condicao, cp.cond_pagamento,
  v.valor_produtos, v.valor_desconto, v.valor_total, v.custo_total,
  (v.valor_total - v.custo_total) AS lucro, v.status, v.observacoes,
  v.data_cancelamento, v.data_inclusao, v.data_alteracao, v.usuario
  FROM vendas v
  LEFT JOIN clientes c ON c.id_cliente = v.id_cliente
  JOIN funcionarios f ON f.id_funcionario = v.id_funcionario
  JOIN condicao_pagamento cp ON cp.id_condicao = v.id_condicao`;

function texto(valor, nome, limite) {
  const resultado = String(valor ?? '').trim();
  if (resultado.length > limite) throw new Error(`${nome}: máximo de ${limite} caracteres.`);
  return resultado;
}

async function fecharConexao(conn) {
  if (!conn) return;
  try {
    await conn.end();
  } catch (error) {
    console.error('Vendas: erro ao fechar conexão:', error);
  }
}

async function desfazer(conn, transacao) {
  if (!transacao || !conn) return;
  try {
    await conn.rollback();
  } catch (error) {
    console.error('Rollback de vendas:', error);
  }
}

// Erro de regra (Error sem code) -> 400 com a mensagem; erro do banco -> 500
function responderErro(error, acao) {
  console.error(`Vendas: ${acao}:`, error);
  const erroBanco = Boolean(error.code);
  return NextResponse.json(
    { message: erroBanco ? `Erro ao ${acao}. Confira o terminal do servidor.` : error.message },
    { status: erroBanco ? 500 : 400 }
  );
}

export async function GET(request) {
  let conn;
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    conn = await getConnection();

    if (id) {
      const numId = inteiro(id, 'Venda');
      const [rows] = await conn.execute(`${selecionar} WHERE v.id_venda = ?`, [numId]);
      if (!rows.length) {
        return NextResponse.json({ message: 'Venda não encontrada.' }, { status: 404 });
      }

      const [itens] = await conn.execute(
        `SELECT i.numero_item, i.id_produto, p.produto, p.unidade, i.quantidade, i.valor_unitario,
                i.valor_desconto, i.valor_total, i.custo_unitario
         FROM vendas_itens i
         JOIN produtos p ON p.id_produto = i.id_produto
         WHERE i.id_venda = ?
         ORDER BY i.numero_item`,
        [numId]
      );

      const [parcelas] = await conn.execute(
        `SELECT cr.numero_parcela, cr.id_forma_pagamento, f.forma_pagamento, cr.dias_vencimento,
                cr.percentual, cr.valor, DATE_FORMAT(cr.vencimento, '%Y-%m-%d') AS vencimento, cr.status
         FROM contas_receber cr
         JOIN formas_pagamento f ON f.id_forma_pagamento = cr.id_forma_pagamento
         WHERE cr.id_venda = ?
         ORDER BY cr.numero_parcela`,
        [numId]
      );

      return NextResponse.json({ ...rows[0], itens, parcelas });
    }

    const filtro = (searchParams.get('filtro') || '').trim().slice(0, 100);
    const termo = `%${filtro}%`;
    const [rows] = await conn.execute(
      `${selecionar}
       WHERE ? = '' OR CAST(v.id_venda AS CHAR) = ? OR c.cliente LIKE ? OR f.funcionario LIKE ?
         OR (c.id_cliente IS NULL AND 'CONSUMIDOR FINAL' LIKE ?)
       ORDER BY v.id_venda DESC
       LIMIT 100`,
      [filtro, filtro, termo, termo, termo]
    );
    return NextResponse.json(rows);
  } catch (error) {
    return responderErro(error, 'consultar vendas');
  } finally {
    await fecharConexao(conn);
  }
}

export async function POST(request) {
  const USUARIO = usuarioDaRequisicao(request);
  let conn;
  let transacao = false;

  try {
    const body = await request.json();

    const funcionarioId = inteiro(body.id_funcionario, 'Vendedor');
    const condicaoId = inteiro(body.id_condicao, 'Condição de pagamento');
    const clienteId = body.id_cliente ? inteiro(body.id_cliente, 'Cliente') : null;
    const observacoes = texto(body.observacoes, 'Observações', 5000);

    if (!Array.isArray(body.itens) || !body.itens.length) {
      throw new Error('Adicione pelo menos um produto.');
    }
    // A tela manda só produto, quantidade e desconto; o preço vem do cadastro
    const pedidos = body.itens.map((item, indice) => ({
      id_produto: inteiro(item.id_produto, `Item ${indice + 1}: produto`),
      quantidade: item.quantidade,
      valor_desconto: item.valor_desconto || '0',
    }));

    const hoje = hojeBrasil();
    conn = await getConnection();
    await conn.beginTransaction();
    transacao = true;

    // Vendedor
    const [funcionarios] = await conn.execute(
      "SELECT funcionario, DATE_FORMAT(data_demitido, '%Y-%m-%d') AS data_demitido FROM funcionarios WHERE id_funcionario = ?",
      [funcionarioId]
    );
    if (!funcionarios.length) throw new Error('Vendedor não encontrado.');
    if (funcionarios[0].data_demitido && funcionarios[0].data_demitido <= hoje) {
      throw new Error(`O funcionário ${funcionarios[0].funcionario} está demitido e não pode registrar vendas.`);
    }

    // Condição de pagamento e suas parcelas
    const [condicoes] = await conn.execute(
      'SELECT cond_pagamento, num_parcelas, ativo FROM condicao_pagamento WHERE id_condicao = ?',
      [condicaoId]
    );
    if (!condicoes.length || !condicoes[0].ativo) throw new Error('Condição de pagamento inexistente ou inativa.');

    const [configuracao] = await conn.execute(
      `SELECT p.numero_parcela, p.dias_vencimento, p.percentual, p.id_forma_pagamento,
              f.forma_pagamento, f.ativo AS forma_ativa
       FROM condicao_pagamento_parcelas p
       JOIN formas_pagamento f ON f.id_forma_pagamento = p.id_forma_pagamento
       WHERE p.id_condicao = ?
       ORDER BY p.numero_parcela`,
      [condicaoId]
    );
    if (configuracao.some((p) => !p.forma_ativa)) {
      throw new Error('A condição de pagamento tem uma forma de pagamento inativa.');
    }
    const aVista = condicaoAVista(configuracao);

    // Cliente (travado para a conferência do limite de crédito não correr em paralelo)
    let cliente = null;
    if (clienteId) {
      const [clientes] = await conn.execute(
        'SELECT id_cliente, cliente, limiteCredito FROM clientes WHERE id_cliente = ? FOR UPDATE',
        [clienteId]
      );
      if (!clientes.length) throw new Error('Cliente não encontrado.');
      cliente = clientes[0];
    } else if (!aVista) {
      throw new Error('Venda a prazo exige um cliente cadastrado. Para consumidor final, use uma condição à vista.');
    }

    // Produtos: trava na ordem do id (evita impasse entre duas vendas) e pega preço e custo
    const produtos = new Map();
    for (const idProduto of [...new Set(pedidos.map((p) => p.id_produto))].sort((a, b) => a - b)) {
      const [rows] = await conn.execute(
        'SELECT id_produto, produto, preco_venda, custo_medio, saldo FROM produtos WHERE id_produto = ? FOR UPDATE',
        [idProduto]
      );
      if (!rows.length) throw new Error(`Produto ${idProduto} não encontrado.`);
      if (Number(rows[0].preco_venda) <= 0) {
        throw new Error(`O produto ${idProduto} - ${rows[0].produto} está sem preço de venda no cadastro.`);
      }
      produtos.set(idProduto, rows[0]);
    }

    const linhas = calcularItens(pedidos.map((p) => ({
      ...p, valor_unitario: produtos.get(p.id_produto).preco_venda,
    })));

    // Confere tudo ANTES de gravar: um INSERT desfeito ainda consumiria o número da venda
    for (const linha of linhas) {
      const p = produtos.get(linha.id_produto);

      // Estoque (saida() confere de novo, como última barreira)
      if (Math.round(Number(linha.quantidade) * 100) > Math.round(Number(p.saldo) * 100)) {
        throw new Error(
          `Estoque insuficiente para o produto ${p.id_produto} - ${p.produto}. ` +
          `Saldo atual: ${Number(p.saldo).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}; ` +
          `quantidade pedida: ${Number(linha.quantidade).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}.`
        );
      }

      // Não vende abaixo do custo médio
      const custo = custoItemCentavos(p.custo_medio, linha.quantidade);
      if (linha.total_centavos < custo) {
        throw new Error(
          `Item ${linha.numero_item} (${p.produto}): com o desconto o item fica em ${reais(linha.total_centavos)}, ` +
          `abaixo do custo de ${reais(custo)}. Diminua o desconto.`
        );
      }
    }

    const produtosCentavos = linhas.reduce((s, l) => s + l.bruto_centavos, 0);
    const descontoCentavos = linhas.reduce((s, l) => s + l.desconto_centavos, 0);
    const totalCentavos = produtosCentavos - descontoCentavos;
    const parcelas = gerarParcelas(configuracao, totalCentavos, hoje, condicoes[0].num_parcelas);

    // Limite de crédito (só a parte a prazo conta)
    const aPrazo = valorAPrazoCentavos(parcelas);
    if (aPrazo > 0) {
      const [abertas] = await conn.execute(
        `SELECT COALESCE(SUM(cr.valor), 0) AS em_aberto
         FROM contas_receber cr
         JOIN vendas v ON v.id_venda = cr.id_venda
         WHERE v.id_cliente = ? AND cr.status = 'ABERTA' AND cr.dias_vencimento > 0`,
        [cliente.id_cliente]
      );
      const limite = Math.round(Number(cliente.limiteCredito) * 100);
      const emAberto = Math.round(Number(abertas[0].em_aberto) * 100);
      if (emAberto + aPrazo > limite) {
        throw new Error(
          `Limite de crédito insuficiente para ${cliente.cliente}. Limite: ${reais(limite)}; ` +
          `em aberto: ${reais(emAberto)}; disponível: ${reais(Math.max(limite - emAberto, 0))}; ` +
          `esta venda a prazo: ${reais(aPrazo)}.`
        );
      }
    }

    const [result] = await conn.execute(
      `INSERT INTO vendas (data_venda, id_cliente, id_funcionario, id_condicao,
         valor_produtos, valor_desconto, valor_total, custo_total, status, observacoes, usuario)
       VALUES (?, ?, ?, ?, ?, ?, ?, 0, 'REGISTRADA', ?, ?)`,
      [hoje, clienteId, funcionarioId, condicaoId,
       valorSQL(produtosCentavos), valorSQL(descontoCentavos), valorSQL(totalCentavos),
       observacoes || null, USUARIO]
    );
    const idVenda = result.insertId;

    let custoTotal = 0;
    for (const linha of linhas) {
      // Baixa no estoque; devolve o custo médio do momento, que fica gravado no item
      const custoUnitario = await saida(conn, {
        idProduto: linha.id_produto, quantidade: linha.quantidade, usuario: USUARIO,
      });
      custoTotal += custoItemCentavos(custoUnitario, linha.quantidade);

      await conn.execute(
        `INSERT INTO vendas_itens (id_venda, numero_item, id_produto, quantidade, valor_unitario,
           valor_desconto, valor_total, custo_unitario, usuario)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [idVenda, linha.numero_item, linha.id_produto, linha.quantidade, linha.valor_unitario,
         linha.valor_desconto, valorSQL(linha.total_centavos), custoUnitario, USUARIO]
      );
    }

    await conn.execute('UPDATE vendas SET custo_total = ? WHERE id_venda = ?', [valorSQL(custoTotal), idVenda]);

    for (const p of parcelas) {
      await conn.execute(
        `INSERT INTO contas_receber (id_venda, numero_parcela, id_forma_pagamento, valor, vencimento,
           dias_vencimento, percentual, status, usuario)
         VALUES (?, ?, ?, ?, ?, ?, ?, 'ABERTA', ?)`,
        [idVenda, p.numero_parcela, p.id_forma_pagamento, p.valor, p.vencimento,
         p.dias_vencimento, p.percentual, USUARIO]
      );
    }

    await conn.commit();
    transacao = false;

    return NextResponse.json(
      {
        id_venda: idVenda,
        valor_total: valorSQL(totalCentavos),
        custo_total: valorSQL(custoTotal),
        lucro: valorSQL(totalCentavos - custoTotal),
        parcelas,
        message: `Venda nº ${idVenda} registrada. ${parcelas.length} parcela(s) a receber gerada(s).`,
      },
      { status: 201 }
    );
  } catch (error) {
    await desfazer(conn, transacao);
    return responderErro(error, 'registrar a venda');
  } finally {
    await fecharConexao(conn);
  }
}

// Cancela a venda: devolve os produtos ao estoque e cancela as parcelas em aberto.
// A venda e os itens continuam gravados, com status CANCELADA.
export async function PATCH(request) {
  const USUARIO = usuarioDaRequisicao(request);
  let conn;
  let transacao = false;

  try {
    const { searchParams } = new URL(request.url);
    const id = inteiro(searchParams.get('id'), 'Venda');

    conn = await getConnection();
    await conn.beginTransaction();
    transacao = true;

    const [vendas] = await conn.execute(
      'SELECT id_venda, status FROM vendas WHERE id_venda = ? FOR UPDATE',
      [id]
    );
    if (!vendas.length) throw new Error('Venda não encontrada.');
    if (vendas[0].status === 'CANCELADA') throw new Error('Esta venda já está cancelada.');

    const [recebidas] = await conn.execute(
      "SELECT COUNT(*) AS qtd FROM contas_receber WHERE id_venda = ? AND status = 'RECEBIDA'",
      [id]
    );
    if (Number(recebidas[0].qtd) > 0) {
      throw new Error('Esta venda tem parcela já recebida e não pode ser cancelada.');
    }

    const [itens] = await conn.execute(
      'SELECT id_produto, quantidade, custo_unitario FROM vendas_itens WHERE id_venda = ? ORDER BY id_produto',
      [id]
    );
    for (const item of itens) {
      await conn.execute('SELECT id_produto FROM produtos WHERE id_produto = ? FOR UPDATE', [item.id_produto]);
      await estornoSaida(conn, {
        idProduto: item.id_produto,
        quantidade: item.quantidade,
        custoUnitario: item.custo_unitario,
        usuario: USUARIO,
      });
    }

    await conn.execute(
      "UPDATE contas_receber SET status = 'CANCELADA', usuario = ? WHERE id_venda = ? AND status = 'ABERTA'",
      [USUARIO, id]
    );
    await conn.execute(
      "UPDATE vendas SET status = 'CANCELADA', data_cancelamento = CURRENT_TIMESTAMP, usuario = ? WHERE id_venda = ?",
      [USUARIO, id]
    );

    await conn.commit();
    transacao = false;
    return NextResponse.json({ message: `Venda nº ${id} cancelada. Produtos devolvidos ao estoque.` });
  } catch (error) {
    await desfazer(conn, transacao);
    return responderErro(error, 'cancelar a venda');
  } finally {
    await fecharConexao(conn);
  }
}
