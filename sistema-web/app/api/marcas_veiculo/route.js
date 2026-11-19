import { rotasColecao } from '@/lib/crud';
import { marcasVeiculo } from '@/lib/cadastros';

export const dynamic = 'force-dynamic';
const rotas = rotasColecao(marcasVeiculo);
export const GET = rotas.GET;
export const POST = rotas.POST;