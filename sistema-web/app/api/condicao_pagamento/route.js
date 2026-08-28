import { NextResponse } from 'next/server';
import { getConnection } from '@/lib/db';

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

    return NextResponse.json(
      {
        message: 'Erro ao listar condições de pagamento.',
        error: error.message,
      },
      { status: 500 },
    );
  } finally {
    if (conn) await conn.end();
  }
}

export async function POST(request) {
  let conn;

  try {
    const body = await request.json();

    const cond_pagamento = String(body?.cond_pagamento || '').trim().toUpperCase();
    const num_parcelas = body?.num_parcelas ? Number(body.num_parcelas) : 1;
    const taxa_juros =
      body?.taxa_juros !== undefined ? Number(body.taxa_juros) : 0;
    const multa =
      body?.multa !== undefined ? Number(body.multa) : 0;
    const desconto =
      body?.desconto !== undefined ? Number(body.desconto) : 0;
    const ativo =
      body?.ativo === false || body?.ativo === 0
        ? 0
        : 1;
    const usuario = String(body?.usuario || 'ADMIN').trim().toUpperCase();

    if (!cond_pagamento) {
      return NextResponse.json(
        { message: 'Informe a descrição da condição de pagamento.' },
        { status: 400 },
      );
    }

    conn = await getConnection();

    const [existe] = await conn.execute(
      'SELECT id_condicao FROM condicao_pagamento WHERE cond_pagamento = ? LIMIT 1',
      [cond_pagamento],
    );

    if (existe.length > 0) {
      return NextResponse.json(
        { message: 'Já existe uma condição de pagamento com essa descrição.' },
        { status: 409 },
      );
    }

    const [result] = await conn.execute(
      `
        INSERT INTO condicao_pagamento (
          cond_pagamento,
          num_parcelas,
          taxa_juros,
          multa,
          desconto,
          ativo,
          usuario
        ) VALUES (?, ?, ?, ?, ?, ?, ?)
      `,
      [
        cond_pagamento,
        num_parcelas,
        taxa_juros,
        multa,
        desconto,
        ativo,
        usuario,
      ],
    );

    return NextResponse.json(
      {
        message: 'Condição de pagamento cadastrada com sucesso.',
        id_condicao: result.insertId,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error('Erro ao cadastrar condição de pagamento:', error);

    return NextResponse.json(
      {
        message: 'Erro ao cadastrar condição de pagamento.',
        error: error.message,
      },
      { status: 500 },
    );
  } finally {
    if (conn) await conn.end();
  }
}