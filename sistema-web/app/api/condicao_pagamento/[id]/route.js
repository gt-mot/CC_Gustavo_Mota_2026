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
      'SELECT id_condicao FROM condicao_pagamento WHERE cond_pagamento = ? AND id_condicao <> ? LIMIT 1',
      [cond_pagamento, numId],
    );

    if (existe.length > 0) {
      return NextResponse.json(
        { message: 'Já existe outra condição de pagamento com essa descrição.' },
        { status: 409 },
      );
    }

    const [result] = await conn.execute(
      `
        UPDATE condicao_pagamento
        SET
          cond_pagamento = ?,
          num_parcelas = ?,
          taxa_juros = ?,
          multa = ?,
          desconto = ?,
          ativo = ?,
          usuario = ?
        WHERE id_condicao = ?
      `,
      [
        cond_pagamento,
        num_parcelas,
        taxa_juros,
        multa,
        desconto,
        ativo,
        usuario,
        numId,
      ],
    );

    if (!result || result.affectedRows === 0) {
      return NextResponse.json(
        { message: 'Condição de pagamento não encontrada.' },
        { status: 404 },
      );
    }

    return NextResponse.json(
      { message: 'Condição de pagamento atualizada com sucesso.' },
      { status: 200 },
    );
  } catch (error) {
    console.error('Erro ao atualizar condição de pagamento:', error);

    return NextResponse.json(
      {
        message: 'Erro ao atualizar condição de pagamento.',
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

    // Pelas FK, apagar parcelas associadas primeiro (ON DELETE CASCADE já ajuda)
    const [result] = await conn.execute(
      'DELETE FROM condicao_pagamento WHERE id_condicao = ?',
      [numId],
    );

    if (!result || result.affectedRows === 0) {
      return NextResponse.json(
        { message: 'Condição de pagamento não encontrada.' },
        { status: 404 },
      );
    }

    return NextResponse.json(
      { message: 'Condição de pagamento excluída com sucesso.' },
      { status: 200 },
    );
  } catch (error) {
    console.error('Erro ao excluir condição de pagamento:', error);

    return NextResponse.json(
      {
        message: 'Erro ao excluir condição de pagamento.',
        error: error.message,
      },
      { status: 500 },
    );
  } finally {
    if (conn) await conn.end();
  }
}