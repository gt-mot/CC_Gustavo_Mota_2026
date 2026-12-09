import { NextResponse } from 'next/server';
import { getConnection } from '@/lib/db';
import { inteiro } from '@/lib/compras-regras';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// Consultas usadas pela tela de vendas: /api/vendas/auxiliares?tipo=...&filtro=...
const consultas = {
  // Limite de crédito e quanto já está em aberto a prazo (para a tela mostrar o disponível)
  clientes: {
    sql: `SELECT c.id_cliente AS id, c.cliente AS nome, c.cpf, c.cnpj, c.limiteCredito AS limite,
            c.id_condicao,
            COALESCE((SELECT SUM(cr.valor) FROM contas_receber cr JOIN vendas v ON v.id_venda = cr.id_venda
                      WHERE v.id_cliente = c.id_cliente AND cr.status = 'ABERTA' AND cr.dias_vencimento > 0), 0)
              AS em_aberto
          FROM clientes c
          WHERE c.cliente LIKE ? OR c.cpf LIKE ? OR c.cnpj LIKE ? OR CAST(c.id_cliente AS CHAR) = ?
          ORDER BY c.cliente LIMIT 100`,
    parametros: (t) => [`%${t}%`, `%${t}%`, `%${t}%`, t],
  },
  produtos: {
    sql: `SELECT p.id_produto AS id, p.produto AS nome, p.unidade, p.preco_venda, p.saldo, p.custo_medio
          FROM produtos p
          WHERE p.produto LIKE ? OR CAST(p.id_produto AS CHAR) = ?
          ORDER BY p.produto LIMIT 100`,
    parametros: (t) => [`%${t}%`, t],
  },
  // Funcionário demitido não aparece
  funcionarios: {
    sql: `SELECT id_funcionario AS id, funcionario AS nome FROM funcionarios
          WHERE (data_demitido IS NULL OR data_demitido > CURDATE())
            AND (funcionario LIKE ? OR CAST(id_funcionario AS CHAR) = ?)
          ORDER BY funcionario LIMIT 100`,
    parametros: (t) => [`%${t}%`, t],
  },
  condicoes: {
    sql: `SELECT id_condicao AS id, cond_pagamento AS nome, num_parcelas FROM condicao_pagamento
          WHERE ativo = 1 AND (cond_pagamento LIKE ? OR CAST(id_condicao AS CHAR) = ?)
          ORDER BY cond_pagamento LIMIT 100`,
    parametros: (t) => [`%${t}%`, t],
  },
};

export async function GET(request) {
  let conn;
  try {
    const { searchParams } = new URL(request.url);
    const tipo = searchParams.get('tipo') || '';
    const termo = (searchParams.get('filtro') || '').trim().slice(0, 100);

    if (tipo !== 'parcelas' && !Object.hasOwn(consultas, tipo)) {
      return NextResponse.json({ message: 'Consulta inválida.' }, { status: 400 });
    }

    conn = await getConnection();

    // Parcelas configuradas na condição (a tela calcula a prévia com elas)
    if (tipo === 'parcelas') {
      const id = inteiro(searchParams.get('id_condicao'), 'Condição');
      const [rows] = await conn.execute(
        `SELECT p.numero_parcela, p.dias_vencimento, p.percentual, p.id_forma_pagamento,
                f.forma_pagamento, f.ativo
         FROM condicao_pagamento_parcelas p
         JOIN formas_pagamento f ON f.id_forma_pagamento = p.id_forma_pagamento
         WHERE p.id_condicao = ?
         ORDER BY p.numero_parcela`,
        [id]
      );
      return NextResponse.json(rows);
    }

    const consulta = consultas[tipo];
    const [rows] = await conn.execute(consulta.sql, consulta.parametros(termo));
    return NextResponse.json(rows);
  } catch (error) {
    console.error('Vendas: consulta auxiliar:', error);
    return NextResponse.json(
      { message: error.code ? 'Erro ao consultar o cadastro. Confira o terminal.' : error.message },
      { status: error.code ? 500 : 400 }
    );
  } finally {
    if (conn) await conn.end().catch(() => {});
  }
}
