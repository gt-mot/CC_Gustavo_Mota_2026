import { ErroValidacao } from '@/lib/validacoes';

// Validação e gravação da condição de pagamento junto com as parcelas.
// Usado pelo cadastro (POST) e pela edição (PUT), sempre dentro de uma transação,
// para nunca sobrar condição sem parcelas.

// Limites aprovados: até 99 parcelas, dias de 0 a 999, percentual de cada parcela entre 0 e 100
export const MAX_PARCELAS = 99;
export const MAX_DIAS = 999;

function percentualCentesimos(valor, campo, minimo, maximo) {
  const numero = Number(valor ?? 0);
  if (!Number.isFinite(numero)) throw new ErroValidacao(`${campo}: informe um número válido.`);
  if (numero < minimo) {
    throw new ErroValidacao(
      minimo === 0 ? `${campo} não pode ser menor que zero.` : `${campo} deve ser maior que zero.`
    );
  }
  if (numero > maximo) throw new ErroValidacao(`${campo} não pode passar de ${maximo}%.`);
  return Math.round(numero * 100);
}

export function validarCondicao(body) {
  const cond_pagamento = String(body?.cond_pagamento || '').trim().toUpperCase();
  if (!cond_pagamento) throw new ErroValidacao('Informe a descrição da condição de pagamento.');
  if (cond_pagamento.length > 50) throw new ErroValidacao('A descrição vai até 50 caracteres.');

  const taxa_juros = percentualCentesimos(body?.taxa_juros, 'A taxa de juros', 0, 100) / 100;
  const multa = percentualCentesimos(body?.multa, 'A multa', 0, 100) / 100;
  const desconto = percentualCentesimos(body?.desconto, 'O desconto', 0, 100) / 100;

  const lista = Array.isArray(body?.parcelas) ? body.parcelas : [];
  if (!lista.length) throw new ErroValidacao('Informe ao menos uma parcela.');
  if (lista.length > MAX_PARCELAS) throw new ErroValidacao(`Limite de ${MAX_PARCELAS} parcelas.`);

  let soma = 0;
  let diasAnterior = -1;
  const parcelas = lista.map((p, indice) => {
    const numero_parcela = indice + 1;

    const dias = Number(p?.dias_vencimento ?? 0);
    if (!Number.isInteger(dias) || dias < 0 || dias > MAX_DIAS) {
      throw new ErroValidacao(`Parcela ${numero_parcela}: os dias de vencimento devem ser um número inteiro entre 0 e ${MAX_DIAS}.`);
    }
    if (dias < diasAnterior) {
      throw new ErroValidacao(`Parcela ${numero_parcela}: os dias não podem ser menores que os da parcela anterior.`);
    }
    diasAnterior = dias;

    const centesimos = percentualCentesimos(p?.percentual, `Parcela ${numero_parcela}: o percentual`, 0.01, 100);
    soma += centesimos;

    const id_forma_pagamento = Number(p?.id_forma_pagamento || 0);
    if (!Number.isInteger(id_forma_pagamento) || id_forma_pagamento <= 0) {
      throw new ErroValidacao(`Parcela ${numero_parcela}: selecione a forma de pagamento.`);
    }

    return { numero_parcela, dias_vencimento: dias, percentual: centesimos / 100, id_forma_pagamento };
  });

  if (soma !== 10000) {
    throw new ErroValidacao(`A soma dos percentuais das parcelas deve ser 100%. Total atual: ${(soma / 100).toFixed(2).replace('.', ',')}%.`);
  }

  return {
    cond_pagamento,
    num_parcelas: parcelas.length,
    taxa_juros,
    multa,
    desconto,
    ativo: body?.ativo === false || body?.ativo === 0 ? 0 : 1,
    usuario: String(body?.usuario || 'ADMIN').trim().toUpperCase(),
    parcelas,
  };
}

// Confere as formas de pagamento e regrava as parcelas (já dentro da transação)
export async function gravarParcelas(conn, idCondicao, parcelas, usuario) {
  const ids = [...new Set(parcelas.map((p) => p.id_forma_pagamento))];
  const [formas] = await conn.execute(
    `SELECT id_forma_pagamento, forma_pagamento, ativo FROM formas_pagamento
     WHERE id_forma_pagamento IN (${ids.map(() => '?').join(',')})`,
    ids
  );
  for (const id of ids) {
    const forma = formas.find((f) => Number(f.id_forma_pagamento) === id);
    if (!forma) throw new ErroValidacao(`Forma de pagamento ${id} não encontrada.`);
    if (!forma.ativo) throw new ErroValidacao(`A forma de pagamento ${forma.forma_pagamento} está inativa.`);
  }

  await conn.execute('DELETE FROM condicao_pagamento_parcelas WHERE id_condicao = ?', [idCondicao]);

  for (const p of parcelas) {
    await conn.execute(
      `INSERT INTO condicao_pagamento_parcelas
         (id_condicao, id_forma_pagamento, numero_parcela, dias_vencimento, percentual, usuario)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [idCondicao, p.id_forma_pagamento, p.numero_parcela, p.dias_vencimento, p.percentual, usuario]
    );
  }
}
