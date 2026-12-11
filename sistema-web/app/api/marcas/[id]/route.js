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
    const marca = body?.marca?.trim().toUpperCase();
    const usuario = body?.usuario?.trim().toUpperCase() || null;

    if (!marca) {
      return NextResponse.json(
        { message: 'Informe o nome da marca.' },
        { status: 400 }
      );
    }

    conn = await getConnection();

    const [existe] = await conn.execute(
      'SELECT id_marca FROM marcas WHERE marca = ? AND id_marca <> ? LIMIT 1',
      [marca, numId]
    );

    if (existe.length > 0) {
      return NextResponse.json(
        { message: 'Já existe outra marca com esse nome.' },
        { status: 409 }
      );
    }

    const [result] = await conn.execute(
      `
        UPDATE marcas
        SET marca = ?, usuario = ?
        WHERE id_marca = ?
      `,
      [marca, usuario, numId]
    );

    if (!result || result.affectedRows === 0) {
      return NextResponse.json(
        { message: 'Marca não encontrada.' },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: 'Marca atualizada com sucesso.' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Erro ao atualizar marca:', error);

    return respostaErroBanco(error, 'Erro ao atualizar marca.');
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
      'DELETE FROM marcas WHERE id_marca = ?',
      [numId]
    );

    if (!result || result.affectedRows === 0) {
      return NextResponse.json(
        { message: 'Marca não encontrada.' },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: 'Marca excluída com sucesso.' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Erro ao excluir marca:', error);

    return respostaErroBanco(error, 'Não foi possível excluir a marca. Verifique se há produtos vinculados.');
  } finally {
    if (conn) await conn.end();
  }
}