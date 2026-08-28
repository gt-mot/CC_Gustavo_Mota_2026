import { NextResponse } from 'next/server';
import { getConnection } from '@/lib/db';

export async function GET() {
  let conn;

  try {
    conn = await getConnection();

    const [rows] = await conn.execute(
      `SELECT
         c.id_cidade,
         c.cidade,
         c.id_estado,
         c.ddd,
         e.estado,
         e.uf,
         c.data_inclusao,
         c.data_alteracao,
         c.usuario
       FROM cidades c
       INNER JOIN estados e ON e.id_estado = c.id_estado
       ORDER BY c.cidade`
    );

    return NextResponse.json(rows, { status: 200 });
  } catch (error) {
    console.error('Erro ao listar cidades:', error);
    return NextResponse.json(
      {
        message: 'Erro ao listar cidades.',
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

    const { cidade, ddd, usuario } = body;
    // aceita tanto idestado quanto id_estado
    const idestado = body.idestado ?? body.id_estado;

    if (!cidade || !idestado || !ddd) {
      return NextResponse.json(
        { message: 'Informe cidade, estado e DDD.' },
        { status: 400 }
      );
    }

    conn = await getConnection();

    await conn.execute(
      `INSERT INTO cidades (cidade, id_estado, ddd, usuario)
       VALUES (?, ?, ?, ?)`,
      [
        cidade.trim().toUpperCase(),
        Number(idestado),
        ddd.trim().toUpperCase(),
        usuario ? usuario.trim().toUpperCase() : 'ADMIN',
      ]
    );

    return NextResponse.json(
      { message: 'Cidade cadastrada com sucesso.' },
      { status: 201 }
    );
  } catch (error) {
    console.error('Erro ao cadastrar cidade:', error);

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

    return NextResponse.json(
      {
        message: 'Erro ao cadastrar cidade.',
        error: error.message,
      },
      { status: 500 }
    );
  } finally {
    if (conn) await conn.end();
  }
}