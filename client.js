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
`;

    const selectDraft = (state) => (typeof state?.draft === 'string' ? state.draft : '');
    const selectPhase = (state) => (typeof state?.phase === 'string' ? state.phase : 'plain');

    function SparkIcon() {
      return h('svg', {
        width: 16,
        height: 16,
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

    async function requestEnhancement(draft, sessionId) {
      const payload = { draft };
      if (sessionId !== '') payload.sessionId = sessionId;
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
            throw new Error(typeof message === 'string' && message !== '' ? message : 'enhance failed');
          }
          const text = typeof json.value?.text === 'string' ? json.value.text.trim() : '';
          if (text === '') throw new Error('empty result');
          return text;
        } catch (error) {
          lastError = error;
          const transportFailure = error instanceof TypeError || (error instanceof Error && error.name === 'AbortError');
          if (transportFailure) continue;
          throw error;
        }
      }
      throw lastError ?? new Error('enhance failed');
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

        ctx.effect(() => ctx.locale.register(NAMESPACE, LOCALE), 'dsh-enhance-prompt: locale');

        ctx.slots.inject('conversation.input.right', () =>
          ctx.slots.register({
            name: 'conversation.input.right',
            id: 'dsh-enhance-prompt',
            order: 20,
            locale: NAMESPACE,
          }, EnhancePromptButton),
        );
      },
    };
  },
});
