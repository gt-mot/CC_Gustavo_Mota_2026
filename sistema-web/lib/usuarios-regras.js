// Regras do cadastro de usuários (usadas por app/api/usuarios)
import { NextResponse } from 'next/server';
import { ErroValidacao, texto } from '@/lib/validacoes';
import { perfilDaRequisicao } from '@/lib/sessao';

export const PERFIS = ['ADMIN', 'USUARIO'];

export const SQL_LISTA = `
  SELECT id_usuario, nome, login, perfil, ativo, trocar_senha,
         bloqueado_ate > NOW() AS bloqueado, ultimo_acesso,
         data_inclusao, data_alteracao, usuario
    FROM usuarios`;

// O proxy já barra quem não é ADMIN; a rota confere de novo por segurança.
export function exigirAdmin(request) {
  if (perfilDaRequisicao(request) !== 'ADMIN') {
    return NextResponse.json({ message: 'Apenas administradores podem acessar os usuários.' }, { status: 403 });
  }
  return null;
}

export function validarUsuario(body, { novo }) {
  const nome = texto(body?.nome, 'Nome', 80, { obrigatorio: true });
  const perfil = String(body?.perfil ?? '').toUpperCase();
  if (!PERFIS.includes(perfil)) throw new ErroValidacao('Selecione o perfil (Administrador ou Usuário).');

  const dados = { nome, perfil, ativo: body?.ativo === false || body?.ativo === 0 || body?.ativo === '0' ? 0 : 1 };

  if (novo) {
    const login = String(body?.login ?? '').trim().toLowerCase();
    if (!/^[a-z0-9._]{3,30}$/.test(login)) {
      throw new ErroValidacao('O login deve ter de 3 a 30 caracteres: letras minúsculas, números, ponto ou _.');
    }
    dados.login = login;
  }
  return dados;
}

export function respostaErro(error, acao) {
  if (error instanceof ErroValidacao) return NextResponse.json({ message: error.message }, { status: 400 });
  if (error?.code === 'ER_DUP_ENTRY') {
    return NextResponse.json({ message: 'Já existe um usuário com esse login.' }, { status: 409 });
  }
  console.error(`Erro ao ${acao}:`, error);
  return NextResponse.json({ message: `Erro ao ${acao}. Confira o terminal.` }, { status: 500 });
}
