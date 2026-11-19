import { rotasItem } from '@/lib/crud';
import { marcasVeiculo } from '@/lib/cadastros';

export const dynamic = 'force-dynamic';
const rotas = rotasItem(marcasVeiculo);
export const PUT = rotas.PUT;
export const DELETE = rotas.DELETE;