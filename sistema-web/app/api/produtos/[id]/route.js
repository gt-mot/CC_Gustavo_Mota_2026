import { NextResponse } from 'next/server';
import { getConnection } from '@/lib/db';
import { erroNaoNegativo, primeiroErro } from '@/lib/validacoes';
import { respostaErroBanco } from '@/lib/erros-banco';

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

    // Valores não podem ser negativos e o peso líquido não passa do bruto
    const erroDados = primeiroErro(
      erroNaoNegativo(peso_bruto, 'O peso bruto', 9999999.999),
      erroNaoNegativo(peso_liquido, 'O peso líquido', 9999999.999),
      peso_liquido > peso_bruto ? 'O peso líquido não pode ser maior que o peso bruto.' : '',
      erroNaoNegativo(preco_venda, 'O preço de venda'),
      erroNaoNegativo(preco_compra, 'O preço de compra'),
      erroNaoNegativo(saldo, 'O saldo')
    );
    if (erroDados) {
      return NextResponse.json({ message: erroDados }, { status: 400 });
    }

    conn = await getConnection();

    const [result] = await conn.execute(
      `
        UPDATE produtos
        SET
          produto = ?,
          unidade = ?,
          peso_bruto = ?,
          peso_liquido = ?,
          preco_venda = ?,
          preco_compra = ?,
          saldo = ?,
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
        preco_compra,
        saldo,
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