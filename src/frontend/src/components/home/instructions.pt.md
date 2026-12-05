# Primeiros passos

O BoardRipper mostra uma placa (boardview) e seu PDF esquemático lado a lado.
Clique em uma seção para abri-la. Pressione **?** para ver os atalhos de teclado.

<!-- docker-only -->
## Execute no Docker (recomendado)

O BoardRipper foi feito para rodar em um container Docker em um NAS ou estação
de trabalho. Ele varre as pastas de placas montadas e monta uma biblioteca com
cada placa e PDF encontrado. Nada precisa ser importado manualmente.

- **`/library`** — monte suas pastas de placas aqui; somente leitura funciona
  bem. Cada subpasta vira um grupo na Biblioteca. Você pode montar várias
  pastas, por exemplo `/path/MacBooks:/library/MacBooks:ro`.
- **`/data`** — gravável. Os arquivos soltos no app são armazenados aqui e
  sobrevivem a um reinício.
- Abra a porta do host em um navegador. A primeira visita pede para indexar a
  biblioteca; depois disso, marque **Reindexar a cada início** ali ou em
  Configurações ▸ Biblioteca, ou clique em **Buscar agora** quando tiver
  adicionado arquivos.
- A Biblioteca também pode espelhar um compartilhamento remoto WebDAV ou
  CopyParty em um cronograma (Configurações ▸ Biblioteca), e o container se
  atualiza sozinho a partir de uma versão assinada.

Você também pode rodar a partir do código-fonte, mas a biblioteca escaneada é
o motivo para usar o container.

<!-- /docker-only -->

## Abrir um arquivo

- Solte um arquivo de placa em qualquer lugar desta janela. Suportados:
  `.bvr` / `.bv`, `.brd` (OpenBoardView, Cadence Allegro ou EAGLE), `.bdv` /
  `.asc`, `.fz`, `.cae`, `.cad` (GenCAD ou Mentor Neutral), `.pcb` (XZZ),
  `.tvw`, `.pcbdoc` (Altium) e `.kicad_pcb`.
- Solte também um PDF esquemático. Ele abre em um painel lateral e se vincula
  à placa.
- Sem arrastar e soltar (tablet, celular)? Use o botão **Enviar** na barra de
  ferramentas. Selecione a placa e seu PDF juntos e ambos abrem.
- **⌘O** / **⌘P** abrem o mesmo seletor.
<!-- docker-only -->
- No Docker, abra a aba **Biblioteca** e clique em qualquer placa.
<!-- /docker-only -->

<!-- docker-only -->
## A Biblioteca

A aba **Biblioteca** na barra lateral é onde a configuração Docker compensa.

- Dois índices, nesta ordem. O **índice de arquivos** percorre as pastas
  montadas e monta a lista de placas e PDFs — cerca de 200 arquivos por
  segundo, e tudo abaixo depende dele. O **índice de texto de PDF** então
  extrai o texto de cada esquemático para busca de texto completo; é lento,
  roda em segundo plano, começa sozinho quando o índice de arquivos termina,
  e é seguro deixar rodando.
- **Vínculo** pareia cada placa com seu esquemático por nome, número da
  placa, similaridade ou "o único PDF na pasta". As regras são editáveis em
  Configurações ▸ Biblioteca, com uma prévia antes de qualquer coisa ser
  gravada.
- **Nº da placa** agrupa tudo por número da placa e modelo. Cópias idênticas
  byte a byte em pastas diferentes aparecem uma só vez.
- **PDF** pesquisa o texto completo de cada esquemático indexado. Digite um
  componente ou um valor e vá direto à página. Marque PDFs como **doadores**
  para manter um conjunto de referência.
- **Pastas** navega pelo banco de dados indexado ou pelo sistema de arquivos
  ao vivo.

<!-- /docker-only -->

## Vincular placa e PDF

- Clique no botão **∞** em uma aba de placa ou de PDF para vinculá-los. Uma
  vez vinculados, clicar em um componente na placa leva o esquemático até
  ele. **⇶ Seguir PDF** na placa ativa e desativa isso.
- Dois PDFs podem ser vinculados da mesma forma para pular entre folhas pelo
  designador.

## Dentro de uma aba de placa

Os pequenos botões de sobreposição agem sobre a placa ativa:

- **☰** abre o painel da aba: **Info**, **Camadas**, **Busca**, **Revisões**
  e **Lista de trabalho**. Placas de camada única começam em Info, placas
  multicamada em Camadas.
- **⇶** seguir PDF, trocar deslocar/zoom, ajustar zoom, info ao passar o
  mouse, **◐** escurecer seleção, linhas de rede, fantasmas do lado oculto.
- Clique com o botão direito em um componente: ocultar, enviar para trás,
  copiar, buscar no PDF, adicionar à lista de trabalho. As leituras de diodo
  e tensão do **OpenBoardData** aparecem aqui quando disponíveis.
- **Shift-clique** em um componente para adicioná-lo à **Lista de
  trabalho**. A lista de trabalho guarda marcações e anotações de um reparo
  e pode ser exportada.

## Navegação

- **Arrastar** e **rolar** deslocam e dão zoom. Mude os vínculos em
  *Configurações rápidas* abaixo, ou clique em **Configurar por gesto** e
  mostre o gesto que você quer.
- **Pinça** sempre dá zoom. **Rolagem com dois dedos** faz o mesmo que a
  roda do mouse.
- **Espaço** inverte topo e fundo. Clique em um pino ou componente para
  destacar sua rede.
- Em um **PDF**, os botões à direita das setas de página giram a página,
  espelham e alternam entre rolagem de página única e contínua. Com o PDF em
  foco, **Q / E** giram e **⌘↑** espelha.

### Teclas estilo jogo

- **W / A / S / D** deslocam, **Q / E** giram 90°, **Shift+W / Shift+S**
  zoom, **`~`** (a tecla à esquerda do `1`) alterna a barra lateral da
  Biblioteca.
- **?** abre a lista completa de atalhos.

**AZERTY:** os atalhos seguem a posição da tecla, não a letra. Desloque com
Z/Q/S/D, gire com A/E.

## Dicas

- Abra várias placas. Cada uma ganha sua própria aba. Arraste as abas para
  dividir a visualização.
- As placas são comparadas com o banco de dados de referência embutido
  (marca, família, modelo) e armazenadas em cache no IndexedDB, então abri-las
  de novo é instantâneo.
- Marcas d'água de lojas em PDFs esquemáticos podem ser filtradas
  (Configurações ▸ PDF).

## Feedback

Encontrou um problema de interpretação ou uma falha de renderização? Abra
uma issue no [GitHub](https://github.com/alexeyinwerp/boardripper/issues).
Arquivos de exemplo ajudam muito.
