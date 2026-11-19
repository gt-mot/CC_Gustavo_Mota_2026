import { rotasItem } from '@/lib/crud';
import { veiculos } from '@/lib/cadastros';

export const dynamic = 'force-dynamic';
const rotas = rotasItem(veiculos);
export const PUT = rotas.PUT;
export const DELETE = rotas.DELETE;