'use client';

import { useState } from 'react';
import Botao from '@/components/ui/Botao';

export default function TesteUiPage() {
  const [cliques, setCliques] = useState(0);
  const [carregando, setCarregando] = useState(false);

  return (
    <div className="card">
      <h2 className="card-title">
        Teste dos componentes
      </h2>

      <p style={{ marginTop: 12, marginBottom: 16 }}>
        Cliques no botão principal: {cliques}
      </p>

      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <Botao onClick={() => setCliques((valor) => valor + 1)}>
          Principal
        </Botao>

        <Botao
          variante="secundario"
          onClick={() => setCliques(0)}
        >
          Zerar contador
        </Botao>

        <Botao variante="sucesso">
          Sucesso
        </Botao>

        <Botao variante="perigo">
          Perigo
        </Botao>

        <Botao tamanho="pequeno">
          Pequeno
        </Botao>

        <Botao disabled>
          Desabilitado
        </Botao>

        <Botao
          carregando={carregando}
          textoCarregando="Processando..."
        >
          Botão de carregamento
        </Botao>

        <Botao
          variante="secundario"
          onClick={() => setCarregando((valor) => !valor)}
        >
          Alternar carregamento
        </Botao>
      </div>
    </div>
  );
}