import { NextResponse } from 'next/server';
import { getConnection } from '@/lib/db';
import { inteiro, calcularTotais, gerarParcelas, validarDatas, valorSQL, problemaTransporte } from '@/lib/compras-regras';
import { ratearCustoItens, entrada, estornoEntrada } from '@/lib/estoque';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const selecionar = `SELECT c.id_compra, c.modelo_nota, c.serie_nota, c.numero_nota,
  DATE_FORMAT(c.data_emissao, '%Y-%m-%d') AS data_emissao,
  DATE_FORMAT(c.data_entrada, '%Y-%m-%d') AS data_entrada,
  c.id_fornecedor, f.fornecedor, c.id_funcionario, fu.funcionario,
  c.id_condicao, cp.cond_pagamento, c.id_transportador, t.transportador,
  c.id_veiculo, CONCAT(v.veiculo, ' - ', v.placa) AS veiculo, c.modalidade_frete, c.valor_produtos,
  c.valor_frete, c.valor_seguro, c.outras_despesas, c.valor_desconto, c.valor_total,
  c.status, c.observacoes, c.base_vencimento, c.data_inclusao, c.data_alteracao, c.usuario
  FROM compras c
  JOIN fornecedores f ON f.id_fornecedor = c.id_fornecedor
  JOIN funcionarios fu ON fu.id_funcionario = c.id_funcionario
  JOIN condicao_pagamento cp ON cp.id_condicao = c.id_condicao
  LEFT JOIN transportadores t ON t.id_transportador = c.id_transportador
  LEFT JOIN veiculos v ON v.id_veiculo = c.id_veiculo`;

const SALDO_MAXIMO_CENTAVOS = 9999999999; // produtos.saldo DECIMAL(10,2)

const MODALIDADES = ['SEM_FRETE', 'COM_FRETE'];

// Data de hoje no fuso do Brasil, no formato AAAA-MM-DD
function hojeBrasil() {
  return new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' });
}

function dataValida(valor) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(valor ?? ''))) return false;
  const data = new Date(`${valor}T00:00:00Z`);
  return !Number.isNaN(data.getTime()) && data.toISOString().slice(0, 10) === valor;
}

// Emissão <= hoje; chegada >= emissão e <= hoje
function conferirDatas(emissao, chegada) {
  const hoje = hojeBrasil();
  if (!dataValida(emissao)) throw new Error('Informe uma data de emissão válida.');
  if (!dataValida(chegada)) throw new Error('Informe uma data de chegada válida.');
  if (emissao > hoje) throw new Error('A data de emissão não pode ser maior que a data atual.');
  if (chegada < emissao) throw new Error('A data de chegada não pode ser menor que a data de emissão.');
  if (chegada > hoje) throw new Error('A data de chegada não pode ser maior que a data atual.');
}

function texto(valor, nome, limite, obrigatorio = false) {
  const resultado = String(valor ?? '').trim();
  if ((obrigatorio && !resultado) || resultado.length > limite) {
    throw new Error(`${nome}: preenchimento inválido (máximo ${limite} caracteres).`);
  }
  return resultado;
}

async function fecharConexao(conn) {
  if (!conn) return;
  try {
    await conn.end();
  } catch (error) {
    console.error('Compras: erro ao fechar conexão:', error);
  }
}

async function desfazer(conn, transacao) {
  if (!transacao || !conn) return;
  try {
    await conn.rollback();
  } catch (error) {
    console.error('Rollback de compras:', error);
  }
}

