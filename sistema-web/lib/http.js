export async function requisitar(url, opcoes = {}) {
  const resp = await fetch(url, {
    ...opcoes,
    headers: {
      Accept: 'application/json',
      ...(opcoes.body ? { 'Content-Type': 'application/json' } : {}),
      ...opcoes.headers,
    },
  });

  const tipo = resp.headers.get('content-type') || '';
  const dados = tipo.includes('application/json') ? await resp.json() : null;

  if (!resp.ok || dados === null) {
    throw new Error(
      dados?.message ||
      `Resposta inesperada do servidor (HTTP ${resp.status}). Confira a rota ${url}.`
    );
  }
  return dados;
}