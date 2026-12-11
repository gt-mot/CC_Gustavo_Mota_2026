import { NextResponse } from 'next/server';
import { getConnection } from '@/lib/db';
import { ErroValidacao } from '@/lib/validacoes';
import { corpoComUsuario } from '@/lib/sessao';

const json = (corpo, status = 200) => NextResponse.json(corpo, { status });

async function fecharConexao(conn) {
  if (!conn) return;
  try {
    await conn.end();
  } catch (error) {
    console.error('Erro ao fechar conexão:', error);
  }
}

async function lerCorpo(request) {
  try {
    // o campo "usuario" passa a ser sempre o usuário logado
    return await corpoComUsuario(request);
  } catch {
    throw new ErroValidacao('Envie os dados em JSON válido.');
  }
}

async function lerId(context) {
  const { id } = await context.params;
  const n = Number(id);
  if (!Number.isSafeInteger(n) || n <= 0) throw new ErroValidacao('ID inválido.');
  return n;
}

function tratarErro(error, acao) {
  if (error instanceof ErroValidacao) return json({ message: error.message }, 400);

  console.error(`Erro ao ${acao}:`, error);

  if (error.code === 'ER_DUP_ENTRY') {
    return json({ message: 'Já existe um cadastro com esses dados.' }, 409);
  }
  if (error.errno === 1451) {
    return json({ message: 'Não é possível excluir: o registro está vinculado a outros cadastros.' }, 409);
  }
  if (error.errno === 1452) {
    return json({ message: 'O registro relacionado selecionado não existe.' }, 400);
  }
  return json({ message: `Erro interno ao ${acao}.` }, 500);
}

async function verificarDuplicidade(conn, config, dados, idAtual = null) {
  const regra = config.duplicidade;
  if (!regra) return;

  const condicoes = regra.colunas.map((c) => `${c} = ?`);
  const params = regra.colunas.map((c) => dados[c]);

  if (idAtual) {
    condicoes.push(`${config.colunaId} <> ?`);
    params.push(idAtual);
  }

  const [rows] = await conn.execute(
    `SELECT 1 FROM ${config.tabela} WHERE ${condicoes.join(' AND ')} LIMIT 1`,
    params
  );

  if (rows.length > 0) throw new ErroValidacao(regra.mensagem);
}

export function rotasColecao(config) {
  const { tabela, sqlListagem, ordem, camposFiltro, validar } = config;

  async function GET(request) {
    let conn;
    try {
      const filtro = new URL(request.url).searchParams.get('filtro')?.trim() || '';
      const params = [];
      let sql = sqlListagem;

      if (filtro) {
        sql += ` WHERE ${camposFiltro.map((c) => `${c} LIKE ?`).join(' OR ')}`;
        camposFiltro.forEach(() => params.push(`%${filtro}%`));
      }
      sql += ` ORDER BY ${ordem}`;

      conn = await getConnection();
      const [rows] = await conn.execute(sql, params);
      return json(rows);
    } catch (error) {
      return tratarErro(error, 'listar');
    } finally {
      await fecharConexao(conn);
    }
  }

  async function POST(request) {
    let conn;
    try {
      const dados = validar(await lerCorpo(request));
      const colunas = Object.keys(dados);

      conn = await getConnection();
      await verificarDuplicidade(conn, config, dados);

      const [result] = await conn.execute(
        `INSERT INTO ${tabela} (${colunas.join(', ')})
         VALUES (${colunas.map(() => '?').join(', ')})`,
        Object.values(dados)
      );

      return json({ message: 'Cadastro realizado com sucesso.', id: result.insertId }, 201);
    } catch (error) {
      return tratarErro(error, 'cadastrar');
    } finally {
      await fecharConexao(conn);
    }
  }

  return { GET, POST };
}

export function rotasItem(config) {
  const { tabela, colunaId, validar } = config;

  async function PUT(request, context) {
    let conn;
    try {
      const id = await lerId(context);
      const dados = validar(await lerCorpo(request));
      const colunas = Object.keys(dados);

      conn = await getConnection();
      await verificarDuplicidade(conn, config, dados, id);

      const [result] = await conn.execute(
        `UPDATE ${tabela}
         SET ${colunas.map((c) => `${c} = ?`).join(', ')}
         WHERE ${colunaId} = ?`,
        [...Object.values(dados), id]
      );

      if (result.affectedRows === 0) {
        return json({ message: 'Registro não encontrado.' }, 404);
      }
      return json({ message: 'Cadastro atualizado com sucesso.' });
    } catch (error) {
      return tratarErro(error, 'atualizar');
    } finally {
      await fecharConexao(conn);
    }
  }

  async function DELETE(request, context) {
    let conn;
    try {
      const id = await lerId(context);

      conn = await getConnection();
      const [result] = await conn.execute(
        `DELETE FROM ${tabela} WHERE ${colunaId} = ?`,
        [id]
      );

      if (result.affectedRows === 0) {
        return json({ message: 'Registro não encontrado.' }, 404);
      }
      return json({ message: 'Registro excluído com sucesso.' });
    } catch (error) {
      return tratarErro(error, 'excluir');
    } finally {
      await fecharConexao(conn);
    }
  }

  return { PUT, DELETE };
}