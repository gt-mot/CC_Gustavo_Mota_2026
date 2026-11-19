import { NextResponse } from 'next/server';
import { getConnection } from '@/lib/db';

export async function GET() {
  let connection;

  try {
    connection = await getConnection();
    const [rows] = await connection.query('SELECT 1 + 1 AS result');

    return NextResponse.json({
      success: true,
      message: 'Conexão com MySQL funcionando!',
      data: rows[0],
    });
  } catch (error) {
    console.error('Erro ao conectar com MySQL:', error);

    return NextResponse.json(
      {
        success: false,
        message: 'Erro ao conectar com MySQL',
      },
      { status: 500 }
    );
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}