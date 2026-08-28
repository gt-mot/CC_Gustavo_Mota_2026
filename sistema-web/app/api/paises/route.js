import { NextResponse } from 'next/server';
import { getConnection } from '@/lib/db';

export async function GET() {
  let conn;

  try {
    conn = await getConnection();

    const [rows] = await conn.execute(
      `SELECT 
        id_pais,
        pais,
        sigla,
        ddi,
        moeda,
        data_inclusao,
        data_alteracao,
        usuario
       FROM paises
       ORDER BY pais`
    );

    return NextResponse.json(rows, { status: 200 });
  } catch (error) {
    console.error('Erro ao listar países:', error);
    return NextResponse.json(
      {
        message: 'Erro ao listar países.',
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
    const { pais, sigla, ddi, moeda, usuario } = body;

    if (!pais || !sigla || !ddi || !moeda) {
      return NextResponse.json(
        { message: 'Informe país, sigla, DDI e moeda.' },
        { status: 400 }
      );
    }

    conn = await getConnection();

    await conn.execute(
      `INSERT INTO paises (pais, sigla, ddi, moeda, usuario)
       VALUES (?, ?, ?, ?, ?)`,
      [
        pais.trim().toUpperCase(),
        sigla.trim().toUpperCase(),
        ddi.trim().toUpperCase(),
        moeda.trim().toUpperCase(),
        usuario ? usuario.trim().toUpperCase() : 'ADMIN',
      ]
    );

    return NextResponse.json(
      { message: 'País cadastrado com sucesso.' },
      { status: 201 }
    );
  } catch (error) {
    console.error('Erro ao cadastrar país:', error);
    return NextResponse.json(
      {
        message: 'Erro ao cadastrar país.',
        error: error.message,
      },
      { status: 500 }
    );
  } finally {
    if (conn) await conn.end();
  }
}