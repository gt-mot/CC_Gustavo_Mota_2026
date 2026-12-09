// Regras de estoque do produto: saldo, último preço de compra e custo médio.
//
// Nenhuma tela edita esses valores. Eles só mudam por aqui:
//   - entrada()        -> compra registrada (soma saldo, recalcula custo médio, guarda último preço)
//   - estornoEntrada() -> compra cancelada (tira do saldo e desfaz o custo médio)
//   - saida()          -> venda registrada (tira do saldo; o custo médio NÃO muda)
//   - estornoSaida()   -> venda cancelada (devolve ao saldo pelo custo da venda)
//
// Todas as funções recebem a conexão de uma transação já aberta e esperam que a linha
// do produto já esteja travada (SELECT ... FOR UPDATE) pela rota que chamou.
//
// Contas em inteiros para não perder centavos:
//   quantidade e saldo -> centésimos (DECIMAL(10,2))
//   custo              -> décimos de milésimo (DECIMAL(12,4))

const ESCALA_QTD = 100n;
const ESCALA_CUSTO = 10000n;

function paraInteiro(valor, escala, casas) {
  const [inteiro, fracao = ''] = String(valor ?? '0').trim().split('.');
  const sinal = inteiro.startsWith('-') ? -1n : 1n;
  const base = BigInt(inteiro.replace('-', '') || '0') * escala;
  return sinal * (base + BigInt((fracao + '0'.repeat(casas)).slice(0, casas)));
}

const qtdInteira = (v) => paraInteiro(v, ESCALA_QTD, 2);
const custoInteiro = (v) => paraInteiro(v, ESCALA_CUSTO, 4);

function custoTexto(inteiro) {
  const n = inteiro < 0n ? 0n : inteiro;
  return `${n / ESCALA_CUSTO}.${String(n % ESCALA_CUSTO).padStart(4, '0')}`;
}

// Divisão inteira com arredondamento para o mais próximo (valores >= 0)
const dividir = (a, b) => (a * 2n + b) / (2n * b);

/**
 * Custo unitário real de cada item da compra.
 * O frete, o seguro e as outras despesas da nota são divididos entre os itens
 * proporcionalmente ao valor de cada item (já com o desconto do item).
 * O último item recebe a sobra dos centavos, para a soma fechar com a nota.
 *
 * @param linhas  itens de calcularItens(): { quantidade: '20.00', total_centavos }
 * @param extrasCentavos frete + seguro + outras despesas, em centavos
 * @returns a mesma lista com custo_unitario ('78.7500')
 */
export function ratearCustoItens(linhas, extrasCentavos) {
  const extras = BigInt(extrasCentavos || 0);
  const soma = linhas.reduce((s, l) => s + BigInt(l.total_centavos), 0n);
  let distribuido = 0n;

  return linhas.map((linha, indice) => {
    const total = BigInt(linha.total_centavos);
    const parte = indice === linhas.length - 1 || soma === 0n
      ? extras - distribuido
      : dividir(extras * total, soma);
    distribuido += parte;

    // custo total do item em centavos -> custo de 1 unidade com 4 casas
    const custoCentavos = total + parte;
    const qtd = qtdInteira(linha.quantidade);
    const custoUnitario = dividir(custoCentavos * 100n * ESCALA_QTD, qtd);
    return { ...linha, custo_unitario: custoTexto(custoUnitario) };
  });
}

async function lerProduto(conn, idProduto) {
  const [rows] = await conn.execute(
    'SELECT id_produto, produto, saldo, custo_medio FROM produtos WHERE id_produto = ?',
    [idProduto]
  );
  if (!rows.length) throw new Error(`Produto ${idProduto} não encontrado.`);
  return rows[0];
}

/**
 * Entrada de mercadoria (compra registrada).
 * Novo custo médio = (saldo × custo médio + quantidade × custo da compra) / (saldo + quantidade)
 */
export async function entrada(conn, { idProduto, quantidade, custoUnitario, precoUnitario, usuario }) {
  const p = await lerProduto(conn, idProduto);
  const saldo = qtdInteira(p.saldo);
  const qtd = qtdInteira(quantidade);
  const saldoNovo = saldo + qtd;

  const custoMedio = dividir(
    saldo * custoInteiro(p.custo_medio) + qtd * custoInteiro(custoUnitario),
    saldoNovo
  );

  await conn.execute(
    `UPDATE produtos
     SET saldo = saldo + ?, custo_medio = ?, preco_compra = ?, usuario = ?
     WHERE id_produto = ?`,
    [quantidade, custoTexto(custoMedio), precoUnitario, usuario, idProduto]
  );
}

