import { NextResponse } from 'next/server';
import { getConnection } from '@/lib/db';
import { respostaErroBanco } from '@/lib/erros-banco';
import { MAX_DIAS, MAX_PARCELAS } from '@/lib/condicao-pagamento';
import { corpoComUsuario } from '@/lib/sessao';

export async function GET(request) {
  let conn;

  try {
    conn = await getConnection();

    const { searchParams } = new URL(request.url);
    const idCondicao = Number(searchParams.get('id_condicao') || 0);

    if (!idCondicao) {
      return NextResponse.json(
        { message: 'id_condicao é obrigatório.' },
        { status: 400 },
      );
    }

    const [rows] = await conn.execute(
      `
        SELECT
          id_condicao,
          id_forma_pagamento,
          numero_parcela,
          dias_vencimento,
          percentual,
          data_inclusao,
          data_alteracao,
          usuario
        FROM condicao_pagamento_parcelas
        WHERE id_condicao = ?
        ORDER BY numero_parcela
      `,
      [idCondicao],
    );

    return NextResponse.json(rows, { status: 200 });
  } catch (error) {
    console.error('Erro ao listar parcelas da condição:', error);

    return respostaErroBanco(error, 'Erro ao listar parcelas da condição.');
  } finally {
    if (conn) await conn.end();
  }
}

export async function POST(request) {
  let conn;
  let transacao = false;

  try {
    const body = await corpoComUsuario(request);

    const id_condicao = Number(body?.id_condicao || 0);
    const usuario = String(body?.usuario || 'ADMIN').trim().toUpperCase();
    const parcelas = Array.isArray(body?.parcelas) ? body.parcelas : [];

    if (!id_condicao) {
      return NextResponse.json(
        { message: 'id_condicao é obrigatório.' },
        { status: 400 },
      );
    }

    if (parcelas.length === 0) {
      return NextResponse.json(
        { message: 'Informe ao menos uma parcela.' },
        { status: 400 },
      );
    }

    // Mesmos limites do cadastro da condição (lib/condicao-pagamento.js)
    if (parcelas.length > MAX_PARCELAS) {
      return NextResponse.json({ message: `Limite de ${MAX_PARCELAS} parcelas.` }, { status: 400 });
    }
    for (const p of parcelas) {
      const n = Number(p?.numero_parcela);
      const dias = Number(p?.dias_vencimento ?? 0);
      const perc = p?.percentual !== undefined ? Number(p.percentual) : 100;
      let problema = '';
      if (!Number.isInteger(n) || n < 1 || n > MAX_PARCELAS) problema = `O número da parcela deve ficar entre 1 e ${MAX_PARCELAS}.`;
      else if (!Number.isInteger(dias) || dias < 0 || dias > MAX_DIAS) problema = `Parcela ${n}: os dias devem ficar entre 0 e ${MAX_DIAS}.`;
      else if (!Number.isFinite(perc) || perc < 0 || perc > 100) problema = `Parcela ${n}: o percentual deve ficar entre 0 e 100.`;
      if (problema) return NextResponse.json({ message: problema }, { status: 400 });
    }

    conn = await getConnection();
    await conn.beginTransaction();
    transacao = true;

    // Apaga parcelas anteriores da condição (tudo na mesma transação)
    await conn.execute(
      'DELETE FROM condicao_pagamento_parcelas WHERE id_condicao = ?',
      [id_condicao],
    );

    for (const parcela of parcelas) {
      const numero_parcela = Number(parcela.numero_parcela || 0);
      const dias_vencimento = Number(parcela.dias_vencimento || 0);
      const percentual =
        parcela.percentual !== undefined
          ? Number(parcela.percentual)
          : 100;
      const id_forma_pagamento = Number(parcela.id_forma_pagamento || 0);

      if (!numero_parcela || !id_forma_pagamento) {
        continue;
      }

      await conn.execute(
        `
          INSERT INTO condicao_pagamento_parcelas (
            id_condicao,
            id_forma_pagamento,
            numero_parcela,
            dias_vencimento,
            percentual,
            usuario
          ) VALUES (?, ?, ?, ?, ?, ?)
        `,
        [
          id_condicao,
          id_forma_pagamento,
          numero_parcela,
          dias_vencimento,
          percentual,
          usuario,
        ],
      );
    }

    await conn.commit();
    transacao = false;

    return NextResponse.json(
      { message: 'Parcelas da condição salvas com sucesso.' },
      { status: 201 },
    );
  } catch (error) {
    if (transacao) await conn.rollback().catch(() => {});
    console.error('Erro ao salvar parcelas da condição:', error);

    return respostaErroBanco(error, 'Erro ao salvar parcelas da condição.');
  } finally {
    if (conn) await conn.end();
  }
}