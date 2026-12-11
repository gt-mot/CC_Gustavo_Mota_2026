import { NextResponse } from 'next/server';
import { getConnection } from '@/lib/db';
import { respostaErroBanco } from '@/lib/erros-banco';
import {
  cpfValido, erroNaoNegativo, erroData, erroCep, primeiroErro,
  erroIdadeMinima, erroTelefone, erroTamanhos,
} from '@/lib/validacoes';
import { corpoComUsuario } from '@/lib/sessao';

export async function GET(request) {
  let connection;

  try {
    connection = await getConnection();

    const { searchParams } = new URL(request.url);
    const filtro = searchParams.get('filtro') || '';

    let sql = `
      SELECT
        f.id_funcionario,
        f.funcionario,
        f.apelido,
        f.cpf,
        f.rg,
        f.data_nascimento,
        f.email,
        f.telefone,
        f.id_cargo,
        f.salario,
        f.logradouro,
        f.numero,
        f.complemento,
        f.bairro,
        f.cep,
        f.id_cidade,
        f.data_contratado,
        f.data_demitido,
        f.data_inclusao,
        f.data_alteracao,
        f.usuario,
        c.cargo,
        ci.cidade,
        e.estado,
        e.uf
      FROM funcionarios f
      LEFT JOIN cargos c ON c.id_cargo = f.id_cargo
      LEFT JOIN cidades ci ON ci.id_cidade = f.id_cidade
      LEFT JOIN estados e ON e.id_estado = ci.id_estado
    `;

    const params = [];

    if (filtro.trim()) {
      sql += `
        WHERE
          f.funcionario LIKE ?
          OR f.email LIKE ?
          OR f.cpf LIKE ?
          OR c.cargo LIKE ?
      `;

      const termo = `%${filtro}%`;
      params.push(termo, termo, termo, termo);
    }

    sql += ' ORDER BY f.id_funcionario DESC';

    const [rows] = await connection.execute(sql, params);

    return NextResponse.json(rows);
  } catch (error) {
    console.error('Erro ao buscar funcionários:', error);
    return NextResponse.json(
      { message: 'Erro ao buscar funcionários.' },
      { status: 500 }
    );
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

export async function POST(request) {
  let connection;

  try {
    connection = await getConnection();

    const body = await corpoComUsuario(request);

    const {
      funcionario,
      apelido,
      cpf,
      rg,
      data_nascimento,
      email,
      telefone,
      id_cargo,
      salario,
      logradouro,
      numero,
      complemento,
      bairro,
      cep,
      id_cidade,
      data_contratado,
      data_demitido,
      usuario,
    } = body;

    if (!funcionario || !String(funcionario).trim()) {
      return NextResponse.json(
        { message: 'Funcionário é obrigatório.' },
        { status: 400 }
      );
    }

    if (!cpf || !String(cpf).trim()) {
      return NextResponse.json(
        { message: 'CPF é obrigatório.' },
        { status: 400 }
      );
    }

    // Confere os dígitos verificadores (somente números)
    if (!cpfValido(String(cpf).trim())) {
      return NextResponse.json(
        { message: 'Informe um CPF válido (somente os 11 números).' },
        { status: 400 }
      );
    }

    const dataAdmissao = data_contratado ? String(data_contratado).slice(0, 10) : '';
    const dataDemissao = data_demitido ? String(data_demitido).slice(0, 10) : '';
    const erroDados = primeiroErro(
      erroNaoNegativo(salario, 'O salário'),
      erroData(data_nascimento, 'A data de nascimento'),
      erroData(dataAdmissao, 'A data de admissão', { permitirFutura: true }),
      erroData(dataDemissao, 'A data de demissão', { permitirFutura: true }),
      dataAdmissao && dataDemissao && dataDemissao < dataAdmissao
        ? 'A data de demissão não pode ser anterior à data de admissão.'
        : '',
      erroCep(cep),
      erroIdadeMinima(data_nascimento, 14),
      erroTelefone(telefone),
      // Mesmos tamanhos do banco (tabela funcionarios)
      erroTamanhos(
        [funcionario, 'Funcionário', 50], [apelido, 'Apelido', 50], [rg, 'RG', 20], [email, 'E-mail', 50],
        [logradouro, 'Logradouro', 50], [numero, 'Número', 10], [complemento, 'Complemento', 50],
        [bairro, 'Bairro', 50], [usuario, 'Usuário', 50]
      )
    );
    if (erroDados) {
      return NextResponse.json({ message: erroDados }, { status: 400 });
    }

    if (!email || !String(email).trim()) {
      return NextResponse.json(
        { message: 'E-mail é obrigatório.' },
        { status: 400 }
      );
    }

    if (!telefone || !String(telefone).trim()) {
      return NextResponse.json(
        { message: 'Telefone é obrigatório.' },
        { status: 400 }
      );
    }

    if (!id_cargo) {
      return NextResponse.json(
        { message: 'Cargo é obrigatório.' },
        { status: 400 }
      );
    }

    if (!salario) {
      return NextResponse.json(
        { message: 'Salário é obrigatório.' },
        { status: 400 }
      );
    }

    if (!data_contratado) {
      return NextResponse.json(
        { message: 'Data de admissão é obrigatória.' },
        { status: 400 }
      );
    }

    if (!id_cidade) {
      return NextResponse.json(
        { message: 'Cidade é obrigatória.' },
        { status: 400 }
      );
    }

    const [cpfExistente] = await connection.execute(
      'SELECT id_funcionario FROM funcionarios WHERE cpf = ? LIMIT 1',
      [cpf]
    );

    if (cpfExistente.length > 0) {
      return NextResponse.json(
        { message: 'Já existe um funcionário cadastrado com este CPF.' },
        { status: 400 }
      );
    }

    const sql = `
      INSERT INTO funcionarios (
        funcionario,
        apelido,
        cpf,
        rg,
        data_nascimento,
        email,
        telefone,
        id_cargo,
        salario,
        logradouro,
        numero,
        complemento,
        bairro,
        cep,
        id_cidade,
        data_contratado,
        data_demitido,
        data_inclusao,
        data_alteracao,
        usuario
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW(), ?)
    `;

    const params = [
      funcionario || null,
      apelido || null,
      cpf || null,
      rg || null,
      data_nascimento || null,
      email || null,
      telefone || null,
      id_cargo || null,
      salario || null,
      logradouro || null,
      numero || null,
      complemento || null,
      bairro || null,
      cep || null,
      id_cidade || null,
      data_contratado || null,
      data_demitido || null,
      usuario || 'ADMIN',
    ];

    const [result] = await connection.execute(sql, params);

    return NextResponse.json({
      message: 'Funcionário salvo com sucesso.',
      id: result.insertId,
    });
  } catch (error) {
    console.error('Erro ao salvar funcionário:', error);

    if (error.code === 'ER_DUP_ENTRY') {
      return NextResponse.json(
        { message: 'Já existe um funcionário cadastrado com este CPF.' },
        { status: 400 }
      );
    }

    return respostaErroBanco(error, 'Erro ao salvar funcionário.');
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

export async function PUT(request) {
  let connection;

  try {
    connection = await getConnection();

    const body = await corpoComUsuario(request);

    const {
      id_funcionario,
      funcionario,
      apelido,
      cpf,
      rg,
      data_nascimento,
      email,
      telefone,
      id_cargo,
      salario,
      logradouro,
      numero,
      complemento,
      bairro,
      cep,
      id_cidade,
      data_contratado,
      data_demitido,
      usuario,
    } = body;

    if (!id_funcionario) {
      return NextResponse.json(
        { message: 'ID do funcionário é obrigatório.' },
        { status: 400 }
      );
    }

    if (!funcionario || !String(funcionario).trim()) {
      return NextResponse.json(
        { message: 'Funcionário é obrigatório.' },
        { status: 400 }
      );
    }

    if (!cpf || !String(cpf).trim()) {
      return NextResponse.json(
        { message: 'CPF é obrigatório.' },
        { status: 400 }
      );
    }

    // Confere os dígitos verificadores (somente números)
    if (!cpfValido(String(cpf).trim())) {
      return NextResponse.json(
        { message: 'Informe um CPF válido (somente os 11 números).' },
        { status: 400 }
      );
    }

    const dataAdmissao = data_contratado ? String(data_contratado).slice(0, 10) : '';
    const dataDemissao = data_demitido ? String(data_demitido).slice(0, 10) : '';
    const erroDados = primeiroErro(
      erroNaoNegativo(salario, 'O salário'),
      erroData(data_nascimento, 'A data de nascimento'),
      erroData(dataAdmissao, 'A data de admissão', { permitirFutura: true }),
      erroData(dataDemissao, 'A data de demissão', { permitirFutura: true }),
      dataAdmissao && dataDemissao && dataDemissao < dataAdmissao
        ? 'A data de demissão não pode ser anterior à data de admissão.'
        : '',
      erroCep(cep),
      erroIdadeMinima(data_nascimento, 14),
      erroTelefone(telefone),
      // Mesmos tamanhos do banco (tabela funcionarios)
      erroTamanhos(
        [funcionario, 'Funcionário', 50], [apelido, 'Apelido', 50], [rg, 'RG', 20], [email, 'E-mail', 50],
        [logradouro, 'Logradouro', 50], [numero, 'Número', 10], [complemento, 'Complemento', 50],
        [bairro, 'Bairro', 50], [usuario, 'Usuário', 50]
      )
    );
    if (erroDados) {
      return NextResponse.json({ message: erroDados }, { status: 400 });
    }

    if (!email || !String(email).trim()) {
      return NextResponse.json(
        { message: 'E-mail é obrigatório.' },
        { status: 400 }
      );
    }

    if (!telefone || !String(telefone).trim()) {
      return NextResponse.json(
        { message: 'Telefone é obrigatório.' },
        { status: 400 }
      );
    }

    if (!id_cargo) {
      return NextResponse.json(
        { message: 'Cargo é obrigatório.' },
        { status: 400 }
      );
    }

    if (!salario) {
      return NextResponse.json(
        { message: 'Salário é obrigatório.' },
        { status: 400 }
      );
    }

    if (!data_contratado) {
      return NextResponse.json(
        { message: 'Data de admissão é obrigatória.' },
        { status: 400 }
      );
    }

    if (!id_cidade) {
      return NextResponse.json(
        { message: 'Cidade é obrigatória.' },
        { status: 400 }
      );
    }

    const [cpfExistente] = await connection.execute(
      `
        SELECT id_funcionario
        FROM funcionarios
        WHERE cpf = ?
          AND id_funcionario <> ?
        LIMIT 1
      `,
      [cpf, id_funcionario]
    );

    if (cpfExistente.length > 0) {
      return NextResponse.json(
        { message: 'Já existe outro funcionário cadastrado com este CPF.' },
        { status: 400 }
      );
    }

    const sql = `
      UPDATE funcionarios
      SET
        funcionario = ?,
        apelido = ?,
        cpf = ?,
        rg = ?,
        data_nascimento = ?,
        email = ?,
        telefone = ?,
        id_cargo = ?,
        salario = ?,
        logradouro = ?,
        numero = ?,
        complemento = ?,
        bairro = ?,
        cep = ?,
        id_cidade = ?,
        data_contratado = ?,
        data_demitido = ?,
        data_alteracao = NOW(),
        usuario = ?
      WHERE id_funcionario = ?
    `;

    const params = [
      funcionario || null,
      apelido || null,
      cpf || null,
      rg || null,
      data_nascimento || null,
      email || null,
      telefone || null,
      id_cargo || null,
      salario || null,
      logradouro || null,
      numero || null,
      complemento || null,
      bairro || null,
      cep || null,
      id_cidade || null,
      data_contratado || null,
      data_demitido || null,
      usuario || 'ADMIN',
      id_funcionario,
    ];

    const [result] = await connection.execute(sql, params);

    if (result.affectedRows === 0) {
      return NextResponse.json(
        { message: 'Funcionário não encontrado.' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: 'Funcionário atualizado com sucesso.',
    });
  } catch (error) {
    console.error('Erro ao atualizar funcionário:', error);

    if (error.code === 'ER_DUP_ENTRY') {
      return NextResponse.json(
        { message: 'Já existe outro funcionário cadastrado com este CPF.' },
        { status: 400 }
      );
    }

    return respostaErroBanco(error, 'Erro ao atualizar funcionário.');
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

export async function DELETE(request) {
  let connection;

  try {
    connection = await getConnection();

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { message: 'ID do funcionário é obrigatório.' },
        { status: 400 }
      );
    }

    const [result] = await connection.execute(
      'DELETE FROM funcionarios WHERE id_funcionario = ?',
      [id]
    );

    if (result.affectedRows === 0) {
      return NextResponse.json(
        { message: 'Funcionário não encontrado.' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: 'Funcionário excluído com sucesso.',
    });
  } catch (error) {
    console.error('Erro ao excluir funcionário:', error);
    return respostaErroBanco(error, 'Erro ao excluir funcionário.');
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}