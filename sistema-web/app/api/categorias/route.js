import { NextResponse } from 'next/server';
import { getConnection } from '@/lib/db';

export async function GET(request) {
  let conn;

  try {
    conn = await getConnection();

    const { searchParams } = new URL(request.url);
    const filtro = searchParams.get('filtro')?.trim() || '';

    let sql = `
      SELECT
        id_categoria,
        categoria,
        descricao,
        data_inclusao,
        data_alteracao,
        usuario
      FROM categorias
      WHERE 1 = 1
    `;

    const params = [];

    if (filtro) {
      sql += ' AND (categoria LIKE ? OR descricao LIKE ?)';
      params.push(`%${filtro}%`, `%${filtro}%`);
    }

    sql += ' ORDER BY categoria';

    const [rows] = await conn.execute(sql, params);

    return NextResponse.json(rows, { status: 200 });
  } catch (error) {
    console.error('Erro ao listar categorias:', error);

    return NextResponse.json(
      {
        message: 'Erro ao listar categorias.',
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
      'SELECT id_categoria FROM categorias WHERE categoria = ? LIMIT 1',
      [categoria]
    );

    if (existe.length > 0) {
      return NextResponse.json(
        { message: 'Já existe uma categoria com esse nome.' },
        { status: 409 }
      );
    }

    await conn.execute(
      'INSERT INTO categorias (categoria, descricao, usuario) VALUES (?, ?, ?)',
      [categoria, descricao, usuario]
    );

    return NextResponse.json(
      { message: 'Categoria cadastrada com sucesso.' },
      { status: 201 }
    );
  } catch (error) {
    console.error('Erro ao cadastrar categoria:', error);

    return NextResponse.json(
      {
        message: 'Erro ao cadastrar categoria.',
        error: error.message,
      },
      { status: 500 }
    );
  } finally {
    if (conn) await conn.end();
  }
}