/**
 * Estorno de entrada (compra cancelada): faz a conta da entrada ao contrário.
 * Se o saldo zerar, o custo médio volta a 0 quando o produto não tem mais nenhuma
 * compra válida; se ainda tiver, o último custo médio fica guardado como referência.
 */
// chaveCompra: { modelo, serie, numero, fornecedor } da compra que está sendo cancelada
export async function estornoEntrada(conn, { idProduto, quantidade, custoUnitario, chaveCompra, usuario }) {
  const p = await lerProduto(conn, idProduto);
  const saldo = qtdInteira(p.saldo);
  const qtd = qtdInteira(quantidade);

  if (saldo < qtd) {
    throw new Error(
      `Estoque insuficiente para estornar o produto ${p.id_produto} - ${p.produto}. ` +
      `Saldo atual: ${p.saldo}; quantidade da compra: ${quantidade}.`
    );
  }

  const saldoNovo = saldo - qtd;
  let custoMedio = custoInteiro(p.custo_medio);

  if (saldoNovo > 0n) {
    // Compras antigas sem custo_unitario: mantém o custo médio como está
    if (custoUnitario !== null && custoUnitario !== undefined) {
      const restante = saldo * custoMedio - qtd * custoInteiro(custoUnitario);
      custoMedio = restante > 0n ? dividir(restante, saldoNovo) : 0n;
    }
  } else {
    // Outra compra válida deste produto (qualquer nota diferente da que está sendo cancelada)
    const [outras] = await conn.execute(
      `SELECT 1 FROM compras_itens i
       JOIN compras c ON c.modelo_nota = i.modelo_nota AND c.serie_nota = i.serie_nota
        AND c.numero_nota = i.numero_nota AND c.id_fornecedor = i.id_fornecedor
       WHERE i.id_produto = ? AND c.status <> 'CANCELADA'
         AND NOT (c.modelo_nota = ? AND c.serie_nota = ? AND c.numero_nota = ? AND c.id_fornecedor = ?)
       LIMIT 1`,
      [idProduto, chaveCompra.modelo, chaveCompra.serie, chaveCompra.numero, chaveCompra.fornecedor]
    );
    if (!outras.length) custoMedio = 0n;
  }

  await conn.execute(
    'UPDATE produtos SET saldo = saldo - ?, custo_medio = ?, usuario = ? WHERE id_produto = ?',
    [quantidade, custoTexto(custoMedio), usuario, idProduto]
  );
}

/**
 * Saída de mercadoria (venda registrada).
 * Tira do saldo e devolve o custo médio do momento, que fica gravado no item da venda
 * (é o custo daquela venda). O custo médio do produto não muda na saída.
 */
export async function saida(conn, { idProduto, quantidade, usuario }) {
  const p = await lerProduto(conn, idProduto);
  const saldo = qtdInteira(p.saldo);
  const qtd = qtdInteira(quantidade);

  if (qtd > saldo) {
    throw new Error(
      `Estoque insuficiente para o produto ${p.id_produto} - ${p.produto}. ` +
      `Saldo atual: ${Number(p.saldo).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}; ` +
      `quantidade pedida: ${Number(quantidade).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}.`
    );
  }

  await conn.execute(
    'UPDATE produtos SET saldo = saldo - ?, usuario = ? WHERE id_produto = ?',
    [quantidade, usuario, idProduto]
  );

  return custoTexto(custoInteiro(p.custo_medio));
}

/**
 * Estorno de saída (venda cancelada): a mercadoria volta ao estoque pelo custo
 * que tinha quando foi vendida.
 * Novo custo médio = (saldo × custo médio + quantidade × custo da venda) / (saldo + quantidade)
 */
export async function estornoSaida(conn, { idProduto, quantidade, custoUnitario, usuario }) {
  const p = await lerProduto(conn, idProduto);
  const saldo = qtdInteira(p.saldo);
  const qtd = qtdInteira(quantidade);
  const saldoNovo = saldo + qtd;

  const custoMedio = dividir(
    saldo * custoInteiro(p.custo_medio) + qtd * custoInteiro(custoUnitario),
    saldoNovo
  );

  await conn.execute(
    'UPDATE produtos SET saldo = saldo + ?, custo_medio = ?, usuario = ? WHERE id_produto = ?',
    [quantidade, custoTexto(custoMedio), usuario, idProduto]
  );
}
