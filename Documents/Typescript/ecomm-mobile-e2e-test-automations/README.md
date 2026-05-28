# MobileWDIO — Testes Automatizados Mobile (Aramis)

Suite de testes end-to-end para o aplicativo Android **Aramis e-commerce** (`com.aramis.ecomm`), usando **WebdriverIO 9 + Appium + UiAutomator2**.

---

## Pré-requisitos

| Ferramenta | Versão recomendada |
|---|---|
| Node.js | 18+ |
| Java (JDK) | 11+ |
| Android SDK / ADB | qualquer versão atual |
| Appium | 2.x (`npm i -g appium`) |
| Driver UiAutomator2 | `appium driver install uiautomator2` |
| Emulador Android | AVD chamado `pixel_7` (Android Studio) |

---

## Instalação

```bash
npm install
```

---

## Configuração

Crie um arquivo `.env` na raiz do projeto com as credenciais de teste:

```env
CLIENT_USER=seu-email@exemplo.com
CLIENT_PASSWORD=sua-senha
```

---

## Executando os testes

**Certifique-se de que o emulador `pixel_7` está em execução antes de rodar os testes.**  
O Appium é iniciado automaticamente pelo WDIO como serviço na porta `4723`.

```bash
# Rodar toda a suite
npm run wdio

# Rodar um spec específico
npx wdio run ./wdio.conf.ts --spec ./test/specs/test.spec.ts
```

---

## Relatórios

### Allure (HTML interativo)
```bash
npm run report:allure
```
Gera o relatório em `./allure-report/` e abre no navegador.

### CTRF JSON
```bash
npm run report:ctrf
```
Exibe o arquivo `./ctrf/ctrf-report.json` com o resumo da execução.

### Vídeos
Gravações MP4 de cada teste são salvas automaticamente em `./wdio-videos/` e anexadas ao relatório Allure.

---

## Estrutura do projeto

```
test/
  pageobjects/
    BasePage.ts       # Classe base com waitForElement e utilitários de scroll
    HomePage.ts       # Fluxo de inicialização do app e navegação principal
    LoginPage.ts      # Formulário de login
    CategoriasPage.ts # Navegação por categorias e produtos
    PerfilPage.ts     # Tela de perfil, favoritos e logout
    FavoritosPage.ts  # Tela de favoritos
  specs/
    test.spec.ts      # Suite principal de testes
wdio.conf.ts          # Configuração do WebdriverIO
```

### Page Object Model

Todos os page objects estendem `BasePage`, que fornece:

- `waitForElement(element, timeout?)` — aguarda o elemento ficar visível (padrão 20 s)
- `elementVisible(element)` — assertion: verifica que o elemento está exibido (`expect(...).toBeDisplayed()`)
- `fechaBanner()` — fecha o banner/popup promocional caso esteja visível; chamado via instância de qualquer page object que herde `BasePage`
- `scrollFinger()` — executa um gesto de swipe para cima
- `scrollUntilVisible(element, maxScrolls?)` — rola a tela até o elemento aparecer (máx. 14 scrolls)
- `forceScrollBeforeSearching(n)` — realiza `n` scrolls obrigatórios antes de buscar o elemento
- `timewhait` — constante de pausa de 3000 ms usada entre ações
- Helpers de inicialização do app: `iniciaApp`, `ativaGps`, `permiteNotificacao`, `negaNotificacao`, `continua`, `termo1`, `termos2` — usados internamente por `HomePage.ativarApp()` para tratar as telas de permissão e termos no primeiro acesso
- `debugContextAndSource()` — **utilitário de debug**: imprime no console o contexto atual do WebView, todos os contextos disponíveis e os primeiros 3000 caracteres do page source. Utilize este método diretamente no teste que está falhando para diagnosticar problemas de seletor ou de contexto:

  ```typescript
  await page.debugContextAndSource();
  ```

  > Remova a chamada após concluir o debug — não deixe este método no código commitado.

---

## Comportamento pós-teste

Após cada teste o hook `afterTest` em `wdio.conf.ts`:
1. Anexa o vídeo MP4 mais recente ao relatório Allure
2. Limpa os dados do app via `adb shell pm clear com.aramis.ecomm`

Isso garante isolamento entre execuções sem reinstalar o aplicativo (`noReset: true`).

---

## App alvo

| Propriedade | Valor |
|---|---|
| Package | `com.aramis.ecomm` |
| Activity | `com.aramis.ecomm.MainActivity` |
| Plataforma | Android |
| Automation | UiAutomator2 |
| Emulador | `pixel_7` |
