import { NextResponse } from 'next/server';
import { getConnection } from '@/lib/db';
import { respostaErroBanco } from '@/lib/erros-banco';
import { corpoComUsuario } from '@/lib/sessao';

export async function GET(request) {
  let conn;

  try {
    conn = await getConnection();

    // Pesquisa da tela: procura o texto no país, sigla, DDI, moeda ou usuário
    const filtro = new URL(request.url).searchParams.get('filtro')?.trim() || '';
    const like = `%${filtro}%`;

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
       WHERE ? = ''
          OR pais LIKE ? OR sigla LIKE ? OR ddi LIKE ? OR moeda LIKE ? OR usuario LIKE ?
       ORDER BY pais`,
      [filtro, like, like, like, like, like]
    );

    return NextResponse.json(rows, { status: 200 });
  } catch (error) {
    console.error('Erro ao listar países:', error);
    return respostaErroBanco(error, 'Erro ao listar países.');
  } finally {
    if (conn) await conn.end();
  }
}

export async function POST(request) {
  let conn;

  try {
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

    await conn.execute(
      `INSERT INTO paises (pais, sigla, ddi, moeda, usuario)
       VALUES (?, ?, ?, ?, ?)`,
      [
        String(pais).trim().toUpperCase(),
        String(sigla).trim().toUpperCase(),
        String(ddi).trim().toUpperCase(),
        String(moeda).trim().toUpperCase(),
        usuario ? usuario.trim().toUpperCase() : 'ADMIN',
      ]
    );

    return NextResponse.json(
      { message: 'País cadastrado com sucesso.' },
      { status: 201 }
    );
  } catch (error) {
    console.error('Erro ao cadastrar país:', error);

    if (error.code === 'ER_DUP_ENTRY') {
      return NextResponse.json(
        { message: 'Já existe um país cadastrado com essa sigla.' },
        { status: 409 }
      );
    }

    return respostaErroBanco(error, 'Erro ao cadastrar país.');
  } finally {
    if (conn) await conn.end();
  }
}