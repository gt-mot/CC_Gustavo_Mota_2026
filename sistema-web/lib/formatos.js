// Máscaras só para EXIBIR nas listas. O banco continua guardando apenas os números.

const digitos = (valor) => String(valor ?? '').replace(/\D/g, '');

// 12345678909 → 123.456.789-09 | 11222333000181 → 11.222.333/0001-81
export function formatarDocumento(valor) {
  const d = digitos(valor);
  if (d.length === 11) return d.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
  if (d.length === 14) return d.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, '$1.$2.$3/$4-$5');
  return valor || '-';
}

// 45998765432 → (45) 99876-5432 | 4535234400 → (45) 3523-4400
export function formatarTelefone(valor) {
  const d = digitos(valor);
  if (d.length === 11) return d.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
  if (d.length === 10) return d.replace(/(\d{2})(\d{4})(\d{4})/, '($1) $2-$3');
  return valor || '-';
}
