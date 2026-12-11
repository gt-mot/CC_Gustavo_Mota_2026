import { NextResponse } from 'next/server';
import { getConnection } from '@/lib/db';
import { respostaErroBanco } from '@/lib/erros-banco';
import {
  cpfValido, cnpjValido, erroNaoNegativo, erroData, erroCep, primeiroErro,
  erroTelefone, erroTamanhos, somenteDigitos, normalizarCnpj,
} from '@/lib/validacoes';
import { corpoComUsuario } from '@/lib/sessao';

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
        c.inscricao_estadual,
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

    return respostaErroBanco(error, 'Erro ao buscar cliente.');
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

    const body = await corpoComUsuario(request);

    const tipo = body?.tipo?.trim();
    const cliente = body?.cliente?.trim().toUpperCase();
    const logradouro = body?.logradouro?.trim().toUpperCase() || null;
    const numero = body?.numero?.trim().toUpperCase() || null;
    const complemento = body?.complemento?.trim().toUpperCase() || null;
    const bairro = body?.bairro?.trim().toUpperCase() || null;
    const cep = body?.cep?.trim() || null;
    const id_cidade = body?.id_cidade ? Number(body.id_cidade) : null;
    const email = body?.email?.trim() || null;
    const telefone = somenteDigitos(body?.telefone) || null;
    const data_nascimento = body?.data_nascimento || null;
    const cpf = somenteDigitos(body?.cpf) || null;
    // CNPJ numérico ou alfanumérico, sem pontuação
    const cnpj = normalizarCnpj(body?.cnpj) || null;
    const rg = body?.rg?.trim().toUpperCase() || null;
    const inscricao_estadual =
  body?.inscricao_estadual?.trim().toUpperCase() || null;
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

    // Confere os dígitos verificadores (somente números)
    if (cpf && !cpfValido(cpf)) {
      return NextResponse.json(
        { message: 'Informe um CPF válido (somente os 11 números).' },
        { status: 400 }
      );
    }

    if (cnpj && !cnpjValido(cnpj)) {
      return NextResponse.json(
        { message: 'Informe um CNPJ válido (somente os 14 caracteres, sem pontuação).' },
        { status: 400 }
      );
    }

    const erroDados = primeiroErro(
      erroNaoNegativo(limiteCredito, 'O limite de crédito'),
      erroData(data_nascimento, tipo === 'J' ? 'A data de fundação' : 'A data de nascimento'),
      erroCep(cep),
      ['F', 'J'].includes(tipo) ? '' : 'Selecione o tipo: pessoa física ou jurídica.',
      erroTelefone(telefone),
      // Mesmos tamanhos do banco (tabela clientes)
      erroTamanhos(
        [cliente, 'Nome/Razão social', 50], [logradouro, 'Logradouro', 40], [numero, 'Número', 10],
        [complemento, 'Complemento', 50], [bairro, 'Bairro', 40], [email, 'E-mail', 50],
        [rg, 'RG', 20], [inscricao_estadual, 'Inscrição estadual', 30], [usuario, 'Usuário', 50]
      )
    );
    if (erroDados) {
      return NextResponse.json({ message: erroDados }, { status: 400 });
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
        inscricao_estadual = ?,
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
      inscricao_estadual,
      limiteCredito,
      id_condicao,
      usuario,
      numId,
    ];
     
    console.log('Diagnóstico do UPDATE de clientes:', {
  quantidadeEsperada: 19,
  quantidadeRecebida: paramsUpdate.length,
  parametros: Array.from(paramsUpdate, (valor, indice) => ({
    posicao: indice + 1,
    tipo:
      valor === null
        ? 'null'
        : Array.isArray(valor)
          ? 'array'
          : valor instanceof Date
            ? 'Date'
            : typeof valor,
    numeroNaoFinito:
      typeof valor === 'number' && !Number.isFinite(valor),
  })),
});

if (paramsUpdate.length !== 19) {
  throw new Error(
    `UPDATE de clientes: esperados 19 parâmetros, recebidos ${paramsUpdate.length}.`
  );
}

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

    return respostaErroBanco(error, 'Erro ao atualizar cliente.');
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

    return respostaErroBanco(error, 'Não foi possível excluir o cliente. Verifique se há vínculos com outras tabelas.');
  } finally {
    if (conn) await conn.end();
  }
}