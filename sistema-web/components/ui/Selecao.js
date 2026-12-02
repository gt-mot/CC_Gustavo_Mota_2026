import { larguraCh } from '@/components/ui/Campo';

const labelStyle = { fontSize: 13, color: '#111111', fontWeight: 500 };

const selectStyle = {
  padding: '6px 8px', fontSize: 14, border: '1px solid #9ca3af',
  borderRadius: 4, outline: 'none', color: '#000000',
  backgroundColor: '#ffffff', width: '100%', textTransform: 'uppercase',
};

export default function Selecao({
  rotulo, id, opcoes, value, onChange, required, textoVazio = 'SELECIONE...', maxCh,
}) {
  // maxCh = maior opção exibida; a seta da lista conta como ícone
  const tamanho = larguraCh(maxCh, { maiusculas: true, icone: true });
  return (
    <div
      className={tamanho.className || undefined}
      style={{ display: 'flex', flexDirection: 'column', gap: 4, minWidth: 0, ...tamanho.style }}
    >
      {rotulo && <label htmlFor={id} style={labelStyle}>{rotulo}</label>}
      <select id={id} value={value} onChange={onChange} required={required} style={selectStyle}>
        <option value="">{textoVazio}</option>
        {opcoes.map((o) => (
          <option key={o.valor} value={o.valor}>{o.rotulo}</option>
        ))}
      </select>
    </div>
  );
}