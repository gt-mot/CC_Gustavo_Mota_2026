import { NextResponse } from 'next/server';
import { getConnection } from '@/lib/db';
import { gerarHash, validarNovaSenha } from '@/lib/senha';
import { ErroValidacao } from '@/lib/validacoes';
import { usuarioDaRequisicao, idDaRequisicao } from '@/lib/sessao';
import { exigirAdmin, validarUsuario, respostaErro } from '@/lib/usuarios-regras';

// Editar usuário: nome, perfil, ativo e (opcional) uma nova senha provisória.
// O login não muda. Usuário não é excluído: é desativado, para manter o histórico.
export async function PUT(request, context) {
  const negado = exigirAdmin(request);
  if (negado) return negado;

  let conn;
  try {
    const { id } = await context.params;
    const numId = Number(id);
    if (!Number.isSafeInteger(numId) || numId <= 0) throw new ErroValidacao('ID inválido.');

    const body = await request.json();
    const dados = validarUsuario(body, { novo: false });
    const novaSenha = String(body?.senha ?? '') ? validarNovaSenha(body.senha, body?.confirmacao) : null;

    // Ninguém tira o próprio acesso de administrador nem se desativa
    if (numId === idDaRequisicao(request) && (dados.perfil !== 'ADMIN' || !dados.ativo)) {
      throw new ErroValidacao('Você não pode desativar nem tirar o perfil de administrador do seu próprio usuário.');
    }

    conn = await getConnection();
    await conn.beginTransaction();

    const [atual] = await conn.execute('SELECT perfil, ativo FROM usuarios WHERE id_usuario = ? FOR UPDATE', [numId]);
    if (!atual.length) {
      await conn.rollback();
      return NextResponse.json({ message: 'Usuário não encontrado.' }, { status: 404 });
    }

    // Sempre sobra pelo menos um administrador ativo
    const deixaDeSerAdmin = atual[0].perfil === 'ADMIN' && Number(atual[0].ativo) && (dados.perfil !== 'ADMIN' || !dados.ativo);
    if (deixaDeSerAdmin) {
      const [[{ total }]] = await conn.execute(
        "SELECT COUNT(*) AS total FROM usuarios WHERE perfil = 'ADMIN' AND ativo = 1 AND id_usuario <> ?",
        [numId]
      );
      if (!Number(total)) throw new ErroValidacao('O sistema precisa de pelo menos um administrador ativo.');
    }

    const campos = ['nome = ?', 'perfil = ?', 'ativo = ?', 'usuario = ?'];
    const valores = [dados.nome, dados.perfil, dados.ativo, usuarioDaRequisicao(request)];
    if (novaSenha) {
      // senha redefinida pelo administrador: é provisória e desbloqueia o usuário
      campos.push('senha_hash = ?', 'trocar_senha = 1', 'tentativas_falhas = 0', 'bloqueado_ate = NULL');
      valores.push(await gerarHash(novaSenha));
    }

    await conn.execute(`UPDATE usuarios SET ${campos.join(', ')} WHERE id_usuario = ?`, [...valores, numId]);
    await conn.commit();
    return NextResponse.json({ message: 'Usuário atualizado com sucesso.' });
  } catch (error) {
    if (conn) await conn.rollback().catch(() => {});
    return respostaErro(error, 'atualizar o usuário');
  } finally {
    if (conn) await conn.end().catch(() => {});
  }
}
