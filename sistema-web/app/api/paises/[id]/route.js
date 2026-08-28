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
    const { pais, sigla, ddi, moeda, usuario } = body;

    if (!pais || !sigla || !ddi || !moeda) {
      return NextResponse.json(
        { message: 'Informe país, sigla, DDI e moeda.' },
        { status: 400 }
      );
    }

    conn = await getConnection();

    const [result] = await conn.execute(
      'UPDATE paises SET pais = ?, sigla = ?, ddi = ?, moeda = ?, usuario = ? WHERE id_pais = ?',
      [
        pais.trim().toUpperCase(),
        sigla.trim().toUpperCase(),
        ddi.trim().toUpperCase(),
        moeda.trim().toUpperCase(),
        (usuario || 'ADMIN').trim().toUpperCase(),
        numId,
      ]
    );

    if (!result || result.affectedRows === 0) {
      return NextResponse.json(
        { message: 'País não encontrado.' },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: 'País atualizado com sucesso.' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Erro ao atualizar país:', error);

    if (error.code === 'ER_DUP_ENTRY') {
      return NextResponse.json(
        { message: 'Já existe um país cadastrado com essa sigla.' },
        { status: 409 }
      );
    }

    return NextResponse.json(
      {
        message: 'Erro ao atualizar país.',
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
      'DELETE FROM paises WHERE id_pais = ?',
      [numId]
    );

    if (!result || result.affectedRows === 0) {
      return NextResponse.json(
        { message: 'País não encontrado.' },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: 'País excluído com sucesso.' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Erro ao excluir país:', error);

    if (error.code === 'ER_ROW_IS_REFERENCED_2') {
      return NextResponse.json(
        {
          message: 'Não é possível excluir este país, pois ele está vinculado a outros registros.',
        },
        { status: 409 }
      );
    }

    return NextResponse.json(
      {
        message: 'Erro ao excluir país.',
        error: error.message,
      },
      { status: 500 }
    );
  } finally {
    if (conn) await conn.end();
  }
}