import { rotasColecao } from '@/lib/crud';
import { transportadores } from '@/lib/cadastros';

export const dynamic = 'force-dynamic';
const rotas = rotasColecao(transportadores);
export const GET = rotas.GET;
export const POST = rotas.POST;