export function hojeBrasil() {
  const partes = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(new Date());
  const valor = (tipo) => partes.find((p) => p.type === tipo).value;
  return `${valor('year')}-${valor('month')}-${valor('day')}`;
}

export function inteiro(valor, nome, minimo = 1) {
  const texto = String(valor ?? '');
  if (!/^\d+$/.test(texto)) throw new Error(`${nome}: informe um número inteiro.`);
  const numero = Number(texto);
  if (!Number.isSafeInteger(numero) || numero < minimo || numero > 2147483647)
    throw new Error(`${nome}: valor fora do intervalo permitido.`);
  return numero;
}

export function decimalEscalado(valor, casas, nome, maximo = 999999999999) {
  const texto = String(valor ?? '').trim().replace(',', '.');
  const expressao = new RegExp(`^\\d+(?:\\.\\d{1,${casas}})?$`);
  if (!expressao.test(texto)) throw new Error(`${nome}: use um valor não negativo com até ${casas} casas decimais.`);
  const [parte, fracao = ''] = texto.split('.');
  const numero = Number(parte) * 10 ** casas + Number(fracao.padEnd(casas, '0'));
  if (!Number.isSafeInteger(numero) || numero > maximo)
    throw new Error(
      `${nome}: valor acima do limite (máximo ${(maximo / 10 ** casas).toLocaleString('pt-BR', {
        minimumFractionDigits: casas,
        maximumFractionDigits: casas,
      })}).`
    );
  return numero;
}

export function moeda(valor, nome = 'Valor') {
  return decimalEscalado(valor, 2, nome);
}

export function valorSQL(centavos) {
  return `${Math.floor(centavos / 100)}.${String(centavos % 100).padStart(2, '0')}`;
}

export function calcularItens(itens) {
  if (!Array.isArray(itens) || !itens.length) throw new Error('Adicione pelo menos um produto.');
  if (itens.length > 500) throw new Error('Limite de 500 itens por compra.');
  const vistos = new Set();
  return itens.map((item, indice) => {
    const id = inteiro(item.id_produto, 'Produto');
    if (vistos.has(id)) throw new Error('Produto repetido: remova e adicione com a quantidade correta.');
    vistos.add(id);
    // Limites das colunas DECIMAL(10,2): quantidade/saldo e produtos.preco_compra (até 99.999.999,99)
    const quantidade = decimalEscalado(item.quantidade, 2, 'Quantidade', 9999999999);
    const unitario = decimalEscalado(item.valor_unitario, 2, 'Valor unitário', 9999999999);
    if (!quantidade || !unitario) throw new Error('Quantidade e valor unitário devem ser maiores que zero.');
    const brutoBig = (BigInt(quantidade) * BigInt(unitario) + 50n) / 100n;
    if (brutoBig > 999999999999n) throw new Error('Total do item acima do limite.');
    const bruto = Number(brutoBig);

    // Desconto do item em R$: precisa ser menor que quantidade x unitário
    const desconto = moeda(item.valor_desconto || '0', `Item ${indice + 1}: desconto`);
    if (desconto >= bruto) {
      throw new Error(
        `Item ${indice + 1}: o desconto deve ser menor que o valor do item (${reais(bruto)}).`
      );
    }

    return { ...item, id_produto: id, numero_item: indice + 1,
      quantidade: valorSQL(quantidade), valor_unitario: valorSQL(unitario),
      valor_desconto: valorSQL(desconto),
      bruto_centavos: bruto, desconto_centavos: desconto, total_centavos: bruto - desconto };
  });
}

