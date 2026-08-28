import { NextResponse } from 'next/server';
import { getConnection } from '@/lib/db';

export async function GET(request, { params }) {
  let conn;

  try {
    const { id } = await params;
    const numId = Number(id);

    if (!id || Number.isNaN(numId) || numId <= 0) {
      return NextResponse.json({ message: 'ID inválido.' }, { status: 400 });
    }

    conn = await getConnection();

    const sql = `
      SELECT
        c.id_cliente,
        c.tipo,
        c.cliente,
        c.logradouro,
        c.numero,
        c.complemento,
        c.bairro,
        c.cep,
        c.id_cidade,
        c.email,
        c.telefone,
        c.data_nascimento,
        c.cpf,
        c.cnpj,
        c.rg,
        c.limiteCredito,
        c.id_condicao,
        c.data_inclusao,
        c.data_alteracao,
        c.usuario
      FROM clientes c
      WHERE c.id_cliente = ?
      LIMIT 1
    `;

    const [rows] = await conn.execute(sql, [numId]);

    if (!rows || rows.length === 0) {
      return NextResponse.json(
        { message: 'Cliente não encontrado.' },
        { status: 404 }
      );
    }

    return NextResponse.json(rows[0], { status: 200 });
  } catch (error) {
    console.error('Erro ao buscar cliente:', error);

    return NextResponse.json(
      {
        message: 'Erro ao buscar cliente.',
        error: error.message,
      },
      { status: 500 }
    );
  } finally {
    if (conn) await conn.end();
  }
}

export async function PUT(request, { params }) {
  let conn;

  try {
    const { id } = await params;
    const numId = Number(id);

    if (!id || Number.isNaN(numId) || numId <= 0) {
      return NextResponse.json({ message: 'ID inválido.' }, { status: 400 });
    }

    const body = await request.json();

    const tipo = body?.tipo?.trim();
    const cliente = body?.cliente?.trim().toUpperCase();
    const logradouro = body?.logradouro?.trim().toUpperCase() || null;
    const numero = body?.numero?.trim().toUpperCase() || null;
    const complemento = body?.complemento?.trim().toUpperCase() || null;
    const bairro = body?.bairro?.trim().toUpperCase() || null;
    const cep = body?.cep?.trim() || null;
    const id_cidade = body?.id_cidade ? Number(body.id_cidade) : null;
    const email = body?.email?.trim() || null;
    const telefone = body?.telefone?.trim() || null;
    const data_nascimento = body?.data_nascimento || null;
    const cpf = body?.cpf?.trim() || null;
    const cnpj = body?.cnpj?.trim() || null;
    const rg = body?.rg?.trim().toUpperCase() || null;
    const limiteCredito =
      body?.limiteCredito !== undefined && body?.limiteCredito !== null
        ? Number(body.limiteCredito)
        : 0;
    const id_condicao = body?.id_condicao ? Number(body.id_condicao) : null;
    const usuario = body?.usuario?.trim().toUpperCase() || null;

    if (!tipo || !cliente || !id_cidade) {
      return NextResponse.json(
        { message: 'Informe tipo, nome do cliente e cidade.' },
        { status: 400 }
      );
    }

    if (tipo === 'F' && !cpf) {
      return NextResponse.json(
        { message: 'Para pessoa física, informe o CPF.' },
        { status: 400 }
      );
    }

    if (tipo === 'J' && !cnpj) {
      return NextResponse.json(
        { message: 'Para pessoa jurídica, informe o CNPJ.' },
        { status: 400 }
      );
    }

    conn = await getConnection();

    const [cidadeRows] = await conn.execute(
      'SELECT id_cidade FROM cidades WHERE id_cidade = ? LIMIT 1',
      [id_cidade]
    );

    if (!cidadeRows || cidadeRows.length === 0) {
      return NextResponse.json(
        { message: 'A cidade informada não existe.' },
        { status: 400 }
      );
    }

    if (cpf) {
      const [cpfExiste] = await conn.execute(
        'SELECT id_cliente FROM clientes WHERE cpf = ? AND id_cliente <> ? LIMIT 1',
        [cpf, numId]
      );

      if (cpfExiste.length > 0) {
        return NextResponse.json(
          { message: 'Já existe outro cliente com este CPF.' },
          { status: 409 }
        );
      }
    }

    if (cnpj) {
      const [cnpjExiste] = await conn.execute(
        'SELECT id_cliente FROM clientes WHERE cnpj = ? AND id_cliente <> ? LIMIT 1',
        [cnpj, numId]
      );

      if (cnpjExiste.length > 0) {
        return NextResponse.json(
          { message: 'Já existe outro cliente com este CNPJ.' },
          { status: 409 }
        );
      }
    }

    const sql = `
      UPDATE clientes
      SET
        tipo = ?,
        cliente = ?,
        logradouro = ?,
        numero = ?,
        complemento = ?,
        bairro = ?,
        cep = ?,
        id_cidade = ?,
        email = ?,
        telefone = ?,
        data_nascimento = ?,
        cpf = ?,
        cnpj = ?,
        rg = ?,
        limiteCredito = ?,
        id_condicao = ?,
        usuario = ?
      WHERE id_cliente = ?
    `;

    const paramsUpdate = [
      tipo,
      cliente,
      logradouro,
      numero,
      complemento,
      bairro,
      cep,
      id_cidade,
      email,
      telefone,
      data_nascimento,
      cpf,
      cnpj,
      rg,
      limiteCredito,
      id_condicao,
      usuario,
      numId,
    ];

    const [result] = await conn.execute(sql, paramsUpdate);

    if (!result || result.affectedRows === 0) {
      return NextResponse.json(
        { message: 'Cliente não encontrado.' },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: 'Cliente atualizado com sucesso.' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Erro ao atualizar cliente:', error);

    return NextResponse.json(
      {
        message: 'Erro ao atualizar cliente.',
        error: error.message,
      },
      { status: 500 }
    );
  } finally {
    if (conn) await conn.end();
  }
}

export async function DELETE(request, { params }) {
  let conn;

  try {
    const { id } = await params;
    const numId = Number(id);

    if (!id || Number.isNaN(numId) || numId <= 0) {
      return NextResponse.json({ message: 'ID inválido.' }, { status: 400 });
    }

    conn = await getConnection();

    const [result] = await conn.execute(
      'DELETE FROM clientes WHERE id_cliente = ?',
      [numId]
    );

    if (!result || result.affectedRows === 0) {
      return NextResponse.json(
        { message: 'Cliente não encontrado.' },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: 'Cliente excluído com sucesso.' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Erro ao excluir cliente:', error);

    return NextResponse.json(
      {
        message:
          'Não foi possível excluir o cliente. Verifique se há vínculos com outras tabelas.',
        error: error.message,
      },
      { status: 500 }
    );
  } finally {
    if (conn) await conn.end();
  }
}