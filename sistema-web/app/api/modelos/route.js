import { rotasColecao } from '@/lib/crud';
import { modelos } from '@/lib/cadastros';

export const dynamic = 'force-dynamic';
const rotas = rotasColecao(modelos);
export const GET = rotas.GET;
export const POST = rotas.POST;