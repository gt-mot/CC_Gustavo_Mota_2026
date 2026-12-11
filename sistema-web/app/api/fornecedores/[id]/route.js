import { NextResponse } from 'next/server';
import { getConnection } from '@/lib/db';
import {
  cpfValido, cnpjValido, erroSite, erroTelefone, erroTamanhos, normalizarCnpj,
} from '@/lib/validacoes';
import { respostaErroBanco } from '@/lib/erros-banco';
import { corpoComUsuario } from '@/lib/sessao';

function somenteNumeros(valor) {
  return String(valor || '').replace(/\D/g, '');
}

export async function PUT(request, context) {
  let conn;

  try {
    const { id } = await context.params;
    const numId = Number(id);

    if (!numId || Number.isNaN(numId)) {
      return NextResponse.json({ message: 'ID inválido.' }, { status: 400 });
    }

    const body = await corpoComUsuario(request);

    const tipo = String(body?.tipo || '').trim().toUpperCase();
    const fornecedor = String(body?.fornecedor || '').trim().toUpperCase();
    const nomeFantasia = String(body?.nome_fantasia || '').trim().toUpperCase();
    const email = String(body?.email || '').trim();
    const telefone = somenteNumeros(body?.telefone);
    const site = String(body?.site || '').trim();
    const logradouro = String(body?.logradouro || '').trim().toUpperCase();
    const numero = String(body?.numero || '').trim().toUpperCase();
    const complemento = String(body?.complemento || '').trim().toUpperCase();
    const bairro = String(body?.bairro || '').trim().toUpperCase();
    const cep = somenteNumeros(body?.cep).slice(0, 8);
    // CNPJ numérico ou alfanumérico, sem pontuação
    const cnpj = normalizarCnpj(body?.cnpj);
    const cpf = somenteNumeros(body?.cpf).slice(0, 11);
    const rg = String(body?.rg || '').trim().toUpperCase();
    const limiteCredito = body?.limiteCredito;
    const idCidade = Number(body?.id_cidade);
    const idCondicao = body?.id_condicao ? Number(body.id_condicao) : null;
    const usuario = String(body?.usuario || '').trim().toUpperCase() || null;

    if (!fornecedor) {
      return NextResponse.json(
        { message: 'Razão Social é obrigatória.' },
        { status: 400 }
      );
    }

    if (!nomeFantasia) {
      return NextResponse.json(
        { message: 'Nome Fantasia é obrigatório.' },
        { status: 400 }
      );
    }

    if (!idCidade || Number.isNaN(idCidade)) {
      return NextResponse.json(
        { message: 'Cidade é obrigatória.' },
        { status: 400 }
      );
    }

    if (!cep) {
      return NextResponse.json(
        { message: 'CEP é obrigatório.' },
        { status: 400 }
      );
    }

    if (!telefone) {
      return NextResponse.json(
        { message: 'Telefone é obrigatório.' },
        { status: 400 }
      );
    }

    if (tipo !== 'F' && tipo !== 'J') {
      return NextResponse.json(
        { message: 'Tipo inválido.' },
        { status: 400 }
      );
    }

    if (tipo === 'J' && !cnpj) {
      return NextResponse.json(
        { message: 'CNPJ é obrigatório para pessoa jurídica.' },
        { status: 400 }
      );
    }

    if (tipo === 'F' && !cpf) {
      return NextResponse.json(
        { message: 'CPF é obrigatório para pessoa física.' },
        { status: 400 }
      );
    }

    // Confere os dígitos verificadores
    if (tipo === 'F' && !cpfValido(cpf)) {
      return NextResponse.json(
        { message: 'Informe um CPF válido.' },
        { status: 400 }
      );
    }

    if (tipo === 'J' && !cnpjValido(cnpj)) {
      return NextResponse.json(
        { message: 'Informe um CNPJ válido.' },
        { status: 400 }
      );
    }

    const limite =
      limiteCredito === '' || limiteCredito === null || limiteCredito === undefined
        ? 0
        : Number(limiteCredito);
    if (!Number.isFinite(limite) || limite < 0 || limite > 99999999.99) {
      return NextResponse.json(
        { message: 'O limite de crédito deve ser um valor entre 0 e 99.999.999,99.' },
        { status: 400 }
      );
    }

    // Telefone com DDD, CEP com 8 números e tamanhos iguais aos do banco (tabela fornecedores)
    const problemaDados = erroTelefone(telefone) ||
      (cep.length !== 8 ? 'O CEP deve ter 8 números.' : '') ||
      erroTamanhos(
        [fornecedor, 'Razão social', 50], [nomeFantasia, 'Nome fantasia', 50], [email, 'E-mail', 50],
        [logradouro, 'Logradouro', 50], [numero, 'Número', 10], [complemento, 'Complemento', 60],
        [bairro, 'Bairro', 50], [rg, 'RG', 20], [usuario, 'Usuário', 50]
      );
    if (problemaDados) {
      return NextResponse.json({ message: problemaDados }, { status: 400 });
    }

    const problemaSite = erroSite(site);
    if (problemaSite) {
      return NextResponse.json({ message: problemaSite }, { status: 400 });
    }

    // A compra usa a condição do fornecedor, então ela é obrigatória
    if (!idCondicao || !Number.isInteger(idCondicao) || idCondicao <= 0) {
      return NextResponse.json(
        { message: 'Selecione a condição de pagamento do fornecedor.' },
        { status: 400 }
      );
    }

    conn = await getConnection();

    const [condicaoRows] = await conn.execute(
      'SELECT ativo FROM condicao_pagamento WHERE id_condicao = ? LIMIT 1',
      [idCondicao]
    );
    if (!condicaoRows.length) {
      return NextResponse.json(
        { message: 'Condição de pagamento não encontrada.' },
        { status: 400 }
      );
    }
    if (!condicaoRows[0].ativo) {
      return NextResponse.json(
        { message: 'A condição de pagamento selecionada está inativa.' },
        { status: 400 }
      );
    }

    if (tipo === 'J') {
      const [existeCnpj] = await conn.execute(
        'SELECT id_fornecedor FROM fornecedores WHERE cnpj = ? AND id_fornecedor <> ? LIMIT 1',
        [cnpj, numId]
      );

      if (existeCnpj.length > 0) {
        return NextResponse.json(
          { message: 'Já existe outro fornecedor com este CNPJ.' },
          { status: 409 }
        );
      }
    }

    if (tipo === 'F') {
      const [existeCpf] = await conn.execute(
        'SELECT id_fornecedor FROM fornecedores WHERE cpf = ? AND id_fornecedor <> ? LIMIT 1',
        [cpf, numId]
      );

      if (existeCpf.length > 0) {
        return NextResponse.json(
          { message: 'Já existe outro fornecedor com este CPF.' },
          { status: 409 }
        );
      }
    }

    const [result] = await conn.execute(
      `
        UPDATE fornecedores
        SET
          tipo = ?,
          fornecedor = ?,
          nome_fantasia = ?,
          email = ?,
          telefone = ?,
          site = ?,
          logradouro = ?,
          numero = ?,
          complemento = ?,
          bairro = ?,
          cep = ?,
          cnpj = ?,
          cpf = ?,
          rg = ?,
          limiteCredito = ?,
          id_cidade = ?,
          id_condicao = ?,
          usuario = ?
        WHERE id_fornecedor = ?
      `,
      [
        tipo,
        fornecedor,
        nomeFantasia,
        email || null,
        telefone,
        site ? site.toLowerCase() : null,
        logradouro || null,
        numero || null,
        complemento || null,
        bairro || null,
        cep,
        tipo === 'J' ? cnpj : null,
        tipo === 'F' ? cpf : null,
        rg || null,
        limite,
        idCidade,
        idCondicao,
        usuario,
        numId,
      ]
    );

    if (!result || result.affectedRows === 0) {
      return NextResponse.json(
        { message: 'Fornecedor não encontrado.' },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: 'Fornecedor atualizado com sucesso.' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Erro ao atualizar fornecedor:', error);

    return respostaErroBanco(error, 'Erro ao atualizar fornecedor.');
  } finally {
    if (conn) await conn.end();
  }
}

export async function DELETE(request, context) {
  let conn;

  try {
    const { id } = await context.params;
    const numId = Number(id);

    if (!numId || Number.isNaN(numId)) {
      return NextResponse.json({ message: 'ID inválido.' }, { status: 400 });
    }

    conn = await getConnection();

    const [result] = await conn.execute(
      'DELETE FROM fornecedores WHERE id_fornecedor = ?',
      [numId]
    );

    if (!result || result.affectedRows === 0) {
      return NextResponse.json(
        { message: 'Fornecedor não encontrado.' },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: 'Fornecedor excluído com sucesso.' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Erro ao excluir fornecedor:', error);

    return respostaErroBanco(error, 'Não foi possível excluir o fornecedor.');
  } finally {
    if (conn) await conn.end();
  }
}