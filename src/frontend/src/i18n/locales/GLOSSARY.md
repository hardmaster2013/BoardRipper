# Glossary

One row per term. The fill script pastes this table into every translation
request; a vetter changes a term here first, then re-fills. Keep rows short.

**German column (2026-11-30):** the words German repair technicians and the German
EDA translations share — "Boardview" stays an English word in German (08byte, rewa,
every forum), a test point is a *Messpunkt*, resistance is measured *gegen Masse*, a via
is a *Durchkontaktierung* (KiCad) with "Via" understood, a refdes is the
*Bauteilbezeichnung*. Sources: 08byte.com/de, mikrocontroller.net repair threads,
electronicwerkstatt forum, KiCad de.

**Russian column (2026-11-30):** the repair forums (vlab.su, remnout, mastervintik) and
KiCad ru. A boardview is *бордвью* (often written BoardView), a pin is *вывод* (slang
*ножка*), a via *переходное отверстие* (slang *переход*), a pad *контактная площадка*
(slang *пятак*), a refdes *позиционное обозначение* (slang *позиционник*), diode readings
are *диодная прозвонка* and a reading is *значение прозвонки*, resistance is *на землю*.
Net: *цепь* in the interface (KiCad, Altium ru, precise), while technicians also say
*сигнал* for a named line — both are understood.

**Chinese column (2026-11-29):** taken from what Chinese repair technicians
actually use — the XZZ / 鑫智造 client manual (`PC 客户端说明书`, the most used
boardview tool in phone and laptop repair), 迅维 (chinafix) tutorials and the
BoardViewer (万能点位图) guides — not from EDA textbooks. The yueqihe fork's
dictionary was the first seed; where it disagreed with the trade (板图 for a
boardview, 网络 for a net) the trade word wins. Simplified Chinese; no
Traditional variants.

**Portuguese column (2026-12-03):** Brazilian repair-shop usage (assistências
técnicas) rather than European Portuguese or EDA-textbook terms. "Boardview"
and "pad" stay English, as they do in German and on Brazilian repair forums;
"via" and "silkscreen" are also commonly left untranslated by technicians but
are given a Portuguese gloss here since KiCad pt-BR already does.

