import { rotasColecao } from '@/lib/crud';
import { veiculos } from '@/lib/cadastros';

export const dynamic = 'force-dynamic';
const rotas = rotasColecao(veiculos);
export const GET = rotas.GET;
export const POST = rotas.POST;