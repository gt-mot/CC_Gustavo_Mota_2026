import { NextResponse } from 'next/server';
import { getConnection } from '@/lib/db';

export async function GET() {
  let conn;

  try {
    conn = await getConnection();

    const [rows] = await conn.execute(
      `SELECT
        e.id_estado,
        e.estado,
        e.uf,
        e.id_pais,
        p.pais,
        e.data_inclusao,
        e.data_alteracao,
        e.usuario
       FROM estados e
       INNER JOIN paises p ON p.id_pais = e.id_pais
       ORDER BY e.estado`
    );

    return NextResponse.json(rows, { status: 200 });
  } catch (error) {
    console.error('Erro ao listar estados:', error);
    return NextResponse.json(
      {
        message: 'Erro ao listar estados.',
        error: error.message,
      },
      { status: 500 }
    );
  } finally {
    if (conn) await conn.end();
  }
}

export async function POST(request) {
  let conn;

  try {
    const body = await request.json();
    const { estado, uf, id_pais, usuario } = body;

    if (!estado || !uf || !id_pais) {
      return NextResponse.json(
        { message: 'Informe estado, UF e país.' },
        { status: 400 }
      );
    }

    conn = await getConnection();

    await conn.execute(
      `INSERT INTO estados (estado, uf, id_pais, usuario)
       VALUES (?, ?, ?, ?)`,
      [
        estado.trim().toUpperCase(),
        uf.trim().toUpperCase(),
        Number(id_pais),
        usuario ? usuario.trim().toUpperCase() : 'ADMIN',
      ]
    );

    return NextResponse.json(
      { message: 'Estado cadastrado com sucesso.' },
      { status: 201 }
    );
  } catch (error) {
    console.error('Erro ao cadastrar estado:', error);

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
        message: 'Erro ao cadastrar estado.',
        error: error.message,
      },
      { status: 500 }
    );
  } finally {
    if (conn) await conn.end();
  }
}