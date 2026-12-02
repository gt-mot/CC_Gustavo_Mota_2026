'use client';

import type { ComponentProps } from 'react';
import Campo from './Campo';
import { erroNaoNegativo } from '@/lib/validacoes';

type CampoMoedaProps = Omit<ComponentProps<typeof Campo>, 'type' | 'value' | 'onChange'> & {
  /** Nome usado na mensagem de erro, ex.: "O limite de crédito" */
  nomeCampo: string;
  /** Valor máximo aceito (padrão: DECIMAL(10,2)) */
  maximo?: number;
  value: string | number | null | undefined;
  /** Recebe o texto já limpo, ex.: "1500,50" */
  onChange: (texto: string) => void;
};

// Deixa só dígitos e uma vírgula, com até 2 casas e sem zero à esquerda.
// "0120" vira "120", "0,50" continua "0,50", "-500" vira "500" e "3000.00" (do banco) vira "3000,00".
export function limparMoeda(texto: unknown): string {
  const limpo = String(texto ?? '').replace(/[^\d.,]/g, '');
  const posicao = limpo.search(/[.,]/);

  const inteiro = (posicao < 0 ? limpo : limpo.slice(0, posicao)).replace(/^0+(?=\d)/, '');
  if (posicao < 0) return inteiro;

  const decimais = limpo.slice(posicao + 1).replace(/[.,]/g, '').slice(0, 2);
  return `${inteiro || '0'},${decimais}`;
}

// Texto do campo ("1500,50") em número (1500.5) para enviar ao servidor. Vazio devolve o padrão.
export function numeroMoeda<T = number>(texto: unknown, padrao: T | number = 0): number | T {
  const limpo = limparMoeda(texto);
  if (!limpo) return padrao;
  return Number(limpo.replace(',', '.'));
}

export default function CampoMoeda({
  nomeCampo,
  maximo = 99999999.99,
  value,
  onChange,
  erro,
  onKeyDown,
  ...propriedades
}: CampoMoedaProps) {
  const texto = limparMoeda(value);
  const mensagem = erro || erroNaoNegativo(numeroMoeda(texto, ''), nomeCampo, maximo);

  return (
    <Campo
      {...propriedades}
      type="text"
      inputMode="decimal"
      autoComplete="off"
      value={texto}
      erro={mensagem}
      onKeyDown={(e) => {
        // o sinal de menos nunca entra
        if (e.key === '-') e.preventDefault();
        onKeyDown?.(e);
      }}
      onChange={(e) => onChange(limparMoeda(e.target.value))}
    />
  );
}
