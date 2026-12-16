# Obsidianzi

A handwriting trainer for Chinese characters inside Obsidian. The plugin takes
words from your card notes, shows the translation, pinyin and example, and you
write the character with a mouse, finger or stylus. Every stroke is checked
automatically: direction and order must match.

It complements [Obsidianki](https://github.com/ninjagraph2/obsidianki):
Obsidianki handles spaced repetition of cards, Obsidianzi practises handwriting
on the same notes.

## Installation via BRAT

1. Install and enable [BRAT](https://github.com/TfTHacker/obsidian42-brat).
2. In the BRAT settings choose **Add Beta Plugin**.
3. Enter the repository:

```text
ninjagraph2/obsidianzi
```

4. Enable **Obsidianzi** in Settings → Community plugins.

## Features

- Stroke-by-stroke writing check (powered by [Hanzi Writer](https://hanziwriter.org)).
- Stroke-order animation via the “Stroke order” button.
- Hints after mistakes: in the normal mode the next stroke is highlighted; in
  the hard mode the required stroke is highlighted after a set number of failed
  attempts (the threshold is configurable).
- In the pinyin, the syllable belonging to the practised character is
  highlighted: for example in `lǎoshī`, `lǎo` for 老 and `shī` for 师.
- Two practice modes: **guided** (normal, with hints) and **from scratch**
  (hard — an empty grid and writing from memory).
- Characters in a session are shuffled: words and single characters come in a
  random order, while the characters of one word go left to right (for example
  “老师”: first 老 `lǎo`, then 师 `shī`; “高兴”: first 高 `gāo`, then 兴 `xìng`).
- When a character is skipped, the plugin quickly shows how it is written and
  only then gives the next one.
- Words from a note are split into individual characters automatically: from
  “我们” both 我 and 们 go into the session.
- Progress is stored separately: new and skipped characters come first, then
  review.
- Offline stroke data for all characters in your vault; new characters are
  downloaded from the internet and cached.
- Two interface languages: English and Russian. Obsidian's language is used by
  default, with a manual choice in the settings; English is the fallback for
  unsupported languages.

## Card format

Cards are lines in a regular note. A character or word on the left, then pinyin,
translation and (optionally) an example on the right:

```text
零:::líng, zero:::我有零块钱。Wǒ yǒu líng kuài qián. — I have zero yuan.
我们:::wǒmen, we:::我们是中国人。Wǒmen shì Zhōngguó rén. — We are Chinese.
```

Pinyin and translation can be separated by a comma, brackets, a dash or a
separate field:

```text
我:::wǒ, I
我:::wǒ (I)
我:::wǒ — I
我::wǒ::I
```

The Obsidianki formats work too: `::` (regular card), `:::` (with a reverse
side) and multiline cards. Code blocks, comments and frontmatter are ignored.

## Commands

- **Start handwriting practice** — the pencil icon in the ribbon or the command
  from the palette.
- **Practise characters from the current note** — take cards from the open note
  without changing the settings.

While writing, the buttons “Stroke order” (in the normal mode) and “Skip” are
available. A skip is not counted: the plugin first quickly shows how the skipped
character is written and then immediately gives another one, until the required
number of characters is written. After a successful attempt you get “Again” and
“Next” (or the Enter key).

## From-scratch mode

Enabled in the settings: **Practice mode → From scratch (hard)**. In this mode:

- instead of an outline there is an empty writing grid (a square with centre
  lines and diagonals);
- only pinyin and translation, or pinyin only, are shown above the grid
  (configurable in the settings);
- the word with a blank, the example and the translation (if pinyin only is
  selected) stay hidden until the character is written correctly;
- there is no “Stroke order” button — you have to recall and write the character
  from memory;
- if a stroke does not work out for a long time, it is highlighted after the
  configured number of failed attempts (5 by default); the threshold can be
  changed or disabled (`0`).

After a correct attempt the word, the example and the other words with this
character are shown.

## Settings

- **Note or folder with cards** — `中文/中文卡片` by default (the default is the
  Russian path `Китайский/Китайские карточки`). You can point to a folder —
  then cards are searched in all notes inside it. Empty — the whole vault.
- **Characters per session** — how many characters to write per session. Skips
  are not counted: instead of a skipped character another one is given until the
  required number is written. `0` — all characters in the source. The order of
  words and single characters is random each time (new and skipped first, then
  review), while the characters of one word go left to right.
- **Practice mode** — “Guided” (normal) or “From scratch (hard)”.
- **What to show in hard mode** — “Pinyin and translation” or “Pinyin only”.
- **Show the character outline** — a faint silhouette to hint at the shape (in
  the normal mode).
- **Hint after N mistakes** — after how many failed attempts to highlight a
  stroke (2 by default in the normal mode, 5 in the hard mode; range 0–15); `0`
  disables it.
- **Interface language** — English or Russian; Obsidian's language by default,
  with English as the fallback.
- **Reset progress** — clear the practice statistics.

## Offline stroke data

At build time the `scripts/build-data.mjs` script walks all `.md` files in the
vault, finds Chinese characters and stores their stroke data from
`hanzi-writer-data` in `char-data.json` next to the plugin. For a typical vault
this is less than a megabyte.

If new characters appear in your notes later, there is no need to rebuild
anything: on first writing they are downloaded from the CDN and saved to
`char-cache.json`. Without internet it is safer to rebuild the plugin
(`npm run build`).

## Build

```powershell
npm install
npm run build
```

By default the build places `main.js`, `manifest.json`, `styles.css` and
`char-data.json` into `.obsidian/plugins/obsidianzi` of your vault
(`F:/Obsidian Learn/my_obsidian`). If the vault is elsewhere:

```powershell
$env:OBSIDIAN_VAULT = "D:\Path\To\Vault"
npm run build
```

For development:

```powershell
npm run dev
```

Checks:

```powershell
npm run check:parser -- "path\to\note.md"
npm run check:core
npm run check:ui
```

## License

MIT

---

# Obsidianzi (Русский)

Тренажёр письма по китайским иероглифам прямо в Obsidian. Плагин берёт слова из ваших заметок с карточками, показывает перевод, пиньинь и пример, а вы пишете иероглиф мышкой, пальцем или стилусом. Каждый штрих проверяется автоматически: направление и порядок должны совпадать.

Дополняет [Obsidianki](https://github.com/ninjagraph2/obsidianki): Obsidianki отвечает за интервальное повторение карточек, Obsidianzi — за практику письма по тем же заметкам.

## Установка через BRAT

1. Установите и включите [BRAT](https://github.com/TfTHacker/obsidian42-brat).
2. В настройках BRAT выберите **Add Beta Plugin**.
3. Укажите репозиторий:

```text
ninjagraph2/obsidianzi
```

4. Включите **Obsidianzi** в Settings → Community plugins.

## Возможности

- Проверка написания каждого штриха (на основе [Hanzi Writer](https://hanziwriter.org)).
- Анимация порядка штрихов по кнопке «Порядок штрихов».
- Подсказка после ошибок: в обычном режиме подсвечивается следующий штрих, в сложном — нужный штрих после заданного числа неудачных попыток (порог настраивается).
- В пиньине подсвечивается слог, относящийся к тренируемому иероглифу: например, в `lǎoshī` для 老 — `lǎo`, для 师 — `shī`.
- Два режима тренировки: **по контуру** (обычный, с подсказками) и **с нуля** (сложный — пустая клеточка и письмо по памяти).
- Два языка интерфейса: английский и русский. По умолчанию берётся язык Obsidian, в настройках можно выбрать вручную; если язык не поддерживается, используется английский.
- Иероглифы в сессии идут вразнобой: порядок слов и одиночных иероглифов каждый раз случайный, а иероглифы внутри одного слова — подряд слева направо (например, «老师»: сначала 老 `lǎo`, потом 师 `shī`; «高兴»: сначала 高 `gāo`, потом 兴 `xìng`).
- При пропуске иероглифа быстро показывается, как он пишется, и только потом даётся следующий.
- Слова из заметки автоматически разбираются на отдельные иероглифы: из «我们» в тренировку попадут 我 и 们.
- Прогресс хранится отдельно: сначала идут новые и пропущенные иероглифы, затем — повторение.
- Офлайн-данные штрихов для всех иероглифов вашего хранилища; новые иероглифы догружаются из интернета и кэшируются.

## Формат карточек

Карточки — строки в обычной заметке. Слева иероглиф или слово, справа — пиньинь, перевод и (необязательно) пример:

```text
零:::líng, ноль:::我有零块钱。Wǒ yǒu líng kuài qián. — У меня ноль юаней.
我们:::wǒmen, мы:::我们是中国人。Wǒmen shì Zhōngguó rén. — Мы китайцы.
```

Пиньинь и перевод можно разделить запятой, скобками, тире или отдельным полем:

```text
我:::wǒ, я
我:::wǒ (я)
我:::wǒ — я
我::wǒ::я
```

Подходят и форматы из Obsidianki: `::` (обычная карточка), `:::` (с обратной стороной) и многострочные карточки. Блоки кода, комментарии и frontmatter игнорируются.

## Команды

- **Начать тренировку письма** — иконка карандаша на ленте или команда из палитры.
- **Тренировать иероглифы из текущей заметки** — взять карточки из открытой заметки, не меняя настройки.

Во время письма доступны кнопки «Порядок штрихов» (в обычном режиме) и «Пропустить». Пропуск не засчитывается: сначала плагин быстро показывает, как пишется пропущенный иероглиф, а затем сразу даёт другой — и так, пока не будет написано нужное количество иероглифов. После успешного написания — «Ещё раз» и «Дальше» (или клавиша Enter).

## Режим «С нуля»

Включается в настройках: **Режим тренировки → С нуля (сложный)**. В этом режиме:

- вместо контура — пустая клеточка для письма (квадрат с осевыми линиями и диагоналями);
- над клеточкой показываются только пиньинь и перевод на русский или только пиньинь (выбирается в настройках);
- слово с пропуском, пример и перевод (если выбран только пиньинь) скрыты, пока иероглиф не написан верно;
- кнопки «Порядок штрихов» нет — иероглиф нужно вспомнить и написать по памяти;
- если долго не получается штрих, после заданного в настройках числа неудачных попыток (по умолчанию 5) он подсвечивается; порог можно изменить или выключить (`0`).

После правильного написания показываются слово, пример и остальные слова с этим иероглифом.

## Настройки

- **Заметка или папка с карточками** — по умолчанию `Китайский/Китайские карточки`. Можно указать папку — тогда карточки ищутся во всех заметках внутри неё. Пусто — во всём хранилище.
- **Иероглифов за сессию** — сколько иероглифов нужно написать за один запуск. Пропуски не засчитываются: вместо пропущенного иероглифа даётся другой, пока не будет написано нужное количество. `0` — все иероглифы источника. Порядок слов и одиночных иероглифов каждый раз случайный (сначала новые и пропущенные, затем повторение), а иероглифы одного слова идут подряд слева направо.
- **Режим тренировки** — «По контуру» (обычный) или «С нуля (сложный)».
- **Что показывать в сложном режиме** — «Пиньинь и перевод» или «Только пиньинь».
- **Показывать контур иероглифа** — бледный силуэт для подсказки формы (в обычном режиме).
- **Подсказка после N ошибок** — через сколько неверных попыток подсветить штрих (в обычном режиме по умолчанию 2, в сложном — 5; диапазон 0–15); `0` — выключить.
- **Язык интерфейса** — английский или русский; по умолчанию как в Obsidian, с английским запасным вариантом.
- **Сбросить прогресс** — очистить статистику тренировок.

## Офлайн-данные штрихов

При сборке скрипт `scripts/build-data.mjs` проходит по всем `.md` хранилища, находит иероглифы и складывает данные штрихов из `hanzi-writer-data` в `char-data.json` рядом с плагином. Для стандартного хранилища это меньше мегабайта.

Если в заметках позже появились новые иероглифы, ничего пересобирать не обязательно: при первом написании они загрузятся с CDN и сохранятся в `char-cache.json`. Без интернета надёжнее пересобрать плагин (`npm run build`).

## Сборка

```powershell
npm install
npm run build
```

По умолчанию сборка кладёт `main.js`, `manifest.json`, `styles.css` и `char-data.json` в `.obsidian/plugins/obsidianzi` вашего хранилища (`F:/Obsidian Learn/my_obsidian`). Если хранилище в другом месте:

```powershell
$env:OBSIDIAN_VAULT = "D:\Путь\к\хранилищу"
npm run build
```

Для разработки:

```powershell
npm run dev
```

Проверки:

```powershell
npm run check:parser -- "путь\к\заметке.md"
npm run check:core
npm run check:ui
```

## Лицензия

MIT
