// Regras de estoque do produto: saldo, último preço de compra e custo médio.
//
// Nenhuma tela edita esses valores. Eles só mudam por aqui:
//   - entrada()        -> compra registrada (soma saldo, recalcula custo médio, guarda último preço)
//   - estornoEntrada() -> compra cancelada (tira do saldo e desfaz o custo médio)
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
export async function estornoEntrada(conn, { idProduto, quantidade, custoUnitario, idCompra, usuario }) {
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
    const [outras] = await conn.execute(
      `SELECT 1 FROM compras_itens i JOIN compras c ON c.id_compra = i.id_compra
       WHERE i.id_produto = ? AND c.status <> 'CANCELADA' AND c.id_compra <> ? LIMIT 1`,
      [idProduto, idCompra]
    );
    if (!outras.length) custoMedio = 0n;
  }

  await conn.execute(
    'UPDATE produtos SET saldo = saldo - ?, custo_medio = ?, usuario = ? WHERE id_produto = ?',
    [quantidade, custoTexto(custoMedio), usuario, idProduto]
  );
}
