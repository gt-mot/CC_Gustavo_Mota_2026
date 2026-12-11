import { NextResponse } from 'next/server';
import { getConnection } from '@/lib/db';
import { erroNaoNegativo, primeiroErro } from '@/lib/validacoes';
import { respostaErroBanco } from '@/lib/erros-banco';
import { corpoComUsuario } from '@/lib/sessao';

export async function GET(request, context) {
  let conn;

  try {
    const { id } = await context.params;
    const numId = Number(id);

    if (!numId || Number.isNaN(numId)) {
      return NextResponse.json({ message: 'ID inválido.' }, { status: 400 });
    }

    conn = await getConnection();

    const [rows] = await conn.execute(
      `
        SELECT
          id_produto,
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
          data_inclusao,
          data_alteracao,
          usuario
        FROM produtos
        WHERE id_produto = ?
        LIMIT 1
      `,
      [numId]
    );

    if (!rows || rows.length === 0) {
      return NextResponse.json(
        { message: 'Produto não encontrado.' },
        { status: 404 }
      );
    }

    return NextResponse.json(rows[0], { status: 200 });
  } catch (error) {
    console.error('Erro ao buscar produto:', error);

    return respostaErroBanco(error, 'Erro ao buscar produto.');
  } finally {
    if (conn) await conn.end();
  }
}

export async function PUT(request, context) {
  let conn;

  try {
    const { id } = await context.params;
    const numId = Number(id);

    if (!numId || Number.isNaN(numId)) {
      return NextResponse.json({ message: 'ID inválido.' }, { status: 400 });
    }

    const body = await corpoComUsuario(request);

    const produto = String(body?.produto ?? '').trim().toUpperCase();
    const unidade = String(body?.unidade ?? '').trim().toUpperCase();
    const peso_bruto = body?.peso_bruto !== undefined ? Number(body.peso_bruto) : null;
    const peso_liquido = body?.peso_liquido !== undefined ? Number(body.peso_liquido) : null;
    const preco_venda = body?.preco_venda !== undefined ? Number(body.preco_venda) : null;
    // Saldo, preço de compra e custo médio não são alterados aqui, mesmo que venham
    // no corpo: só as compras (e vendas) mudam esses valores — ver lib/estoque.js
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

    // Mesmo nome, mesma marca e mesma unidade = produto repetido
    const [repetido] = await conn.execute(
      'SELECT id_produto FROM produtos WHERE produto = ? AND id_marca = ? AND unidade = ? AND id_produto <> ? LIMIT 1',
      [produto, id_marca, unidade, numId]
    );
    if (repetido.length) {
      return NextResponse.json(
        { message: `Já existe o produto ${produto} (${unidade}) dessa marca, com o código ${repetido[0].id_produto}.` },
        { status: 409 }
      );
    }

    const [result] = await conn.execute(
      `
        UPDATE produtos
        SET
          produto = ?,
          unidade = ?,
          peso_bruto = ?,
          peso_liquido = ?,
          preco_venda = ?,
          id_marca = ?,
          id_categoria = ?,
          usuario = ?
        WHERE id_produto = ?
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
        numId,
      ]
    );

    if (!result || result.affectedRows === 0) {
      return NextResponse.json(
        { message: 'Produto não encontrado.' },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: 'Produto atualizado com sucesso.' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Erro ao atualizar produto:', error);

    return respostaErroBanco(error, 'Erro ao atualizar produto.');
  } finally {
    if (conn) await conn.end();
  }
}

export async function DELETE(request, context) {
  let conn;

  try {
    const { id } = await context.params;
    const numId = Number(id);

    if (!numId || Number.isNaN(numId)) {
      return NextResponse.json({ message: 'ID inválido.' }, { status: 400 });
    }

    conn = await getConnection();

    const [result] = await conn.execute(
      'DELETE FROM produtos WHERE id_produto = ?',
      [numId]
    );

    if (!result || result.affectedRows === 0) {
      return NextResponse.json(
        { message: 'Produto não encontrado.' },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: 'Produto excluído com sucesso.' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Erro ao excluir produto:', error);

    return respostaErroBanco(error, 'Erro ao excluir produto.');
  } finally {
    if (conn) await conn.end();
  }
}