const reais = (centavos) =>
  (centavos / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

// Total da nota = produtos (bruto) - descontos dos itens + frete + seguro + outras despesas
// (a compra não tem desconto geral da nota: o desconto é sempre lançado no item)
export function calcularTotais(itens, dados) {
  const linhas = calcularItens(itens);
  const produtos = linhas.reduce((soma, item) => soma + item.bruto_centavos, 0);
  const desconto = linhas.reduce((soma, item) => soma + item.desconto_centavos, 0);

  const frete = moeda(dados.valor_frete || '0', 'Frete');
  const seguro = moeda(dados.valor_seguro || '0', 'Seguro');
  const despesas = moeda(dados.outras_despesas || '0', 'Outras despesas');
  const total = produtos - desconto + frete + seguro + despesas;
  if (!Number.isSafeInteger(total) || total > 999999999999) throw new Error('Total da compra acima do limite.');
  return { linhas, produtos, desconto, frete, seguro, despesas, total };
}

// ----- Transporte -----
// CIF, FOB e TERCEIROS: transportadora obrigatória; veículo opcional, mas da transportadora
// PRÓPRIO: sem transportadora; veículo opcional, da frota própria (veículo sem transportadora)
// SEM FRETE: sem transportadora, sem veículo e sem frete
export const MODALIDADES_FRETE = {
  SEM_FRETE: 'SEM FRETE',
  CIF: 'CIF',
  FOB: 'FOB',
  TERCEIROS: 'TERCEIROS',
  PROPRIO_REMETENTE: 'PRÓPRIO — REMETENTE',
  PROPRIO_DESTINATARIO: 'PRÓPRIO — DESTINATÁRIO',
};
export const freteExigeTransportadora = (modalidade) =>
  ['CIF', 'FOB', 'TERCEIROS'].includes(modalidade);
export const freteProprio = (modalidade) =>
  modalidade === 'PROPRIO_REMETENTE' || modalidade === 'PROPRIO_DESTINATARIO';

// transportador: id ou null. veiculo: id ou null.
// donoVeiculo: id_transportador do veículo (null = frota própria; undefined = não conferir)
export function problemaTransporte({ modalidade, transportador, veiculo, donoVeiculo }) {
  if (!Object.hasOwn(MODALIDADES_FRETE, modalidade || '')) return 'Modalidade de frete inválida.';
  const rotulo = MODALIDADES_FRETE[modalidade];

  if (modalidade === 'SEM_FRETE') {
    return transportador || veiculo ? 'Com "SEM FRETE" não informe transportadora nem veículo.' : '';
  }
  if (freteExigeTransportadora(modalidade) && !transportador) {
    return `A modalidade ${rotulo} exige a transportadora.`;
  }
  if (freteProprio(modalidade) && transportador) {
    return `Com transporte próprio (${rotulo}) não informe transportadora.`;
  }
  if (veiculo && donoVeiculo !== undefined) {
    const dono = donoVeiculo === null ? null : Number(donoVeiculo);
    if (transportador && dono !== Number(transportador)) {
      return 'O veículo selecionado não pertence à transportadora.';
    }
    if (freteProprio(modalidade) && dono !== null) {
      return 'Com transporte próprio, selecione um veículo da frota própria (sem transportadora).';
    }
  }
  return '';
}

export function validarData(valor, nome) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(valor))) throw new Error(`${nome}: data inválida.`);
  const data = new Date(`${valor}T12:00:00Z`);
  if (!Number.isFinite(data.getTime()) || data.toISOString().slice(0, 10) !== valor || valor < '1000-01-01')
    throw new Error(`${nome}: data inválida.`);
  return valor;
}

export function validarDatas(emissao, chegada) {
  validarData(emissao, 'Data de emissão');
  validarData(chegada, 'Data de chegada');
  const hoje = hojeBrasil();
  if (emissao > hoje || chegada > hoje) throw new Error('Emissão e chegada não podem ser futuras.');
  if (chegada < emissao) throw new Error('A chegada não pode ser anterior à emissão.');
}

function somarDias(base, dias) {
  validarData(base, 'Data-base');
  const data = new Date(`${base}T12:00:00Z`);
  data.setUTCDate(data.getUTCDate() + dias);
  const resultado = data.toISOString().slice(0, 10);
  if (resultado.length !== 10 || resultado > '9999-12-31') throw new Error('Vencimento fora do intervalo.');
  return resultado;
}

export function gerarParcelas(configuracao, total, base, quantidadeEsperada) {
  if (!Array.isArray(configuracao) || !configuracao.length) throw new Error('A condição não possui parcelas configuradas.');
  if (configuracao.length !== inteiro(quantidadeEsperada, 'Número de parcelas'))
    throw new Error('O número de parcelas da condição difere da configuração cadastrada.');
  const linhas = [...configuracao].sort((a, b) => Number(a.numero_parcela) - Number(b.numero_parcela));
  const vistas = new Set();
  let soma = 0;
  const preparadas = linhas.map((p, indice) => {
    const numero = inteiro(p.numero_parcela, 'Parcela');
    if (vistas.has(numero) || numero !== indice + 1) throw new Error('As parcelas devem ser sequenciais a partir de 1.');
    vistas.add(numero);
    const percentual = decimalEscalado(p.percentual, 2, 'Percentual', 10000);
    if (!percentual) throw new Error('O percentual da parcela deve ser positivo.');
    soma += percentual;
    return { ...p, numero_parcela: numero, id_forma_pagamento: inteiro(p.id_forma_pagamento, 'Forma de pagamento'),
      dias_vencimento: inteiro(p.dias_vencimento, 'Dias de vencimento', 0), percentual_escalado: percentual };
  });
  if (soma !== 10000) throw new Error('Os percentuais das parcelas precisam somar exatamente 100%.');
  let acumulado = 0;
  let distribuido = 0;
  return preparadas.map((p) => {
    acumulado += p.percentual_escalado;
    const ateAqui = Number((BigInt(total) * BigInt(acumulado) + 5000n) / 10000n);
    const valor = ateAqui - distribuido;
    distribuido = ateAqui;
    if (valor <= 0) throw new Error('Total insuficiente para gerar parcelas positivas.');
    return { numero_parcela: p.numero_parcela, id_forma_pagamento: p.id_forma_pagamento,
      forma_pagamento: p.forma_pagamento || '', dias_vencimento: p.dias_vencimento,
      percentual: valorSQL(p.percentual_escalado), vencimento: somarDias(base, p.dias_vencimento),
      valor: valorSQL(valor) };
  });
}
