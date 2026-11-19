import { NextResponse } from 'next/server';
import { getConnection } from '@/lib/db';

export const dynamic = 'force-dynamic';

const consultas = {
  paises: `SELECT id_pais AS id, pais, sigla, ddi, moeda FROM paises ORDER BY pais`,
  estados: `SELECT e.id_estado AS id, e.estado, e.uf, e.id_pais, p.pais
            FROM estados e INNER JOIN paises p ON p.id_pais = e.id_pais
            ORDER BY e.uf`,
  cidades: `SELECT c.id_cidade AS id, c.cidade, c.ddd, c.id_estado, e.uf
            FROM cidades c INNER JOIN estados e ON e.id_estado = c.id_estado
            ORDER BY c.cidade`,
  marcas_veiculo: `SELECT id_marca_veiculo AS id, marca FROM marcas_veiculo ORDER BY marca`,
  transportadores: `SELECT id_transportador AS id, transportador FROM transportadores ORDER BY transportador`,
  modelos: `SELECT mo.id_modelo AS id, mo.modelo, mo.id_marca_veiculo, ma.marca
            FROM modelos mo
            INNER JOIN marcas_veiculo ma ON ma.id_marca_veiculo = mo.id_marca_veiculo
            ORDER BY ma.marca, mo.modelo`,
};

export async function GET(request, context) {
  const { tipo } = await context.params;
  const sql = consultas[tipo];

  if (!sql) {
    return NextResponse.json({ message: 'Lista não encontrada.' }, { status: 404 });
  }

  let conn;
  try {
    conn = await getConnection();
    const [rows] = await conn.execute(sql);
    return NextResponse.json(rows);
  } catch (error) {
    console.error(`Erro ao carregar ${tipo}:`, error);
    return NextResponse.json({ message: 'Erro ao carregar a lista.' }, { status: 500 });
  } finally {
    if (conn) await conn.end().catch(() => {});
  }
}