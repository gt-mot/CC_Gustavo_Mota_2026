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
    const { estado, uf, id_pais, usuario } = body;

    if (!estado || !uf || !id_pais) {
      return NextResponse.json(
        { message: 'Informe estado, UF e país.' },
        { status: 400 }
      );
    }

    conn = await getConnection();

    const [result] = await conn.execute(
      `UPDATE estados
       SET estado = ?, uf = ?, id_pais = ?, usuario = ?
       WHERE id_estado = ?`,
      [
        estado.trim().toUpperCase(),
        uf.trim().toUpperCase(),
        Number(id_pais),
        (usuario || 'ADMIN').trim().toUpperCase(),
        numId,
      ]
    );

    if (!result || result.affectedRows === 0) {
      return NextResponse.json(
        { message: 'Estado não encontrado.' },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: 'Estado atualizado com sucesso.' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Erro ao atualizar estado:', error);

    if (error.code === 'ER_DUP_ENTRY') {
      return NextResponse.json(
        { message: 'Já existe um estado com esta UF para este país.' },
        { status: 409 }
      );
    }

    if (error.code === 'ER_NO_REFERENCED_ROW_2') {
      return NextResponse.json(
        { message: 'O país informado não existe.' },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        message: 'Erro ao atualizar estado.',
        error: error.message,
      },
      { status: 500 }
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
      'DELETE FROM estados WHERE id_estado = ?',
      [numId]
    );

    if (!result || result.affectedRows === 0) {
      return NextResponse.json(
        { message: 'Estado não encontrado.' },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: 'Estado excluído com sucesso.' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Erro ao excluir estado:', error);

    if (error.code === 'ER_ROW_IS_REFERENCED_2') {
      return NextResponse.json(
        {
          message: 'Não é possível excluir este estado, pois ele está vinculado a outros registros.',
        },
        { status: 409 }
      );
    }

    return NextResponse.json(
      {
        message: 'Erro ao excluir estado.',
        error: error.message,
      },
      { status: 500 }
    );
  } finally {
    if (conn) await conn.end();
  }
}