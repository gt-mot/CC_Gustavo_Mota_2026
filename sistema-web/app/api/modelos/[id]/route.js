import { rotasItem } from '@/lib/crud';
import { modelos } from '@/lib/cadastros';

export const dynamic = 'force-dynamic';
const rotas = rotasItem(modelos);
export const PUT = rotas.PUT;
export const DELETE = rotas.DELETE;