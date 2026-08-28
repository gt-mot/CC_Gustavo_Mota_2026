import { NextResponse } from 'next/server';
import { getConnection } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  let conn;

  try {
    conn = await getConnection();

    const { searchParams } = new URL(request.url);
    const filtro = searchParams.get('filtro')?.trim() || '';

    let sql = `
      SELECT
        id_cargo,
        cargo,
        data_inclusao,
        data_alteracao,
        usuario
      FROM cargos
      WHERE 1 = 1
    `;

    const params = [];

    if (filtro) {
      sql += ' AND cargo LIKE ?';
      params.push(`%${filtro}%`);
    }

    sql += ' ORDER BY cargo';

    const [rows] = await conn.execute(sql, params);

    return NextResponse.json(rows, { status: 200 });
  } catch (error) {
    console.error('Erro ao listar cargos:', error);

    return NextResponse.json(
      {
        message: 'Erro ao listar cargos.',
        error: error.message,
      },
      { status: 500 }
    );
  } finally {
    try {
      if (conn) await conn.end();
    } catch (e) {
      console.error('Erro ao fechar conexão no GET de cargos:', e);
    }
  }
}

export async function POST(request) {
  let conn;

  try {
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
      'SELECT id_cargo FROM cargos WHERE cargo = ? LIMIT 1',
      [cargoFormatado]
    );

    if (Array.isArray(existe) && existe.length > 0) {
      return NextResponse.json(
        { message: 'Já existe um cargo com esse nome.' },
        { status: 409 }
      );
    }

    await conn.execute(
      'INSERT INTO cargos (cargo, usuario) VALUES (?, ?)',
      [cargoFormatado, usuarioFormatado]
    );

    return NextResponse.json(
      { message: 'Cargo cadastrado com sucesso.' },
      { status: 201 }
    );
  } catch (error) {
    console.error('Erro ao cadastrar cargo:', error);

    return NextResponse.json(
      {
        message: 'Erro ao cadastrar cargo.',
        error: error.message,
      },
      { status: 500 }
    );
  } finally {
    try {
      if (conn) await conn.end();
    } catch (e) {
      console.error('Erro ao fechar conexão no POST de cargos:', e);
    }
  }
}