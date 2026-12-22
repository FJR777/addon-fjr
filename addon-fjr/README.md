# Addon FJR para o Lyra

Busca e toca música pelo YouTube Music. Não exige login nem a verificação do BitChord
(`bitchordAuth: false` no manifesto), então qualquer cópia do Lyra pode usar.

## Rodar

    npm install
    npm start

Isso sobe o addon em `http://localhost:8787`. No computador que roda o Lyra:

1. Abra **Configurações → Addons**.
2. Adicione o endereço `http://localhost:8787` (ou o endereço do servidor, se hospedar em outro lugar).

## Hospedar para sempre ligado

Para usar em qualquer lugar, não só no seu PC, suba esta pasta num serviço que
mantenha um processo Node rodando (ex.: uma VPS, Railway, Render) e aponte o
addon no Lyra para esse endereço público em vez de `localhost`.

## Limites

- Toca o que o YouTube Music já oferece: não traz catálogos pagos como Qobuz ou
  Tidal, porque isso exigiria assinaturas próprias desses serviços.
- Não foi testado com acesso real ao YouTube (o ambiente onde foi escrito não
  tem internet liberada para isso). Teste rodando localmente antes de confiar nele.
- `youtubei.js` não é oficial da Google; mudanças no YouTube podem quebrá-lo,
  como acontece com qualquer addon do tipo.
