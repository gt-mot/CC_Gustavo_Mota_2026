import { rotasItem } from '@/lib/crud';
import { transportadores } from '@/lib/cadastros';

export const dynamic = 'force-dynamic';
const rotas = rotasItem(transportadores);
export const PUT = rotas.PUT;
export const DELETE = rotas.DELETE;