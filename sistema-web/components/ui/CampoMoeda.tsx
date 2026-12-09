'use client';

import { useState } from 'react';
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

// Deixa só dígitos, pontos e uma vírgula (com até 2 casas depois dela), sem zero à esquerda.
// O ponto fica como o usuário digitou ("4.800,00"); quem decide se ele é milhar ou decimal é numeroMoeda.
// "0120" vira "120", "-500" vira "500" e "3000.00" (do banco) continua "3000.00".
export function limparMoeda(texto: unknown): string {
  let limpo = String(texto ?? '').replace(/[^\d.,]/g, '');
  const virgula = limpo.indexOf(',');
  if (virgula >= 0) {
    const decimais = limpo.slice(virgula + 1).replace(/[.,]/g, '').slice(0, 2);
    limpo = `${limpo.slice(0, virgula)},${decimais}`;
  }
  limpo = limpo.replace(/^0+(?=\d)/, '');
  return /^[.,]/.test(limpo) ? `0${limpo}` : limpo;
}

// Texto do campo em número para enviar ao servidor. Vazio devolve o padrão.
// Regra brasileira: com vírgula, a vírgula é o decimal e os pontos são milhar ("4.800,00" = 4800).
// Sem vírgula, um único ponto seguido de 1 ou 2 dígitos é decimal ("3000.00" do banco, "4.5");
// qualquer outro ponto é milhar ("4.800" = 4800, "1.250.000" = 1250000).
export function numeroMoeda<T = number>(texto: unknown, padrao: T | number = 0): number | T {
  const limpo = limparMoeda(texto);
  if (!limpo || !/\d/.test(limpo)) return padrao;
  let normalizado: string;
  if (limpo.includes(',')) {
    normalizado = limpo.replace(/\./g, '').replace(',', '.');
  } else if (/^\d*\.\d{0,2}$/.test(limpo)) {
    normalizado = limpo;
  } else {
    normalizado = limpo.replace(/\./g, '');
  }
  return Number(normalizado);
}

// Número no formato da tela: 4800 vira "4.800,00".
export function formatarMoeda(numero: number): string {
  return numero.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export default function CampoMoeda({
  nomeCampo,
  maximo = 99999999.99,
  value,
  onChange,
  erro,
  onKeyDown,
  onBlur,
  onFocus,
  ...propriedades
}: CampoMoedaProps) {
  const [editando, setEditando] = useState(false);
  const texto = limparMoeda(value);
  const numero = numeroMoeda(texto, null);
  const valido = numero !== null && Number.isFinite(numero);
  const mensagem = erro || erroNaoNegativo(numeroMoeda(texto, ''), nomeCampo, maximo);
  // Fora da edição sempre mostra no padrão brasileiro ("3000.00" do banco aparece "3.000,00")
  const exibido = !editando && valido ? formatarMoeda(numero) : texto;

  return (
    <Campo
      {...propriedades}
      type="text"
      inputMode="decimal"
      autoComplete="off"
      value={exibido}
      erro={mensagem}
      onKeyDown={(e) => {
        // o sinal de menos nunca entra
        if (e.key === '-') e.preventDefault();
        onKeyDown?.(e);
      }}
      onChange={(e) => onChange(limparMoeda(e.target.value))}
      onFocus={(e) => {
        // ao entrar, o texto passa a ser o formatado ("3000.00" do banco vira "3.000,00")
        setEditando(true);
        if (valido && texto !== formatarMoeda(numero)) onChange(formatarMoeda(numero));
        onFocus?.(e);
      }}
      onBlur={(e) => {
        // ao sair, mostra o valor já interpretado: "4.800" vira "4.800,00"
        setEditando(false);
        if (valido) onChange(formatarMoeda(numero));
        onBlur?.(e);
      }}
    />
  );
}
