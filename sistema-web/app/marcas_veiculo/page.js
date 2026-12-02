'use client';

import { useState } from 'react';
import Botao from '@/components/ui/Botao';
import Campo from '@/components/ui/Campo';
import PainelCadastro from '@/components/ui/PainelCadastro';
import { FormularioCadastro, ConsultaCadastro } from '@/components/ui/FormularioCadastro';
import { useCadastro, colunasAuditoria } from '@/lib/useCadastro';

const colunas = [
  { id: 'id', titulo: 'ID', renderizar: (r) => r.id_marca_veiculo },
  { id: 'marca', titulo: 'Marca', renderizar: (r) => r.marca },
  ...colunasAuditoria,
];

export default function MarcasVeiculoPage() {
  const cadastro = useCadastro('/api/marcas_veiculo');
  const [aberto, setAberto] = useState(false);
  const [idEdicao, setIdEdicao] = useState(null);
  const [marca, setMarca] = useState('');
  const [erro, setErro] = useState('');

  function abrir(reg = null) {
    setIdEdicao(reg?.id_marca_veiculo ?? null);
    setMarca(reg?.marca ?? '');
    setErro('');
    setAberto(true);
  }

  async function salvar(e) {
    e.preventDefault();
    try {
      await cadastro.salvar(idEdicao, { marca, usuario: 'ADMIN' });
      setAberto(false);
    } catch (error) {
      setErro(error.message);
    }
  }

  async function excluir(reg) {
    if (!window.confirm(`Excluir a marca ${reg.marca}?`)) return;
    try {
      await cadastro.excluir(reg.id_marca_veiculo);
    } catch (error) {
      alert(error.message);
    }
  }

  return (
    <PainelCadastro
      titulo="Marcas de veículo"
      acoes={<Botao onClick={() => abrir()}>Cadastrar marca</Botao>}
    >
      {aberto ? (
        <FormularioCadastro
          titulo={idEdicao ? 'Editar marca' : 'Nova marca'}
          erro={erro}
          onSubmit={salvar}
          onCancelar={() => setAberto(false)}
        >
          <Campo
            rotulo="Marca *"
            id="marca"
            maxLength={20}
            maxCh={20}
            required
            maiusculas
            value={marca}
            onChange={(e) => setMarca(e.target.value.toUpperCase())}
          />
        </FormularioCadastro>
      ) : (
        <ConsultaCadastro
          cadastro={cadastro}
          titulo="Marcas cadastradas"
          colunas={colunas}
          chave="id_marca_veiculo"
          placeholder="Pesquisar marca..."
          onEditar={abrir}
          onExcluir={excluir}
        />
      )}
    </PainelCadastro>
  );
}