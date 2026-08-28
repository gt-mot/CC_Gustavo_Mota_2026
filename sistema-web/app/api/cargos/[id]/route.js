import { NextResponse } from 'next/server';
import { getConnection } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function PUT(request, { params }) {
  let conn;

  try {
    const numId = Number(params.id);

    if (!params.id || Number.isNaN(numId) || numId <= 0) {
      return NextResponse.json(
        { message: 'ID inválido.' },
        { status: 400 }
      );
    }

    const body = await request.json();
    const { cargo, usuario } = body;

    if (!cargo || !cargo.trim()) {
      return NextResponse.json(
        { message: 'Informe o cargo.' },
        { status: 400 }
      );
    }

    conn = await getConnection();

    const cargoFormatado = cargo.trim().toUpperCase();
    const usuarioFormatado = (usuario || 'ADMIN').trim().toUpperCase();

    const [existe] = await conn.execute(
      'SELECT id_cargo FROM cargos WHERE cargo = ? AND id_cargo <> ? LIMIT 1',
      [cargoFormatado, numId]
    );

    if (Array.isArray(existe) && existe.length > 0) {
      return NextResponse.json(
        { message: 'Já existe um cargo com esse nome.' },
        { status: 409 }
      );
    }

    const [result] = await conn.execute(
      'UPDATE cargos SET cargo = ?, usuario = ? WHERE id_cargo = ?',
      [cargoFormatado, usuarioFormatado, numId]
    );

    if (!result || result.affectedRows === 0) {
      return NextResponse.json(
        { message: 'Cargo não encontrado.' },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: 'Cargo atualizado com sucesso.' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Erro ao atualizar cargo:', error);

    return NextResponse.json(
      {
        message: 'Erro ao atualizar cargo.',
        error: error.message,
      },
      { status: 500 }
    );
  } finally {
    try {
      if (conn) await conn.end();
    } catch (e) {
      console.error('Erro ao fechar conexão no PUT:', e);
    }
  }
}

export async function DELETE(request, { params }) {
  let conn;

  try {
    const numId = Number(params.id);

    if (!params.id || Number.isNaN(numId) || numId <= 0) {
      return NextResponse.json(
        { message: 'ID inválido.' },
        { status: 400 }
      );
    }

    conn = await getConnection();

    const [result] = await conn.execute(
      'DELETE FROM cargos WHERE id_cargo = ?',
      [numId]
    );

    if (!result || result.affectedRows === 0) {
      return NextResponse.json(
        { message: 'Cargo não encontrado.' },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: 'Cargo excluído com sucesso.' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Erro ao excluir cargo:', error);

    return NextResponse.json(
      {
        message:
          'Não foi possível excluir o cargo. Verifique se ele está vinculado a algum funcionário.',
        error: error.message,
      },
      { status: 500 }
    );
  } finally {
    try {
      if (conn) await conn.end();
    } catch (e) {
      console.error('Erro ao fechar conexão no DELETE:', e);
    }
  }
}