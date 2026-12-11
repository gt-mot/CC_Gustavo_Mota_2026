// Proxy (no Next 16 é o antigo "middleware"): roda antes de toda tela e toda API.
//
//   - sem sessão válida       -> tela vai para /login; API responde 401
//   - precisa trocar a senha  -> só deixa usar /trocar-senha (e sair)
//   - /usuarios               -> só perfil ADMIN
//   - sessão válida           -> repassa login, id e perfil para as APIs nos cabeçalhos x-usuario-*
import { NextResponse } from 'next/server';
import {
  COOKIE_SESSAO, lerToken, CABECALHO_LOGIN, CABECALHO_ID, CABECALHO_PERFIL,
} from '@/lib/sessao';

const PUBLICAS = ['/login', '/api/auth/login'];
const LIBERADAS_TROCA = ['/trocar-senha', '/api/auth/senha', '/api/auth/logout'];
const SO_ADMIN = ['/usuarios', '/api/usuarios'];

const comeca = (caminho, lista) => lista.some((r) => caminho === r || caminho.startsWith(`${r}/`));

function negar(request, status, mensagem, destino) {
  if (request.nextUrl.pathname.startsWith('/api/')) {
    return NextResponse.json({ message: mensagem }, { status });
  }
  return NextResponse.redirect(new URL(destino, request.url));
}

export function proxy(request) {
  const caminho = request.nextUrl.pathname;
  const sessao = lerToken(request.cookies.get(COOKIE_SESSAO)?.value);

  if (comeca(caminho, PUBLICAS)) {
    // quem já entrou não precisa ver a tela de login de novo
    if (sessao && caminho === '/login') return NextResponse.redirect(new URL('/', request.url));
    return NextResponse.next();
  }

  if (!sessao) {
    const login = new URL('/login', request.url);
    if (caminho !== '/') login.searchParams.set('volta', caminho);
    const resposta = negar(request, 401, 'Sessão expirada. Entre novamente.', login.toString());
    resposta.cookies.delete(COOKIE_SESSAO);
    return resposta;
  }

  if (sessao.trocar && !comeca(caminho, LIBERADAS_TROCA)) {
    return negar(request, 403, 'Troque a senha antes de continuar.', '/trocar-senha');
  }

  if (comeca(caminho, SO_ADMIN) && sessao.perfil !== 'ADMIN') {
    return negar(request, 403, 'Apenas administradores podem acessar os usuários.', '/');
  }

  // Cabeçalhos com os dados do usuário: os que vieram do navegador são descartados
  const cabecalhos = new Headers(request.headers);
  cabecalhos.set(CABECALHO_LOGIN, sessao.login);
  cabecalhos.set(CABECALHO_ID, String(sessao.id));
  cabecalhos.set(CABECALHO_PERFIL, sessao.perfil);

  return NextResponse.next({ request: { headers: cabecalhos } });
}

export const config = {
  // tudo, menos os arquivos do próprio Next e o ícone
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
