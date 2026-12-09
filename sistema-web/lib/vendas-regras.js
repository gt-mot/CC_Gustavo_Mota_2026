// Regras da venda que a tela e a API usam iguais (funções puras, sem banco).

/** Condição à vista: todas as parcelas vencem no dia (0 dias). */
export function condicaoAVista(parcelas) {
  return Array.isArray(parcelas) && parcelas.length > 0 &&
    parcelas.every((p) => Number(p.dias_vencimento) === 0);
}

/** Valor que fica a prazo (parcelas com vencimento depois do dia da venda), em centavos. */
export function valorAPrazoCentavos(parcelas) {
  return parcelas
    .filter((p) => Number(p.dias_vencimento) > 0)
    .reduce((soma, p) => soma + Math.round(Number(p.valor) * 100), 0);
}

/** Custo do item em centavos: custo médio (4 casas) x quantidade (2 casas), arredondado. */
export function custoItemCentavos(custoMedio, quantidade) {
  const custo = BigInt(Math.round(Number(custoMedio || 0) * 10000));
  const qtd = BigInt(Math.round(Number(quantidade || 0) * 100));
  // (1/10000 R$) x (1/100 un.) = 1/1.000.000 R$ -> centavos: / 10000, arredondando
  return Number((custo * qtd + 5000n) / 10000n);
}

export const reais = (centavos) =>
  (Number(centavos || 0) / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
