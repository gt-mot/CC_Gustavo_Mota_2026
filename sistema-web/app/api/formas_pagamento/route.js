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
        id_forma_pagamento,
        forma_pagamento,
        ativo,
        data_inclusao,
        data_alteracao,
        usuario
      FROM formas_pagamento
      WHERE 1 = 1
    `;

    const params = [];

    if (filtro) {
      const termo = `%${filtro}%`;
      sql += `
        AND (
          forma_pagamento LIKE ?
          OR usuario LIKE ?
        )
      `;
      params.push(termo, termo);
    }

    sql += ' ORDER BY forma_pagamento';

    const [rows] = await conn.execute(sql, params);

    return NextResponse.json(rows, { status: 200 });
  } catch (error) {
    console.error('Erro ao listar formas de pagamento:', error);

    return NextResponse.json(
      {
        message: 'Erro ao listar formas de pagamento.',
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

    const forma_pagamento = String(body?.forma_pagamento || '').trim().toUpperCase();
    const ativo =
      body?.ativo === false || body?.ativo === 0
        ? 0
        : 1;
    const usuario = String(body?.usuario || 'ADMIN').trim().toUpperCase();

    if (!forma_pagamento) {
      return NextResponse.json(
        { message: 'Informe a descrição da forma de pagamento.' },
        { status: 400 },
      );
    }

    conn = await getConnection();

    const [existe] = await conn.execute(
      'SELECT id_forma_pagamento FROM formas_pagamento WHERE forma_pagamento = ? LIMIT 1',
      [forma_pagamento],
    );

    if (existe.length > 0) {
      return NextResponse.json(
        { message: 'Já existe uma forma de pagamento com essa descrição.' },
        { status: 409 },
      );
    }

    await conn.execute(
      `
        INSERT INTO formas_pagamento (
          forma_pagamento,
          ativo,
          usuario
        ) VALUES (?, ?, ?)
      `,
      [forma_pagamento, ativo, usuario],
    );

    return NextResponse.json(
      { message: 'Forma de pagamento cadastrada com sucesso.' },
      { status: 201 },
    );
  } catch (error) {
    console.error('Erro ao cadastrar forma de pagamento:', error);

    return NextResponse.json(
      {
        message: 'Erro ao cadastrar forma de pagamento.',
        error: error.message,
      },
      { status: 500 },
    );
  } finally {
    if (conn) await conn.end();
  }
}