import { NextResponse } from 'next/server';
import { getConnection } from '@/lib/db';
import { inteiro } from '@/lib/compras-regras';
import { GET as consultarCompra } from '../route';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const consultas = {
  fornecedores: {
    sql: 'SELECT id_fornecedor AS id, fornecedor AS nome, nome_fantasia, cnpj, cpf, id_condicao FROM fornecedores WHERE fornecedor LIKE ? OR nome_fantasia LIKE ? OR cnpj LIKE ? OR cpf LIKE ? OR CAST(id_fornecedor AS CHAR) = ? ORDER BY fornecedor LIMIT 100',
    parametros: (termo) => [`%${termo}%`, `%${termo}%`, `%${termo}%`, `%${termo}%`, termo],
  },
  produtos: {
    sql: 'SELECT id_produto AS id, produto AS nome, unidade, preco_compra, saldo FROM produtos WHERE produto LIKE ? OR CAST(id_produto AS CHAR) = ? ORDER BY produto LIMIT 100',
    parametros: (termo) => [`%${termo}%`, termo],
  },
  funcionarios: {
    // Funcionário demitido não aparece na consulta da compra
    sql: 'SELECT id_funcionario AS id, funcionario AS nome FROM funcionarios WHERE (data_demitido IS NULL OR data_demitido > CURDATE()) AND (funcionario LIKE ? OR CAST(id_funcionario AS CHAR) = ?) ORDER BY funcionario LIMIT 100',
    parametros: (termo) => [`%${termo}%`, termo],
  },
  condicoes: {
    sql: 'SELECT id_condicao AS id, cond_pagamento AS nome, num_parcelas, taxa_juros, multa, desconto, ativo FROM condicao_pagamento WHERE ativo = 1 AND (cond_pagamento LIKE ? OR CAST(id_condicao AS CHAR) = ?) ORDER BY cond_pagamento LIMIT 100',
    parametros: (termo) => [`%${termo}%`, termo],
  },
  transportadores: {
    sql: 'SELECT id_transportador AS id, transportador AS nome FROM transportadores WHERE transportador LIKE ? OR CAST(id_transportador AS CHAR) = ? ORDER BY transportador LIMIT 100',
    parametros: (termo) => [`%${termo}%`, termo],
  },
  veiculos: {
    // placa_mercosul é só um indicador S/N; a placa fica em "placa"
    sql: "SELECT id_veiculo AS id, CONCAT(veiculo, ' - ', placa) AS nome, id_transportador FROM veiculos WHERE (veiculo LIKE ? OR placa LIKE ? OR CAST(id_veiculo AS CHAR) = ?) ORDER BY veiculo LIMIT 100",
    parametros: (termo) => [`%${termo}%`, `%${termo}%`, termo],
  },
};

// Esta rota atende dois formatos:
//   /api/compras/auxiliares?tipo=...  -> consultas da tela (fornecedores, produtos, condição...)
//   /api/compras/5                    -> dados da compra 5 (o mesmo que /api/compras?id=5)
export async function GET(request, { params }) {
  const { id: segmento } = await params;

  if (/^\d+$/.test(segmento)) {
    const url = new URL(request.url);
    url.pathname = '/api/compras';
    url.search = `?id=${segmento}`;
    return consultarCompra(new Request(url));
  }

  if (segmento !== 'auxiliares') {
    return NextResponse.json({ message: 'Compra não encontrada.' }, { status: 404 });
  }

  let conn;
  try {
    const { searchParams } = new URL(request.url);
    const tipo = searchParams.get('tipo');
    const termo = (searchParams.get('filtro') || '').trim().slice(0, 100);
    if (tipo !== 'parcelas' && tipo !== 'condicao' && !Object.hasOwn(consultas, tipo || ''))
      return NextResponse.json({ message: 'Consulta inválida.' }, { status: 400 });
    conn = await getConnection();
    if (tipo === 'condicao') {
      const id = inteiro(searchParams.get('id_condicao'), 'Condição');
      const [rows] = await conn.execute('SELECT id_condicao AS id, cond_pagamento AS nome, num_parcelas, taxa_juros, multa, desconto, ativo FROM condicao_pagamento WHERE id_condicao = ?', [id]);
      if (!rows.length || !rows[0].ativo) return NextResponse.json({ message: 'Condição de pagamento inexistente ou inativa.' }, { status: 400 });
      return NextResponse.json(rows[0]);
    }
    if (tipo === 'parcelas') {
      const id = inteiro(searchParams.get('id_condicao'), 'Condição');
      const [rows] = await conn.execute(`SELECT p.numero_parcela, p.dias_vencimento, p.percentual,
        p.id_forma_pagamento, f.forma_pagamento, f.ativo
        FROM condicao_pagamento_parcelas p JOIN formas_pagamento f
        ON f.id_forma_pagamento = p.id_forma_pagamento WHERE p.id_condicao = ? ORDER BY p.numero_parcela`, [id]);
      if (rows.some((p) => !p.ativo)) return NextResponse.json({ message: 'A condição contém forma de pagamento inativa.' }, { status: 400 });
      return NextResponse.json(rows);
    }
    const consulta = consultas[tipo];
    let sql = consulta.sql;
    const parametros = consulta.parametros(termo);

    // Veículos: transportador=<id> lista os da transportadora; transportador=proprio, a frota própria
    if (tipo === 'veiculos') {
      const dono = searchParams.get('transportador') || '';
      let condicao = '';
      if (dono === 'proprio') condicao = 'id_transportador IS NULL';
      else if (dono) {
        condicao = 'id_transportador = ?';
        parametros.push(inteiro(dono, 'Transportadora'));
      }
      if (condicao) sql = sql.replace('ORDER BY', `AND ${condicao} ORDER BY`);
    }

    const [rows] = await conn.execute(sql, parametros);
    return NextResponse.json(rows);
  } catch (error) {
    console.error('Compras: consulta auxiliar:', error);
    return NextResponse.json({ message: error.code ? 'Erro ao consultar o cadastro. Confira o banco e o terminal.' : error.message }, { status: error.code ? 500 : 400 });
  } finally {
    if (conn) await conn.end();
  }
}
