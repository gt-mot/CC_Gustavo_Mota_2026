// Consulta de CEP no ViaCEP, usada pelos cadastros que têm endereço.
// Devolve o endereço já em maiúsculas e o id da cidade, se ela estiver cadastrada.

const normalizar = (texto) =>
  String(texto || '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toUpperCase()
    .trim();

const cortar = (texto, max) => (texto ? texto.toUpperCase().slice(0, max) : '');

export const AVISO_CONSULTANDO = 'Consultando CEP...';

export async function buscarCep(cep, cidades = [], estados = [], limites = {}) {
  let dados;

  try {
    const resp = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
    if (!resp.ok) throw new Error();
    dados = await resp.json();
  } catch {
    return {
      encontrado: false,
      aviso: 'Não foi possível consultar o CEP. Preencha o endereço manualmente.',
    };
  }

  if (dados.erro) {
    return {
      encontrado: false,
      aviso: 'CEP não encontrado. Preencha o endereço manualmente.',
    };
  }

  const cidade = cidades.find(
    (c) => normalizar(c.cidade) === normalizar(dados.localidade) && c.uf === dados.uf
  );
  const estado = estados.find((e) => e.uf === dados.uf);

  const resultado = {
    encontrado: true,
    logradouro: cortar(dados.logradouro, limites.logradouro ?? 50),
    bairro: cortar(dados.bairro, limites.bairro ?? 50),
    idCidade: cidade ? String(cidade.id_cidade ?? cidade.id) : '',
    sugestaoCidade: null,
    aviso: 'Endereço preenchido pelo CEP. Confira e informe número e complemento.',
  };

  if (!cidade) {
    resultado.sugestaoCidade = {
      cidade: cortar(dados.localidade, 60),
      ddd: dados.ddd || '',
      id_estado: estado ? String(estado.id_estado ?? estado.id) : '',
    };
    resultado.aviso =
      `A cidade ${dados.localidade}/${dados.uf} não está cadastrada. ` +
      'Clique em "Consultar / cadastrar cidade" para cadastrá-la (os dados já vêm preenchidos).';
  }

  return resultado;
}
