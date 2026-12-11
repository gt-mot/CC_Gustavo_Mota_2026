import { NextResponse } from 'next/server';
import { getConnection } from '@/lib/db';
import { conferirSenha, gerarHash, validarNovaSenha } from '@/lib/senha';
import { ErroValidacao } from '@/lib/validacoes';
import {
  COOKIE_SESSAO, criarToken, opcoesCookie, idDaRequisicao, usuarioDaRequisicao,
} from '@/lib/sessao';

// Trocar a própria senha: pede a senha atual, a nova e a confirmação.
export async function POST(request) {
  let conn;
  try {
    const body = await request.json().catch(() => ({}));
    const id = idDaRequisicao(request);
    if (!id) return NextResponse.json({ message: 'Sessão expirada. Entre novamente.' }, { status: 401 });

    const nova = validarNovaSenha(body?.nova, body?.confirmacao);
    if (String(body?.atual ?? '') === nova) {
      throw new ErroValidacao('A senha nova deve ser diferente da atual.');
    }

    conn = await getConnection();
    const [linhas] = await conn.execute(
      'SELECT id_usuario, nome, login, senha_hash, perfil, ativo FROM usuarios WHERE id_usuario = ?',
      [id]
    );
    const u = linhas[0];
    if (!u || !Number(u.ativo)) {
      return NextResponse.json({ message: 'Usuário não encontrado ou desativado.' }, { status: 403 });
    }
    if (!(await conferirSenha(body?.atual ?? '', u.senha_hash))) {
      throw new ErroValidacao('A senha atual está errada.');
    }

    await conn.execute(
      'UPDATE usuarios SET senha_hash = ?, trocar_senha = 0, usuario = ? WHERE id_usuario = ?',
      [await gerarHash(nova), usuarioDaRequisicao(request), id]
    );

    // Sessão nova, já sem a obrigação de trocar a senha
    const resposta = NextResponse.json({ message: 'Senha alterada com sucesso.' });
    resposta.cookies.set(
      COOKIE_SESSAO,
      criarToken({ id: u.id_usuario, login: u.login, nome: u.nome, perfil: u.perfil, trocar: false }),
      opcoesCookie()
    );
    return resposta;
  } catch (error) {
    if (error instanceof ErroValidacao) {
      return NextResponse.json({ message: error.message }, { status: 400 });
    }
    console.error('Erro ao trocar senha:', error);
    return NextResponse.json({ message: 'Erro ao trocar a senha. Confira o terminal.' }, { status: 500 });
  } finally {
    if (conn) await conn.end().catch(() => {});
  }
}
