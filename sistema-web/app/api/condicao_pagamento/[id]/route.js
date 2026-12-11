import { NextResponse } from 'next/server';
import { getConnection } from '@/lib/db';
import { respostaErroBanco } from '@/lib/erros-banco';
import { validarCondicao, gravarParcelas } from '@/lib/condicao-pagamento';
import { corpoComUsuario } from '@/lib/sessao';

// Atualiza a condição e regrava as parcelas na mesma transação
export async function PUT(request, context) {
  let conn;
  let transacao = false;

  try {
    const { id } = await context.params;
    const numId = Number(id);

    if (!numId || Number.isNaN(numId)) {
      return NextResponse.json({ message: 'ID inválido.' }, { status: 400 });
    }

    const dados = validarCondicao(await corpoComUsuario(request));

    conn = await getConnection();

    const [existe] = await conn.execute(
      'SELECT id_condicao FROM condicao_pagamento WHERE cond_pagamento = ? AND id_condicao <> ? LIMIT 1',
      [dados.cond_pagamento, numId],
    );
    if (existe.length > 0) {
      return NextResponse.json(
        { message: 'Já existe outra condição de pagamento com essa descrição.' },
        { status: 409 },
      );
    }

    await conn.beginTransaction();
    transacao = true;

    const [result] = await conn.execute(
      `UPDATE condicao_pagamento
       SET cond_pagamento = ?, num_parcelas = ?, taxa_juros = ?, multa = ?,
           desconto = ?, ativo = ?, usuario = ?
       WHERE id_condicao = ?`,
      [dados.cond_pagamento, dados.num_parcelas, dados.taxa_juros, dados.multa,
        dados.desconto, dados.ativo, dados.usuario, numId],
    );

    if (!result || result.affectedRows === 0) {
      await conn.rollback();
      transacao = false;
      return NextResponse.json(
        { message: 'Condição de pagamento não encontrada.' },
        { status: 404 },
      );
    }

    await gravarParcelas(conn, numId, dados.parcelas, dados.usuario);

    await conn.commit();
    transacao = false;

    return NextResponse.json(
      { message: 'Condição de pagamento atualizada com sucesso.' },
      { status: 200 },
    );
  } catch (error) {
    if (transacao) await conn.rollback().catch(() => {});
    if (error.status === 400) {
      return NextResponse.json({ message: error.message }, { status: 400 });
    }
    console.error('Erro ao atualizar condição de pagamento:', error);
    return respostaErroBanco(error, 'Erro ao atualizar condição de pagamento.');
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

    return respostaErroBanco(error, 'Erro ao excluir condição de pagamento.');
  } finally {
    if (conn) await conn.end();
  }
}