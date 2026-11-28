Дополнение к исследованию технологических профилей IT-ролей
Автор: Жасмин Степаненко (Zhasmin Stepanenko)
Дата упаковки: 28.11.2026

НАЗНАЧЕНИЕ
Пакет делает доступными результаты контролей A/B и дополнительные диагностики.
Это отдельный сохраненный снимок расчетов, размещаемый рядом с исходными analysis/results.
Номер таблицы зависит от редакции статьи. Файл Table_IV_control_B.csv соответствует
таблице контроля B в четырехтабличной версии; первичный источник — control_comparison.csv.
Индивидуальные ответы респондентов и текст статьи в пакет не включены.

ПРОИСХОЖДЕНИЕ
Копия run_analysis.py сверена с публичным кодом коммита
19b36b41020625e89d8a6c454693064aa8b277c1:
https://github.com/oluuwkn/ITRoleProfilesLab/blob/19b36b41020625e89d8a6c454693064aa8b277c1/analysis/run_analysis.py
Этот же код контролей уже существовал в более раннем коммите 75fa530...
Здесь публикуются ранее не загруженные результаты, а не изменение алгоритма.
Исходный CSV: Stack Overflow Developer Survey 2025, архивный results.csv
(локальное имя survey_results_public.csv), 49 191 строка и 172 столбца.
https://github.com/StackExchange/Survey/tree/main/packages/archive/2025
SHA-256: 2d1f65308877282edfb4470520eabbc08cb499118432a3dcec6a66c086aa2baa

КОНТРОЛИ И ТАБЛИЦА
results/control_comparison.csv — 189 сводных сравнений: A — 105, B — 84.
results/control_replicates.csv.gz — 189 000 строк: по 1 000 повторов на сравнение.
results/Table_IV_control_B.csv — 7 строк сводки по ролям для правил p, L и Slog.
results/final_control_B_effects.csv — все 84 сравнения B с флагами и величинами эффекта.
results/final_control_B_role_effects.csv — 21 группа роль/правило, медианы эффекта и минимальные корреляции.
Флаг: observed_spearman < spearman_lower (нижний квантиль 2,5%).
Delta: observed_spearman - spearman_median; медиана по четырем категориям.
Итоги: p — 9/28; L — 2/28; Slog — 6/28. У 19 из 21 медианы |Delta| < 0,03.
Сравнения зависимы; эти счетчики не являются глобальным тестом значимости.
Контроль A выравнивает число записей, но не число ответивших на каждый вопрос.
Контроль B выравнивает ответивших по вопросам и интерпретируется только внутри категорий.

ДОПОЛНИТЕЛЬНЫЕ ДИАГНОСТИКИ
boundary_and_stability.csv — разрыв на границе десятки и устойчивость.
bootstrap_top10_retention.csv — сохранение исходного top-10 в сохраненных повторах.
final_gap_within_methods.csv, final_gap_stratified_ranks.csv — связь разрыва и сохранения с учетом правила.
final_threshold_baseline_leaders.csv, top10_threshold_margin.csv — условия сохранения лидеров при смене порога.
equivalent_thresholds.csv, denominator_within_category.csv — знаменатели и эквивалентные пороги.
background_role_shares.csv — доли роли в фоне.
Остальные CSV — согласованный сохраненный набор исходных сводок для этих диагностик.

ВОСПРОИЗВЕДЕНИЕ ТАБЛИЦЫ БЕЗ ОПРОСА
Из корня репозитория (только стандартная библиотека Python 3):
python analysis/revision-2026-11-28/summarize_controls.py
Результат появится в analysis/revision-2026-11-28/derived/.
Можно явно задать --comparison и --out. Исходные файлы results/ не перезаписываются.
Дополнительная проверка границы и устойчивости (также без сторонних библиотек):
python analysis/revision-2026-11-28/summarize_robustness.py
Результат появится в analysis/revision-2026-11-28/derived_robustness/.

НОВЫЙ ПОЛНЫЙ РАСЧЕТ ПО ОПРОСУ — НЕ НУЖЕН ДЛЯ ПРОВЕРКИ ТАБЛИЦЫ
python -m pip install -r analysis/revision-2026-11-28/requirements_controls.txt
python analysis/revision-2026-11-28/run_analysis.py --csv results.csv --out analysis/revision-2026-11-28/recomputed --bootstrap 1000 --seed 2026 --controls 1000 --control-seed 2027
Сохраненные дополнительные расчеты: Python 3.12.14, NumPy 2.3.5, pandas 3.0.1, SciPy 1.17.0.
Исходный бутстреп выполнен с pandas 2.2.3; его окружение указано отдельно.
В дополнении использованы ранее сохраненные 1 000 бутстреп-повторов seed 2026,
а не новый полный запуск бутстрепа. Частичная проверка 20 повторов описана
в results/bootstrap_verification.json; это не полная независимая репликация.
Для контролей использованы 1 000 повторов seed 2027.

ПРОВЕРКИ ПРИ УПАКОВКЕ
verification.json: 1 512 сводных значений сверены с распределениями 189 000 строк
контрольных повторов; максимальное абсолютное расхождение менее 2e-12.
PROVENANCE.json фиксирует источник, версии и происхождение вычислений.
MANIFEST.sha256.json содержит SHA-256 файлов пакета относительно этой папки.
Снимок не заменяет прежний analysis/manifest.json, относящийся к другой версии.
