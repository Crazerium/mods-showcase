// Both text variants are kept together so the map also works offline via file://.
const pair = (ru, en) => ({ ru, en });
const git = 'https://github.com/';
const mine = git + 'Crazerium/';
const projects = [
  {
    id: 'waymark', name: 'Waymark', color: '#ffcf63',
    kind: pair('Авторский мод', 'Original mod'),
    versions: [['1.7.10', 'Forge', mine + 'Waymark']],
    tagline: pair('Книга квестов с редактором для GT New Horizons.', 'A quest book with a built-in editor for GT New Horizons.'),
    intro: pair('Прокладывай путь от первой печи до орбитальной станции. Собирай главы на карте, связывай задания и следи за целями прямо в игре.',
      'Plot a course from the first furnace to an orbital station. Lay out chapters, connect objectives and track the next step in game.'),
    features: [
      pair('Перетаскивай квесты на карте и объединяй главы в группы.', 'Drag quests around the map and organize chapters into groups.'),
      pair('Закрепи цель на экране и меняй размер трекера мышью.', 'Pin objectives to the HUD and resize the tracker with the mouse.'),
      pair('Импортируй книгу BetterQuesting и задавай награды на выбор.', 'Import a BetterQuesting book and offer a choice of rewards.')
    ],
    note: pair('По умолчанию книга открывается клавишей L. В сетевой игре сервер хранит прогресс и выдаёт награды.', 'Press L by default to open the book. In multiplayer, the server manages progress and rewards.'),
    demo: 'quest'
  },
  {
    id: 'dimensium', name: 'Dimensium', color: '#dc96ff',
    kind: pair('Форк Dimensium', 'Dimensium fork'),
    versions: [['1.7.10', 'Forge', mine+'Dimensium']],
    tagline: pair('Редактор мира с чертежами и свободной камерой для GTNH.', 'A world editor with blueprints and a free camera for GTNH.'),
    intro: pair('Сохрани один пролёт как чертёж и собери из копий мост через реку. Crazer продолжает работу над редактором TheHighcruw, улучшая поддержку больших построек и блоков из модов.',
      'Build one bridge span and repeat it across a river. Crazer’s fork of TheHighcruw’s Dimensium expands the tools for large builds and support for modded blocks.'),
    features: [
      pair('Выдели постройку и сохрани её как чертёж с миниатюрой и тегами.', 'Select a build and save it as a blueprint with a thumbnail and tags.'),
      pair('Поверни копии, подбери размер и проверь расположение до установки блоков.', 'Rotate, scale and preview the copies before placing any blocks.'),
      pair('Меняй рельеф кистями и раскрашивай поверхности по своей палитре.', 'Shape terrain with brushes and paint surfaces with your own palette.')
    ],
    note: pair('Альфа-версия. Открой редактор правым Shift в творческом режиме. Сначала попробуй его в тестовом мире и сделай резервную копию основного мира.',
      'Alpha build. Press Right Shift in Creative mode to open the editor. Try it in a test world first and back up your main world before editing.'),
    release: [pair('Сборка Dimensium', 'Dimensium build'),mine+'Dimensium/releases/tag/rolling'],
    demo: 'blueprint'
  },
  {
    id: 'personal-space', name: 'Personal Space', color: '#ca93ff',
    kind: pair('Неофициальный порт', 'Unofficial port'),
    versions: [['1.20.1', 'Forge', mine + 'PersonalSpace-Unofficial/tree/forge-1.20.1-clean'],
               ['1.21.1', 'NeoForge', mine + 'PersonalSpace-Unofficial/tree/neoforge-1.21.1']],
    tagline: pair('Личное измерение для игрока или команды.', 'A private dimension for a player or team.'),
    intro: pair('Собственная площадка под базу в одном переходе от общего мира. Порт Personal Space для современных версий Minecraft.', 'A private base just one portal away from the shared world. This port brings Personal Space to modern Minecraft versions.'),
    features: [
      pair('Задай высоту, размер, границы и блоки платформы.', 'Choose the height, size, borders and platform blocks.'),
      pair('Настрой биом, время суток, погоду и даже яркость звёзд.', 'Adjust the biome, time of day, weather and even star brightness.'),
      pair('С FTB Teams участники одной команды могут строить в общем измерении.', 'With FTB Teams, members of a team can build in the same dimension.')
    ],
    note: pair('Нужен Infiniverse. По умолчанию у портала нет рецепта, способ его получения задаёт автор сборки.', 'Requires Infiniverse. The portal has no default recipe, so the pack author controls how players obtain it.'),
    release: [pair('Версии на Modrinth', 'Modrinth versions'), 'https://modrinth.com/mod/personal-space-unofficial/versions'],
    shots: [['space-world',pair('Создание измерения', 'Creating a dimension')],['space-look',pair('Небо и время суток', 'Sky and time of day')],['space-portal',pair('Блок личного портала', 'Personal portal block')]]
  },
  {
    id: 'nightmare', name: 'GregTech Nightmare', color: '#ff9258',
    kind: pair('Вклад в аддон', 'Addon contributions'),
    versions: [['1.7.10', 'Forge', mine + 'GregTechNightmare/tree/Crazer']],
    tagline: pair('Мультиблоки и переносное хранилище для GTNH.', 'Multiblocks and portable storage for GTNH.'),
    intro: pair('Вклад Crazer в аддон EvgenWarGold для GregTech New Horizons. В мастерской появились две новые установки, а в инвентаре — сумка со сменными картами.', 'Crazer’s contributions to EvgenWarGold’s addon for GregTech New Horizons include two multiblocks and a bag with swappable storage cards.'),
    features: [
      pair('Large Bio Lab объединяет биологические процессы в мультиблоке.', 'Large Bio Lab brings biological processing to a multiblock.'),
      pair('Large Arcane Assembler автоматизирует магическую сборку.', 'Large Arcane Assembler automates arcane crafting.'),
      pair('Handy Bag переключается между четырьмя картами памяти. Идея сумки пришла из Ender Utilities.', 'Handy Bag switches between four memory cards. The bag is inspired by Ender Utilities.')
    ],
    note: pair('Сверь версию аддона с версией своей сборки GTNH. Ссылка на релизы ведёт в основной репозиторий.', 'Match the addon release to your GTNH pack version. Releases are hosted in the upstream repository.'),
    release: [pair('Релизы аддона', 'Addon releases'),git+'evgengoldwar/GregTechNightmare/releases'],
    demo: 'bag'
  },
  {
    id: 'lagfinder', name: 'LagFinder', color: '#a3ec70',
    kind: pair('Доработки и порты', 'Contributions & ports'),
    versions: [['1.7.10','Forge',mine+'LagFinder/tree/Setup'],['1.20.1','Forge',mine+'LagFinder/tree/forge-1.20.1'],['1.21.1','NeoForge',mine+'LagFinder/tree/neoforge-1.21.1']],
    tagline: pair('От просадки TPS до конкретного вызова в коде.', 'Trace a TPS drop down to a specific call.'),
    intro: pair('Профилировщик EvgenWarGold для поиска причин лагов. Crazer расширил диагностику в GTNH и перенёс инструменты на Forge 1.20.1 и NeoForge 1.21.1.', 'A profiler by EvgenWarGold for tracking down lag. Crazer expanded GTNH diagnostics and ported tools to Forge 1.20.1 and NeoForge 1.21.1.'),
    features: [
      pair('Сопоставь пики на графике с нагрузкой от блоков, мобов и сетей AE2.', 'Match spikes on the graph to load from blocks, mobs and AE2 networks.'),
      pair('Изучи дерево вызовов и посмотри, какие объекты занимают память.', 'Inspect the call tree and see which objects occupy memory.'),
      pair('В GTNH проверь, сколько времени съедают вызовы OpenComputers на серверном потоке.', 'In GTNH, inspect time spent on OpenComputers calls on the server thread.')
    ],
    note: pair('Открой меню клавишей L. Для серверного замера нужны права. Функции зависят от ветки, на скриншотах показана тестовая сборка.', 'Press L to open the menu. Server scans require permission. Features vary by branch. Screenshots show a development build.'),
    release: [pair('Релизы для GTNH', 'GTNH releases'),git+'evgengoldwar/LagFinder/releases'],
    shots: [['lag-tick',pair('Нагрузка по тикам', 'Server tick timeline')],['lag-methods',pair('Дерево вызовов', 'Method call tree')],['lag-memory',pair('Объекты в памяти', 'Heap objects')]]
  },
  {
    id: 'observable', name: 'Observable AE2', color: '#5ce6fa',
    kind: pair('Расширение Observable', 'Observable fork'),
    versions: [['1.20.1','Forge',mine+'observable-ae2-improve/tree/1.20']],
    tagline: pair('Анализ нагрузки ME-сетей в GregTech Odyssey.', 'Profile ME networks in GregTech Odyssey.'),
    intro: pair('Какая сеть нагружает сервер и что происходит внутри неё? Доработка Observable добавляет подробные отчёты по Applied Energistics 2 и поддержку GTCEu.', 'Which network is slowing down the server, and why? This Observable fork adds detailed Applied Energistics 2 reports and GTCEu support.'),
    features: [
      pair('Сравни нагрузку нескольких ME-сетей в одном отчёте.', 'Compare the load of several ME networks in one report.'),
      pair('Различай службы сети и физические устройства в мире.', 'Distinguish network services from physical devices in the world.'),
      pair('Отдели постоянную нагрузку от разового пика и открой результаты в HTML или JSON.', 'Separate sustained load from one-off spikes and review the results in HTML or JSON.')
    ],
    note: pair('Профилирование AE2 включается отдельно. Доработки для GTO находятся в ветке 1.20.', 'Enable AE2 profiling separately. GTO changes live on the 1.20 branch.'),
    demo: 'network'
  },
  {
    id: 'infohud', name: 'InfoHUD', color: '#8ab6ff',
    kind: pair('Порт на Forge', 'Forge port'),
    versions: [['1.20.1','Forge',mine+'InfoHUD-1.20.1-Port/tree/port/1.20.1']],
    tagline: pair('Настраиваемые показатели поверх игры.', 'Arrange in-game metrics your way.'),
    intro: pair('Порт InfoHUD для Minecraft 1.20.1 с визуальным редактором. Оставь на экране нужные показатели и расставь их там, где они не перекроют игру.', 'A Minecraft 1.20.1 port of InfoHUD with a visual editor. Choose the readings you need and place them clear of the action.'),
    features: [
      pair('Выведи FPS, пинг, память, координаты или биом.', 'Show FPS, ping, memory, coordinates or biome.'),
      pair('Перетащи элементы мышью при любом масштабе интерфейса.', 'Drag elements into place at any GUI scale.'),
      pair('Следи за временем сессии даже после телепортации.', 'Keep tracking session time across teleports.')
    ],
    note: pair('Клавиша O открывает настройки, P показывает или скрывает интерфейс.', 'Press O for settings and P to toggle the overlay.'),
    demo: 'hud'
  },
  {
    id: 'emi', name: 'Extended EMI', color: '#ffbd68',
    kind: pair('Самостоятельный форк EMI', 'Independent EMI fork'),
    versions: [['1.20.1','Forge',mine+'Extended-EMI']],
    tagline: pair('Автокрафт и планирование производственных линий.', 'Autocrafting and production line planning.'),
    intro: pair('Extended EMI — форк Crazer для GregTech Odyssey 0.5.6. Он связывает дерево рецептов, планировщик производства и терминалы AE2.', 'Extended EMI is Crazer’s fork of EMI for GregTech Odyssey 0.5.6. It connects the recipe tree, production planner and AE2 terminals.'),
    features: [
      pair('Построй цепочку рецептов и найди недостающие материалы.', 'Build a recipe chain and identify missing materials.'),
      pair('Подбери машины и катушки, затем посмотри граф производства.', 'Select machines and coils, then explore the production graph.'),
      pair('Сохраняй выбор ингредиентов при переносе рецептов в AE2.', 'Keep ingredient choices when transferring recipes to AE2.')
    ],
    note: pair('Для Normal и Expert подходит один и тот же JAR. Замени им прежний файл EMI в папке mods. На скриншотах показана тестовая сборка.', 'Normal and Expert use the same JAR. Replace the existing EMI file in your mods folder with it. Screenshots show a development build.'),
    release: [pair('Релизы Extended EMI', 'Extended EMI releases'),mine+'Extended-EMI/releases'],
    shots: [['emi-order',pair('Выбор рецепта для крафта', 'Selecting a crafting recipe')],['emi-guide',pair('Подсказки по автокрафту', 'Autocrafting guide'),'emi-guide-en'],['emi-tree',pair('Дерево рецептов', 'Recipe tree')]]
  }
];

