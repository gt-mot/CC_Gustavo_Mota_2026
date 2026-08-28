import { NextResponse } from 'next/server';
import { getConnection } from '@/lib/db';

export async function PUT(request, context) {
  let conn;

  try {
    const { id } = await context.params;
    const numId = Number(id);

    if (!numId || Number.isNaN(numId)) {
      return NextResponse.json({ message: 'ID inválido.' }, { status: 400 });
    }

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
      'SELECT id_forma_pagamento FROM formas_pagamento WHERE forma_pagamento = ? AND id_forma_pagamento <> ? LIMIT 1',
      [forma_pagamento, numId],
    );

    if (existe.length > 0) {
      return NextResponse.json(
        { message: 'Já existe outra forma de pagamento com essa descrição.' },
        { status: 409 },
      );
    }

    const [result] = await conn.execute(
      `
        UPDATE formas_pagamento
        SET
          forma_pagamento = ?,
          ativo = ?,
          usuario = ?
        WHERE id_forma_pagamento = ?
      `,
      [forma_pagamento, ativo, usuario, numId],
    );

    if (!result || result.affectedRows === 0) {
      return NextResponse.json(
        { message: 'Forma de pagamento não encontrada.' },
        { status: 404 },
      );
    }

    return NextResponse.json(
      { message: 'Forma de pagamento atualizada com sucesso.' },
      { status: 200 },
    );
  } catch (error) {
    console.error('Erro ao atualizar forma de pagamento:', error);

    return NextResponse.json(
      {
        message: 'Erro ao atualizar forma de pagamento.',
        error: error.message,
      },
      { status: 500 },
    );
  } finally {
    if (conn) await conn.end();
  }
}

export async function DELETE(request, context) {
  let conn;

  try {
    const { id } = await context.params;
    const numId = Number(id);

    if (!numId || Number.isNaN(numId)) {
      return NextResponse.json({ message: 'ID inválido.' }, { status: 400 });
    }

    conn = await getConnection();

    const [result] = await conn.execute(
      'DELETE FROM formas_pagamento WHERE id_forma_pagamento = ?',
      [numId],
    );

    if (!result || result.affectedRows === 0) {
      return NextResponse.json(
        { message: 'Forma de pagamento não encontrada.' },
        { status: 404 },
      );
    }

    return NextResponse.json(
      { message: 'Forma de pagamento excluída com sucesso.' },
      { status: 200 },
    );
  } catch (error) {
    console.error('Erro ao excluir forma de pagamento:', error);

    return NextResponse.json(
      {
        message: 'Erro ao excluir forma de pagamento.',
        error: error.message,
      },
      { status: 500 },
    );
  } finally {
    if (conn) await conn.end();
  }
}