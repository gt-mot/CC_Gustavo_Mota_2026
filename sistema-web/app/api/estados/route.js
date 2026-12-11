import { NextResponse } from 'next/server';
import { getConnection } from '@/lib/db';
import { respostaErroBanco } from '@/lib/erros-banco';
import { ErroValidacao, texto, uf as validarUf } from '@/lib/validacoes';
import { corpoComUsuario } from '@/lib/sessao';

export async function GET() {
  let conn;

  try {
    conn = await getConnection();

    const [rows] = await conn.execute(
      `SELECT
        e.id_estado,
        e.estado,
        e.uf,
        e.id_pais,
        p.pais,
        e.data_inclusao,
        e.data_alteracao,
        e.usuario
       FROM estados e
       INNER JOIN paises p ON p.id_pais = e.id_pais
       ORDER BY e.estado`
    );

    return NextResponse.json(rows, { status: 200 });
  } catch (error) {
    console.error('Erro ao listar estados:', error);
    return respostaErroBanco(error, 'Erro ao listar estados.');
  } finally {
    if (conn) await conn.end();
  }
}

export async function POST(request) {
  let conn;

  try {
    const body = await corpoComUsuario(request);
    const { estado, uf, id_pais, usuario } = body;

    if (!estado || !uf || !id_pais) {
      return NextResponse.json(
        { message: 'Informe estado, UF e país.' },
        { status: 400 }
      );
    }

    // Mesmos limites do banco: estado VARCHAR(50), uf VARCHAR(2) só letras
    const estadoOk = texto(estado, 'Estado', 50, { obrigatorio: true });
    const ufOk = validarUf(uf);

    conn = await getConnection();

    await conn.execute(
      `INSERT INTO estados (estado, uf, id_pais, usuario)
       VALUES (?, ?, ?, ?)`,
      [
        estadoOk,
        ufOk,
        Number(id_pais),
        usuario ? usuario.trim().toUpperCase() : 'ADMIN',
      ]
    );

    return NextResponse.json(
      { message: 'Estado cadastrado com sucesso.' },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof ErroValidacao) {
      return NextResponse.json({ message: error.message }, { status: 400 });
    }

    console.error('Erro ao cadastrar estado:', error);

    if (error.code === 'ER_DUP_ENTRY') {
      return NextResponse.json(
        { message: 'Já existe um estado com esta UF para este país.' },
        { status: 409 }
      );
    }

    if (error.code === 'ER_NO_REFERENCED_ROW_2') {
      return NextResponse.json(
        { message: 'O país informado não existe.' },
        { status: 400 }
      );
    }

    return respostaErroBanco(error, 'Erro ao cadastrar estado.');
  } finally {
    if (conn) await conn.end();
  }
}