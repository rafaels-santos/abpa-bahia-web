# ABPA Bahia — Site Institucional (`abpa-bahia-web`)

Aplicação web informativa da **Associação Brasileira Protetora dos Animais – Seção Bahia (ABPA Bahia)**, organizada para oferecer navegação clara, acessível e transparente sobre proteção animal, adoção responsável e formas de apoio em Salvador – BA.

> **[Abrir aplicação na Vercel](https://abpa-bahia-web.vercel.app/)**  
> *(Endereço público da aplicação na Vercel; não corresponde a ambiente de preview deste PR.)*

---

## Descrição do projeto

### Propósito e público

O site busca acolher visitantes interessados em **adotar um cão ou gato**, **apoiar a causa animal** ou **encontrar canais de contato**, evitando jornadas simuladas, números sem fonte ou dados institucionais sem confirmação formal.

### Páginas e jornadas disponíveis

| Rota | Página | Conteúdo e estado atual |
| :--- | :--- | :--- |
| `/` | **Início** ([`home.component.ts`](src/app/pages/home/home.component.ts)) | Apresentação institucional com ilustração vetorial autoral (SVG inline), atalhos diretos para Adoção, Doações, Contato e Sobre, além de aviso transparente sobre dados pendentes de validação. |
| `/sobre` | **Sobre** ([`about.component.ts`](src/app/pages/about/about.component.ts)) | Identificação da ABPA Bahia, referências gerais de proteção animal (sem afirmar capacidade operacional ou serviços específicos sem fonte) e lista do que aguarda confirmação formal. |
| `/adocao` | **Adoção** ([`adoption.component.ts`](src/app/pages/adoption/adoption.component.ts)) | Orientações gerais de guarda responsável, **checklist local interativo de preparo** (salvo apenas em memória no navegador, sem envio a servidor) e estado honesto do catálogo enquanto não houver perfis reais autorizados. Quando houver animais verificados na configuração, habilita filtros por espécie (`Todos`, `Cão`, `Gato`). |
| `/doacoes` | **Doações** ([`donate.component.ts`](src/app/pages/donate/donate.component.ts)) | Exibe o link oficial da campanha contínua no **Apoia.se**, o texto literal da chave PIX atribuída à divulgação da ABPA Bahia no Instagram oficial com permalink da publicação de origem (sem botão de cópia, QR ou instruções de pagamento), e estado honesto para dados bancários tradicionais. |
| `/contato` | **Contato** ([`contact.component.ts`](src/app/pages/contact/contact.component.ts)) | Status atual dos canais oficiais (omitidos enquanto não confirmados) e **guia interativo por assunto** (`Adoção`, `Doações e insumos`, `Voluntariado`, `Outros assuntos`) com sugestões gerais do que preparar antes de um contato. Não possui formulário com envio simulado nem mapa ilustrativo. |

### Orientações gerais vs. funcionalidades disponíveis

- **O que funciona de forma interativa hoje**: navegação entre rotas, menu responsivo acessível, checklist local de preparo para adoção (`/adocao`) e seletor de orientações por assunto (`/contato`).
- **O que é apenas orientação geral**: os guias de guarda responsável, as sugestões de preparo para contato e as referências de apoio material/voluntariado não representam procedimentos internos, documentos ou regras oficiais da ABPA Bahia.
- **O que depende de ativação institucional**: exibição de animais disponíveis para adoção, dados bancários tradicionais, titularidade/tipo de PIX, imagens autorizadas na galeria e canais de atendimento por telefone/e-mail/WhatsApp (o endereço do abrigo nunca é publicado neste site).

---

## Documentação técnica

### Stack e versões

Conforme [`package.json`](package.json):

- **Framework**: Angular `^22.3.0` (`@angular/core`, `@angular/common`, `@angular/compiler`, `@angular/forms`, `@angular/platform-browser`, `@angular/router`) em modo **zoneless** (sem `zone.js`)
- **Build e CLI**: `@angular/build` e `@angular/cli` `^22.3.0`, `@angular/compiler-cli` `^22.3.0`
- **Linguagem e utilitários**: TypeScript `~6.0.3`, RxJS `~7.8.2`, `tslib` `^2.9.1`
- **Testes e formatação**: Vitest `^4.1.12`, `jsdom` `^28.1.0`, Prettier `^3.10.1`
- **Gerenciador declarado**: `npm@11.13.0` (`packageManager`)

### Pré-requisitos e instalação

Ambiente comprovado na execução dos comandos do projeto: **Node.js `v24.22.3`** e **npm `11.19.1`** (compatível com o `packageManager` declarado).

Para instalar as dependências respeitando o [`package-lock.json`](package-lock.json):

```bash
npm ci
```

*(Alternativamente, `npm install` também pode ser usado em desenvolvimento local.)*

### Execução local, testes e build

```bash
# Servidor de desenvolvimento (disponível em http://localhost:4200/)
npm start

# Testes unitários em execução única (Vitest)
npx ng test --watch=false

# Build de produção (saída em dist/abpa-bahia-web/)
npm run build
```

Conforme [`angular.json`](angular.json), o target `build` usa o builder `@angular/build:application` com entrada em [`src/main.ts`](src/main.ts), estilos globais em [`src/styles.css`](src/styles.css) e gera os artefatos finais em `dist/abpa-bahia-web/`.

### Estrutura principal do repositório

```text
src/
├── index.html                                      # Documento HTML base (pt-BR, sem fontes externas)
├── main.ts                                         # Bootstrap da aplicação Angular
├── styles.css                                      # Tokens visuais, contraste WCAG AA e utilitários globais
└── app/
    ├── app.ts                                      # Shell principal (skip-link, navbar, main, footer)
    ├── app.config.ts                               # Configuração de rotas e scrollRestoration
    ├── app.routes.ts                               # Rotas e títulos por página
    ├── data/
    │   └── institution.config.ts                   # Fonte centralizada de dados verificados
    ├── components/
    │   ├── navbar/navbar.component.ts              # Barra superior e menu mobile acessível
    │   ├── footer/footer.component.ts              # Rodapé com status dos canais e privacidade
    │   ├── page-header/page-header.component.ts    # Cabeçalho padrão das páginas internas
    │   └── status-notice/status-notice.component.ts# Bloco de aviso de estado honesto
    └── pages/
        ├── home/home.component.ts                  # Página inicial (/)
        ├── about/about.component.ts                # Sobre (/sobre)
        ├── adoption/adoption.component.ts          # Adoção (/adocao)
        ├── donate/donate.component.ts              # Doações (/doacoes)
        └── contact/contact.component.ts            # Contato (/contato)
```

### Como localizar e atualizar a configuração institucional

Todos os dados institucionais exibidos condicionalmente ficam centralizados em [`src/app/data/institution.config.ts`](src/app/data/institution.config.ts), no objeto `INSTITUTION_CONFIG` (injetado via `INSTITUTION_CONFIG_TOKEN`):

- `channels`: e-mail, telefone (`phoneDisplay` / `phoneHref`), WhatsApp e `socialLinks` (sem campo de endereço do abrigo).
- `facts`, `actions`, `events`, `adoptionAnimals` e `galleryMedia`: listas tipadas com metadados de fonte, data, validação e consentimento.
- `donation`: `pixKey`, `pixSourceUrl` (permalink oficial exigido para exibição do texto literal), `recurringSupportUrl`, `recurringSupportLabel`, `pixKeyType`, `accountHolder`, `cnpj`, `bankName`, `branch`, `accountNumber` e `internationalCode`.
- `adoptionAnimals`: lista de animais com `sourceVerified: true`, foto autorizada e dados confirmados.
- `analytics`: política de medição (`enabled: false` por padrão).

Enquanto esses campos permanecerem `null` ou vazios (`[]`), as páginas exibem automaticamente os estados honestos correspondentes.

---

## Acessibilidade, privacidade e medição

- **Acessibilidade**: paleta com contraste WCAG AA em [`src/styles.css`](src/styles.css), link de salto (`skip-link`) para `#conteudo-principal`, foco visível (`:focus-visible`), suporte a `prefers-reduced-motion: reduce`, atributos ARIA e menu mobile com `inert`, fechamento via `Escape`, redimensionamento e troca de rota.
- **Privacidade**: ilustração SVG inline autoral e tipografia nativa do sistema, sem carregamento de Google Fonts, imagens de terceiros ou rastreadores externos.
- **Medição de cliques e conclusão (Analytics)**: **desativada** (`INSTITUTION_CONFIG.analytics.enabled = false`). O repositório não possui infraestrutura de analytics configurada nem fluxo de consentimento adequado à LGPD; qualquer ativação futura exige definição da ferramenta pela diretoria, política de privacidade e mecanismo de consentimento compatível.

---

## Limitações atuais

- **Sem backend ou CMS**: não há servidor para recebimento de formulários de contato/adoção nem painel administrativo dinâmico.
- **SPA estática**: atualizações de canais oficiais e catálogo dependem de alteração em [`src/app/data/institution.config.ts`](src/app/data/institution.config.ts) (ou integração futura com fonte oficial autorizada).

---

## Pendências institucionais da ABPA Bahia

Antes de publicar canais, dados financeiros ou perfis de adoção, a diretoria da ABPA Bahia precisa confirmar e autorizar formalmente:

1. **Domínio e e-mail institucional**: o domínio antigo `abpabahia.org.br` atualmente exibe conteúdo de terceiros não relacionado à instituição e **não deve ser utilizado** como e-mail institucional até recuperação/validação comprovada. Exceção autorizada pelo usuário no PR #3: exibição em `/doacoes` somente do texto literal da chave PIX divulgada pela ABPA Bahia no Instagram oficial, acompanhada do permalink da publicação como fonte (sem inferir tipo, titularidade ou instruções de pagamento).
2. **Dados bancários tradicionais e titularidade**: tipo da chave, titularidade oficial, CNPJ e dados bancários (banco, agência, conta e IBAN, se aplicável).
3. **Canais de atendimento**: e-mail oficial ativo, telefone e/ou WhatsApp, horário de atendimento e links oficiais de redes sociais com titularidade confirmada.
4. **Agenda e locais públicos de eventos**: confirmar apenas datas, horários e locais públicos distintos do abrigo para publicação (o endereço privado do abrigo nunca deve ser divulgado).
5. **Catálogo de adoção e acervo fotográfico**: fotos reais autorizadas e fichas atualizadas dos animais disponíveis (nome, espécie, sexo, faixa etária, porte, temperamento e situação de saúde/castração).
6. **Dados históricos e transparência**: texto institucional validado (incluindo ano de fundação e números oficiais atuais), estatuto e relatórios de prestação de contas, se aplicável.
