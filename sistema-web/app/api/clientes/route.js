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
        c.id_cliente,
        c.cliente,
        c.tipo,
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
        c.usuario,
        cid.cidade,
        e.estado,
        e.uf,
        p.pais,
        p.sigla
      FROM clientes c
      LEFT JOIN cidades cid ON cid.id_cidade = c.id_cidade
      LEFT JOIN estados e ON e.id_estado = cid.id_estado
      LEFT JOIN paises p ON p.id_pais = e.id_pais
      WHERE 1 = 1
    `;

    const params = [];

    if (filtro) {
      const termo = `%${filtro}%`;

      sql += `
        AND (
          c.cliente LIKE ?
          OR c.email LIKE ?
          OR c.cpf LIKE ?
          OR c.cnpj LIKE ?
          OR cid.cidade LIKE ?
        )
      `;

      params.push(termo, termo, termo, termo, termo);
    }

    sql += ' ORDER BY c.cliente ASC';

    const [rows] = await conn.execute(sql, params);

    return NextResponse.json(rows, { status: 200 });
  } catch (error) {
    console.error('Erro ao listar clientes:', error);

    return NextResponse.json(
      {
        message: 'Erro ao listar clientes.',
        error: error.message,
      },
      { status: 500 }
    );
  } finally {
    if (conn) {
      await conn.end();
    }
  }
}

export async function POST(request) {
  let conn;

  try {
    const body = await request.json();

    const tipo = body?.tipo?.trim();
    const cliente = body?.cliente?.trim();
    const logradouro = body?.logradouro?.trim() || null;
    const numero = body?.numero?.trim() || null;
    const complemento = body?.complemento?.trim() || null;
    const bairro = body?.bairro?.trim() || null;
    const cep = body?.cep?.trim() || null;
    const id_cidade = body?.id_cidade ? Number(body.id_cidade) : null;
    const email = body?.email?.trim() || null;
    const telefone = body?.telefone?.trim() || null;
    const data_nascimento = body?.data_nascimento || null;
    const cpf = body?.cpf?.trim() || null;
    const cnpj = body?.cnpj?.trim() || null;
    const rg = body?.rg?.trim() || null;
    const limiteCredito =
      body?.limiteCredito !== undefined && body?.limiteCredito !== null
        ? Number(body.limiteCredito)
        : 0;
    const id_condicao = body?.id_condicao ? Number(body.id_condicao) : null;
    const usuario = body?.usuario?.trim() || null;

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

    if (cidadeRows.length === 0) {
      return NextResponse.json(
        { message: 'A cidade informada não existe.' },
        { status: 400 }
      );
    }

    if (cpf) {
      const [cpfExiste] = await conn.execute(
        'SELECT id_cliente FROM clientes WHERE cpf = ? LIMIT 1',
        [cpf]
      );

      if (cpfExiste.length > 0) {
        return NextResponse.json(
          { message: 'Já existe um cliente com este CPF.' },
          { status: 409 }
        );
      }
    }

    if (cnpj) {
      const [cnpjExiste] = await conn.execute(
        'SELECT id_cliente FROM clientes WHERE cnpj = ? LIMIT 1',
        [cnpj]
      );

      if (cnpjExiste.length > 0) {
        return NextResponse.json(
          { message: 'Já existe um cliente com este CNPJ.' },
          { status: 409 }
        );
      }
    }

    const sql = `
      INSERT INTO clientes (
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
        usuario
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const params = [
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
    ];

    await conn.execute(sql, params);

    return NextResponse.json(
      { message: 'Cliente cadastrado com sucesso.' },
      { status: 201 }
    );
  } catch (error) {
    console.error('Erro ao cadastrar cliente:', error);

    return NextResponse.json(
      {
        message: 'Erro ao cadastrar cliente.',
        error: error.message,
      },
      { status: 500 }
    );
  } finally {
    if (conn) {
      await conn.end();
    }
  }
}