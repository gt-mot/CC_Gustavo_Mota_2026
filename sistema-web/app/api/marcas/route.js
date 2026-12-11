import { NextResponse } from 'next/server';
import { getConnection } from '@/lib/db';
import { respostaErroBanco } from '@/lib/erros-banco';
import { corpoComUsuario } from '@/lib/sessao';

export async function GET(request) {
  let conn;

  try {
    conn = await getConnection();

    const { searchParams } = new URL(request.url);
    const filtro = searchParams.get('filtro')?.trim() || '';

    let sql = `
      SELECT
        id_marca,
        marca,
        data_inclusao,
        data_alteracao,
        usuario
      FROM marcas
      WHERE 1 = 1
    `;

    const params = [];

    if (filtro) {
      sql += ' AND marca LIKE ?';
      params.push(`%${filtro}%`);
    }

    sql += ' ORDER BY marca';

    const [rows] = await conn.execute(sql, params);

    return NextResponse.json(rows, { status: 200 });
  } catch (error) {
    console.error('Erro ao listar marcas:', error);

    return respostaErroBanco(error, 'Erro ao listar marcas.');
  } finally {
    if (conn) await conn.end();
  }
}

export async function POST(request) {
  let conn;

  try {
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
      'SELECT id_marca FROM marcas WHERE marca = ? LIMIT 1',
      [marca]
    );

    if (existe.length > 0) {
      return NextResponse.json(
        { message: 'Já existe uma marca com esse nome.' },
        { status: 409 }
      );
    }

    await conn.execute(
      'INSERT INTO marcas (marca, usuario) VALUES (?, ?)',
      [marca, usuario]
    );

    return NextResponse.json(
      { message: 'Marca cadastrada com sucesso.' },
      { status: 201 }
    );
  } catch (error) {
    console.error('Erro ao cadastrar marca:', error);

    return respostaErroBanco(error, 'Erro ao cadastrar marca.');
  } finally {
    if (conn) await conn.end();
  }
}