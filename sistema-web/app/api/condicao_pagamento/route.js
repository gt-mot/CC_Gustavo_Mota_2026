import { NextResponse } from 'next/server';
import { getConnection } from '@/lib/db';
import { respostaErroBanco } from '@/lib/erros-banco';
import { validarCondicao, gravarParcelas } from '@/lib/condicao-pagamento';
import { corpoComUsuario } from '@/lib/sessao';

export async function GET(request) {
  let conn;

  try {
    conn = await getConnection();

    const { searchParams } = new URL(request.url);
    const filtro = searchParams.get('filtro')?.trim() || '';

    let sql = `
      SELECT
        id_condicao,
        cond_pagamento,
        num_parcelas,
        taxa_juros,
        multa,
        desconto,
        ativo,
        data_inclusao,
        data_alteracao,
        usuario
      FROM condicao_pagamento
      WHERE 1 = 1
    `;

    const params = [];

    if (filtro) {
      const termo = `%${filtro}%`;
      sql += `
        AND (
          cond_pagamento LIKE ?
          OR usuario LIKE ?
        )
      `;
      params.push(termo, termo);
    }

    sql += ' ORDER BY cond_pagamento';

    const [rows] = await conn.execute(sql, params);

    return NextResponse.json(rows, { status: 200 });
  } catch (error) {
    console.error('Erro ao listar condições de pagamento:', error);

    return respostaErroBanco(error, 'Erro ao listar condições de pagamento.');
  } finally {
    if (conn) await conn.end();
  }
}

// Cadastra a condição e as parcelas na mesma transação
export async function POST(request) {
  let conn;
  let transacao = false;

  try {
    const dados = validarCondicao(await corpoComUsuario(request));

    conn = await getConnection();

    const [existe] = await conn.execute(
      'SELECT id_condicao FROM condicao_pagamento WHERE cond_pagamento = ? LIMIT 1',
      [dados.cond_pagamento],
    );
    if (existe.length > 0) {
      return NextResponse.json(
        { message: 'Já existe uma condição de pagamento com essa descrição.' },
        { status: 409 },
      );
    }

    await conn.beginTransaction();
    transacao = true;

    const [result] = await conn.execute(
      `INSERT INTO condicao_pagamento
         (cond_pagamento, num_parcelas, taxa_juros, multa, desconto, ativo, usuario)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [dados.cond_pagamento, dados.num_parcelas, dados.taxa_juros, dados.multa,
        dados.desconto, dados.ativo, dados.usuario],
    );

    await gravarParcelas(conn, result.insertId, dados.parcelas, dados.usuario);

    await conn.commit();
    transacao = false;

    return NextResponse.json(
      {
        message: 'Condição de pagamento cadastrada com sucesso.',
        id_condicao: result.insertId,
      },
      { status: 201 },
    );
  } catch (error) {
    if (transacao) await conn.rollback().catch(() => {});
    if (error.status === 400) {
      return NextResponse.json({ message: error.message }, { status: 400 });
    }
    console.error('Erro ao cadastrar condição de pagamento:', error);
    return respostaErroBanco(error, 'Erro ao cadastrar condição de pagamento.');
  } finally {
    if (conn) await conn.end();
  }
}
