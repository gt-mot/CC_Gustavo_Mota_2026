import { NextResponse } from 'next/server';
import { getConnection } from '@/lib/db';
import { respostaErroBanco } from '@/lib/erros-banco';
import { corpoComUsuario } from '@/lib/sessao';

export async function PUT(request, context) {
  let conn;

  try {
    const { id } = await context.params;
    const numId = Number(id);

    if (!numId || Number.isNaN(numId)) {
      return NextResponse.json({ message: 'ID inválido.' }, { status: 400 });
    }

    const body = await corpoComUsuario(request);
    const { pais, sigla, ddi, moeda, usuario } = body;

    if (!pais || !sigla || !ddi || !moeda) {
      return NextResponse.json(
        { message: 'Informe país, sigla, DDI e moeda.' },
        { status: 400 }
      );
    }

    // DDI só com números (pode começar com +); sigla com 2 ou 3 letras
    if (!/^\+?\d{1,4}$/.test(String(ddi).trim())) {
      return NextResponse.json(
        { message: 'O DDI deve conter apenas números (ex.: 55 ou +55).' },
        { status: 400 }
      );
    }

    if (!/^[A-Za-z]{2,3}$/.test(String(sigla).trim())) {
      return NextResponse.json(
        { message: 'A sigla deve ter 2 ou 3 letras.' },
        { status: 400 }
      );
    }

    if (String(pais).trim().length > 60 || String(moeda).trim().length > 30) {
      return NextResponse.json(
        { message: 'O nome do país vai até 60 caracteres e a moeda até 30.' },
        { status: 400 }
      );
    }

    conn = await getConnection();

    const [result] = await conn.execute(
      'UPDATE paises SET pais = ?, sigla = ?, ddi = ?, moeda = ?, usuario = ? WHERE id_pais = ?',
      [
        String(pais).trim().toUpperCase(),
        String(sigla).trim().toUpperCase(),
        String(ddi).trim().toUpperCase(),
        String(moeda).trim().toUpperCase(),
        (usuario || 'ADMIN').trim().toUpperCase(),
        numId,
      ]
    );

    if (!result || result.affectedRows === 0) {
      return NextResponse.json(
        { message: 'País não encontrado.' },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: 'País atualizado com sucesso.' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Erro ao atualizar país:', error);

    if (error.code === 'ER_DUP_ENTRY') {
      return NextResponse.json(
        { message: 'Já existe um país cadastrado com essa sigla.' },
        { status: 409 }
      );
    }

    return respostaErroBanco(error, 'Erro ao atualizar país.');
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
      'DELETE FROM paises WHERE id_pais = ?',
      [numId]
    );

    if (!result || result.affectedRows === 0) {
      return NextResponse.json(
        { message: 'País não encontrado.' },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: 'País excluído com sucesso.' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Erro ao excluir país:', error);

    if (error.code === 'ER_ROW_IS_REFERENCED_2') {
      return NextResponse.json(
        {
          message: 'Não é possível excluir este país, pois ele está vinculado a outros registros.',
        },
        { status: 409 }
      );
    }

    return respostaErroBanco(error, 'Erro ao excluir país.');
  } finally {
    if (conn) await conn.end();
  }
}