export async function GET(request) {
  let conn;
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    conn = await getConnection();

    // Verifica se a nota já foi lançada (usado pela tela assim que a chave é preenchida)
    if (searchParams.get('verificar')) {
      const fornecedorId = inteiro(searchParams.get('id_fornecedor'), 'Fornecedor');
      const [rows] = await conn.execute(
        `SELECT id_compra, status FROM compras
         WHERE id_fornecedor = ? AND modelo_nota = ? AND serie_nota = ? AND numero_nota = ?
         LIMIT 1`,
        [
          fornecedorId,
          texto(searchParams.get('modelo'), 'Modelo', 2, true),
          texto(searchParams.get('serie'), 'Série', 3, true),
          texto(searchParams.get('numero'), 'Número da nota', 20, true),
        ]
      );
      return NextResponse.json(
        rows.length
          ? { existe: true, id_compra: rows[0].id_compra, status: rows[0].status }
          : { existe: false }
      );
    }

    if (id) {
      const numId = inteiro(id, 'Compra');
      const [rows] = await conn.execute(`${selecionar} WHERE c.id_compra = ?`, [numId]);
      if (!rows.length) {
        return NextResponse.json({ message: 'Compra não encontrada.' }, { status: 404 });
      }

      const [itens] = await conn.execute(
        `SELECT i.numero_item, i.id_produto, p.produto, i.quantidade, i.valor_unitario, i.valor_desconto, i.valor_total
         FROM compras_itens i
         JOIN produtos p ON p.id_produto = i.id_produto
         WHERE i.id_compra = ?
         ORDER BY i.numero_item`,
        [numId]
      );

      const [parcelas] = await conn.execute(
        `SELECT cp.numero_parcela, cp.id_forma_pagamento, f.forma_pagamento, cp.dias_vencimento,
                cp.percentual, cp.valor, DATE_FORMAT(cp.vencimento, '%Y-%m-%d') AS vencimento, cp.status
         FROM contas_pagar cp
         JOIN formas_pagamento f ON f.id_forma_pagamento = cp.id_forma_pagamento
         WHERE cp.id_pedido_compra = ?
         ORDER BY cp.numero_parcela`,
        [numId]
      );

      return NextResponse.json({ ...rows[0], itens, parcelas });
    }

    const filtro = (searchParams.get('filtro') || '').trim().slice(0, 100);
    const termo = `%${filtro}%`;
    const [rows] = await conn.execute(
      `${selecionar}
       WHERE c.numero_nota LIKE ? OR f.fornecedor LIKE ? OR CAST(c.id_compra AS CHAR) = ?
       ORDER BY c.id_compra DESC
       LIMIT 100`,
      [termo, termo, filtro]
    );

    return NextResponse.json(rows);
  } catch (error) {
    console.error('Compras: consulta:', error);
    return NextResponse.json(
      { message: error.code ? 'Erro ao consultar compras. Confira o terminal.' : error.message },
      { status: error.code ? 500 : 400 }
    );
  } finally {
    await fecharConexao(conn);
  }
}