| English | de | zh-CN | ru | pt | Note |
|---|---|---|---|---|---|
| boardview (file / drawing) | Boardview | 点位图 | бордвью | boardview | THE trade word (XZZ, BoardViewer, chinafix). Never 板图 / 板视图 |
| board (the PCB) | Platine | 电路板 | плата | placa | 主板 when a mainboard is meant; never 面板 / 白板 / 棋盘 / 委员会 |
| board (file) | Board | 点位图文件 | файл платы | placa (arquivo) | "open a board" = 打开点位图 |
| schematic (PDF) | Schaltplan | 原理图 | схема | esquemático | also 电路图 in speech; 图纸 = any drawing |
| component / part | Bauteil | 元件 | компонент | componente | 元器件 is the formal variant |
| reference designator (refdes) | Bauteilbezeichnung | 位号 | позиционное обозначение | referência | U1, C203 — never translated themselves |
| pin | Pin | 引脚 | вывод | pino | zh: 脚位 = the pad position, never 针; ru slang ножка |
| pad | Lötpad | 焊盘 | контактная площадка | pad | ru slang пятак |
| net | Netz | 信号 | цепь | rede | zh: technicians say 信号, 网络 is the EDA word; ru: сигнал also said for a named line |
| highlight (a net) | hervorheben | 高亮 | подсветить | destacar | 高亮显示 |
| trace | Leiterbahn | 走线 | дорожка | trilha | copper traces = 铜皮走线 |
| layer / inner layer | Lage | 板层 / 第 N 层 | слой | camada | XZZ counts layers from the top face |
| via | Durchkontaktierung | 过孔 | переходное отверстие | via | de: "Via" understood; ru slang переход |
| copper pour / surface | Kupferfläche | 覆铜 | полигон | plano de cobre | 铜皮 in speech |
| silkscreen | Bestückungsdruck | 丝印 | шелкография | silkscreen | |
| outline | Platinenumriss | 外形 | контур платы | contorno | 电路板外形; 轮廓 for a part's outline |
| top / bottom (side) | Oberseite / Unterseite | 顶层 / 底层 | верх / низ | superior / inferior | also 正面 / 反面 in speech |
| flip (to the other side) | wenden | 翻面 | перевернуть | virar | 翻转 = flip in general |
| mirror | spiegeln | 镜像 | отразить | espelhar | 水平镜像 (XZZ, for BGA measuring) |
| rotate CW / CCW | rechts / links drehen | 顺时针旋转 / 逆时针旋转 | повернуть вправо / влево | girar sentido horário / anti-horário | XZZ: 顺转 90 度 / 逆转 90 度 |
| zoom in / out | vergrößern / verkleinern | 放大 / 缩小 | приблизить / отдалить | aumentar / diminuir zoom | |
| zoom to fit | einpassen | 适应窗口 | по размеру окна | ajustar à janela | XZZ: 填充窗口; PDF: 合适页面 |
| pan | verschieben | 平移 | сдвиг | deslocar | 拖动 = drag |
| test point | Messpunkt | 测试点 | тестовая точка | ponto de teste | TP 点 |
| diode reading / value | Diodenwert | 二极体值 | значение прозвонки | valor de diodo | zh: the trade word everywhere (XZZ, chinafix); ru: the mode is «диодная прозвонка» |
| resistance to ground | Widerstand gegen Masse | 对地阻值 | сопротивление на землю | resistência para o terra | 阻值 = resistance value |
| voltage (reading) | Spannung | 电压 | напряжение | tensão | |
| connected components | verbundene Bauteile | 相连元件 | связанные компоненты | componentes conectados | XZZ menu: 查看所有连接点 |
| annotation / note | Anmerkung | 标注 | пометка | anotação | XZZ: 单点标注 / 多点标注 |
| jump to (PDF ↔ board) | springen zu | 跳转 | перейти | ir para | XZZ: 点位图跳转 PDF |
| search / find | suchen | 搜索 / 查找 | поиск / найти | buscar | 模糊搜索 = fuzzy search |
| find next | weiter | 查找下一个 | найти далее | buscar próximo | PDF reader |
| select (a part) | auswählen | 选中 | выбрать | selecionar | |
| library | Bibliothek | 资料库 | библиотека | biblioteca | the file library; XZZ: 目录 (tree), 收藏夹 (favourites) |
| worklist | Arbeitsliste | 工作清单 | рабочий список | lista de trabalho | |
| Butterfly (mode) | Butterfly | 蝴蝶模式 | режим «бабочка» | Butterfly | product word, keep; explain as 顶底层并排 |
| ribbon (the board's control bar) | Leiste | 工具栏 | панель | barra de ferramentas | |
| sidebar | Seitenleiste | 侧边栏 | боковая панель | barra lateral | |
| tab (panel tab) | Tab | 选项卡 | вкладка | aba | |
| settings | Einstellungen | 设置 | настройки | configurações | |
| colour scheme | Farbschema | 配色 | цветовая схема | esquema de cores | XZZ: 配色设置 |
| notice / toast | Hinweis | 提示 | уведомление | aviso | |
| update (software) | Update | 更新 | обновление | atualização | |
| release / version | Version | 版本 | версия | versão | |
| file / folder | Datei / Ordner | 文件 / 文件夹 | файл / папка | arquivo / pasta | |
| open (a file) | öffnen | 打开 | открыть | abrir | |
| undo / redo | rückgängig / wiederholen | 撤销 / 重做 | отменить / повторить | desfazer / refazer | |
| page (PDF) | Seite | 页 | страница | página | 前一页 / 后一页, 页码 |
