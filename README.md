# ABPA Bahia — Site Institucional (`abpa-bahia-web`)

Aplicação web em **Angular 22** (modo *zoneless*, sem `zone.js`) desenvolvida para a **Associação Brasileira Protetora dos Animais – Seção Bahia (ABPA Bahia)**.

## Comandos do projeto

```bash
npm install
npm start        # servidor de desenvolvimento em http://localhost:4200
npm run build    # build de produção (dist/)
npm test         # testes unitários com Vitest
```

Para executar os testes uma única vez (sem modo watch):

```bash
npx ng test --watch=false
```

## Estrutura e decisões técnicas

- **Configuração centralizada e verificável**: [`src/app/data/institution.config.ts`](src/app/data/institution.config.ts) concentra canais de contato, dados financeiros (PIX/banco), catálogo de animais para adoção e política de analytics.
- **Estados honestos por padrão**: enquanto não houver fonte e autorização confirmadas pela diretoria da ABPA Bahia, a interface não exibe perfis fictícios, filtros sem efeito, formulários que simulam envio, mapas ilustrativos nem dados bancários/contatos não verificados.
- **Sistema visual e acessibilidade**:
  - Paleta com papéis semânticos nomeados em [`src/styles.css`](src/styles.css) respeitando contraste WCAG AA.
  - Link de salto para o conteúdo principal (`skip-link`), foco visível de teclado (`:focus-visible`), suporte a `prefers-reduced-motion: reduce`, atributos ARIA e menu mobile com `inert`, fechamento via `Escape`, redimensionamento e mudança de rota.
  - Ilustração vetorial autoral (SVG inline) no lugar de imagens geradas por IA sem origem ou autorização verificável.
  - Tipografia nativa do sistema (sem carregamento de Google Fonts ou outros recursos de terceiros), preservando a privacidade de quem acessa.

## Avaliação de medição de cliques e conclusão (Analytics)

- **Status atual**: **desativado** (`INSTITUTION_CONFIG.analytics.enabled = false`).
- **Motivo**: o repositório não possui infraestrutura de analytics configurada nem mecanismo de aviso/consentimento adequado à LGPD.
- **Pré-requisitos para ativação futura**: definição pela diretoria da ferramenta desejada (preferencialmente focada em privacidade e sem cookies invasivos), publicação de política de privacidade e configuração de consentimento compatível com a legislação.

## Limitações atuais

- **Sem backend de formulários ou CMS**: não há servidor para recebimento de formulários de contato/adoção nem painel dinâmico de cadastro de animais.
- **Renderização puramente estática/SPA**: atualizações de canais oficiais e catálogo dependem de atualização em `src/app/data/institution.config.ts` (ou integração futura com fonte oficial autorizada).

## Dados institucionais pendentes de validação oficial

Antes de publicar canais, financeiro ou perfis de adoção, a diretoria da ABPA Bahia precisa confirmar e autorizar formalmente:

1. **Domínio e e-mail institucional**: o domínio antigo `abpabahia.org.br` atualmente exibe conteúdo de terceiros não relacionado à instituição e **não deve ser utilizado** para e-mail ou chave PIX até recuperação/validação comprovada.
2. **Chave PIX e dados bancários**: chave PIX ativa, tipo da chave, titularidade oficial, CNPJ e dados bancários (banco, agência, conta e IBAN, se aplicável).
3. **Canais de atendimento**: e-mail oficial ativo, telefone e/ou WhatsApp, horário de atendimento e links oficiais de redes sociais com titularidade confirmada.
4. **Endereço e política de visitação**: confirmar se o endereço exato do abrigo pode ser divulgado publicamente (ou se deve ser informado apenas após contato prévio) e quais são as regras/horários de visita e entrega de insumos.
5. **Catálogo de adoção e acervo fotográfico**: fotos reais autorizadas e fichas atualizadas dos animais disponíveis (nome, espécie, sexo, faixa etária, porte, temperamento e situação de saúde/castração).
6. **Dados históricos e transparência**: texto institucional validado (incluindo ano de fundação e números oficiais atuais), estatuto e relatórios de prestação de contas, se desejado.
