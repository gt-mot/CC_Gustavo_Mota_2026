import { NextResponse } from 'next/server';
import { getConnection } from '@/lib/db';
import { corpoComUsuario } from '@/lib/sessao';

export const dynamic = 'force-dynamic';

async function fecharConexao(conn) {
  if (!conn) return;

  try {
    await conn.end();
  } catch (error) {
    console.error('Erro ao fechar conexão de cargos:', error);
  }
}

// Teste temporário: não consulta nem altera o banco.
export async function GET(request, context) {
  const { id } = await context.params;

  return NextResponse.json(
    {
      teste: 'ROTA_INDIVIDUAL_CARGOS_OK',
      id,
    },
    { status: 200 }
  );
}

export async function PUT(request, context) {
  let conn;

  try {
    const { id } = await context.params;
    const numId = Number(id);

    if (!Number.isSafeInteger(numId) || numId <= 0) {
      return NextResponse.json(
        { message: 'ID inválido.' },
        { status: 400 }
      );
    }

    let body;

    try {
      body = await corpoComUsuario(request);
    } catch {
      return NextResponse.json(
        {
          message:
            'O corpo da requisição deve conter JSON válido.',
        },
        { status: 400 }
      );
    }

    if (
      !body ||
      typeof body.cargo !== 'string' ||
      !body.cargo.trim()
    ) {
      return NextResponse.json(
        { message: 'Informe o cargo.' },
        { status: 400 }
      );
    }

    const cargo = body.cargo.trim().toUpperCase();

    if (cargo.length > 30) {
      return NextResponse.json(
        {
          message:
            'O cargo deve ter no máximo 30 caracteres.',
        },
        { status: 400 }
      );
    }

    const usuario =
      typeof body.usuario === 'string' && body.usuario.trim()
        ? body.usuario.trim().toUpperCase()
        : 'ADMIN';

    if (usuario.length > 50) {
      return NextResponse.json(
        {
          message:
            'O usuário deve ter no máximo 50 caracteres.',
        },
        { status: 400 }
      );
    }

    conn = await getConnection();

    const [result] = await conn.execute(
      `UPDATE cargos
       SET cargo = ?, usuario = ?
       WHERE id_cargo = ?`,
      [cargo, usuario, numId]
    );

    if (result.affectedRows === 0) {
      const [rows] = await conn.execute(
        'SELECT id_cargo FROM cargos WHERE id_cargo = ? LIMIT 1',
        [numId]
      );

      if (rows.length === 0) {
        return NextResponse.json(
          { message: 'Cargo não encontrado.' },
          { status: 404 }
        );
      }
    }

    return NextResponse.json(
      { message: 'Cargo atualizado com sucesso.' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Erro ao atualizar cargo:', error);

    if (error.code === 'ER_DUP_ENTRY') {
      return NextResponse.json(
        {
          message:
            'Já existe um cargo com esse nome.',
        },
        { status: 409 }
      );
    }

    return NextResponse.json(
      {
        message: 'Erro interno ao atualizar o cargo.',
      },
      { status: 500 }
    );
  } finally {
    await fecharConexao(conn);
  }
}

export async function DELETE(request, context) {
  let conn;

  try {
    const { id } = await context.params;
    const numId = Number(id);

    if (!Number.isSafeInteger(numId) || numId <= 0) {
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

    if (result.affectedRows === 0) {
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

    if (
      error.code === 'ER_ROW_IS_REFERENCED_2' ||
      error.code === 'ER_ROW_IS_REFERENCED' ||
      error.errno === 1451
    ) {
      return NextResponse.json(
        {
          message:
            'Não é possível excluir este cargo, pois ele está vinculado a outros registros, como funcionários.',
        },
        { status: 409 }
      );
    }

    return NextResponse.json(
      {
        message: 'Erro interno ao excluir o cargo.',
      },
      { status: 500 }
    );
  } finally {
    await fecharConexao(conn);
  }
}