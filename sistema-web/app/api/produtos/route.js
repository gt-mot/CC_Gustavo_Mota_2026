import { NextResponse } from 'next/server';
import { getConnection } from '@/lib/db';
import { erroNaoNegativo, primeiroErro } from '@/lib/validacoes';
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
        p.id_produto,
        p.produto,
        p.unidade,
        p.peso_bruto,
        p.peso_liquido,
        p.preco_venda,
        p.preco_compra,
        p.custo_medio,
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

    return respostaErroBanco(error, 'Erro ao listar produtos.');
  } finally {
    if (conn) await conn.end();
  }
}

export async function POST(request) {
  let conn;

  try {
    const body = await corpoComUsuario(request);

    const produto = String(body?.produto ?? '').trim().toUpperCase();
    const unidade = String(body?.unidade ?? '').trim().toUpperCase();
    const peso_bruto = body?.peso_bruto !== undefined ? Number(body.peso_bruto) : null;
    const peso_liquido = body?.peso_liquido !== undefined ? Number(body.peso_liquido) : null;
    const preco_venda = body?.preco_venda !== undefined ? Number(body.preco_venda) : null;
    // Saldo, preço de compra e custo médio NÃO vêm da tela: o produto nasce zerado
    // e esses valores só mudam pelas compras (e vendas) — ver lib/estoque.js
    const id_marca = body?.id_marca ? Number(body.id_marca) : null;
    const id_categoria = body?.id_categoria ? Number(body.id_categoria) : null;
    const usuario = body?.usuario?.trim().toUpperCase() || null;

    if (
      !produto ||
      !unidade ||
      peso_bruto === null ||
      peso_liquido === null ||
      preco_venda === null ||
      !id_marca ||
      !id_categoria
    ) {
      return NextResponse.json(
        {
          message:
            'Informe produto, unidade, peso bruto, peso líquido, preço de venda, marca e categoria.',
        },
        { status: 400 }
      );
    }

    // Valores não podem ser negativos e o peso líquido não passa do bruto
    const erroDados = primeiroErro(
      // Mesmos tamanhos do banco: produto VARCHAR(50), unidade VARCHAR(3) só letras
      produto.length > 50 ? 'O produto deve ter no máximo 50 caracteres.' : '',
      !/^[A-Z]{1,3}$/.test(unidade) ? 'A unidade deve ter de 1 a 3 letras (ex.: UN, KG, CX).' : '',
      erroNaoNegativo(peso_bruto, 'O peso bruto', 9999999.999),
      erroNaoNegativo(peso_liquido, 'O peso líquido', 9999999.999),
      peso_liquido > peso_bruto ? 'O peso líquido não pode ser maior que o peso bruto.' : '',
      erroNaoNegativo(preco_venda, 'O preço de venda')
    );
    if (erroDados) {
      return NextResponse.json({ message: erroDados }, { status: 400 });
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

    // Mesmo nome, mesma marca e mesma unidade = produto repetido
    const [repetido] = await conn.execute(
      'SELECT id_produto FROM produtos WHERE produto = ? AND id_marca = ? AND unidade = ? AND id_produto <> ? LIMIT 1',
      [produto, id_marca, unidade, 0]
    );
    if (repetido.length) {
      return NextResponse.json(
        { message: `Já existe o produto ${produto} (${unidade}) dessa marca, com o código ${repetido[0].id_produto}.` },
        { status: 409 }
      );
    }

    const [inserido] = await conn.execute(
      `
        INSERT INTO produtos (
          produto,
          unidade,
          peso_bruto,
          peso_liquido,
          preco_venda,
          preco_compra,
          custo_medio,
          saldo,
          id_marca,
          id_categoria,
          usuario
        ) VALUES (?, ?, ?, ?, ?, 0, 0, 0, ?, ?, ?)
      `,
      [
        produto,
        unidade,
        peso_bruto,
        peso_liquido,
        preco_venda,
        id_marca,
        id_categoria,
        usuario,
      ]
    );

    return NextResponse.json(
      { message: 'Produto cadastrado com sucesso.', id: inserido.insertId },
      { status: 201 }
    );
  } catch (error) {
    console.error('Erro ao cadastrar produto:', error);

    return respostaErroBanco(error, 'Erro ao cadastrar produto.');
  } finally {
    if (conn) await conn.end();
  }
}