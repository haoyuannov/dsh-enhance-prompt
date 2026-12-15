/**
 * Client half of the prompt-enhancement bundle: a sparkle button in
 * `conversation.input.right`, visible only while the composer holds a draft.
 */
window.__ModuleLoader__.load({
  id: '@local/dsh-enhance-prompt',
  factory(require) {
    const React = require('react');
    const h = React.createElement;

    const NAMESPACE = 'dsh-enhance-prompt';
    const ROUTE_PATH = 'api/enhance-prompt/complete';
    const FROZEN_PHASES = new Set(['claimed', 'adjudicating', 'submitting', 'sending']);

    const LOCALE = {
      en: {
        label: 'Enhance prompt',
        busy: 'Enhancing prompt…',
        failed: 'Prompt enhancement failed',
        empty: 'The model returned nothing',
        network: 'Cannot reach the enhancement service',
        changed: 'The draft changed during enhancement, so it was left untouched',
        noModel: 'Select a model before enhancing the prompt',
      },
      zh: {
        label: '增强提示词',
        busy: '正在增强提示词…',
        failed: '提示词增强失败',
        empty: '模型没有返回内容',
        network: '无法连接到增强服务',
        changed: '草稿在增强过程中已修改，本次结果未替换',
        noModel: '请先选择模型再增强提示词',
      },
      ja: {
        label: 'プロンプトを強化',
        busy: 'プロンプトを強化中…',
        failed: 'プロンプトの強化に失敗しました',
        empty: 'モデルから応答がありません',
        network: '強化サービスに接続できません',
        changed: '強化中に下書きが変わったため、置き換えませんでした',
        noModel: '先にモデルを選択してください',
      },
      de: {
        label: 'Prompt verbessern',
        busy: 'Prompt wird verbessert…',
        failed: 'Prompt-Verbesserung fehlgeschlagen',
        empty: 'Das Modell hat nichts zurückgegeben',
        network: 'Verbesserungsdienst nicht erreichbar',
        changed: 'Der Entwurf hat sich während der Verbesserung geändert, daher wurde nichts ersetzt',
        noModel: 'Wähle zuerst ein Modell',
      },
      es: {
        label: 'Mejorar prompt',
        busy: 'Mejorando el prompt…',
        failed: 'No se pudo mejorar el prompt',
        empty: 'El modelo no devolvió nada',
        network: 'No se puede conectar con el servicio de mejora',
        changed: 'El borrador cambió durante la mejora, así que no se reemplazó',
        noModel: 'Selecciona un modelo antes de mejorar',
      },
      fr: {
        label: 'Améliorer le prompt',
        busy: 'Amélioration du prompt…',
        failed: "L'amélioration du prompt a échoué",
        empty: "Le modèle n'a rien renvoyé",
        network: "Impossible de joindre le service d'amélioration",
        changed: "Le brouillon a changé pendant l'amélioration, il n'a donc pas été remplacé",
        noModel: "Sélectionnez d'abord un modèle",
      },
      pt: {
        label: 'Melhorar prompt',
        busy: 'Melhorando o prompt…',
        failed: 'Falha ao melhorar o prompt',
        empty: 'O modelo não devolveu nada',
        network: 'Não foi possível contactar o serviço de melhoria',
        changed: 'O rascunho mudou durante a melhoria, por isso não foi substituído',
        noModel: 'Selecione um modelo antes de melhorar',
      },
      ru: {
        label: 'Улучшить запрос',
        busy: 'Улучшаем запрос…',
        failed: 'Не удалось улучшить запрос',
        empty: 'Модель ничего не вернула',
        network: 'Нет связи со службой улучшения',
        changed: 'Черновик изменился во время улучшения, поэтому не был заменён',
        noModel: 'Сначала выберите модель',
      },
    };

    const SETTINGS_LOCALE = {
      en: {
        sNav: 'Prompt enhancement',
        sTitle: 'Prompt enhancement',
        sSubtitle: 'Choose how the ✦ button rewrites drafts and which rules it follows.',
        sLoading: 'Loading settings…',
        sLoadFail: 'Could not load settings',
        sRetry: 'Retry',
        sUnavailable: 'This DSH build cannot save plugin settings (no configuration editor).',
        sStrength: 'Enhancement strength',
        sStrengthHint: 'How much the draft is rewritten.',
        sLight: 'Light',
        sLightDesc: 'Fix ambiguity and wording only; keep the original shape and length.',
        sStandard: 'Standard',
        sStandardDesc: 'Clarify the goal, add key requirements and structure; moderately longer.',
        sDeep: 'Deep',
        sDeepDesc: 'Break into concrete steps, edge cases, acceptance criteria and output format for complex tasks.',
        sModel: 'Model',
        sModelHint: 'Leave empty to follow the session model. A chosen model is used only for prompt enhancement, not for chat.',
        sModelFollow: 'Follow current model',
        sModelCurrent: 'Current default',
        sModelMissing: 'The saved model is not in the current list',
        sRules: 'Custom rules',
        sRulesHint: 'These rules are appended to the enhancement instructions on every run. Leave empty for the default rules only.',
        sRulesPlaceholder: 'e.g. Always answer in English; keep my commands, paths and numbers exactly; do not add requirements I did not mention.',
        sSave: 'Save settings',
        sSaving: 'Saving…',
        sSaved: 'Saved',
        sSaveFail: 'Save failed',
        sReset: 'Reset to defaults',
        sUnsaved: 'Unsaved changes',
      },
      zh: {
        sNav: '提示词增强',
        sTitle: '提示词增强',
        sSubtitle: '设置输入框 ✦ 按钮的改写方式与使用规则。',
        sLoading: '正在加载设置…',
        sLoadFail: '无法读取设置',
        sRetry: '重试',
        sUnavailable: '当前 DSH 环境无法保存插件设置（缺少配置编辑器）。',
        sStrength: '增强强度',
        sStrengthHint: '决定增强时对草稿的改写幅度。',
        sLight: '轻量',
        sLightDesc: '只修正歧义与措辞，基本保持原样与篇幅。',
        sStandard: '标准',
        sStandardDesc: '明确目标、补充关键要求并结构化，篇幅适度增加。',
        sDeep: '深度',
        sDeepDesc: '拆解为步骤、边界条件、验收标准与输出格式，适合复杂任务。',
        sModel: '指定模型',
        sModelHint: '留空则跟随当前会话的模型；指定后，增强提示词固定使用这个模型，不影响聊天所用模型。',
        sModelFollow: '跟随当前模型',
        sModelCurrent: '当前默认模型',
        sModelMissing: '已保存的模型不在当前列表中',
        sRules: '自定义规则',
        sRulesHint: '这些规则会附加到增强指令中，每次增强都会生效；留空则只用默认规则。',
        sRulesPlaceholder: '例如：始终使用简体中文；保留我给出的命令、路径与数字；不要添加我没有提到的需求。',
        sSave: '保存设置',
        sSaving: '正在保存…',
        sSaved: '已保存',
        sSaveFail: '保存失败',
        sReset: '恢复默认',
        sUnsaved: '有未保存的更改',
      },
      ja: {
        sNav: 'プロンプト強化',
        sTitle: 'プロンプト強化',
        sSubtitle: '入力欄の ✦ ボタンが下書きを書き換える方針とルールを設定します。',
        sLoading: '設定を読み込んでいます…',
        sLoadFail: '設定を読み込めませんでした',
        sRetry: '再試行',
        sUnavailable: 'この DSH ではプラグイン設定を保存できません（設定エディターがありません）。',
        sStrength: '強化の強さ',
        sStrengthHint: '下書きをどの程度書き換えるかを選びます。',
        sLight: '軽め',
        sLightDesc: 'あいまいさや言い回しだけを整え、元の構成と長さをほぼ保ちます。',
        sStandard: '標準',
        sStandardDesc: '目的を明確にし、重要な要件を補って構成します。長さは適度に増えます。',
        sDeep: 'じっくり',
        sDeepDesc: '手順・境界条件・受け入れ基準・出力形式まで分解します。複雑なタスク向け。',
        sModel: '使用モデル',
        sModelHint: '空欄なら現在のセッションのモデルを使います。指定したモデルはプロンプト強化だけに使われ、チャットのモデルは変わりません。',
        sModelFollow: '現在のモデルに従う',
        sModelCurrent: '現在の既定',
        sModelMissing: '保存済みのモデルは現在の一覧にありません',
        sRules: 'カスタムルール',
        sRulesHint: 'ここに書いたルールは毎回の強化指示に追加されます。空欄なら既定のルールのみです。',
        sRulesPlaceholder: '例：必ず日本語で答える。コマンド・パス・数字はそのまま残す。指示にない要件は追加しない。',
        sSave: '設定を保存',
        sSaving: '保存しています…',
        sSaved: '保存しました',
        sSaveFail: '保存に失敗しました',
        sReset: '既定に戻す',
        sUnsaved: '未保存の変更があります',
      },
      de: {
        sNav: 'Prompt-Verbesserung',
        sTitle: 'Prompt-Verbesserung',
        sSubtitle: 'Lege fest, wie die ✦-Schaltfläche Entwürfe umschreibt und welchen Regeln sie folgt.',
        sLoading: 'Einstellungen werden geladen…',
        sLoadFail: 'Einstellungen konnten nicht geladen werden',
        sRetry: 'Erneut versuchen',
        sUnavailable: 'Diese DSH-Version kann Plugin-Einstellungen nicht speichern (kein Konfigurationseditor).',
        sStrength: 'Verbesserungsstärke',
        sStrengthHint: 'Wie stark der Entwurf umgeschrieben wird.',
        sLight: 'Leicht',
        sLightDesc: 'Nur Mehrdeutigkeiten und Formulierungen glätten; Aufbau und Länge bleiben weitgehend erhalten.',
        sStandard: 'Standard',
        sStandardDesc: 'Ziel klären, wichtige Anforderungen ergänzen und strukturieren; etwas ausführlicher.',
        sDeep: 'Tiefgehend',
        sDeepDesc: 'In konkrete Schritte, Randfälle, Abnahmekriterien und Ausgabeformat zerlegen – für komplexe Aufgaben.',
        sModel: 'Modell',
        sModelHint: 'Leer lassen, um dem Modell der Sitzung zu folgen. Das gewählte Modell gilt nur für die Prompt-Verbesserung, nicht für den Chat.',
        sModelFollow: 'Aktuellem Modell folgen',
        sModelCurrent: 'Aktueller Standard',
        sModelMissing: 'Das gespeicherte Modell steht nicht in der aktuellen Liste',
        sRules: 'Eigene Regeln',
        sRulesHint: 'Diese Regeln werden bei jeder Verbesserung an die Anweisungen angehängt. Leer lassen für nur die Standardregeln.',
        sRulesPlaceholder: 'z. B. Immer auf Deutsch antworten; Befehle, Pfade und Zahlen unverändert lassen; keine zusätzlichen Anforderungen erfinden.',
        sSave: 'Einstellungen speichern',
        sSaving: 'Wird gespeichert…',
        sSaved: 'Gespeichert',
        sSaveFail: 'Speichern fehlgeschlagen',
        sReset: 'Auf Standard zurücksetzen',
        sUnsaved: 'Nicht gespeicherte Änderungen',
      },
      es: {
        sNav: 'Mejora de prompts',
        sTitle: 'Mejora de prompts',
        sSubtitle: 'Configura cómo el botón ✦ reescribe los borradores y qué reglas sigue.',
        sLoading: 'Cargando ajustes…',
        sLoadFail: 'No se pudieron cargar los ajustes',
        sRetry: 'Reintentar',
        sUnavailable: 'Esta versión de DSH no puede guardar ajustes de complementos (no hay editor de configuración).',
        sStrength: 'Intensidad de mejora',
        sStrengthHint: 'Cuánto se reescribe el borrador.',
        sLight: 'Ligera',
        sLightDesc: 'Solo corrige ambigüedades y redacción; conserva estructura y longitud.',
        sStandard: 'Estándar',
        sStandardDesc: 'Aclara el objetivo, añade requisitos clave y estructura; algo más extenso.',
        sDeep: 'Profunda',
        sDeepDesc: 'Divide en pasos concretos, casos límite, criterios de aceptación y formato de salida para tareas complejas.',
        sModel: 'Modelo',
        sModelHint: 'Déjalo vacío para seguir el modelo de la sesión. El modelo elegido solo se usa para mejorar el prompt, no cambia el chat.',
        sModelFollow: 'Seguir el modelo actual',
        sModelCurrent: 'Valor predeterminado actual',
        sModelMissing: 'El modelo guardado no está en la lista actual',
        sRules: 'Reglas personalizadas',
        sRulesHint: 'Estas reglas se añaden a las instrucciones de mejora en cada uso. Déjalo vacío para usar solo las reglas predeterminadas.',
        sRulesPlaceholder: 'p. ej. Responde siempre en español; conserva comandos, rutas y números; no añadas requisitos que no mencioné.',
        sSave: 'Guardar ajustes',
        sSaving: 'Guardando…',
        sSaved: 'Guardado',
        sSaveFail: 'Error al guardar',
        sReset: 'Restablecer valores',
        sUnsaved: 'Cambios sin guardar',
      },
      fr: {
        sNav: 'Amélioration de prompt',
        sTitle: 'Amélioration de prompt',
        sSubtitle: 'Choisissez comment le bouton ✦ réécrit les brouillons et quelles règles il applique.',
        sLoading: 'Chargement des paramètres…',
        sLoadFail: 'Impossible de charger les paramètres',
        sRetry: 'Réessayer',
        sUnavailable: "Cette version de DSH ne peut pas enregistrer les paramètres des plugins (pas d'éditeur de configuration).",
        sStrength: "Intensité d'amélioration",
        sStrengthHint: 'Plus ou moins de réécriture du brouillon.',
        sLight: 'Légère',
        sLightDesc: 'Corrige seulement ambiguïtés et formulation ; conserve structure et longueur.',
        sStandard: 'Standard',
        sStandardDesc: "Clarifie l'objectif, ajoute les exigences clés et structure ; un peu plus long.",
        sDeep: 'Approfondie',
        sDeepDesc: "Découpe en étapes concrètes, cas limites, critères d'acceptation et format de sortie pour les tâches complexes.",
        sModel: 'Modèle',
        sModelHint: "Laissez vide pour suivre le modèle de la session. Le modèle choisi ne sert qu'à l'amélioration du prompt, pas au chat.",
        sModelFollow: 'Suivre le modèle actuel',
        sModelCurrent: 'Valeur par défaut actuelle',
        sModelMissing: "Le modèle enregistré n'est pas dans la liste actuelle",
        sRules: 'Règles personnalisées',
        sRulesHint: "Ces règles sont ajoutées aux instructions d'amélioration à chaque fois. Laissez vide pour n'utiliser que les règles par défaut.",
        sRulesPlaceholder: "ex. Réponds toujours en français ; conserve commandes, chemins et nombres ; n'ajoute aucune exigence non mentionnée.",
        sSave: 'Enregistrer',
        sSaving: 'Enregistrement…',
        sSaved: 'Enregistré',
        sSaveFail: "Échec de l'enregistrement",
        sReset: 'Réinitialiser',
        sUnsaved: 'Modifications non enregistrées',
      },
      pt: {
        sNav: 'Melhoria de prompt',
        sTitle: 'Melhoria de prompt',
        sSubtitle: 'Defina como o botão ✦ reescreve os rascunhos e quais regras segue.',
        sLoading: 'Carregando definições…',
        sLoadFail: 'Não foi possível carregar as definições',
        sRetry: 'Tentar novamente',
        sUnavailable: 'Esta versão do DSH não pode salvar definições de plugins (sem editor de configuração).',
        sStrength: 'Intensidade da melhoria',
        sStrengthHint: 'Quanto o rascunho é reescrito.',
        sLight: 'Leve',
        sLightDesc: 'Só corrige ambiguidades e redação; mantém estrutura e tamanho.',
        sStandard: 'Padrão',
        sStandardDesc: 'Esclarece o objetivo, acrescenta requisitos-chave e estrutura; um pouco mais longo.',
        sDeep: 'Profunda',
        sDeepDesc: 'Divide em passos concretos, casos-limite, critérios de aceitação e formato de saída para tarefas complexas.',
        sModel: 'Modelo',
        sModelHint: 'Deixe vazio para seguir o modelo da sessão. O modelo escolhido aplica-se só à melhoria do prompt, não ao chat.',
        sModelFollow: 'Seguir o modelo atual',
        sModelCurrent: 'Padrão atual',
        sModelMissing: 'O modelo salvo não está na lista atual',
        sRules: 'Regras personalizadas',
        sRulesHint: 'Estas regras são anexadas às instruções de melhoria em cada utilização. Deixe vazio para usar só as regras padrão.',
        sRulesPlaceholder: 'ex.: Responda sempre em português; mantenha comandos, caminhos e números; não acrescente requisitos não mencionados.',
        sSave: 'Salvar definições',
        sSaving: 'Salvando…',
        sSaved: 'Salvo',
        sSaveFail: 'Falha ao salvar',
        sReset: 'Restaurar padrões',
        sUnsaved: 'Alterações não salvas',
      },
      ru: {
        sNav: 'Улучшение запроса',
        sTitle: 'Улучшение запроса',
        sSubtitle: 'Настройте, как кнопка ✦ переписывает черновики и какие правила соблюдает.',
        sLoading: 'Загрузка настроек…',
        sLoadFail: 'Не удалось загрузить настройки',
        sRetry: 'Повторить',
        sUnavailable: 'Эта версия DSH не может сохранять настройки плагинов (нет редактора конфигурации).',
        sStrength: 'Сила улучшения',
        sStrengthHint: 'Насколько сильно переписывать черновик.',
        sLight: 'Лёгкая',
        sLightDesc: 'Только убрать двусмысленность и поправить формулировки; структура и объём почти не меняются.',
        sStandard: 'Стандартная',
        sStandardDesc: 'Прояснить цель, добавить ключевые требования и структуру; немного подробнее.',
        sDeep: 'Глубокая',
        sDeepDesc: 'Разложить на конкретные шаги, крайние случаи, критерии приёмки и формат вывода — для сложных задач.',
        sModel: 'Модель',
        sModelHint: 'Оставьте пустым, чтобы следовать модели сессии. Выбранная модель используется только для улучшения запроса, а не для чата.',
        sModelFollow: 'Следовать текущей модели',
        sModelCurrent: 'Текущая по умолчанию',
        sModelMissing: 'Сохранённой модели нет в текущем списке',
        sRules: 'Свои правила',
        sRulesHint: 'Эти правила добавляются к инструкциям улучшения при каждом запуске. Пусто — только правила по умолчанию.',
        sRulesPlaceholder: 'напр. Всегда отвечай по-русски; сохраняй команды, пути и числа; не добавляй требований, о которых я не говорил.',
        sSave: 'Сохранить настройки',
        sSaving: 'Сохранение…',
        sSaved: 'Сохранено',
        sSaveFail: 'Не удалось сохранить',
        sReset: 'Сбросить по умолчанию',
        sUnsaved: 'Есть несохранённые изменения',
      },
    };

    const DICTIONARY = {};
    for (const language of Object.keys(LOCALE)) {
      DICTIONARY[language] = Object.assign({}, LOCALE[language], SETTINGS_LOCALE[language] ?? SETTINGS_LOCALE.en);
    }

    const STYLE = `
.dsh-enhance-prompt-root { position: relative; display: inline-flex; align-items: center; justify-content: center; }
.dsh-enhance-prompt-button { display: inline-flex; align-items: center; justify-content: center; width: 28px; height: 28px; padding: 0; border: 0; border-radius: 8px; background: transparent; color: var(--dsw-alias-label-secondary); cursor: pointer; user-select: none; transition: background-color 120ms ease, color 120ms ease; }
.dsh-enhance-prompt-button:hover:not(:disabled) { background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-brand-primary); }
.dsh-enhance-prompt-button:active:not(:disabled) { background: var(--dsw-alias-bg-layer-1); }
.dsh-enhance-prompt-button:disabled { cursor: default; opacity: 0.5; }
.dsh-enhance-prompt-button[aria-busy="true"] { opacity: 1; color: var(--dsw-alias-brand-primary); cursor: progress; }
.dsh-enhance-prompt-button:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 1px; }
.dsh-enhance-prompt-button[data-state="error"] { color: var(--dsw-alias-state-error-primary); }
.dsh-enhance-prompt-spinner { width: 16px; height: 16px; display: block; transform-box: border-box; transform-origin: 50% 50%; animation: dsh-enhance-prompt-spin 900ms linear infinite; }
@keyframes dsh-enhance-prompt-spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
.dsh-enhance-prompt-status { position: absolute; right: 0; bottom: calc(100% + 8px); z-index: 20; width: max-content; max-width: 260px; padding: 6px 9px; border: 0.5px solid var(--dsw-alias-border-l1); border-radius: 8px; background: var(--dsw-alias-bg-overlay); color: var(--dsw-alias-state-error-primary); font-size: 12px; line-height: 17px; white-space: normal; box-shadow: 0 6px 20px rgba(0, 0, 0, 0.14); }
.dsh-enhance-settings { width: 100%; min-width: 0; display: flex; flex-direction: column; gap: 24px; padding: 8px 0; color: var(--dsw-alias-label-primary); }
.dsh-enhance-settings-head { display: flex; flex-direction: column; gap: 4px; }
.dsh-enhance-settings-title { margin: 0; font-size: 18px; font-weight: 500; line-height: 28px; }
.dsh-enhance-settings-subtitle { margin: 0; color: var(--dsw-alias-label-secondary); font-size: 13px; line-height: 20px; }
.dsh-enhance-settings-group { display: flex; flex-direction: column; gap: 10px; min-width: 0; }
.dsh-enhance-settings-group-title { margin: 0; font-size: 13px; font-weight: 500; line-height: 22px; }
.dsh-enhance-settings-card { display: flex; flex-direction: column; gap: 10px; padding: 14px 16px; border: 0.5px solid var(--dsw-alias-settings-card-stroke, var(--dsw-alias-border-l1)); border-radius: var(--dsw-radius-xl, 16px); background: var(--dsw-alias-settings-card-fill, transparent); }
.dsh-enhance-settings-strengths { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
.dsh-enhance-settings-strength { display: flex; flex-direction: column; align-items: flex-start; gap: 3px; padding: 10px 12px; border: 0.5px solid var(--dsw-alias-border-l2); border-radius: 10px; background: transparent; color: inherit; font: inherit; text-align: left; cursor: pointer; transition: border-color 120ms ease, background-color 120ms ease; }
.dsh-enhance-settings-strength:hover { background: var(--dsw-alias-interactive-bg-hover, var(--dsw-alias-bg-layer-2)); }
.dsh-enhance-settings-strength[aria-checked="true"] { border-color: var(--dsw-alias-brand-primary); background: color-mix(in srgb, var(--dsw-alias-brand-primary) 7%, transparent); }
.dsh-enhance-settings-strength:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 1px; }
.dsh-enhance-settings-strength-name { font-size: 13px; font-weight: 500; line-height: 20px; }
.dsh-enhance-settings-strength-desc { color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 17px; }
.dsh-enhance-settings-hint { margin: 0; color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 18px; }
.dsh-enhance-settings-select, .dsh-enhance-settings-textarea { box-sizing: border-box; width: 100%; border: 0.5px solid var(--dsw-alias-border-l2); border-radius: 8px; background: var(--dsw-alias-bg-layer-1, transparent); color: var(--dsw-alias-label-primary); font: inherit; font-size: 13px; line-height: 20px; padding: 8px 10px; outline: none; }
.dsh-enhance-settings-select:focus-visible, .dsh-enhance-settings-textarea:focus-visible { border-color: var(--dsw-alias-brand-primary); box-shadow: 0 0 0 1px var(--dsw-alias-brand-primary); }
.dsh-enhance-settings-textarea { min-height: 112px; resize: vertical; }
.dsh-enhance-settings-actions { display: flex; align-items: center; flex-wrap: wrap; gap: 10px; }
.dsh-enhance-settings-save { padding: 7px 16px; border: 0; border-radius: 8px; background: var(--dsw-alias-label-primary); color: var(--dsw-alias-bg-layer-1); font: inherit; font-size: 13px; font-weight: 500; line-height: 20px; cursor: pointer; }
.dsh-enhance-settings-save:disabled { opacity: 0.45; cursor: default; }
.dsh-enhance-settings-reset { padding: 7px 10px; border: 0; border-radius: 8px; background: transparent; color: var(--dsw-alias-label-secondary); font: inherit; font-size: 13px; line-height: 20px; cursor: pointer; }
.dsh-enhance-settings-reset:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover, var(--dsw-alias-bg-layer-2)); color: var(--dsw-alias-label-primary); }
.dsh-enhance-settings-reset:disabled { opacity: 0.45; cursor: default; }
.dsh-enhance-settings-notice { font-size: 12px; line-height: 18px; color: var(--dsw-alias-label-secondary); }
.dsh-enhance-settings-notice[data-state="saved"] { color: var(--dsw-alias-label-primary); }
.dsh-enhance-settings-notice[data-state="error"] { color: var(--dsw-alias-state-error-primary); }
.dsh-enhance-settings-error { margin: 0; color: var(--dsw-alias-state-error-primary); font-size: 13px; line-height: 20px; }
`;

    const selectDraft = (state) => (typeof state?.draft === 'string' ? state.draft : '');
    const selectPhase = (state) => (typeof state?.phase === 'string' ? state.phase : 'plain');
    const STRENGTH_KEYS = [
      ['light', 'sLight', 'sLightDesc'],
      ['standard', 'sStandard', 'sStandardDesc'],
      ['deep', 'sDeep', 'sDeepDesc'],
    ];
    const encodeModel = (provider, model) => `${provider}\u0000${model}`;

    function SparkIcon({ size = 16 } = {}) {
      return h('svg', {
        width: size,
        height: size,
        viewBox: '0 0 24 24',
        fill: 'none',
        'aria-hidden': true,
        focusable: 'false',
      },
        h('path', {
          d: 'M12 3.6l1.74 4.86 4.86 1.74-4.86 1.74L12 16.8l-1.74-4.86L5.4 10.2l4.86-1.74L12 3.6z',
          stroke: 'currentColor',
          strokeWidth: 1.6,
          strokeLinejoin: 'round',
        }),
        h('path', {
          d: 'M18.6 3v3.2M17 4.6h3.2M5.8 17.4v2.4M4.6 18.6h2.4',
          stroke: 'currentColor',
          strokeWidth: 1.4,
          strokeLinecap: 'round',
        }),
      );
    }

    function SpinnerIcon() {
      const radius = 8.4;
      const circumference = 2 * Math.PI * radius;
      return h('svg', {
        className: 'dsh-enhance-prompt-spinner',
        width: 16,
        height: 16,
        viewBox: '0 0 24 24',
        'aria-hidden': true,
        focusable: 'false',
      },
        h('circle', {
          cx: 12,
          cy: 12,
          r: radius,
          fill: 'none',
          stroke: 'currentColor',
          strokeWidth: 2.2,
          strokeLinecap: 'round',
          strokeDasharray: `${circumference * 0.68} ${circumference}`,
        }),
      );
    }

    function enhanceMessage(error, translate) {
      const raw = error instanceof Error ? error.message : '';
      if (raw === '') return translate('failed');
      if (raw === 'empty result' || raw.includes('empty prompt')) return translate('empty');
      if (raw.includes('no default model')) return translate('noModel');
      if (raw.startsWith('HTTP ') || /fetch|network|connect/i.test(raw)) return translate('network');
      return raw.length > 160 ? `${raw.slice(0, 157)}…` : raw;
    }

    async function postApi(payload) {
      const body = JSON.stringify(payload);
      const candidates = [];
      try {
        candidates.push(new URL(`/${ROUTE_PATH}`, window.location.origin).href);
      } catch {
        // ignore malformed origin
      }
      try {
        candidates.push(new URL(ROUTE_PATH, document.baseURI).href);
      } catch {
        // ignore malformed base URI
      }
      let lastError = null;
      for (const url of candidates) {
        try {
          const response = await fetch(url, {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body,
            credentials: 'same-origin',
          });
          if (!response.ok) {
            lastError = new Error(`HTTP ${response.status}`);
            continue;
          }
          const json = await response.json();
          if (json === null || typeof json !== 'object' || json.ok !== true) {
            const message = json?.error?.message;
            const error = new Error(typeof message === 'string' && message !== '' ? message : 'enhance failed');
            if (typeof json?.error?.code === 'string') error.code = json.error.code;
            throw error;
          }
          return json.value;
        } catch (error) {
          lastError = error;
          const transportFailure = error instanceof TypeError || (error instanceof Error && error.name === 'AbortError');
          if (transportFailure) continue;
          throw error;
        }
      }
      throw lastError ?? new Error('enhance failed');
    }

    async function requestEnhancement(draft, sessionId) {
      const payload = { draft };
      if (sessionId !== '') payload.sessionId = sessionId;
      const value = await postApi(payload);
      const text = typeof value?.text === 'string' ? value.text.trim() : '';
      if (text === '') throw new Error('empty result');
      return text;
    }

    function EnhancePromptButton({ sessionId, inputActions, useInput, t }) {
      const translate = typeof t === 'function' ? t : (key) => key;
      const draft = useInput(selectDraft);
      const phase = useInput(selectPhase);
      const [busy, setBusy] = React.useState(false);
      const [error, setError] = React.useState('');
      const draftRef = React.useRef(draft);
      draftRef.current = draft;

      React.useEffect(() => {
        if (error === '') return undefined;
        const timer = setTimeout(() => setError(''), 4000);
        return () => clearTimeout(timer);
      }, [error]);

      const active = typeof draft === 'string' && draft.trim() !== '';
      if (!active) return null;

      const frozen = FROZEN_PHASES.has(phase);
      const disabled = busy || frozen;

      const onClick = (event) => {
        event.preventDefault();
        event.stopPropagation();
        if (disabled) return;
        const source = typeof draftRef.current === 'string' ? draftRef.current : '';
        if (source.trim() === '') return;
        setBusy(true);
        setError('');
        void (async () => {
          try {
            const text = await requestEnhancement(source, typeof sessionId === 'string' ? sessionId : '');
            if (draftRef.current !== source) {
              setError(translate('changed'));
              return;
            }
            inputActions.setDraft(text);
          } catch (failure) {
            setError(enhanceMessage(failure, translate));
          } finally {
            setBusy(false);
          }
        })();
      };

      const label = busy ? translate('busy') : translate('label');

      return h('span', { className: 'dsh-enhance-prompt-root' },
        error !== ''
          ? h('div', { className: 'dsh-enhance-prompt-status', role: 'status' }, error)
          : null,
        h('button', {
          type: 'button',
          className: 'dsh-enhance-prompt-button',
          'aria-label': label,
          'aria-busy': busy || undefined,
          'data-state': error !== '' ? 'error' : undefined,
          title: label,
          disabled: disabled || undefined,
          onMouseDown: (event) => event.preventDefault(),
          onClick,
        }, busy ? h(SpinnerIcon) : h(SparkIcon)),
      );
    }

    function settingsErrorMessage(error, translate) {
      const raw = error instanceof Error ? error.message : '';
      if (raw === '') return translate('sSaveFail');
      if (/configuration editor/i.test(raw)) return translate('sUnavailable');
      return raw.length > 200 ? `${raw.slice(0, 197)}…` : raw;
    }

    function catalogHas(catalog, provider, model) {
      for (const group of catalog) {
        if (group === null || typeof group !== 'object' || group.provider !== provider || !Array.isArray(group.models)) continue;
        if (group.models.some((entry) => entry !== null && typeof entry === 'object' && entry.id === model)) return true;
      }
      return false;
    }

    function SettingsIcon({ size = 16 } = {}) {
      return h(SparkIcon, { size });
    }

    function EnhanceSettingsSection({ t }) {
      const translate = typeof t === 'function' ? t : (key) => key;
      const [reloadKey, setReloadKey] = React.useState(0);
      const [phase, setPhase] = React.useState('loading');
      const [loadError, setLoadError] = React.useState('');
      const [catalog, setCatalog] = React.useState([]);
      const [defaultModel, setDefaultModel] = React.useState(null);
      const [saved, setSaved] = React.useState(null);
      const [form, setForm] = React.useState(null);
      const [saving, setSaving] = React.useState(false);
      const [notice, setNotice] = React.useState('');
      const [noticeState, setNoticeState] = React.useState('');

      React.useEffect(() => {
        let cancelled = false;
        setPhase('loading');
        setLoadError('');
        postApi({ action: 'settings' }).then((value) => {
          if (cancelled) return;
          const source = value?.settings ?? {};
          const next = {
            strength: typeof source.strength === 'string' ? source.strength : 'standard',
            provider: typeof source.provider === 'string' ? source.provider : '',
            model: typeof source.model === 'string' ? source.model : '',
            rules: typeof source.rules === 'string' ? source.rules : '',
          };
          setCatalog(Array.isArray(value?.models) ? value.models : []);
          setDefaultModel(value?.defaultModel ?? null);
          setSaved(next);
          setForm(next);
          setPhase('ready');
        }).catch((error) => {
          if (cancelled) return;
          setLoadError(settingsErrorMessage(error, translate));
          setPhase('failed');
        });
        return () => { cancelled = true; };
      }, [reloadKey]);

      if (phase === 'loading') {
        return h('div', { className: 'dsh-enhance-settings' },
          h('h2', { className: 'dsh-enhance-settings-title' }, translate('sTitle')),
          h('p', { className: 'dsh-enhance-settings-hint' }, translate('sLoading')),
        );
      }
      if (phase === 'failed' || form === null) {
        return h('div', { className: 'dsh-enhance-settings' },
          h('h2', { className: 'dsh-enhance-settings-title' }, translate('sTitle')),
          h('p', { className: 'dsh-enhance-settings-error', role: 'alert' }, `${translate('sLoadFail')}${loadError === '' ? '' : `: ${loadError}`}`),
          h('div', { className: 'dsh-enhance-settings-actions' },
            h('button', { type: 'button', className: 'dsh-enhance-settings-reset', onClick: () => setReloadKey((value) => value + 1) }, translate('sRetry')),
          ),
        );
      }

      const dirty = saved !== null && (
        form.strength !== saved.strength || form.provider !== saved.provider || form.model !== saved.model || form.rules !== saved.rules
      );
      const modelValue = form.provider !== '' && form.model !== '' ? encodeModel(form.provider, form.model) : '';
      const defaultLabel = defaultModel !== null && typeof defaultModel === 'object'
        && typeof defaultModel.provider === 'string' && defaultModel.provider !== ''
        && typeof defaultModel.model === 'string' && defaultModel.model !== ''
        ? `${defaultModel.provider} · ${defaultModel.model}`
        : '—';

      const options = [];
      if (modelValue !== '' && !catalogHas(catalog, form.provider, form.model)) {
        options.push(h('option', { key: 'missing', value: modelValue }, `${form.provider} · ${form.model} — ${translate('sModelMissing')}`));
      }
      options.push(h('option', { key: 'follow', value: '' }, translate('sModelFollow')));
      for (const group of catalog) {
        if (group === null || typeof group !== 'object' || typeof group.provider !== 'string' || !Array.isArray(group.models)) continue;
        options.push(h('optgroup', { key: `provider:${group.provider}`, label: typeof group.name === 'string' && group.name !== '' ? group.name : group.provider },
          group.models.map((entry) => {
            if (entry === null || typeof entry !== 'object' || typeof entry.id !== 'string') return null;
            const label = typeof entry.name === 'string' && entry.name !== '' && entry.name !== entry.id ? `${entry.name} (${entry.id})` : entry.id;
            return h('option', { key: entry.id, value: encodeModel(group.provider, entry.id) }, label);
          }),
        ));
      }

      const changeModel = (event) => {
        const raw = typeof event.target.value === 'string' ? event.target.value : '';
        if (raw === '') {
          setForm({ ...form, provider: '', model: '' });
          setNotice('');
          setNoticeState('');
          return;
        }
        const index = raw.indexOf('\u0000');
        if (index <= 0) return;
        setForm({ ...form, provider: raw.slice(0, index), model: raw.slice(index + 1) });
        setNotice('');
        setNoticeState('');
      };

      const onSave = () => {
        if (saving) return;
        setSaving(true);
        setNotice('');
        setNoticeState('');
        postApi({ action: 'save', settings: form }).then((value) => {
          const source = value?.settings ?? {};
          const next = {
            strength: typeof source.strength === 'string' ? source.strength : form.strength,
            provider: typeof source.provider === 'string' ? source.provider : form.provider,
            model: typeof source.model === 'string' ? source.model : form.model,
            rules: typeof source.rules === 'string' ? source.rules : form.rules,
          };
          setSaved(next);
          setForm(next);
          setNotice(translate('sSaved'));
          setNoticeState('saved');
        }).catch((error) => {
          setNotice(settingsErrorMessage(error, translate));
          setNoticeState('error');
        }).finally(() => setSaving(false));
      };

      const onReset = () => {
        setForm({ strength: 'standard', provider: '', model: '', rules: '' });
        setNotice('');
        setNoticeState('');
      };

      return h('div', { className: 'dsh-enhance-settings' },
        h('div', { className: 'dsh-enhance-settings-head' },
          h('h2', { className: 'dsh-enhance-settings-title' }, translate('sTitle')),
          h('p', { className: 'dsh-enhance-settings-subtitle' }, translate('sSubtitle')),
        ),
        h('section', { className: 'dsh-enhance-settings-group' },
          h('h3', { className: 'dsh-enhance-settings-group-title' }, translate('sStrength')),
          h('div', { className: 'dsh-enhance-settings-card' },
            h('div', { className: 'dsh-enhance-settings-strengths', role: 'radiogroup', 'aria-label': translate('sStrength') },
              STRENGTH_KEYS.map(([value, nameKey, descKey]) => h('button', {
                key: value,
                type: 'button',
                role: 'radio',
                'aria-checked': form.strength === value,
                className: 'dsh-enhance-settings-strength',
                onClick: () => {
                  setForm({ ...form, strength: value });
                  setNotice('');
                  setNoticeState('');
                },
              },
                h('span', { className: 'dsh-enhance-settings-strength-name' }, translate(nameKey)),
                h('span', { className: 'dsh-enhance-settings-strength-desc' }, translate(descKey)),
              )),
            ),
            h('p', { className: 'dsh-enhance-settings-hint' }, translate('sStrengthHint')),
          ),
        ),
        h('section', { className: 'dsh-enhance-settings-group' },
          h('h3', { className: 'dsh-enhance-settings-group-title' }, translate('sModel')),
          h('div', { className: 'dsh-enhance-settings-card' },
            h('select', { className: 'dsh-enhance-settings-select', 'aria-label': translate('sModel'), value: modelValue, onChange: changeModel }, options),
            h('p', { className: 'dsh-enhance-settings-hint' }, translate('sModelHint')),
            h('p', { className: 'dsh-enhance-settings-hint' }, `${translate('sModelCurrent')}: ${defaultLabel}`),
          ),
        ),
        h('section', { className: 'dsh-enhance-settings-group' },
          h('h3', { className: 'dsh-enhance-settings-group-title' }, translate('sRules')),
          h('div', { className: 'dsh-enhance-settings-card' },
            h('textarea', {
              className: 'dsh-enhance-settings-textarea',
              'aria-label': translate('sRules'),
              placeholder: translate('sRulesPlaceholder'),
              value: form.rules,
              rows: 5,
              maxLength: 4000,
              onChange: (event) => {
                setForm({ ...form, rules: event.target.value });
                setNotice('');
                setNoticeState('');
              },
            }),
            h('p', { className: 'dsh-enhance-settings-hint' }, translate('sRulesHint')),
          ),
        ),
        h('div', { className: 'dsh-enhance-settings-actions' },
          h('button', { type: 'button', className: 'dsh-enhance-settings-save', disabled: saving || !dirty || undefined, onClick: onSave }, saving ? translate('sSaving') : translate('sSave')),
          h('button', { type: 'button', className: 'dsh-enhance-settings-reset', disabled: saving || undefined, onClick: onReset }, translate('sReset')),
          notice !== ''
            ? h('span', { className: 'dsh-enhance-settings-notice', 'data-state': noticeState === '' ? undefined : noticeState, role: 'status' }, notice)
            : (dirty ? h('span', { className: 'dsh-enhance-settings-notice' }, translate('sUnsaved')) : null),
        ),
      );
    }

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        ctx.effect(() => {
          const tag = document.createElement('style');
          tag.dataset.plugin = NAMESPACE;
          tag.textContent = STYLE;
          document.head.appendChild(tag);
          return () => {
            tag.remove();
          };
        }, 'dsh-enhance-prompt: styles');

        ctx.effect(() => ctx.locale.register(NAMESPACE, DICTIONARY), 'dsh-enhance-prompt: locale');

        ctx.slots.inject('conversation.input.right', () =>
          ctx.slots.register({
            name: 'conversation.input.right',
            id: 'dsh-enhance-prompt',
            order: 20,
            locale: NAMESPACE,
          }, EnhancePromptButton),
        );

        const t = typeof ctx.locale.bind === 'function' ? ctx.locale.bind(NAMESPACE) : (key) => key;
        ctx.slots.inject('settings.section', () =>
          ctx.slots.register({
            name: 'settings.section',
            id: 'dsh-enhance-prompt',
            order: 60,
            label: () => t('sNav'),
            locale: NAMESPACE,
          }, EnhanceSettingsSection),
        );
        ctx.slots.inject('settings.section.icon', () =>
          ctx.slots.register({
            name: 'settings.section.icon',
            id: 'dsh-enhance-prompt',
            order: 60,
          }, SettingsIcon),
        );
      },
    };
  },
});
