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
        p.id_produto,
        p.produto,
        p.unidade,
        p.peso_bruto,
        p.peso_liquido,
        p.preco_venda,
        p.preco_compra,
        p.saldo,
        p.id_marca,
        p.id_categoria,
        p.data_inclusao,
        p.data_alteracao,
        p.usuario,
        m.marca,
        c.categoria
      FROM produtos p
      INNER JOIN marcas m ON m.id_marca = p.id_marca
      INNER JOIN categorias c ON c.id_categoria = p.id_categoria
      WHERE 1 = 1
    `;

    const params = [];

    if (filtro) {
      sql += `
        AND (
          p.produto LIKE ?
          OR p.unidade LIKE ?
          OR m.marca LIKE ?
          OR c.categoria LIKE ?
        )
      `;
      const termo = `%${filtro}%`;
      params.push(termo, termo, termo, termo);
    }

    sql += ' ORDER BY p.produto ASC';

    const [rows] = await conn.execute(sql, params);

    return NextResponse.json(rows, { status: 200 });
  } catch (error) {
    console.error('Erro ao listar produtos:', error);

    return NextResponse.json(
      {
        message: 'Erro ao listar produtos.',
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

    const produto = body?.produto?.trim().toUpperCase();
    const unidade = body?.unidade?.trim().toUpperCase();
    const peso_bruto = body?.peso_bruto !== undefined ? Number(body.peso_bruto) : null;
    const peso_liquido = body?.peso_liquido !== undefined ? Number(body.peso_liquido) : null;
    const preco_venda = body?.preco_venda !== undefined ? Number(body.preco_venda) : null;
    const preco_compra = body?.preco_compra !== undefined ? Number(body.preco_compra) : 0;
    const saldo = body?.saldo !== undefined ? Number(body.saldo) : null;
    const id_marca = body?.id_marca ? Number(body.id_marca) : null;
    const id_categoria = body?.id_categoria ? Number(body.id_categoria) : null;
    const usuario = body?.usuario?.trim().toUpperCase() || null;

    if (
      !produto ||
      !unidade ||
      peso_bruto === null ||
      peso_liquido === null ||
      preco_venda === null ||
      saldo === null ||
      !id_marca ||
      !id_categoria
    ) {
      return NextResponse.json(
        {
          message:
            'Informe produto, unidade, peso bruto, peso líquido, preço de venda, saldo, marca e categoria.',
        },
        { status: 400 }
      );
    }

    conn = await getConnection();

    const [marcaRows] = await conn.execute(
      'SELECT id_marca FROM marcas WHERE id_marca = ? LIMIT 1',
      [id_marca]
    );

    if (!marcaRows.length) {
      return NextResponse.json(
        { message: 'Marca não encontrada.' },
        { status: 400 }
      );
    }

    const [categoriaRows] = await conn.execute(
      'SELECT id_categoria FROM categorias WHERE id_categoria = ? LIMIT 1',
      [id_categoria]
    );

    if (!categoriaRows.length) {
      return NextResponse.json(
        { message: 'Categoria não encontrada.' },
        { status: 400 }
      );
    }

    await conn.execute(
      `
        INSERT INTO produtos (
          produto,
          unidade,
          peso_bruto,
          peso_liquido,
          preco_venda,
          preco_compra,
          saldo,
          id_marca,
          id_categoria,
          usuario
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `,
      [
        produto,
        unidade,
        peso_bruto,
        peso_liquido,
        preco_venda,
        preco_compra,
        saldo,
        id_marca,
        id_categoria,
        usuario,
      ]
    );

    return NextResponse.json(
      { message: 'Produto cadastrado com sucesso.' },
      { status: 201 }
    );
  } catch (error) {
    console.error('Erro ao cadastrar produto:', error);

    return NextResponse.json(
      {
        message: 'Erro ao cadastrar produto.',
        error: error.message,
      },
      { status: 500 }
    );
  } finally {
    if (conn) await conn.end();
  }
}