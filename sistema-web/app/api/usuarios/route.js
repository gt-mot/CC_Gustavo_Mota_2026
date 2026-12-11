import { NextResponse } from 'next/server';
import { getConnection } from '@/lib/db';
import { gerarHash, validarNovaSenha } from '@/lib/senha';
import { usuarioDaRequisicao } from '@/lib/sessao';
import { SQL_LISTA, exigirAdmin, validarUsuario, respostaErro } from '@/lib/usuarios-regras';

export async function GET(request) {
  const negado = exigirAdmin(request);
  if (negado) return negado;

  let conn;
  try {
    conn = await getConnection();
    const [linhas] = await conn.execute(`${SQL_LISTA} ORDER BY nome`);
    return NextResponse.json(linhas);
  } catch (error) {
    return respostaErro(error, 'listar os usuários');
  } finally {
    if (conn) await conn.end().catch(() => {});
  }
}

// Novo usuário: começa com uma senha provisória, que ele troca no primeiro acesso
export async function POST(request) {
  const negado = exigirAdmin(request);
  if (negado) return negado;

  let conn;
  try {
    const body = await request.json();
    const dados = validarUsuario(body, { novo: true });
    const senha = validarNovaSenha(body?.senha, body?.confirmacao);

    conn = await getConnection();
    const [resultado] = await conn.execute(
      `INSERT INTO usuarios (nome, login, senha_hash, perfil, ativo, trocar_senha, usuario)
       VALUES (?, ?, ?, ?, ?, 1, ?)`,
      [dados.nome, dados.login, await gerarHash(senha), dados.perfil, dados.ativo, usuarioDaRequisicao(request)]
    );
    return NextResponse.json({ id: resultado.insertId, message: 'Usuário cadastrado com sucesso.' }, { status: 201 });
  } catch (error) {
    return respostaErro(error, 'cadastrar o usuário');
  } finally {
    if (conn) await conn.end().catch(() => {});
  }
}
