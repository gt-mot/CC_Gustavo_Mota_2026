'use client';

import { useState } from 'react';
import Botao from '@/components/ui/Botao';
import Campo from '@/components/ui/Campo';
import CampoComConsulta from '@/components/ui/CampoComConsulta';
import PainelCadastro from '@/components/ui/PainelCadastro';
import { FormularioCadastro, ConsultaCadastro, Grade, Coluna } from '@/components/ui/FormularioCadastro';
import { useCadastro, useOpcoes, colunasAuditoria } from '@/lib/useCadastro';

const colunas = [
  { id: 'id', titulo: 'ID', renderizar: (r) => r.id_modelo },
  { id: 'modelo', titulo: 'Modelo', renderizar: (r) => r.modelo },
  { id: 'marca', titulo: 'Marca', renderizar: (r) => r.marca },
  ...colunasAuditoria,
];

const VAZIO = { modelo: '', id_marca_veiculo: '' };

export default function ModelosPage() {
  const cadastro = useCadastro('/api/modelos');
  const marcas = useOpcoes('marcas_veiculo');
  const [aberto, setAberto] = useState(false);
  const [idEdicao, setIdEdicao] = useState(null);
  const [form, setForm] = useState(VAZIO);
  const [erro, setErro] = useState('');

  function abrir(reg = null) {
    setIdEdicao(reg?.id_modelo ?? null);
    setForm(reg ? { modelo: reg.modelo, id_marca_veiculo: String(reg.id_marca_veiculo) } : VAZIO);
    setErro('');
    setAberto(true);
  }

  async function salvar(e) {
    e.preventDefault();
    try {
      await cadastro.salvar(idEdicao, { ...form, usuario: 'ADMIN' });
      setAberto(false);
    } catch (error) {
      setErro(error.message);
    }
  }

  async function excluir(reg) {
    if (!window.confirm(`Confirma excluir o modelo "${reg.modelo}"?`)) return;
    try {
      await cadastro.excluir(reg.id_modelo);
    } catch (error) {
      alert(error.message);
    }
  }

  const acoesCabecalho = (
    <>
      <Botao variante={!aberto ? 'primario' : 'secundario'} onClick={() => setAberto(false)}>
        Consulta
      </Botao>
      <Botao onClick={() => abrir()}>Cadastrar modelo</Botao>
    </>
  );

  return (
    <PainelCadastro titulo="Modelos de veículo" acoes={acoesCabecalho}>
      {aberto ? (
        <FormularioCadastro
          titulo={idEdicao ? 'Editar modelo' : 'Novo modelo'}
          erro={erro} onSubmit={salvar} onCancelar={() => setAberto(false)}
        >
          <Grade>
            <Coluna largura="2 1 240px">
              <Campo rotulo="Modelo *" id="modelo" maxLength={30} required maiusculas
                value={form.modelo}
                onChange={(e) => setForm({ ...form, modelo: e.target.value.toUpperCase() })} />
            </Coluna>
            <Coluna largura="1 1 240px">
              <CampoComConsulta
                rotulo="Marca *" id="marca" required
                value={form.id_marca_veiculo}
                onChange={(v) => setForm((f) => ({ ...f, id_marca_veiculo: v }))}
                opcoes={marcas.lista}
                obterRotulo={(m) => m.marca}
                nome="marca" titulo="Marca de veículo"
                endpoint="/api/marcas_veiculo"
                campos={[{ nome: 'marca', rotulo: 'Marca *', max: 20 }]}
                recarregar={marcas.recarregar}
              />
            </Coluna>
          </Grade>
        </FormularioCadastro>
      ) : (
        <ConsultaCadastro
          cadastro={cadastro} titulo="Modelos cadastrados" colunas={colunas}
          chave="id_modelo" placeholder="Pesquisar modelo ou marca..."
          onEditar={abrir} onExcluir={excluir}
        />
      )}
    </PainelCadastro>
  );
}