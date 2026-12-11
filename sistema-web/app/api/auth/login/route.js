import { NextResponse } from 'next/server';
import { getConnection } from '@/lib/db';
import { conferirSenha, gerarHash } from '@/lib/senha';
import { COOKIE_SESSAO, criarToken, opcoesCookie } from '@/lib/sessao';

const MAX_TENTATIVAS = 5; // senhas erradas seguidas antes do bloqueio
const MINUTOS_BLOQUEIO = 15;
const MENSAGEM_INVALIDO = 'Usuário ou senha inválidos.';

// Usado quando o login não existe: a resposta demora o mesmo tempo de uma senha errada,
// assim ninguém descobre quais logins existem pelo tempo de resposta.
const hashFalso = gerarHash('senha-que-nao-existe-1');

export async function POST(request) {
  let conn;
  try {
    const body = await request.json().catch(() => ({}));
    const login = String(body?.login ?? '').trim().toLowerCase();
    const senha = String(body?.senha ?? '');

    if (!login || !senha) {
      return NextResponse.json({ message: 'Informe o usuário e a senha.' }, { status: 400 });
    }

    conn = await getConnection();
    const [linhas] = await conn.execute(
      `SELECT id_usuario, nome, login, senha_hash, perfil, ativo, trocar_senha, tentativas_falhas,
              bloqueado_ate > NOW() AS bloqueado,
              GREATEST(CEIL(TIMESTAMPDIFF(SECOND, NOW(), bloqueado_ate) / 60), 1) AS minutos
         FROM usuarios WHERE login = ?`,
      [login]
    );
    const u = linhas[0];

    if (!u) {
      await conferirSenha(senha, await hashFalso);
      return NextResponse.json({ message: MENSAGEM_INVALIDO }, { status: 401 });
    }

    if (Number(u.bloqueado)) {
      return NextResponse.json(
        { message: `Muitas tentativas erradas. Tente de novo em ${u.minutos} minuto(s).` },
        { status: 429 }
      );
    }

    if (!(await conferirSenha(senha, u.senha_hash))) {
      const tentativas = Number(u.tentativas_falhas) + 1;
      if (tentativas >= MAX_TENTATIVAS) {
        await conn.execute(
          `UPDATE usuarios SET tentativas_falhas = 0,
                  bloqueado_ate = DATE_ADD(NOW(), INTERVAL ${MINUTOS_BLOQUEIO} MINUTE)
            WHERE id_usuario = ?`,
          [u.id_usuario]
        );
        return NextResponse.json(
          { message: `Muitas tentativas erradas. Acesso bloqueado por ${MINUTOS_BLOQUEIO} minutos.` },
          { status: 429 }
        );
      }
      await conn.execute('UPDATE usuarios SET tentativas_falhas = ? WHERE id_usuario = ?', [tentativas, u.id_usuario]);
      return NextResponse.json({ message: MENSAGEM_INVALIDO }, { status: 401 });
    }

    if (!Number(u.ativo)) {
      return NextResponse.json(
        { message: 'Usuário desativado. Fale com o administrador.' },
        { status: 403 }
      );
    }

    await conn.execute(
      `UPDATE usuarios SET tentativas_falhas = 0, bloqueado_ate = NULL, ultimo_acesso = NOW()
        WHERE id_usuario = ?`,
      [u.id_usuario]
    );

    const trocar = Boolean(Number(u.trocar_senha));
    const resposta = NextResponse.json({ nome: u.nome, perfil: u.perfil, trocar });
    resposta.cookies.set(
      COOKIE_SESSAO,
      criarToken({ id: u.id_usuario, login: u.login, nome: u.nome, perfil: u.perfil, trocar }),
      opcoesCookie()
    );
    return resposta;
  } catch (error) {
    console.error('Erro no login:', error);
    return NextResponse.json({ message: 'Erro ao entrar. Confira o terminal.' }, { status: 500 });
  } finally {
    if (conn) await conn.end().catch(() => {});
  }
}
