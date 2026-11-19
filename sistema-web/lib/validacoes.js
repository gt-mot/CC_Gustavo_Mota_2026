export class ErroValidacao extends Error {
  constructor(message) {
    super(message);
    this.status = 400;
  }
}

export const somenteDigitos = (valor) =>
  String(valor ?? '').replace(/\D/g, '');

export function texto(valor, campo, max, { obrigatorio = false, maiusculas = true } = {}) {
  let t = valor == null ? '' : String(valor).trim();
  if (maiusculas) t = t.toUpperCase();

  if (!t) {
    if (obrigatorio) throw new ErroValidacao(`Informe o campo ${campo}.`);
    return null;
  }

  if (t.length > max) {
    throw new ErroValidacao(`O campo ${campo} deve ter no máximo ${max} caracteres.`);
  }

  return t;
}

export function idObrigatorio(valor, campo) {
  const n = Number(valor);
  if (!Number.isSafeInteger(n) || n <= 0) {
    throw new ErroValidacao(`Selecione o campo ${campo}.`);
  }
  return n;
}

export function usuario(valor) {
  return texto(valor, 'Usuário', 50) || 'ADMIN';
}

export function email(valor) {
  const t = valor == null ? '' : String(valor).trim().toLowerCase();
  if (!t) return null;

  if (t.length > 50 || !/^[^\s@]+@[^\s@]+\.[^\s@.]{2,}$/.test(t)) {
    throw new ErroValidacao('Informe um e-mail válido.');
  }
  return t;
}

export function cpfValido(cpf) {
  if (!/^\d{11}$/.test(cpf) || /^(\d)\1{10}$/.test(cpf)) return false;

  for (let t = 9; t < 11; t++) {
    let soma = 0;
    for (let i = 0; i < t; i++) soma += Number(cpf[i]) * (t + 1 - i);
    const digito = ((soma * 10) % 11) % 10;
    if (digito !== Number(cpf[t])) return false;
  }
  return true;
}

// Aceita CNPJ numérico e o novo formato alfanumérico.
export const normalizarCnpj = (valor) =>
  String(valor ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '');

export function cnpjValido(cnpj) {
  if (!/^[A-Z0-9]{12}\d{2}$/.test(cnpj) || /^(\d)\1{13}$/.test(cnpj)) return false;

  const valor = (c) => c.charCodeAt(0) - 48;
  const calcular = (n) => {
    let soma = 0;
    let peso = n - 7;
    for (let i = 0; i < n; i++) {
      soma += valor(cnpj[i]) * peso--;
      if (peso < 2) peso = 9;
    }
    const resto = soma % 11;
    return resto < 2 ? 0 : 11 - resto;
  };

  return calcular(12) === Number(cnpj[12]) && calcular(13) === Number(cnpj[13]);
}
// Para as telas: mensagem de erro do CPF/CNPJ quando o número já foi digitado por completo
// tipo 'F' = CPF (11 dígitos), 'J' = CNPJ (14 caracteres)
export function erroCpfCnpj(valor, tipo) {
  const numero = String(valor || '');
  if (tipo === 'F') return numero.length === 11 && !cpfValido(numero) ? 'CPF inválido.' : '';
  return numero.length === 14 && !cnpjValido(numero) ? 'CNPJ inválido.' : '';
}

// ---- Validações usadas pelas APIs: devolvem a mensagem de erro, ou '' se estiver tudo certo ----

export function hojeISO() {
  return new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' });
}

// Número >= 0 e dentro do limite da coluna (DECIMAL(10,2) por padrão). Vazio é aceito.
export function erroNaoNegativo(valor, campo, maximo = 99999999.99) {
  if (valor === '' || valor === null || valor === undefined) return '';
  const numero = Number(valor);
  if (!Number.isFinite(numero)) return `${campo}: informe um número válido.`;
  if (numero < 0) return `${campo} não pode ser menor que zero.`;
  if (numero > maximo) {
    return `${campo} passou do limite de ${maximo.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}.`;
  }
  return '';
}

// Data AAAA-MM-DD real, a partir de 1900 e, por padrão, não futura. Vazio é aceito.
export function erroData(valor, campo, { permitirFutura = false } = {}) {
  if (!valor) return '';
  const texto = String(valor).slice(0, 10);
  const data = new Date(`${texto}T12:00:00Z`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(texto) || Number.isNaN(data.getTime()) ||
      data.toISOString().slice(0, 10) !== texto || texto < '1900-01-01') {
    return `${campo} é inválida.`;
  }
  if (!permitirFutura && texto > hojeISO()) return `${campo} não pode ser uma data futura.`;
  return '';
}

// CEP com 8 números. Vazio é aceito, a não ser que seja obrigatório.
export function erroCep(valor, obrigatorio = false) {
  const cep = String(valor ?? '').trim();
  if (!cep) return obrigatorio ? 'Informe o CEP.' : '';
  return /^\d{8}$/.test(cep) ? '' : 'O CEP deve ter 8 números.';
}

export const primeiroErro = (...mensagens) => mensagens.find(Boolean) || '';

// Site: endereço com domínio válido, com ou sem http(s):// e www.
// Ex.: www.empresa.com.br, empresa.com, https://empresa.com.br/contato
const SITE = /^(https?:\/\/)?([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}(:\d{1,5})?(\/[^\s]*)?$/i;

// Para telas e APIs: mensagem de erro do site, ou '' se estiver certo (vazio é aceito)
export function erroSite(valor) {
  const t = String(valor ?? '').trim();
  if (!t) return '';
  if (t.length > 50) return 'O site deve ter no máximo 50 caracteres.';
  // "www.empresa" não é site: depois do www. precisa ter domínio e terminação (empresa.com)
  const host = t.replace(/^https?:\/\//i, '').split(/[/:]/)[0].toLowerCase();
  const semWww = host.startsWith('www.') ? host.slice(4) : host;
  if (!SITE.test(t) || !semWww.includes('.')) {
    return 'Informe um site válido (ex.: www.empresa.com.br).';
  }
  return '';
}

// Para as APIs: devolve o site em minúsculas (ou null) e lança erro se for inválido
export function site(valor) {
  const t = String(valor ?? '').trim().toLowerCase();
  if (!t) return null;
  const erro = erroSite(t);
  if (erro) throw new ErroValidacao(erro);
  return t;
}
