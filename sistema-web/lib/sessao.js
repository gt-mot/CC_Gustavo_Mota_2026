// Sessão do usuário: um cookie assinado (não dá para alterar sem a chave AUTH_SECRET do .env.local).
//
// Conteúdo do cookie:  base64url(JSON)  +  "."  +  assinatura HMAC-SHA256
//   { id, login, nome, perfil, trocar, exp }
//
// Quem confere o cookie é o proxy.js (antes de qualquer tela ou API). Ele passa os dados
// do usuário para as APIs nos cabeçalhos x-usuario-*, apagando antes qualquer cabeçalho
// com esse nome que tenha vindo do navegador.
import { createHmac, timingSafeEqual } from 'node:crypto';

export const COOKIE_SESSAO = 'sessao';
export const DURACAO_SESSAO = 8 * 60 * 60; // 8 horas, em segundos

export const CABECALHO_LOGIN = 'x-usuario-login';
export const CABECALHO_ID = 'x-usuario-id';
export const CABECALHO_PERFIL = 'x-usuario-perfil';

function chave() {
  const segredo = process.env.AUTH_SECRET;
  if (!segredo || segredo.length < 32) {
    throw new Error('Defina AUTH_SECRET (32 caracteres ou mais) no arquivo .env.local.');
  }
  return segredo;
}

const assinar = (texto) => createHmac('sha256', chave()).update(texto).digest('base64url');

export function criarToken({ id, login, nome, perfil, trocar }) {
  const dados = {
    id, login, nome, perfil, trocar: Boolean(trocar),
    exp: Math.floor(Date.now() / 1000) + DURACAO_SESSAO,
  };
  const corpo = Buffer.from(JSON.stringify(dados)).toString('base64url');
  return `${corpo}.${assinar(corpo)}`;
}

// Devolve os dados da sessão, ou null se o cookie faltar, for alterado ou estiver vencido.
export function lerToken(token) {
  if (!token || typeof token !== 'string') return null;
  const [corpo, assinatura] = token.split('.');
  if (!corpo || !assinatura) return null;

  const esperada = Buffer.from(assinar(corpo));
  const recebida = Buffer.from(assinatura);
  if (esperada.length !== recebida.length || !timingSafeEqual(esperada, recebida)) return null;

  try {
    const dados = JSON.parse(Buffer.from(corpo, 'base64url').toString('utf8'));
    if (!dados?.id || !dados?.login || typeof dados.exp !== 'number') return null;
    if (dados.exp < Math.floor(Date.now() / 1000)) return null;
    return dados;
  } catch {
    return null;
  }
}

export function opcoesCookie() {
  return {
    httpOnly: true, // o JavaScript da página não consegue ler o cookie
    sameSite: 'lax', // não vai junto em formulários enviados por outros sites
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: DURACAO_SESSAO,
  };
}

// Login de quem fez a requisição (gravado na coluna "usuario" das tabelas).
export function usuarioDaRequisicao(request) {
  return (request.headers.get(CABECALHO_LOGIN) || '').toUpperCase() || 'SISTEMA';
}

export function perfilDaRequisicao(request) {
  return request.headers.get(CABECALHO_PERFIL) || '';
}

export function idDaRequisicao(request) {
  return Number(request.headers.get(CABECALHO_ID)) || null;
}

// Lê o JSON enviado e troca o campo "usuario" pelo usuário logado
// (o navegador não consegue mais gravar outro nome no lugar).
export async function corpoComUsuario(request) {
  const corpo = await request.json();
  if (corpo && typeof corpo === 'object' && !Array.isArray(corpo)) {
    corpo.usuario = usuarioDaRequisicao(request);
  }
  return corpo;
}
