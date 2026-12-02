import { NextResponse } from 'next/server';

// Traduz os erros mais comuns do MySQL em mensagens claras para o usuário,
// em vez de devolver 500 com o erro cru do banco.

const coluna = (error) => {
  const texto = String(error?.sqlMessage || error?.message || '');
  const achado = texto.match(/column '([^']+)'/i) || texto.match(/for key '(?:[^.']+\.)?([^']+)'/i);
  return achado ? achado[1] : '';
};

// Restrições CHECK do banco (ver Migracao_2026-11-05.sql, seção 4)
const restricoes = {
  chk_produtos_saldo: 'O saldo do produto não pode ficar menor que zero.',
  chk_produtos_preco_venda: 'O preço de venda não pode ser menor que zero.',
  chk_produtos_preco_compra: 'O preço de compra não pode ser menor que zero.',
  chk_produtos_pesos: 'O peso líquido não pode ser maior que o peso bruto.',
};

function mensagemRestricao(error) {
  const texto = String(error?.sqlMessage || error?.message || '');
  const nome = (texto.match(/constraint '([^']+)'/i) || [])[1];
  return restricoes[nome] || 'Um dos valores informados não é permitido pelo banco de dados.';
}

// Campo grande demais para a coluna: mensagem amigável em vez do nome técnico da coluna
const tamanhos = {
  uf: 'A UF deve ter 2 letras.',
  sigla: 'A sigla deve ter 2 ou 3 letras.',
  ddi: 'O DDI deve ter no máximo 10 caracteres.',
  unidade: 'A unidade deve ter no máximo 3 letras.',
  modelo_nota: 'O modelo da nota deve ter no máximo 2 números.',
  serie_nota: 'A série da nota deve ter no máximo 3 caracteres.',
  numero_nota: 'O número da nota deve ter no máximo 20 números.',
  telefone: 'O telefone deve ter 10 ou 11 números.',
  cep: 'O CEP deve ter 8 números.',
  cpf: 'O CPF deve ter 11 números.',
  cnpj: 'O CNPJ deve ter 14 caracteres.',
};

function mensagemTamanho(campo) {
  if (tamanhos[campo]) return tamanhos[campo];
  const nome = campo ? campo.replace(/^id_/, '').replace(/_/g, ' ') : '';
  return nome
    ? `O campo "${nome}" tem mais caracteres do que o permitido.`
    : 'Um dos campos tem mais caracteres do que o permitido.';
}

export function traduzirErroBanco(error, padrao = 'Erro ao gravar no banco. Confira o terminal.') {
  const campo = coluna(error);

  switch (error?.code) {
    case 'ER_DUP_ENTRY':
      return {
        status: 409,
        message: campo
          ? `Já existe um registro com este valor em "${campo}".`
          : 'Já existe um registro com estes dados.',
      };
    case 'ER_BAD_NULL_ERROR':
      return {
        status: 400,
        message: `O campo "${campo}" é obrigatório no banco de dados. ` +
          'Preencha o campo ou execute a migração do banco que o torna opcional.',
      };
    case 'ER_DATA_TOO_LONG':
      return { status: 400, message: mensagemTamanho(campo) };
    case 'ER_WARN_DATA_OUT_OF_RANGE':
    case 'ER_OUT_OF_RANGE_VALUE':
      return { status: 400, message: `O valor do campo "${campo}" está fora do limite permitido.` };
    case 'ER_TRUNCATED_WRONG_VALUE':
    case 'ER_TRUNCATED_WRONG_VALUE_FOR_FIELD':
      return { status: 400, message: `Valor inválido no campo "${campo}".` };
    case 'ER_NO_REFERENCED_ROW':
    case 'ER_NO_REFERENCED_ROW_2':
      return { status: 400, message: 'Um dos registros selecionados não existe mais. Recarregue a tela.' };
    case 'ER_ROW_IS_REFERENCED':
    case 'ER_ROW_IS_REFERENCED_2':
      return { status: 409, message: 'Este registro está em uso em outro cadastro e não pode ser excluído.' };
    case 'ER_CHECK_CONSTRAINT_VIOLATED':
      return { status: 400, message: mensagemRestricao(error) };
    default:
      return { status: 500, message: padrao };
  }
}

export function respostaErroBanco(error, padrao) {
  const { status, message } = traduzirErroBanco(error, padrao);
  return NextResponse.json({ message }, { status });
}
