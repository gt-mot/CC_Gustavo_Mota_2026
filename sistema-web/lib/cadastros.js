import {
  ErroValidacao, texto, idObrigatorio, usuario, email,
  somenteDigitos, cpfValido, cnpjValido, normalizarCnpj, site as validarSite,
} from '@/lib/validacoes';

const OBR = { obrigatorio: true };

export const marcasVeiculo = {
  tabela: 'marcas_veiculo',
  colunaId: 'id_marca_veiculo',
   duplicidade: {
    colunas: ['marca'],
    mensagem: 'Já existe uma marca de veículo com esse nome.',
  },
  sqlListagem: `
    SELECT id_marca_veiculo, marca, data_inclusao, data_alteracao, usuario
    FROM marcas_veiculo`,
  ordem: 'marca',
  camposFiltro: ['marca'],
  validar: (b) => ({
    marca: texto(b.marca, 'Marca', 20, OBR),
    usuario: usuario(b.usuario),
  }),
};

export const modelos = {
  tabela: 'modelos',
  colunaId: 'id_modelo',
   duplicidade: {
    colunas: ['modelo', 'id_marca_veiculo'],
    mensagem: 'Essa marca já possui um modelo com esse nome.',
  },
  sqlListagem: `
    SELECT mo.id_modelo, mo.modelo, mo.id_marca_veiculo, ma.marca,
           mo.data_inclusao, mo.data_alteracao, mo.usuario
    FROM modelos mo
    INNER JOIN marcas_veiculo ma ON ma.id_marca_veiculo = mo.id_marca_veiculo`,
  ordem: 'ma.marca, mo.modelo',
  camposFiltro: ['mo.modelo', 'ma.marca'],
  validar: (b) => ({
    modelo: texto(b.modelo, 'Modelo', 30, OBR),
    id_marca_veiculo: idObrigatorio(b.id_marca_veiculo, 'Marca'),
    usuario: usuario(b.usuario),
  }),
};

// Antiga: ABC1234 | Mercosul: ABC1D23
const REGEX_PLACA = /^[A-Z]{3}[0-9][A-Z0-9][0-9]{2}$/;

export const veiculos = {
  tabela: 'veiculos',
  colunaId: 'id_veiculo',
  sqlListagem: `
    SELECT v.id_veiculo, v.veiculo, v.placa, v.placa_mercosul, v.id_estado,
           e.uf, v.codigo_antt, v.id_modelo, mo.modelo, ma.marca,
           v.id_transportador, t.transportador,
           v.data_inclusao, v.data_alteracao, v.usuario
    FROM veiculos v
    INNER JOIN modelos mo ON mo.id_modelo = v.id_modelo
    INNER JOIN marcas_veiculo ma ON ma.id_marca_veiculo = mo.id_marca_veiculo
    INNER JOIN estados e ON e.id_estado = v.id_estado
    LEFT JOIN transportadores t ON t.id_transportador = v.id_transportador`,
  ordem: 'v.veiculo',
  camposFiltro: ['v.veiculo', 'v.placa', 'v.codigo_antt', 'mo.modelo', 'ma.marca', 'e.uf', 't.transportador'],
  validar: (b) => {
    const placa = String(b.placa ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (!REGEX_PLACA.test(placa)) {
      throw new ErroValidacao('Informe uma placa válida, como ABC1234 ou ABC1D23.');
    }

    return {
      veiculo: texto(b.veiculo, 'Veículo', 30, OBR),
      placa,
      placa_mercosul: /[A-Z]/.test(placa[4]) ? 'S' : 'N',
      id_estado: idObrigatorio(b.id_estado, 'UF da placa'),
      codigo_antt: texto(b.codigo_antt, 'Código ANTT', 20, OBR),
      id_modelo: idObrigatorio(b.id_modelo, 'Modelo'),
      // Vazio = frota própria
      id_transportador: b.id_transportador ? idObrigatorio(b.id_transportador, 'Transportadora') : null,
      usuario: usuario(b.usuario),
    };
  },
};

export const transportadores = {
  tabela: 'transportadores',
  colunaId: 'id_transportador',
  sqlListagem: `
    SELECT t.*, c.cidade, e.uf
    FROM transportadores t
    INNER JOIN cidades c ON c.id_cidade = t.id_cidade
    INNER JOIN estados e ON e.id_estado = c.id_estado`,
  ordem: 't.transportador',
  camposFiltro: ['t.transportador', 't.cpf', 't.cnpj', 't.telefone', 't.email', 'c.cidade'],
  validar: (b) => {
    const tipo = String(b.tipo ?? '').trim().toUpperCase();
    if (!['F', 'J'].includes(tipo)) {
      throw new ErroValidacao('Selecione o tipo: pessoa física ou jurídica.');
    }

    let cpf = null;
    let cnpj = null;
    let inscricaoEstadual = null;

    if (tipo === 'F') {
      cpf = somenteDigitos(b.cpf);
      if (!cpfValido(cpf)) throw new ErroValidacao('Informe um CPF válido.');
    } else {
      cnpj = normalizarCnpj(b.cnpj);
      if (!cnpjValido(cnpj)) throw new ErroValidacao('Informe um CNPJ válido.');
      inscricaoEstadual = texto(b.inscricao_estadual, 'Inscrição estadual', 30);
    }

    const cep = somenteDigitos(b.cep);
    if (cep.length !== 8) throw new ErroValidacao('Informe um CEP com 8 dígitos.');

    const telefone = somenteDigitos(b.telefone);
    if (telefone.length < 10 || telefone.length > 11) {
      throw new ErroValidacao('Informe o telefone com DDD (10 ou 11 dígitos).');
    }

    return {
      tipo,
      transportador: texto(b.transportador, tipo === 'F' ? 'Nome' : 'Razão social', 50, OBR),
      logradouro: texto(b.logradouro, 'Logradouro', 50, OBR),
      numero: texto(b.numero, 'Número', 6, OBR),
      complemento: texto(b.complemento, 'Complemento', 20),
      bairro: texto(b.bairro, 'Bairro', 30, OBR),
      id_cidade: idObrigatorio(b.id_cidade, 'Cidade'),
      cep,
      cpf,
      cnpj,
      telefone,
      email: email(b.email),
      site: validarSite(b.site),
      inscricao_estadual: inscricaoEstadual,
      usuario: usuario(b.usuario),
    };
  },
};