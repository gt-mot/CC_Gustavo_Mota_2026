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
    const categoria = body?.categoria?.trim().toUpperCase();
    const descricao = body?.descricao?.trim().toUpperCase() || null;
    const usuario = body?.usuario?.trim().toUpperCase() || null;

    if (!categoria) {
      return NextResponse.json(
        { message: 'Informe o nome da categoria.' },
        { status: 400 }
      );
    }

    conn = await getConnection();

    const [existe] = await conn.execute(
      'SELECT id_categoria FROM categorias WHERE categoria = ? AND id_categoria <> ? LIMIT 1',
      [categoria, numId]
    );

    if (existe.length > 0) {
      return NextResponse.json(
        { message: 'Já existe outra categoria com esse nome.' },
        { status: 409 }
      );
    }

    const [result] = await conn.execute(
      `
        UPDATE categorias
        SET categoria = ?, descricao = ?, usuario = ?
        WHERE id_categoria = ?
      `,
      [categoria, descricao, usuario, numId]
    );

    if (!result || result.affectedRows === 0) {
      return NextResponse.json(
        { message: 'Categoria não encontrada.' },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: 'Categoria atualizada com sucesso.' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Erro ao atualizar categoria:', error);

    return respostaErroBanco(error, 'Erro ao atualizar categoria.');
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
      'DELETE FROM categorias WHERE id_categoria = ?',
      [numId]
    );

    if (!result || result.affectedRows === 0) {
      return NextResponse.json(
        { message: 'Categoria não encontrada.' },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: 'Categoria excluída com sucesso.' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Erro ao excluir categoria:', error);

    return respostaErroBanco(error, 'Não foi possível excluir a categoria. Verifique se há produtos vinculados.');
  } finally {
    if (conn) await conn.end();
  }
}