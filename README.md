# IT Role Profiles Lab

Исследовательская среда к статье «Устойчивость технологических профилей IT-ролей к выбору метрики и порога отбора по данным Stack Overflow Developer Survey 2025».

Сайт показывает сводные результаты: профили семи IT-ролей при разных знаменателях, фонах, выборках и порогах, эквивалентные пороги, согласованность правил взвешивания и устойчивость top-10 в 1 000 бутстреп-выборках. Индивидуальные ответы респондентов не публикуются.

## Данные
Stack Overflow Developer Survey 2025, файл `survey_results_public.csv` (49 191 строка),

## Файлы
- `index.html` - разметка страниц
- `styles.css` - цвета, шрифты, оформление
- `app.js` - логика: переключатели, пересчет таблиц
- `loc_ru_en.js` - русский и английский тексты интерфейса и переключение языка
- `data.js` - сводные результаты расчетов

## Языки интерфейса / Interface languages

Переключатель **RU / EN** расположен рядом с названием сайта. Переведены все разделы, фильтры, таблицы, подсказки и сообщения. Выбор языка сохраняется в браузере. Переключение сохраняет выбранный раздел и текущие фильтры; формулы и данные не меняются.

Английскую версию можно открыть ссылкой `?lang=en`, например `index.html?lang=en#profiles`; русскую — `?lang=ru`. Параметр ссылки имеет приоритет над сохранённым выбором. При первом посещении без параметра и сохранённого выбора используется предпочтение русского или английского в браузере; запасной язык — русский. При запрете локального хранилища переключатель продолжает работать.

Use **RU / EN** next to the site name to change the interface language. All sections, filters, tables, tooltips, and messages are translated. The choice is saved locally. Switching languages preserves the current section and filter values, without changing formulas or data. Share a link containing `?lang=en` to open the English interface directly, or `?lang=ru` for Russian.

Translations are maintained in the `ru` and `en` dictionaries in `loc_ru_en.js`. HTML text uses `data-i18n` keys; generated content calls `I18N.t(key, values)`. Keep keys and interpolation placeholders consistent in both dictionaries. Technology names, role identifiers, and numerical data remain unchanged. The site remains static and requires no build step.
