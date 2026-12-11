// Senhas: nunca são gravadas em texto. O banco guarda só o resultado do scrypt.
//
// Formato gravado em usuarios.senha_hash:  scrypt$N$r$p$sal$hash
//   N, r, p -> custo do cálculo (quanto maior, mais lento para quem tenta adivinhar)
//   sal     -> 16 bytes aleatórios por senha (duas senhas iguais geram hashes diferentes)
//   hash    -> 64 bytes do resultado
import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { ErroValidacao } from '@/lib/validacoes';

const N = 16384;
const R = 8;
const P = 1;
const TAMANHO = 64;

function calcular(senha, sal, n, r, p) {
  return new Promise((resolve, reject) => {
    scrypt(senha, sal, TAMANHO, { N: n, r, p }, (erro, chave) => (erro ? reject(erro) : resolve(chave)));
  });
}

export async function gerarHash(senha) {
  const sal = randomBytes(16);
  const hash = await calcular(senha, sal, N, R, P);
  return ['scrypt', N, R, P, sal.toString('base64'), hash.toString('base64')].join('$');
}

// Confere a senha digitada com o hash do banco. Hash inválido = senha errada.
export async function conferirSenha(senha, hashGravado) {
  const partes = String(hashGravado || '').split('$');
  if (partes.length !== 6 || partes[0] !== 'scrypt') return false;

  const [, n, r, p, salB64, hashB64] = partes;
  const esperado = Buffer.from(hashB64, 'base64');
  const obtido = await calcular(String(senha), Buffer.from(salB64, 'base64'), Number(n), Number(r), Number(p));

  // comparação em tempo constante: não revela em quantos caracteres a senha "acertou"
  return esperado.length === obtido.length && timingSafeEqual(esperado, obtido);
}

// Regras da senha nova: 8 a 72 caracteres, com pelo menos uma letra e um número.
export function validarNovaSenha(senha, confirmacao) {
  const s = String(senha ?? '');
  if (s.length < 8) throw new ErroValidacao('A senha deve ter pelo menos 8 caracteres.');
  if (s.length > 72) throw new ErroValidacao('A senha deve ter no máximo 72 caracteres.');
  if (!/[A-Za-z]/.test(s) || !/\d/.test(s)) {
    throw new ErroValidacao('A senha deve ter pelo menos uma letra e um número.');
  }
  if (confirmacao !== undefined && s !== String(confirmacao ?? '')) {
    throw new ErroValidacao('A confirmação não confere com a senha.');
  }
  return s;
}