export async function POST(request) {
  let conn;
  let transacao = false;

  try {
    const body = await request.json();

    const modelo = texto(body.modelo_nota, 'Modelo', 2, true);
    const serie = texto(body.serie_nota, 'Série', 3, true);
    const numero = texto(body.numero_nota, 'Número da nota', 20, true);
    // Modelo e número da nota só com números (a série não entra nesta regra)
    if (!/^\d+$/.test(modelo)) throw new Error('O modelo da nota deve conter apenas números.');
    if (!/^\d+$/.test(numero)) throw new Error('O número da nota deve conter apenas números.');

    conferirDatas(body.data_emissao, body.data_entrada);
    validarDatas(body.data_emissao, body.data_entrada);

    const fornecedorId = inteiro(body.id_fornecedor, 'Fornecedor');
    const funcionarioId = inteiro(body.id_funcionario, 'Funcionário');

    if (!['EMISSAO', 'CHEGADA'].includes(body.base_vencimento)) {
      throw new Error('Selecione a data-base dos vencimentos.');
    }
    const base = body.base_vencimento === 'EMISSAO' ? body.data_emissao : body.data_entrada;

    const calculo = calcularTotais(body.itens, body);
    const observacoes = texto(body.observacoes, 'Observações', 5000);
    const transportador = body.id_transportador ? inteiro(body.id_transportador, 'Transportador') : null;
    const veiculo = body.id_veiculo ? inteiro(body.id_veiculo, 'Veículo') : null;

    const modalidade = body.modalidade_frete || 'SEM_FRETE';
    if (!MODALIDADES.includes(modalidade)) throw new Error('Modalidade de frete inválida.');
    if (modalidade === 'SEM_FRETE' && calculo.frete > 0) {
      throw new Error('Selecione a modalidade de frete para informar um valor de frete.');
    }
    // Regra da modalidade (o dono do veículo é conferido depois, com o veículo travado)
    const erroTransporte = problemaTransporte({ modalidade, transportador, veiculo, frete: calculo.frete });
    if (erroTransporte) throw new Error(erroTransporte);

    conn = await getConnection();

    const [engines] = await conn.execute(
      `SELECT TABLE_NAME, ENGINE FROM information_schema.TABLES
       WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME IN ('compras','compras_itens','contas_pagar',
         'fornecedores','funcionarios','condicao_pagamento','condicao_pagamento_parcelas',
         'formas_pagamento','produtos','transportadores','veiculos')`
    );
    if (engines.length !== 11 || engines.some((r) => String(r.ENGINE).toUpperCase() !== 'INNODB')) {
      throw new Error('As 11 tabelas envolvidas precisam existir e utilizar InnoDB.');
    }

    const [indices] = await conn.execute(
      `SELECT INDEX_NAME, NON_UNIQUE, COLUMN_NAME, SEQ_IN_INDEX
       FROM information_schema.STATISTICS
       WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'compras'
       ORDER BY INDEX_NAME, SEQ_IN_INDEX`
    );
    const grupos = new Map();
    for (const r of indices) {
      if (Number(r.NON_UNIQUE) === 0) {
        grupos.set(r.INDEX_NAME, [...(grupos.get(r.INDEX_NAME) || []), r.COLUMN_NAME]);
      }
    }
    if (![...grupos.values()].some((cols) => cols.join(',') === 'id_fornecedor,modelo_nota,serie_nota,numero_nota')) {
      throw new Error('Execute primeiro a migração do índice único da identificação da compra.');
    }

    if (!(await temColuna(conn, 'compras_itens', 'custo_unitario')) ||
        !(await temColuna(conn, 'produtos', 'custo_medio'))) {
      throw new Error('Execute primeiro a migração sql/Migracao_2026-12-02_custo_medio.sql (custo médio).');
    }

    // Custo real de cada item: valor com desconto + rateio de frete, seguro e outras despesas
    const itensComCusto = ratearCustoItens(
      calculo.linhas,
      calculo.frete + calculo.seguro + calculo.despesas
    );

    await conn.beginTransaction();
    transacao = true;

    // Nota duplicada: confere no servidor também (não depende da tela)
    const [notas] = await conn.execute(
      `SELECT id_compra, status FROM compras
       WHERE id_fornecedor = ? AND modelo_nota = ? AND serie_nota = ? AND numero_nota = ?
       LIMIT 1 FOR UPDATE`,
      [fornecedorId, modelo, serie, numero]
    );
    if (notas.length) {
      await desfazer(conn, transacao);
      transacao = false;
      return NextResponse.json(
        {
          message: `Já existe a compra nº ${notas[0].id_compra} com esta nota (status ${notas[0].status}).`,
          id_compra: notas[0].id_compra,
          status: notas[0].status,
        },
        { status: 409 }
      );
    }

    const [fornecedores] = await conn.execute(
      'SELECT id_condicao FROM fornecedores WHERE id_fornecedor = ? FOR UPDATE',
      [fornecedorId]
    );
    if (!fornecedores.length) throw new Error('Fornecedor não encontrado.');

    const condicaoId = inteiro(fornecedores[0].id_condicao, 'Condição cadastrada no fornecedor');
    if (Number(body.id_condicao) !== condicaoId) {
      throw new Error('A condição do fornecedor mudou. Selecione o fornecedor novamente.');
    }

    const [funcionarios] = await conn.execute(
      "SELECT id_funcionario, funcionario, DATE_FORMAT(data_demitido, '%Y-%m-%d') AS data_demitido FROM funcionarios WHERE id_funcionario = ? FOR UPDATE",
      [funcionarioId]
    );
    if (!funcionarios.length) throw new Error('Funcionário não encontrado.');
    if (funcionarios[0].data_demitido && funcionarios[0].data_demitido <= hojeBrasil()) {
      throw new Error(`O funcionário ${funcionarios[0].funcionario} está demitido e não pode registrar compras.`);
    }

    const [condicoes] = await conn.execute(
      'SELECT * FROM condicao_pagamento WHERE id_condicao = ? FOR UPDATE',
      [condicaoId]
    );
    if (!condicoes.length || !condicoes[0].ativo) throw new Error('Condição inexistente ou inativa.');

    if (transportador) {
      const [rows] = await conn.execute(
        'SELECT id_transportador FROM transportadores WHERE id_transportador = ? FOR UPDATE',
        [transportador]
      );
      if (!rows.length) throw new Error('Transportador não encontrado.');
    }

    if (veiculo) {
      const [rows] = await conn.execute(
        'SELECT id_veiculo, id_transportador FROM veiculos WHERE id_veiculo = ? FOR UPDATE',
        [veiculo]
      );
      if (!rows.length) throw new Error('Veículo não encontrado.');
      const erroVeiculo = problemaTransporte({
        modalidade, transportador, veiculo, donoVeiculo: rows[0].id_transportador,
      });
      if (erroVeiculo) throw new Error(erroVeiculo);
    }

    // Trava os produtos da compra e guarda o preço atual (volta para ele se a compra for cancelada)
    const precoAnterior = new Map();
    for (const item of [...calculo.linhas].sort((a, b) => a.id_produto - b.id_produto)) {
      const [rows] = await conn.execute(
        'SELECT id_produto, produto, saldo, preco_compra FROM produtos WHERE id_produto = ? FOR UPDATE',
        [item.id_produto]
      );
      if (!rows.length) throw new Error(`Produto ${item.id_produto} não encontrado.`);

      // saldo é DECIMAL(10,2): não pode passar de 99.999.999,99
      const novoSaldo = Math.round(Number(rows[0].saldo) * 100) + Math.round(Number(item.quantidade) * 100);
      if (novoSaldo > SALDO_MAXIMO_CENTAVOS) {
        throw new Error(
          `O estoque do produto ${item.id_produto} - ${rows[0].produto} passaria do limite de 99.999.999,99.`
        );
      }

      precoAnterior.set(item.id_produto, rows[0].preco_compra);
    }

    const [configuracao] = await conn.execute(
      `SELECT p.*, f.forma_pagamento, f.ativo AS forma_ativa
       FROM condicao_pagamento_parcelas p
       JOIN formas_pagamento f ON f.id_forma_pagamento = p.id_forma_pagamento
       WHERE p.id_condicao = ?
       ORDER BY p.numero_parcela
       FOR UPDATE`,
      [condicaoId]
    );
    if (configuracao.some((p) => !p.forma_ativa)) {
      throw new Error('Existe forma de pagamento inativa na condição.');
    }

    const parcelas = gerarParcelas(configuracao, calculo.total, base, condicoes[0].num_parcelas);

    const [result] = await conn.execute(
      `INSERT INTO compras (modelo_nota, serie_nota, numero_nota, data_emissao, data_entrada,
         id_fornecedor, id_funcionario, id_condicao, id_transportador, id_veiculo,
         modalidade_frete, valor_produtos, valor_frete, valor_seguro,
         outras_despesas, valor_desconto, valor_total, status, observacoes, usuario, base_vencimento)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'REGISTRADA', ?, ?, ?)`,
      [
        modelo, serie, numero, body.data_emissao, body.data_entrada,
        fornecedorId, funcionarioId, condicaoId, transportador, veiculo,
        modalidade,
        valorSQL(calculo.produtos), valorSQL(calculo.frete), valorSQL(calculo.seguro),
        valorSQL(calculo.despesas), valorSQL(calculo.desconto), valorSQL(calculo.total),
        observacoes || null, 'ADMIN', body.base_vencimento,
      ]
    );

    for (const item of itensComCusto) {
      await conn.execute(
        `INSERT INTO compras_itens (id_compra, numero_item, id_produto, quantidade,
           valor_unitario, valor_desconto, valor_total, custo_unitario, preco_compra_anterior, usuario)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [result.insertId, item.numero_item, item.id_produto, item.quantidade,
         item.valor_unitario, item.valor_desconto, valorSQL(item.total_centavos),
         item.custo_unitario, precoAnterior.get(item.id_produto), 'ADMIN']
      );

      // Entrada no estoque: soma o saldo, recalcula o custo médio e guarda o último preço
      await entrada(conn, {
        idProduto: item.id_produto,
        quantidade: item.quantidade,
        custoUnitario: item.custo_unitario,
        precoUnitario: item.valor_unitario,
        usuario: 'ADMIN',
      });
    }

    for (const p of parcelas) {
      await conn.execute(
        `INSERT INTO contas_pagar (id_pedido_compra, numero_parcela, id_forma_pagamento,
           valor, vencimento, status, usuario, dias_vencimento, percentual)
         VALUES (?, ?, ?, ?, ?, 'ABERTA', ?, ?, ?)`,
        [result.insertId, p.numero_parcela, p.id_forma_pagamento, p.valor, p.vencimento,
         'ADMIN', p.dias_vencimento, p.percentual]
      );
    }

    await conn.commit();
    transacao = false;

    return NextResponse.json(
      {
        id_compra: result.insertId,
        valor_total: valorSQL(calculo.total),
        parcelas,
        message: 'Compra registrada e contas a pagar geradas.',
      },
      { status: 201 }
    );
  } catch (error) {
    await desfazer(conn, transacao);
    console.error('Compras: cadastro:', error);

    if (error.code === 'ER_DUP_ENTRY') {
      return NextResponse.json(
        { message: 'Já existe uma compra com esta nota (mesmo fornecedor, modelo, série e número).' },
        { status: 409 }
      );
    }

    const erroBanco = Boolean(error.code);
    return NextResponse.json(
      { message: erroBanco ? 'Erro ao registrar compra. Confira o terminal do servidor.' : error.message },
      { status: erroBanco ? 500 : 400 }
    );
  } finally {
    await fecharConexao(conn);
  }
}

// Confere se a coluna existe (migrações: preco_compra_anterior em 05/11/2026,
// custo_unitario e custo_medio em 02/12/2026)
async function temColuna(conn, tabela, coluna) {
  const [rows] = await conn.execute(
    `SELECT 1 FROM information_schema.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ?`,
    [tabela, coluna]
  );
  return rows.length > 0;
}

// Preço de compra do produto depois de cancelar a compra idCompra.
// Só muda se foi esta compra que definiu o preço atual (é a compra válida mais recente
// do produto). Nesse caso volta para o preço da compra válida anterior; se não houver
// nenhuma, volta para o preço que o produto tinha antes da primeira compra.
// Devolve null quando o preço deve ficar como está.
async function precoAposCancelamento(conn, idCompra, idProduto) {
  const [maisNova] = await conn.execute(
    `SELECT i.id_compra FROM compras_itens i
     JOIN compras c ON c.id_compra = i.id_compra
     WHERE i.id_produto = ? AND (c.status <> 'CANCELADA' OR c.id_compra = ?)
     ORDER BY i.id_compra DESC LIMIT 1`,
    [idProduto, idCompra]
  );
  if (!maisNova.length || Number(maisNova[0].id_compra) !== Number(idCompra)) return null;

  const [anterior] = await conn.execute(
    `SELECT i.valor_unitario FROM compras_itens i
     JOIN compras c ON c.id_compra = i.id_compra
     WHERE i.id_produto = ? AND c.status <> 'CANCELADA' AND i.id_compra <> ?
     ORDER BY i.id_compra DESC LIMIT 1`,
    [idProduto, idCompra]
  );
  if (anterior.length) return anterior[0].valor_unitario;

  if (!(await temColuna(conn, 'compras_itens', 'preco_compra_anterior'))) return null;

  const [primeira] = await conn.execute(
    `SELECT preco_compra_anterior FROM compras_itens
     WHERE id_produto = ? ORDER BY id_compra ASC LIMIT 1`,
    [idProduto]
  );
  return primeira.length ? primeira[0].preco_compra_anterior : null;
}

// Cancela a compra: estorna o estoque e cancela as contas a pagar.
// A compra e os itens continuam gravados, apenas com status CANCELADA.
export async function PATCH(request) {
  let conn;
  let transacao = false;

  try {
    const { searchParams } = new URL(request.url);
    const id = inteiro(searchParams.get('id'), 'Compra');

    conn = await getConnection();
    await conn.beginTransaction();
    transacao = true;

    const [compras] = await conn.execute(
      'SELECT id_compra, status FROM compras WHERE id_compra = ? FOR UPDATE',
      [id]
    );
    if (!compras.length) {
      await desfazer(conn, transacao);
      transacao = false;
      return NextResponse.json({ message: 'Compra não encontrada.' }, { status: 404 });
    }

    if (compras[0].status === 'CANCELADA') {
      await desfazer(conn, transacao);
      transacao = false;
      return NextResponse.json({ message: 'Esta compra já está cancelada.' }, { status: 409 });
    }

    const [pagas] = await conn.execute(
      "SELECT COUNT(*) AS qtd FROM contas_pagar WHERE id_pedido_compra = ? AND status = 'PAGA'",
      [id]
    );
    if (Number(pagas[0].qtd) > 0) {
      await desfazer(conn, transacao);
      transacao = false;
      return NextResponse.json(
        { message: 'Esta compra tem parcela paga e não pode ser cancelada.' },
        { status: 409 }
      );
    }

    const comCusto = await temColuna(conn, 'compras_itens', 'custo_unitario');
    const [itens] = await conn.execute(
      `SELECT i.id_produto, i.quantidade, ${comCusto ? 'i.custo_unitario' : 'NULL AS custo_unitario'},
              p.produto, p.saldo
       FROM compras_itens i
       JOIN produtos p ON p.id_produto = i.id_produto
       WHERE i.id_compra = ?
       ORDER BY i.id_produto
       FOR UPDATE`,
      [id]
    );

    for (const item of itens) {
      if (Number(item.saldo) < Number(item.quantidade)) {
        await desfazer(conn, transacao);
        transacao = false;
        return NextResponse.json(
          {
            message: `Estoque insuficiente para estornar o produto ${item.id_produto} - ${item.produto}. ` +
              `Saldo atual: ${item.saldo}; quantidade da compra: ${item.quantidade}.`,
          },
          { status: 409 }
        );
      }
    }

    for (const item of itens) {
      // Tira do saldo e desfaz a parte desta compra no custo médio
      await estornoEntrada(conn, {
        idProduto: item.id_produto,
        quantidade: item.quantidade,
        custoUnitario: item.custo_unitario,
        idCompra: id,
        usuario: 'ADMIN',
      });

      const preco = await precoAposCancelamento(conn, id, item.id_produto);
      if (preco !== null) {
        await conn.execute(
          'UPDATE produtos SET preco_compra = ? WHERE id_produto = ?',
          [preco, item.id_produto]
        );
      }
    }

    await conn.execute(
      "UPDATE contas_pagar SET status = 'CANCELADA', usuario = ?, data_alteracao = CURRENT_TIMESTAMP WHERE id_pedido_compra = ? AND status = 'ABERTA'",
      ['ADMIN', id]
    );
    await conn.execute(
      "UPDATE compras SET status = 'CANCELADA', usuario = ?, data_alteracao = CURRENT_TIMESTAMP WHERE id_compra = ?",
      ['ADMIN', id]
    );

    await conn.commit();
    transacao = false;

    return NextResponse.json({ message: 'Compra cancelada.' });
  } catch (error) {
    await desfazer(conn, transacao);
    console.error('Compras: cancelamento:', error);
    return NextResponse.json(
      { message: error.code ? 'Erro ao cancelar a compra. Confira o terminal.' : error.message },
      { status: error.code ? 500 : 400 }
    );
  } finally {
    await fecharConexao(conn);
  }
}
