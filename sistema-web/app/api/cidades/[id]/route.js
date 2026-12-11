import { NextResponse } from 'next/server';
import { getConnection } from '@/lib/db';
import { respostaErroBanco } from '@/lib/erros-banco';
import { corpoComUsuario } from '@/lib/sessao';

export async function PUT(request, context) {
  let conn;

  try {
    const { id } = await context.params;
    const numId = Number(id);

    if (!numId || Number.isNaN(numId)) {
      return NextResponse.json({ message: 'ID inválido.' }, { status: 400 });
    }

    const body = await corpoComUsuario(request);

    const { cidade, ddd, usuario } = body;
    // aceita tanto idestado quanto id_estado
    const idestado = body.idestado ?? body.id_estado;

    if (!cidade || !idestado || !ddd) {
      return NextResponse.json(
        { message: 'Informe cidade, estado e DDD.' },
        { status: 400 }
      );
    }

    // DDD: só números, até 3 dígitos (tamanho da coluna)
    if (!/^\d{2,3}$/.test(String(ddd).trim())) {
      return NextResponse.json(
        { message: 'O DDD deve ter 2 ou 3 números.' },
        { status: 400 }
      );
    }

    if (String(cidade).trim().length > 60) {
      return NextResponse.json(
        { message: 'O nome da cidade vai até 60 caracteres.' },
        { status: 400 }
      );
    }

    conn = await getConnection();

    const [result] = await conn.execute(
      `UPDATE cidades
       SET cidade = ?, id_estado = ?, ddd = ?, usuario = ?
       WHERE id_cidade = ?`,
      [
        cidade.trim().toUpperCase(),
        Number(idestado),
        ddd.trim().toUpperCase(),
        (usuario || 'ADMIN').trim().toUpperCase(),
        numId,
      ]
    );

    if (!result || result.affectedRows === 0) {
      return NextResponse.json(
        { message: 'Cidade não encontrada.' },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: 'Cidade atualizada com sucesso.' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Erro ao atualizar cidade:', error);

    if (error.code === 'ER_DUP_ENTRY') {
      return NextResponse.json(
        { message: 'Já existe uma cidade com este nome para este estado.' },
        { status: 409 }
      );
    }

    if (error.code === 'ER_NO_REFERENCED_ROW_2') {
      return NextResponse.json(
        { message: 'O estado informado não existe.' },
        { status: 400 }
      );
    }

    return respostaErroBanco(error, 'Erro ao atualizar cidade.');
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
      'DELETE FROM cidades WHERE id_cidade = ?',
      [numId]
    );

    if (!result || result.affectedRows === 0) {
      return NextResponse.json(
        { message: 'Cidade não encontrada.' },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: 'Cidade excluída com sucesso.' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Erro ao excluir cidade:', error);

    if (error.code === 'ER_ROW_IS_REFERENCED_2') {
      return NextResponse.json(
        {
          message:
            'Não é possível excluir esta cidade, pois ela está vinculada a outros registros.',
        },
        { status: 409 }
      );
    }

    return respostaErroBanco(error, 'Erro ao excluir cidade.');
  } finally {
    if (conn) await conn.end();
  }
}