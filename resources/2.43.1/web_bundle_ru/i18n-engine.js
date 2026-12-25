/**
 * Antigravity 2.0 Universal Localization Engine
 */
(function () {
  'use strict';

  const LANG = window.__AGY_LANG || {};
  const DICT = LANG.dict || {};
  const RULES = Array.isArray(LANG.rules) ? LANG.rules : [];
  const UI = LANG.ui || {};
  const DEFAULT_PROMPTS = Array.isArray(LANG.defaultPrompts) ? LANG.defaultPrompts : [];
  const PLUGIN_DICT = (LANG.pluginsDict && typeof LANG.pluginsDict === 'object') ? LANG.pluginsDict : {};
  const HAS_PLUGIN_DICT = Object.keys(PLUGIN_DICT).length > 0;
  const NATIVE_I18N_LOCALES = new Set(['en', 'fr', 'de', 'it', 'zh-CN', 'zh-TW', 'vi', 'ko', 'ja', 'pt-BR', 'es', 'ru', 'id', 'th', 'tr', 'uk', 'pl']);
  const USE_NATIVE_I18N = NATIVE_I18N_LOCALES.has(LANG.code || 'ru');
  window.__ruNativeI18n = USE_NATIVE_I18N;

  if (typeof document !== 'undefined' && document.documentElement && LANG.htmlLang) {
    document.documentElement.lang = LANG.htmlLang;
  }

  window.__ruT = function (key, fallback) {
    return (UI && UI[key]) || fallback || key;
  };
  window.__ruFormatQuestions = function (n) {
    if (typeof LANG.formatQuestions === 'function') return LANG.formatQuestions(n);
    return n + ' ' + (n === 1 ? 'question' : 'questions');
  };
  window.__ruFormatEmptySearch = function (pluralLabel, query) {
    if (typeof LANG.formatEmptySearch === 'function') return LANG.formatEmptySearch(pluralLabel, query);
    return 'No ' + pluralLabel + ' matching \u201c' + query + '\u201d.';
  };
  window.__ruFormatEmptyList = function (pluralLabel) {
    if (typeof LANG.formatEmptyList === 'function') return LANG.formatEmptyList(pluralLabel);
    return 'No ' + pluralLabel + ' yet';
  };
  window.__agyI18n = {
    t: window.__ruT,
    formatQuestions: window.__ruFormatQuestions,
    formatEmptySearch: window.__ruFormatEmptySearch,
    formatEmptyList: window.__ruFormatEmptyList,
    lang: LANG.code || 'en'
  };

  const IGNORE_TAGS = new Set([
    'SCRIPT', 'STYLE', 'CODE', 'PRE', 'TEXTAREA', 'INPUT'
  ]);

  function isIgnored(node) {
    if (!node) return true;
    let el = node.nodeType === Node.ELEMENT_NODE ? node : node.parentElement;
    const inPrismSettings = Boolean(el && el.closest && el.closest('#ag-cs-settings-sec'));
    while (el) {
      if (IGNORE_TAGS.has(el.tagName)) return true;
      if (
        el.classList &&
        (el.classList.contains('token') ||
         el.classList.contains('prism') ||
         el.classList.contains('monaco-editor') ||
         el.classList.contains('cm-editor') ||
         el.classList.contains('xterm') ||
         (inPrismSettings &&
          (el.classList.contains('ag-cs-settings-ver') ||
           el.classList.contains('ag-cs-repo-chip') ||
           el.classList.contains('ag-cs-credit-repo') ||
           el.classList.contains('ag-cs-thought-cache-badge'))))
      ) {
        return true;
      }
      if (
        el.getAttribute &&
        (el.getAttribute('data-notranslate') !== null ||
         (inPrismSettings && el.getAttribute('data-ag-cs-repo-status') !== null) ||
         (!inPrismSettings &&
          (el.getAttribute('data-no-translate') !== null ||
           el.getAttribute('data-ag-no-i18n') !== null ||
           el.getAttribute('data-agy-no-translate') !== null ||
           el.getAttribute('data-ag-localization-skip') !== null ||
           el.getAttribute('data-ag-owned') === '1')))
      ) {
        return true;
      }
      el = el.parentElement;
    }
    return false;
  }

  const seenTextNodes = new WeakMap();

  function translateString(text) {
    if (typeof text !== 'string') return null;
    const trimmed = text.trim();
    if (!trimmed) return null;

    if (/[A-Za-z]/.test(trimmed)) {
      for (let i = 0; i < RULES.length; i++) {
        const match = trimmed.match(RULES[i].regex);
        if (match) {
          const startSpace = text.match(/^\s*/)[0];
          const endSpace = text.match(/\s*$/)[0];
          return startSpace + RULES[i].replace(match) + endSpace;
        }
      }
    }

    if (DICT[trimmed]) {
      const startSpace = text.match(/^\s*/)[0];
      const endSpace = text.match(/\s*$/)[0];
      return startSpace + DICT[trimmed] + endSpace;
    }

    return null;
  }

  window.__agyTranslateString = translateString;

  function syncAppearanceHeading(el, val) {
    if (!el || el.nodeType !== Node.ELEMENT_NODE || el.tagName !== 'H2') return false;
    if (typeof val === 'string' && val.trim() === 'Appearance') {
      const trans = translateString(val);
      if (trans && trans.trim() !== 'Appearance') {
        const label = trans.trim();
        if (el.getAttribute('data-ru-appearance-label') !== label) {
          el.setAttribute('data-ru-appearance-label', label);
        }
        if (el.getAttribute('aria-label') !== label) {
          el.setAttribute('aria-label', label);
        }
        return true;
      }
    }
    if (el.hasAttribute && el.hasAttribute('data-ru-appearance-label')) {
      el.removeAttribute('data-ru-appearance-label');
      el.removeAttribute('aria-label');
    }
    return false;
  }

  function translateNode(node) {
    if (!node) return;
    if (node.nodeType === Node.TEXT_NODE) {
      const cur = node.nodeValue;
      if (!cur || seenTextNodes.get(node) === cur) return;
      if (isIgnored(node)) {
        seenTextNodes.set(node, cur);
        return;
      }
      if (syncAppearanceHeading(node.parentElement, cur)) {
        seenTextNodes.set(node, cur);
        return;
      }
      const translated = translateString(cur);
      if (translated && translated !== cur) {
        node.nodeValue = translated;
        seenTextNodes.set(node, translated);
      } else {
        seenTextNodes.set(node, cur);
      }
    } else if (node.nodeType === Node.ELEMENT_NODE) {
      // INPUT и TEXTAREA в IGNORE_TAGS, чтобы не трогать набранный текст. Но их подсказки
      // (placeholder, title) переводить нужно, поэтому для полей проверяем только предков.
      const isField = node.tagName === 'INPUT' || node.tagName === 'TEXTAREA';
      if (isIgnored(isField ? node.parentElement : node)) return;

      if (node.hasAttribute('placeholder')) {
        const trans = translateString(node.getAttribute('placeholder'));
        if (trans) node.setAttribute('placeholder', trans);
      }
      if (node.hasAttribute('title')) {
        const trans = translateString(node.getAttribute('title'));
        if (trans) node.setAttribute('title', trans);
      }
      if (node.hasAttribute('aria-label')) {
        const trans = translateString(node.getAttribute('aria-label'));
        if (trans) node.setAttribute('aria-label', trans);
      }

      // Модальное окно коммита (локализуется языковым пакетом)
      if (node.tagName === 'SPAN' && node.childNodes && node.childNodes.length === 6 && typeof LANG.formatCommitModal === 'function') {
        const c0 = node.childNodes[0], c1 = node.childNodes[1], c2 = node.childNodes[2],
              c3 = node.childNodes[3], c4 = node.childNodes[4], c5 = node.childNodes[5];
        if (
          c0.nodeType === Node.TEXT_NODE &&
          c2.nodeType === Node.TEXT_NODE &&
          c4.nodeType === Node.TEXT_NODE &&
          c5.nodeType === Node.TEXT_NODE &&
          LANG.formatCommitModal(c0, c1, c2, c3, c4, c5)
        ) {
          return;
        }
      }

      for (let child = node.firstChild; child; child = child.nextSibling) {
        translateNode(child);
      }
    }
  }

  if (!USE_NATIVE_I18N) try {
    const origNodeValueDesc = Object.getOwnPropertyDescriptor(Node.prototype, 'nodeValue');
    if (origNodeValueDesc && origNodeValueDesc.set) {
      const origSet = origNodeValueDesc.set;
      Object.defineProperty(Node.prototype, 'nodeValue', {
        get: origNodeValueDesc.get,
        set: function (val) {
          if (this.nodeType === Node.TEXT_NODE && typeof val === 'string' && !isIgnored(this)) {
            if (!syncAppearanceHeading(this.parentElement, val)) {
              const trans = translateString(val);
              if (trans) val = trans;
            }
          }
          return origSet.call(this, val);
        },
        configurable: true,
        enumerable: true
      });
    }

    const origTextContentDesc = Object.getOwnPropertyDescriptor(Node.prototype, 'textContent');
    if (origTextContentDesc && origTextContentDesc.set) {
      const origTextSet = origTextContentDesc.set;
      Object.defineProperty(Node.prototype, 'textContent', {
        get: origTextContentDesc.get,
        set: function (val) {
          if (typeof val === 'string' && !isIgnored(this)) {
            if (!syncAppearanceHeading(this, val)) {
              const trans = translateString(val);
              if (trans) val = trans;
            }
          }
          return origTextSet.call(this, val);
        },
        configurable: true,
        enumerable: true
      });
    }
  } catch (e) {
    console.warn('[i18n-engine] Hook setup error:', e);
  }

  function isCustomizationsPath() {
    try {
      return typeof location !== 'undefined' && typeof location.pathname === 'string' && location.pathname.startsWith('/customizations');
    } catch {
      return false;
    }
  }

  function translatePluginString(text) {
    if (!HAS_PLUGIN_DICT || typeof text !== 'string') return null;
    const trimmed = text.trim();
    if (!trimmed) return null;
    const mapped = Object.prototype.hasOwnProperty.call(PLUGIN_DICT, trimmed) ? PLUGIN_DICT[trimmed] : null;
    if (!mapped || mapped === trimmed) return null;
    const startSpace = text.match(/^\s*/)[0];
    const endSpace = text.match(/\s*$/)[0];
    return startSpace + mapped + endSpace;
  }

  function translatePluginNode(node) {
    if (!node || !HAS_PLUGIN_DICT) return;
    if (node.nodeType === Node.TEXT_NODE) {
      if (isIgnored(node)) return;
      const val = node.nodeValue;
      const trans = translatePluginString(val);
      if (trans && trans !== val) node.nodeValue = trans;
      return;
    }
    if (node.nodeType === Node.ELEMENT_NODE) {
      if (isIgnored(node)) return;
      for (let child = node.firstChild; child; child = child.nextSibling) {
        translatePluginNode(child);
      }
    }
  }

  function startPluginOverlayObserver() {
    if (!HAS_PLUGIN_DICT) return;
    const runScan = () => {
      if (isCustomizationsPath() && document.body) {
        translatePluginNode(document.body);
      }
    };
    const pluginObserver = new MutationObserver((mutations) => {
      if (!isCustomizationsPath()) return;
      for (let i = 0; i < mutations.length; i++) {
        const m = mutations[i];
        if (m.type === 'childList') {
          for (let j = 0; j < m.addedNodes.length; j++) {
            translatePluginNode(m.addedNodes[j]);
          }
        } else if (m.type === 'characterData') {
          translatePluginNode(m.target);
        }
      }
    });
    pluginObserver.observe(document.documentElement, {
      childList: true,
      subtree: true,
      characterData: true
    });
    try {
      const origPush = history.pushState;
      if (typeof origPush === 'function') {
        history.pushState = function () {
          const ret = origPush.apply(this, arguments);
          setTimeout(runScan, 0);
          return ret;
        };
      }
      const origReplace = history.replaceState;
      if (typeof origReplace === 'function') {
        history.replaceState = function () {
          const ret = origReplace.apply(this, arguments);
          setTimeout(runScan, 0);
          return ret;
        };
      }
    } catch {}
    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
      window.addEventListener('popstate', () => setTimeout(runScan, 0));
    }
    runScan();
  }

  function startObserver() {
    if (USE_NATIVE_I18N) {
      ensureCompatStyles();
      startPluginOverlayObserver();
      return;
    }
    const observer = new MutationObserver((mutations) => {
      for (let i = 0; i < mutations.length; i++) {
        const m = mutations[i];
        if (m.type === 'childList') {
          for (let j = 0; j < m.addedNodes.length; j++) {
            translateNode(m.addedNodes[j]);
          }
        } else if (m.type === 'characterData') {
          translateNode(m.target);
        } else if (m.type === 'attributes') {
          if (['placeholder', 'title', 'aria-label', 'data-tooltip', 'data-title', 'data-tip'].includes(m.attributeName)) {
            const isField = m.target && (m.target.tagName === 'INPUT' || m.target.tagName === 'TEXTAREA');
            if (!isIgnored(isField ? m.target.parentElement : m.target)) {
              const val = m.target.getAttribute(m.attributeName);
              const trans = translateString(val);
              if (trans && trans !== val) {
                m.target.setAttribute(m.attributeName, trans);
              }
            }
          }
        }
      }
    });

    observer.observe(document.documentElement, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ['placeholder', 'title', 'aria-label', 'data-tooltip', 'data-title', 'data-tip']
    });

    ensureCompatStyles();
    translateNode(document.body || document.documentElement);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', startObserver);
  } else {
    startObserver();
  }

  (function initRuSettingsStore() {
    const STORAGE_KEY = 'antigravity_ru_settings_v1';
    const DEFAULTS = {
      projectCollections: true,
      homeActivityCard: true,
      contextIndicator: true,
      quickPrompts: true,
      exportChat: true,
      pasteAsFile: true,
      largeFileAsPath: true,
      sidebarModeSplit: true,
      sidebarMode: 'code',
      homeActivityCollapsed: false,
      homeActivityTab: 'activity'
    };
    const listeners = new Set();
    let version = 0;

    function normalize(raw) {
      const out = Object.assign({}, DEFAULTS);
      if (raw && typeof raw === 'object') {
        for (const k of Object.keys(DEFAULTS)) {
          if (Object.prototype.hasOwnProperty.call(raw, k)) {
            if (typeof DEFAULTS[k] === 'boolean') out[k] = !!raw[k];
            else if (typeof raw[k] === 'string') out[k] = raw[k];
          }
        }
      }
      return out;
    }

    let state = (() => {
      try {
        const s = localStorage.getItem(STORAGE_KEY);
        if (s) return normalize(JSON.parse(s));
      } catch {}
      return Object.assign({}, DEFAULTS);
    })();

    function notify() {
      version += 1;
      listeners.forEach(fn => { try { fn(version); } catch {} });
    }

    function writeCache(st) {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(st)); } catch {}
    }

    try {
      if (window.antigravityI18n && typeof window.antigravityI18n.getSettings === 'function') {
        Promise.resolve(window.antigravityI18n.getSettings()).then((remote) => {
          if (!remote || typeof remote !== 'object') return;
          state = normalize(Object.assign({}, state, remote));
          writeCache(state);
          notify();
        }).catch(() => {});
      }
      if (window.antigravityI18n && typeof window.antigravityI18n.onSettingsChanged === 'function') {
        window.antigravityI18n.onSettingsChanged((remote) => {
          if (!remote || typeof remote !== 'object') return;
          state = normalize(Object.assign({}, state, remote));
          writeCache(state);
          notify();
        });
      }
    } catch {}

    window.__ruSettings = {
      get() { return state; },
      getVersion() { return version; },
      isEnabled(key) { return state[key] !== false; },
      set(patch) {
        if (!patch || typeof patch !== 'object') return;
        state = normalize(Object.assign({}, state, patch));
        writeCache(state);
        notify();
        try {
          if (window.antigravityI18n && typeof window.antigravityI18n.saveSettings === 'function') {
            Promise.resolve(window.antigravityI18n.saveSettings(patch)).catch(() => {});
          }
        } catch {}
      },
      subscribe(fn) {
        listeners.add(fn);
        return () => listeners.delete(fn);
      },
      useVersion(D) {
        const [v, setV] = D.useState(() => version);
        D.useEffect(() => {
          const unsub = this.subscribe(setV);
          setV(version);
          return unsub;
        }, []);
        return v;
      }
    };
  })();

  function ensureCompatStyles() {
    if (
      typeof document === 'undefined' ||
      !document.head ||
      typeof document.getElementById !== 'function' ||
      typeof document.createElement !== 'function'
    ) {
      return;
    }
    try {
      const cssText = [
        '[data-ru-popover] { margin: 0; inset: auto; padding: 0; }',
        '[data-ru-popover]::backdrop { background: transparent; pointer-events: none; }',
        'html[data-ag-cs-style][data-ag-cs-composer="on"] #root .agy-composer-footer [data-ru-composer-btn] { width: 28px !important; height: 28px !important; min-width: 28px !important; min-height: 28px !important; padding: 0 !important; border-radius: 999px !important; color: var(--secondary-foreground); }',
        '#root [data-ru-popover] { display: flex !important; flex-direction: column !important; align-items: stretch !important; padding: 0 !important; margin: 0; overflow: hidden !important; box-sizing: border-box; }',
        '#root [data-ru-popover="prompts"] { width: 320px; max-width: calc(100vw - 16px); }',
        '#root [data-ru-popover="export"] { width: 288px; max-width: calc(100vw - 16px); }',
        '#root [data-ru-popover] [data-ru-popover-header] { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 10px 12px; border-bottom: 1px solid color-mix(in srgb, var(--border) 50%, transparent); flex-shrink: 0; }',
        '#root [data-ru-popover] [data-ru-popover-header] > div { display: flex; align-items: center; gap: 6px; min-width: 0; }',
        '#root [data-ru-popover] [data-ru-popover-badge] { display: inline-flex; align-items: center; justify-content: center; padding: 2px 8px; border-radius: 9999px; font-size: 11px; line-height: 15px; flex-shrink: 0; }',
        '#root [data-ru-popover] [data-ru-popover-search] { padding: 8px 10px; border-bottom: 1px solid color-mix(in srgb, var(--border) 40%, transparent); flex-shrink: 0; }',
        '#root [data-ru-popover] [data-ru-search-box] { display: flex; align-items: center; gap: 8px; height: 32px; padding: 0 10px; border-radius: 8px; background: color-mix(in srgb, var(--secondary) 40%, transparent); border: 1px solid color-mix(in srgb, var(--border) 60%, transparent); box-sizing: border-box; }',
        '#root [data-ru-popover] [data-ru-search-box]:focus-within { border-color: var(--border); }',
        '#root [data-ru-popover] [data-ru-search-box] input { width: 100%; min-width: 0; border: none !important; outline: none !important; box-shadow: none !important; background: transparent !important; padding: 0 !important; margin: 0 !important; font-size: 12px; line-height: 16px; color: var(--foreground); }',
        '#root [data-ru-popover] [data-ru-search-box] input:focus, #root [data-ru-popover] [data-ru-search-box] input:focus-visible { border: none !important; outline: none !important; box-shadow: none !important; }',
        '#root [data-ru-popover] [data-ru-prompt-list] { display: flex; flex-direction: column; align-items: stretch; gap: 2px; padding: 6px; overflow-y: auto; max-height: 240px; flex: 1 1 auto; min-height: 0; }',
        '#root [data-ru-popover] button[data-ru-prompt-item] { display: flex !important; flex-direction: column !important; align-items: stretch !important; width: 100%; flex-shrink: 0 !important; min-height: 0 !important; padding: 8px 10px !important; gap: 2px !important; border-radius: 8px; text-align: left; border: none; background: transparent; cursor: pointer; box-sizing: border-box; }',
        '#root [data-ru-popover] button[data-ru-prompt-item]:hover { background: color-mix(in srgb, var(--muted) 70%, transparent); }',
        '#root [data-ru-popover] button[data-ru-prompt-item] > div { display: flex; align-items: center; justify-content: space-between; gap: 8px; width: 100%; min-width: 0; }',
        '#root [data-ru-popover] [data-ru-prompt-tag] { display: inline-flex; align-items: center; padding: 2px 6px; border-radius: 9999px; font-size: 10px; line-height: 14px; flex-shrink: 0; }',
        '#root [data-ru-popover] [data-ru-prompt-desc] { display: block; font-size: 11px; line-height: 15px; color: var(--muted-foreground); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; width: 100%; flex-shrink: 0; }',
        '#root [data-ru-popover] [data-ru-prompt-preview] { display: block; font-size: 11px; line-height: 15px; color: color-mix(in srgb, var(--muted-foreground) 80%, transparent); font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; width: 100%; flex-shrink: 0; }',
        '#root [data-ru-popover] [data-ru-popover-footer] { padding: 6px; border-top: 1px solid color-mix(in srgb, var(--border) 50%, transparent); flex-shrink: 0; }',
        '#root [data-ru-popover] button[data-ru-popover-footer-btn] { display: flex !important; align-items: center !important; justify-content: space-between !important; width: 100%; font-size: 12px !important; line-height: 16px !important; min-height: 30px !important; padding: 6px 10px !important; gap: 8px !important; border-radius: 8px; box-sizing: border-box; }',
        '#root [data-ru-popover] [data-ru-export-body] { display: flex; flex-direction: column; align-items: stretch; gap: 8px; padding: 10px; }',
        '#root [data-ru-popover] [data-ru-export-label] { padding: 0 2px; font-size: 10px; line-height: 14px; font-weight: 500; text-transform: uppercase; letter-spacing: 0.05em; color: var(--muted-foreground); }',
        '#root [data-ru-popover] [data-ru-export-modes] { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 6px; }',
        '#root [data-ru-popover] button[data-ru-export-mode] { display: flex; align-items: center; justify-content: space-between; font-size: 11px !important; line-height: 15px !important; min-height: 28px !important; padding: 5px 8px !important; gap: 6px !important; border-radius: 8px; box-sizing: border-box; }',
        '#root [data-ru-popover] button[data-ru-export-mode][data-selected="0"] { background: color-mix(in srgb, var(--muted) 30%, transparent); }',
        '#root [data-ru-popover] button[data-ru-export-mode][data-selected="0"]:hover { background: color-mix(in srgb, var(--muted) 70%, transparent); }',
        '#root [data-ru-popover] [data-ru-export-actions] { display: flex; flex-direction: column; gap: 6px; padding-top: 2px; }',
        '#root [data-ru-popover] button[data-ru-export-action] { display: flex; align-items: center; justify-content: center; width: 100%; font-size: 12px !important; line-height: 16px !important; min-height: 32px !important; height: 32px !important; padding: 0 12px !important; gap: 8px !important; border-radius: 8px; box-sizing: border-box; }',
        '#root [data-ru-popover] button[data-ru-export-action="download"] { border: 1px solid color-mix(in srgb, var(--border) 60%, transparent); }',
        '#root [data-ru-popover] button[data-ru-export-action="download"]:hover { background: color-mix(in srgb, var(--secondary) 80%, transparent); }',
        '#root [data-ru-popover] [data-ru-export-switch-row] { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding-top: 10px; margin-top: 2px; border-top: 1px solid color-mix(in srgb, var(--border) 50%, transparent); }',
        '#root [data-ru-popover] button[role="switch"] { min-height: 16px !important; height: 16px !important; width: 28px !important; padding: 0 !important; border-radius: 9999px !important; gap: 0 !important; flex-shrink: 0 !important; }',
        '#root [data-ru-popover] button[data-ru-clear-btn] { min-height: 20px !important; height: 20px !important; width: 20px !important; padding: 0 !important; border-radius: 6px !important; gap: 0 !important; display: inline-flex !important; align-items: center !important; justify-content: center !important; flex-shrink: 0 !important; border: none !important; background: transparent !important; }',
        'h2[data-ru-appearance-label] { font-size: 0 !important; line-height: 0 !important; }',
        'h2[data-ru-appearance-label]::before { content: attr(data-ru-appearance-label); font-size: 1.5rem; line-height: 2rem; font-weight: inherit; color: inherit; }',
        'h2.text-xl[data-ru-appearance-label]::before { font-size: 1.25rem; line-height: 1.75rem; }',
        'h2.text-lg[data-ru-appearance-label]::before { font-size: 1.125rem; line-height: 1.75rem; }',
        'h2.text-base[data-ru-appearance-label]::before { font-size: 1rem; line-height: 1.5rem; }',
        '[data-ru-collections-bar] { display: flex; flex-direction: column; gap: 5px; padding: 4px 6px 6px; }',
        '[data-ru-col-icon-row] { display: flex; flex-wrap: nowrap; align-items: center; gap: 4px; overflow-x: auto; scrollbar-width: none; }',
        '[data-ru-mode-tabs] { display: grid; grid-template-columns: 1fr 1fr; gap: 2px; padding: 2px; margin: 0 0 4px 0; border-radius: 8px; background: color-mix(in srgb, var(--secondary) 65%, transparent); border: 1px solid color-mix(in srgb, var(--border) 50%, transparent); box-sizing: border-box; }',
        '[data-ru-mode-tab] { display: inline-flex; align-items: center; justify-content: center; gap: 5px; height: 24px; padding: 0 8px; border: none; border-radius: 6px; background: transparent; color: var(--muted-foreground); font-size: 11.5px; font-weight: 500; cursor: pointer; transition: background-color 0.12s ease, color 0.12s ease; }',
        '[data-ru-mode-tab]:hover { color: var(--foreground); }',
        '[data-ru-mode-tab][data-active="1"] { background: var(--card); color: var(--foreground); box-shadow: 0 1px 2px rgba(0, 0, 0, 0.2); }',
        '[data-ru-tooltip] { position: fixed; z-index: 2147483647; pointer-events: none; background: var(--popover, var(--card)); color: var(--popover-foreground, var(--foreground)); border: 1px solid color-mix(in srgb, var(--border) 85%, transparent); border-radius: 6px; padding: 4px 8px; font-size: 11px; line-height: 14px; font-weight: 500; box-shadow: 0 6px 18px rgba(0, 0, 0, 0.42); white-space: nowrap; }',
        '[data-ru-col-icon-row]::-webkit-scrollbar { display: none; }',
        '[data-ru-col-chip] { display: inline-flex; align-items: center; justify-content: center; width: 26px; height: 24px; padding: 0; border-radius: 7px; border: 1px solid color-mix(in srgb, var(--border) 55%, transparent); background: transparent; color: var(--muted-foreground); cursor: pointer; flex-shrink: 0; transition: background-color 0.12s ease, color 0.12s ease, border-color 0.12s ease; }',
        '[data-ru-col-chip]:hover { background: color-mix(in srgb, var(--muted) 70%, transparent); color: var(--foreground); }',
        '[data-ru-col-chip][data-active="1"] { background: var(--secondary); color: var(--foreground); border-color: var(--border); }',
        '[data-ru-col-chip-count] { font-size: 10px; opacity: 0.72; flex-shrink: 0; }',
        '[data-ru-col-add-chip] { display: inline-flex; align-items: center; justify-content: center; width: 24px; height: 24px; padding: 0; border-radius: 7px; border: 1px dashed color-mix(in srgb, var(--border) 75%, transparent); background: transparent; color: var(--muted-foreground); cursor: pointer; flex-shrink: 0; }',
        '[data-ru-col-add-chip]:hover { color: var(--foreground); border-color: var(--border); background: color-mix(in srgb, var(--muted) 60%, transparent); }',
        '[data-ru-col-picker] { display: flex; flex-wrap: nowrap; align-items: center; gap: 3px; overflow-x: auto; scrollbar-width: none; padding: 2px 0; }',
        '[data-ru-col-picker]::-webkit-scrollbar { display: none; }',
        '[data-ru-col-pick-btn] { display: inline-flex; align-items: center; justify-content: center; width: 22px; height: 22px; padding: 0; border-radius: 6px; border: 1px solid transparent; background: transparent; color: var(--muted-foreground); cursor: pointer; flex-shrink: 0; }',
        '[data-ru-col-pick-btn]:hover { background: color-mix(in srgb, var(--muted) 70%, transparent); color: var(--foreground); }',
        '[data-ru-col-pick-btn][data-selected="1"] { background: var(--secondary); color: var(--foreground); border-color: var(--border); }',
        '[data-ru-col-modal-backdrop] { position: fixed; inset: 0; z-index: 2147483000; background: rgba(0, 0, 0, 0.55); display: flex; align-items: center; justify-content: center; padding: 16px; }',
        '[data-ru-col-modal] { width: 320px; max-width: calc(100vw - 32px); padding: 14px; border-radius: 12px; border: 1px solid var(--border); background: var(--popover, var(--card)); color: var(--foreground); box-shadow: 0 18px 48px rgba(0, 0, 0, 0.48); display: flex; flex-direction: column; gap: 10px; box-sizing: border-box; font-family: inherit; }',
        '[data-ru-col-modal-title] { font-size: 13px; font-weight: 600; color: var(--foreground); margin: 0; }',
        '[data-ru-col-modal-input] { width: 100%; height: 32px; padding: 0 10px; border-radius: 8px; border: 1px solid var(--border); background: var(--background, var(--card)); color: var(--foreground); font-size: 12.5px; outline: none; box-sizing: border-box; }',
        '[data-ru-col-modal-input]:focus { border-color: var(--primary, #6366f1); }',
        '[data-ru-col-modal-icons] { display: grid; grid-template-columns: repeat(5, 1fr); gap: 6px; }',
        '[data-ru-col-modal-icons] [data-ru-col-pick-btn] { width: 100%; height: 30px; border-radius: 7px; border: 1px solid color-mix(in srgb, var(--border) 50%, transparent); }',
        '[data-ru-col-modal-icons] [data-ru-col-pick-btn][data-selected="1"] { background: var(--secondary); border-color: var(--primary, var(--border)); }',
        '[data-ru-col-modal-actions] { display: flex; align-items: center; justify-content: flex-end; gap: 8px; margin-top: 2px; }',
        '[data-ru-col-modal-btn] { height: 28px; padding: 0 12px; border-radius: 7px; font-size: 12px; font-weight: 500; border: 1px solid var(--border); background: transparent; color: var(--foreground); cursor: pointer; }',
        '[data-ru-col-modal-btn]:hover { background: color-mix(in srgb, var(--muted) 65%, transparent); }',
        '[data-ru-col-modal-btn][data-primary="1"] { background: var(--foreground); color: var(--background); border-color: transparent; }',
        '[data-ru-col-modal-btn][data-primary="1"]:hover { opacity: 0.9; }',
        '[data-ru-col-header] { display: flex; align-items: center; justify-content: space-between; gap: 6px; height: 26px; padding: 0 6px; margin-top: 4px; border-radius: 6px; color: var(--muted-foreground); font-size: 11px; font-weight: 500; user-select: none; }',
        '[data-ru-col-header]:hover { background: color-mix(in srgb, var(--muted) 45%, transparent); color: var(--foreground); }',
        '[data-ru-col-header-main] { display: flex; align-items: center; gap: 5px; min-width: 0; flex: 1 1 auto; background: transparent; border: none; padding: 0; color: inherit; font: inherit; cursor: pointer; text-align: left; }',
        '[data-ru-col-header-actions] { display: inline-flex; align-items: center; gap: 2px; opacity: 0; transition: opacity 0.12s ease; flex-shrink: 0; }',
        '[data-ru-col-header]:hover [data-ru-col-header-actions], [data-ru-col-header]:focus-within [data-ru-col-header-actions] { opacity: 1; }',
        '[data-ru-col-icon-btn] { display: inline-flex; align-items: center; justify-content: center; width: 20px; height: 20px; padding: 0; border: none; border-radius: 5px; background: transparent; color: var(--muted-foreground); cursor: pointer; }',
        '[data-ru-col-icon-btn]:hover { background: color-mix(in srgb, var(--muted) 80%, transparent); color: var(--foreground); }',
        '[data-ru-col-inline-form] { display: flex; align-items: center; gap: 4px; width: 100%; padding: 2px 0; }',
        '[data-ru-col-input] { flex: 1 1 auto; min-width: 0; height: 24px; padding: 0 8px; border-radius: 6px; border: 1px solid var(--border); background: var(--card); color: var(--foreground); font-size: 11px; outline: none; }',
        '[data-ru-col-empty] { padding: 8px 10px; font-size: 11px; line-height: 15px; color: var(--muted-foreground); opacity: 0.85; }',
        '[data-ru-ctx-actions] { padding: 8px 12px; border-top: 1px solid color-mix(in srgb, var(--border) 50%, transparent); display: flex; flex-direction: column; gap: 6px; }',
        '[data-ru-ctx-warn] { font-size: 11px; line-height: 15px; color: var(--warning, #d4a72c); }',
        '[data-ru-ctx-compact-btn] { display: flex; align-items: center; justify-content: center; gap: 6px; width: 100%; height: 28px; padding: 0 10px; border-radius: 7px; font-size: 11.5px; font-weight: 500; border: 1px solid color-mix(in srgb, var(--border) 70%, transparent); background: color-mix(in srgb, var(--secondary) 65%, transparent); color: var(--foreground); cursor: pointer; transition: background-color 0.12s ease, opacity 0.12s ease; }',
        '[data-ru-ctx-compact-btn]:hover { background: var(--secondary); }',
        '[data-ru-ctx-compact-btn][data-urgent="1"] { background: var(--foreground); color: var(--background); border-color: transparent; }',
        '[data-ru-ctx-compact-btn][data-urgent="1"]:hover { opacity: 0.9; }',
        '[data-ru-ctx-panel] { display: flex; flex-direction: column; width: 416px; max-width: calc(100vw - 24px); box-sizing: border-box; background: var(--popover, var(--card)); color: var(--foreground); }',
        '[data-ru-ctx-main] { display: grid; grid-template-columns: 100px minmax(0, 1fr); gap: 12px; padding: 12px; align-items: stretch; }',
        '[data-ru-ctx-tube-col] { display: flex; flex-direction: column; align-items: center; justify-content: space-between; gap: 8px; padding-right: 12px; border-right: 1px solid color-mix(in srgb, var(--border) 50%, transparent); }',
        '[data-ru-ctx-tube-top] { width: 100%; display: flex; align-items: baseline; justify-content: space-between; font-size: 10.5px; font-variant-numeric: tabular-nums; color: var(--muted-foreground); }',
        '[data-ru-ctx-pct] { font-size: 13px; font-weight: 600; font-variant-numeric: tabular-nums; color: var(--foreground); }',
        '[data-ru-ctx-pct][data-tone="warn"] { color: #f59e0b; }',
        '[data-ru-ctx-pct][data-tone="high"] { color: #f43f5e; }',
        '[data-ru-ctx-tube-stage] { display: flex; align-items: center; justify-content: center; gap: 7px; width: 100%; flex: 1 1 auto; min-height: 134px; }',
        '[data-ru-ctx-tube] { position: relative; width: 34px; height: 132px; border-radius: 999px; padding: 3px; border: 1px solid color-mix(in srgb, var(--border) 85%, rgba(255,255,255,0.16)); background: color-mix(in srgb, var(--secondary) 85%, #000); box-shadow: inset 0 2px 10px rgba(0, 0, 0, 0.55); overflow: hidden; display: flex; align-items: flex-end; box-sizing: border-box; }',
        '[data-ru-ctx-tube]::after { content: ""; position: absolute; top: 6px; bottom: 6px; left: 5px; width: 4px; border-radius: 999px; background: linear-gradient(180deg, rgba(255,255,255,0.24) 0%, rgba(255,255,255,0.03) 100%); pointer-events: none; z-index: 3; }',
        '[data-ru-ctx-tube-fill] { position: relative; width: 100%; border-radius: 4px 4px 999px 999px; transition: height 0.35s cubic-bezier(0.22, 1, 0.36, 1); background: linear-gradient(180deg, #38bdf8 0%, #2563eb 70%, #1d4ed8 100%); box-shadow: 0 0 12px rgba(56, 189, 248, 0.32); }',
        '[data-ru-ctx-tube-fill][data-tone="warn"] { background: linear-gradient(180deg, #fbbf24 0%, #d97706 100%); box-shadow: 0 0 12px rgba(245, 158, 11, 0.32); }',
        '[data-ru-ctx-tube-fill][data-tone="high"] { background: linear-gradient(180deg, #fb7185 0%, #e11d48 100%); box-shadow: 0 0 12px rgba(244, 63, 94, 0.35); }',
        '[data-ru-ctx-meniscus] { position: absolute; top: -2px; left: 0; right: 0; height: 5px; border-radius: 50%; background: rgba(255, 255, 255, 0.58); box-shadow: 0 1px 4px rgba(255, 255, 255, 0.35); pointer-events: none; }',
        '[data-ru-ctx-ticks] { display: flex; flex-direction: column; justify-content: space-between; height: 114px; font-size: 9px; line-height: 10px; color: var(--muted-foreground); font-variant-numeric: tabular-nums; opacity: 0.78; }',
        '[data-ru-ctx-status] { font-size: 9.5px; letter-spacing: 0.05em; text-transform: uppercase; font-weight: 600; padding: 2px 7px; border-radius: 999px; color: #38bdf8; background: rgba(56, 189, 248, 0.12); }',
        '[data-ru-ctx-status][data-tone="warn"] { color: #f59e0b; background: rgba(245, 158, 11, 0.14); }',
        '[data-ru-ctx-status][data-tone="high"] { color: #f43f5e; background: rgba(244, 63, 94, 0.14); }',
        '[data-ru-ctx-detail-col] { display: flex; flex-direction: column; gap: 8px; min-width: 0; }',
        '[data-ru-ctx-head] { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; padding-bottom: 6px; border-bottom: 1px solid color-mix(in srgb, var(--border) 50%, transparent); }',
        '[data-ru-ctx-head-title] { font-size: 12px; font-weight: 600; color: var(--foreground); }',
        '[data-ru-ctx-head-val] { font-size: 10.5px; font-variant-numeric: tabular-nums; color: var(--muted-foreground); }',
        '[data-ru-ctx-rows] { display: flex; flex-direction: column; gap: 4px; }',
        '[data-ru-ctx-row] { display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: 11px; color: var(--muted-foreground); }',
        '[data-ru-ctx-row-left] { display: inline-flex; align-items: center; gap: 6px; min-width: 0; }',
        '[data-ru-ctx-dot] { width: 6px; height: 6px; border-radius: 999px; flex-shrink: 0; background: #38bdf8; }',
        '[data-ru-ctx-dot="conv"] { background: #60a5fa; }',
        '[data-ru-ctx-dot="conv"][data-tone="warn"] { background: #f59e0b; }',
        '[data-ru-ctx-dot="conv"][data-tone="high"] { background: #f43f5e; }',
        '[data-ru-ctx-dot="free"] { background: color-mix(in srgb, var(--muted-foreground) 40%, transparent); }',
        '[data-ru-ctx-row-val] { font-variant-numeric: tabular-nums; color: var(--foreground); font-weight: 500; }',
        '[data-ru-ctx-quotas] { padding-top: 8px; border-top: 1px solid color-mix(in srgb, var(--border) 50%, transparent); }',
        '[data-ru-ctx-quotas] > div { padding: 0 !important; }',
        '[data-ru-ctx-footer] { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 8px 12px; border-top: 1px solid color-mix(in srgb, var(--border) 50%, transparent); background: color-mix(in srgb, var(--secondary) 35%, transparent); }',
        '[data-ru-ctx-cache] { font-size: 10.5px; color: var(--muted-foreground); font-variant-numeric: tabular-nums; white-space: nowrap; }',
        '[data-ru-ctx-cache] strong { color: var(--foreground); font-weight: 500; }',
        '[data-ru-ctx-footer] [data-ru-ctx-compact-btn] { width: auto; height: 26px; padding: 0 10px; font-size: 11px; white-space: nowrap; flex-shrink: 0; }',
        '[data-ru-ctx-bar] { display: flex; width: 100%; height: 6px; border-radius: 999px; overflow: hidden; background: color-mix(in srgb, var(--muted-foreground) 18%, transparent); }',
        '[data-ru-ctx-bar-seg] { height: 100%; transition: width 0.25s ease; }',
        '[data-ru-ctx-bar-seg="instr"] { background: #38bdf8; }',
        '[data-ru-ctx-bar-seg="conv"] { background: #60a5fa; }',
        '[data-ru-ctx-bar-seg="conv"][data-tone="warn"] { background: #f59e0b; }',
        '[data-ru-ctx-bar-seg="conv"][data-tone="high"] { background: #f43f5e; }',
        '@keyframes ruSpin { to { transform: rotate(360deg); } }',
        '@keyframes ruIndeterminate { 0% { transform: translateX(-100%); } 100% { transform: translateX(300%); } }',
        '[data-ru-spin] { display: inline-block; width: 11px; height: 11px; border-radius: 999px; border: 1.5px solid currentColor; border-top-color: transparent; animation: ruSpin 0.75s linear infinite; flex-shrink: 0; }',
        '[data-ru-upd-progress] { display: flex; flex-direction: column; gap: 6px; padding: 10px 12px; border-radius: 10px; border: 1px solid color-mix(in srgb, var(--border) 80%, transparent); background: color-mix(in srgb, var(--secondary) 55%, transparent); }',
        '[data-ru-upd-progress-row] { display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: 12px; color: var(--foreground); }',
        '[data-ru-upd-progress-left] { display: inline-flex; align-items: center; gap: 7px; min-width: 0; font-weight: 500; }',
        '[data-ru-upd-progress-time] { font-size: 11px; font-variant-numeric: tabular-nums; color: var(--muted-foreground); flex-shrink: 0; }',
        '[data-ru-upd-track] { position: relative; width: 100%; height: 4px; border-radius: 999px; overflow: hidden; background: color-mix(in srgb, var(--muted-foreground) 20%, transparent); }',
        '[data-ru-upd-bar] { width: 38%; height: 100%; border-radius: 999px; background: var(--foreground); animation: ruIndeterminate 1.25s ease-in-out infinite; }',
        '[data-ru-home-card] { width: 100%; border-radius: 10px; border: 1px solid color-mix(in srgb, var(--border) 70%, transparent); background: color-mix(in srgb, var(--card) 92%, transparent); color: var(--foreground); overflow: hidden; box-sizing: border-box; }',
        '[data-ru-home-card-head] { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; padding: 8px 12px; }',
        '[data-ru-home-card-title] { display: inline-flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 500; color: var(--foreground); min-width: 0; }',
        '[data-ru-home-card-controls] { display: inline-flex; flex-wrap: wrap; align-items: center; gap: 6px; flex-shrink: 0; }',
        '[data-ru-home-tabs] { display: inline-flex; align-items: center; gap: 2px; padding: 2px; border-radius: 7px; background: color-mix(in srgb, var(--secondary) 65%, transparent); border: 1px solid color-mix(in srgb, var(--border) 45%, transparent); }',
        '[data-ru-home-tab] { border: none; background: transparent; color: var(--muted-foreground); font-size: 11px; line-height: 15px; padding: 3px 9px; border-radius: 5px; cursor: pointer; transition: background-color 0.12s ease, color 0.12s ease; }',
        '[data-ru-home-tab]:hover { color: var(--foreground); }',
        '[data-ru-home-tab][data-active="1"] { background: var(--card); color: var(--foreground); font-weight: 500; box-shadow: 0 1px 2px rgba(0,0,0,0.18); }',
        '[data-ru-home-years] { display: inline-flex; align-items: center; gap: 3px; }',
        '[data-ru-home-year-btn] { border: 1px solid transparent; background: transparent; color: var(--muted-foreground); font-size: 11px; line-height: 14px; padding: 3px 8px; border-radius: 6px; cursor: pointer; font-variant-numeric: tabular-nums; transition: background-color 0.12s ease, color 0.12s ease, border-color 0.12s ease; }',
        '[data-ru-home-year-btn]:hover { color: var(--foreground); background: color-mix(in srgb, var(--muted) 50%, transparent); }',
        '[data-ru-home-year-btn][data-active="1"] { background: var(--secondary); color: var(--foreground); border-color: var(--border); font-weight: 500; }',
        '[data-ru-home-body] { display: flex; flex-direction: column; gap: 10px; padding: 10px 12px 12px; border-top: 1px solid color-mix(in srgb, var(--border) 45%, transparent); }',
        '[data-ru-gh-summary] { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; font-size: 11.5px; color: var(--muted-foreground); font-variant-numeric: tabular-nums; }',
        '[data-ru-gh-summary] strong { color: var(--foreground); font-weight: 600; }',
        '[data-ru-gh-wrap] { display: flex; align-items: flex-start; gap: 6px; overflow-x: auto; padding-bottom: 2px; }',
        '[data-ru-gh-days] { display: grid; grid-template-rows: repeat(7, 10px); gap: 3px; padding-top: 16px; font-size: 9.5px; line-height: 10px; color: var(--muted-foreground); flex-shrink: 0; user-select: none; }',
        '[data-ru-gh-days] > span { height: 10px; display: flex; align-items: center; }',
        '[data-ru-gh-main] { display: flex; flex-direction: column; gap: 4px; min-width: 0; flex: 1 1 auto; }',
        '[data-ru-gh-months] { display: grid; grid-auto-flow: column; grid-auto-columns: 13px; gap: 0; height: 12px; font-size: 9.5px; line-height: 12px; color: var(--muted-foreground); user-select: none; }',
        '[data-ru-gh-months] > span { white-space: nowrap; overflow: visible; }',
        '[data-ru-gh-grid] { display: grid; grid-template-rows: repeat(7, 10px); grid-auto-flow: column; grid-auto-columns: 10px; gap: 3px; }',
        '[data-ru-heatmap-cell] { width: 10px; height: 10px; border-radius: 2px; background: color-mix(in srgb, var(--muted) 65%, transparent); border: 1px solid color-mix(in srgb, var(--border) 35%, transparent); box-sizing: border-box; }',
        '[data-ru-heatmap-cell]:hover { outline: 1px solid rgba(255,255,255,0.35); outline-offset: 0px; }',
        '[data-ru-heatmap-cell][data-empty="1"] { opacity: 0; pointer-events: none; }',
        '[data-ru-heatmap-cell][data-lvl="1"] { background: #0e4429; border-color: rgba(255,255,255,0.06); }',
        '[data-ru-heatmap-cell][data-lvl="2"] { background: #006d32; border-color: rgba(255,255,255,0.08); }',
        '[data-ru-heatmap-cell][data-lvl="3"] { background: #26a641; border-color: rgba(255,255,255,0.12); box-shadow: 0 0 6px rgba(38, 166, 65, 0.35); }',
        '[data-ru-heatmap-cell][data-lvl="4"] { background: #39d353; border-color: rgba(255,255,255,0.18); box-shadow: 0 0 8px rgba(57, 211, 83, 0.5); }',
        '[data-ru-gh-footer] { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; font-size: 11px; color: var(--muted-foreground); font-variant-numeric: tabular-nums; }',
        '[data-ru-gh-legend] { display: inline-flex; align-items: center; gap: 4px; font-size: 10px; color: var(--muted-foreground); }',
        '[data-ru-gh-legend] [data-ru-heatmap-cell] { width: 10px; height: 10px; }',
        '[data-ru-models-layout] { display: grid; grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr); gap: 14px; align-items: start; }',
        '@media (max-width: 720px) { [data-ru-models-layout] { grid-template-columns: minmax(0, 1fr); } }',
        '[data-ru-models-list] { display: flex; flex-direction: column; gap: 8px; min-width: 0; }',
        '[data-ru-model-row] { display: flex; flex-direction: column; gap: 4px; padding: 7px 9px; border-radius: 8px; border: 1px solid color-mix(in srgb, var(--border) 50%, transparent); background: color-mix(in srgb, var(--secondary) 35%, transparent); }',
        '[data-ru-model-top] { display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: 11.5px; }',
        '[data-ru-model-name] { font-weight: 500; color: var(--foreground); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
        '[data-ru-model-meta] { font-size: 10.5px; color: var(--muted-foreground); font-variant-numeric: tabular-nums; flex-shrink: 0; }',
        '[data-ru-model-bar] { width: 100%; height: 4px; border-radius: 999px; background: color-mix(in srgb, var(--muted) 75%, transparent); overflow: hidden; }',
        '[data-ru-model-bar-fill] { height: 100%; border-radius: 999px; background: linear-gradient(90deg, #2563eb 0%, #38bdf8 55%, #39d353 100%); box-shadow: 0 0 8px rgba(56, 189, 248, 0.35); }',
        '[data-ru-models-quotas] { border-left: 1px solid color-mix(in srgb, var(--border) 45%, transparent); padding-left: 12px; min-width: 0; }',
        '[data-ru-models-quotas] > div { padding: 0 !important; }',
        '@media (max-width: 720px) { [data-ru-models-quotas] { border-left: none; padding-left: 0; border-top: 1px solid color-mix(in srgb, var(--border) 45%, transparent); padding-top: 10px; } }'
      ].join('\n');
      const existing = document.getElementById('agy-ru-prism-compat');
      if (existing) {
        if (existing.textContent !== cssText) existing.textContent = cssText;
        return;
      }
      const style = document.createElement('style');
      style.id = 'agy-ru-prism-compat';
      style.textContent = cssText;
      document.head.appendChild(style);
    } catch {}
  }
  ensureCompatStyles();

  function useFloatingComposerPopover(D, isOpen, anchorRef, popoverRef, fallbackWidth, maxHeight) {
    const useIsoLayoutEffect = D.useLayoutEffect || D.useEffect;
    useIsoLayoutEffect(() => {
      if (!isOpen) return;
      const popEl = popoverRef.current;
      const anchorEl = anchorRef.current;
      if (!popEl || !anchorEl) return;

      let openedViaTopLayer = false;
      try {
        if (typeof popEl.showPopover === 'function') {
          if (popEl.getAttribute('popover') !== 'manual') {
            popEl.setAttribute('popover', 'manual');
          }
          if (!popEl.matches || !popEl.matches(':popover-open')) {
            popEl.showPopover();
          }
          openedViaTopLayer = true;
        }
      } catch {
        openedViaTopLayer = false;
      }

      const updatePosition = () => {
        if (!popEl || !anchorEl) return;
        const rect = anchorEl.getBoundingClientRect();
        if (!rect || (rect.width === 0 && rect.height === 0)) return;
        const vw = window.innerWidth || document.documentElement.clientWidth || 1024;
        const vh = window.innerHeight || document.documentElement.clientHeight || 768;
        const popW = popEl.offsetWidth || fallbackWidth || 300;
        const gap = 8;

        const left = Math.max(gap, Math.min(rect.left, vw - popW - gap));
        const spaceAbove = rect.top - gap;
        const spaceBelow = vh - rect.bottom - gap;
        const openAbove = spaceAbove >= 160 || spaceAbove >= spaceBelow;
        const availH = Math.max(140, (openAbove ? spaceAbove : spaceBelow) - gap);
        const clampedH = Math.min(maxHeight || 400, availH);

        popEl.style.position = 'fixed';
        popEl.style.margin = '0';
        popEl.style.right = 'auto';
        popEl.style.left = Math.round(left) + 'px';
        popEl.style.maxHeight = Math.round(clampedH) + 'px';
        if (!openedViaTopLayer) {
          popEl.style.zIndex = '9999';
        } else {
          popEl.style.zIndex = '';
        }

        if (openAbove) {
          popEl.style.top = 'auto';
          popEl.style.bottom = Math.round(Math.max(gap, vh - rect.top + gap)) + 'px';
        } else {
          popEl.style.bottom = 'auto';
          popEl.style.top = Math.round(Math.max(gap, Math.min(vh - gap - 140, rect.bottom + gap))) + 'px';
        }

        const anchorCenterX = rect.left + rect.width / 2 - left;
        const originX = Math.max(12, Math.min(popW - 12, anchorCenterX));
        popEl.style.setProperty('--ag-origin-x', Math.round(originX) + 'px');
        popEl.style.setProperty('--ag-origin-y', openAbove ? '100%' : '0%');
      };

      updatePosition();
      let rafId = 0;
      if (typeof requestAnimationFrame === 'function') {
        rafId = requestAnimationFrame(updatePosition);
      }

      window.addEventListener('resize', updatePosition);
      window.addEventListener('scroll', updatePosition, true);

      return () => {
        if (rafId && typeof cancelAnimationFrame === 'function') {
          cancelAnimationFrame(rafId);
        }
        window.removeEventListener('resize', updatePosition);
        window.removeEventListener('scroll', updatePosition, true);
        try {
          if (typeof popEl.hidePopover === 'function' && (!popEl.matches || popEl.matches(':popover-open'))) {
            popEl.hidePopover();
          }
        } catch {}
      };
    }, [isOpen]);
  }

  // =========================================================================
  // Подсистема управления пользовательскими промптами (Prompts Manager)
  // Хранилище: постоянный файл app_storage.json через window.nativeStorage
  // + localStorage как быстрый синхронный кэш для первого кадра.
  // =========================================================================
  (function initPromptsManager() {
    const STORAGE_KEY = 'antigravity_ru_prompts_v3';
    const OLD_STORAGE_KEYS = ['antigravity_ru_prompts_v2', 'antigravity_ru_prompts'];
    const listeners = new Set();
    let cachedPrompts = null;

    function sanitizePrompts(raw) {
      if (!Array.isArray(raw)) return [];
      return raw.map((x) => {
        if (!x || typeof x !== 'object') return null;
        const id = typeof x.id === 'string' && x.id.trim() ? x.id : ('prompt-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6));
        const title = typeof x.title === 'string' && x.title.trim() ? x.title.trim() : UI.untitledPrompt || 'Untitled';
        const description = typeof x.description === 'string' ? x.description.trim() : '';
        const content = typeof x.content === 'string' ? x.content : '';
        const tags = Array.isArray(x.tags)
          ? x.tags.map(t => String(t).trim()).filter(Boolean)
          : (typeof x.tags === 'string' ? x.tags.split(',').map(t => t.trim()).filter(Boolean) : []);
        const isBuiltin = !!x.isBuiltin;
        return { id, title, description, content, tags, isBuiltin };
      }).filter(Boolean);
    }

    function mergeWithUserPrompts(saved) {
      const userCustom = (saved || []).filter(p => !p.isBuiltin && !DEFAULT_PROMPTS.some(d => d.id === p.id));
      return DEFAULT_PROMPTS.concat(userCustom);
    }

    function readPrompts() {
      if (cachedPrompts !== null) return cachedPrompts;
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          cachedPrompts = sanitizePrompts(parsed);
        } else {
          for (const oldKey of OLD_STORAGE_KEYS) {
            const oldRaw = localStorage.getItem(oldKey);
            if (oldRaw) {
              const oldParsed = JSON.parse(oldRaw);
              const sanitized = sanitizePrompts(oldParsed);
              cachedPrompts = mergeWithUserPrompts(sanitized);
              try {
                localStorage.setItem(STORAGE_KEY, JSON.stringify(cachedPrompts));
              } catch {}
              break;
            }
          }
        }
      } catch {}
      if (!cachedPrompts || cachedPrompts.length === 0) {
        cachedPrompts = DEFAULT_PROMPTS.slice();
      }
      return cachedPrompts;
    }

    function notifyListeners() {
      listeners.forEach((fn) => {
        try { fn(); } catch {}
      });
    }

    function writePrompts(list) {
      cachedPrompts = list;
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
      } catch {}
      if (typeof window !== 'undefined' && window.antigravityI18n && typeof window.antigravityI18n.savePrompts === 'function') {
        try {
          window.antigravityI18n.savePrompts(list).catch(() => {});
        } catch {}
      }
      if (typeof window !== 'undefined' && window.nativeStorage && typeof window.nativeStorage.updateItems === 'function') {
        try {
          window.nativeStorage.updateItems({ [STORAGE_KEY]: list }).catch(() => {});
        } catch {}
      }
      notifyListeners();
    }

    function parseStoredList(val) {
      if (Array.isArray(val)) return val;
      if (typeof val === 'string') {
        try {
          const parsed = JSON.parse(val);
          if (Array.isArray(parsed)) return parsed;
        } catch {}
      }
      return null;
    }

    function hasCustomPrompts(list) {
      return Array.isArray(list) && list.some(p => p && !p.isBuiltin && !DEFAULT_PROMPTS.some(d => d.id === p.id));
    }

    function applyHydratedPrompts(rawList) {
      const fromDisk = sanitizePrompts(rawList);
      if (fromDisk.length === 0) return false;
      const current = readPrompts();
      if (JSON.stringify(fromDisk) !== JSON.stringify(current)) {
        cachedPrompts = fromDisk;
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(fromDisk));
        } catch {}
        notifyListeners();
      }
      return true;
    }

    function hydrateFromLegacyNativeStorage() {
      if (typeof window === 'undefined' || !window.nativeStorage || typeof window.nativeStorage.getItems !== 'function') {
        return Promise.resolve(false);
      }
      return window.nativeStorage.getItems().then((items) => {
        if (!items) return false;
        const storedList = parseStoredList(items[STORAGE_KEY]);
        if (storedList && applyHydratedPrompts(storedList)) {
          if (window.antigravityI18n && typeof window.antigravityI18n.savePrompts === 'function') {
            try { window.antigravityI18n.savePrompts(cachedPrompts).catch(() => {}); } catch {}
          }
          return true;
        }
        for (const oldKey of OLD_STORAGE_KEYS) {
          const oldList = parseStoredList(items[oldKey]);
          if (oldList) {
            const fromOldDisk = sanitizePrompts(oldList);
            const merged = mergeWithUserPrompts(fromOldDisk);
            cachedPrompts = merged;
            try {
              localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
            } catch {}
            if (window.antigravityI18n && typeof window.antigravityI18n.savePrompts === 'function') {
              try { window.antigravityI18n.savePrompts(merged).catch(() => {}); } catch {}
            }
            window.nativeStorage.updateItems({ [STORAGE_KEY]: merged }).catch(() => {});
            notifyListeners();
            return true;
          }
        }
        if (hasCustomPrompts(cachedPrompts)) {
          if (window.antigravityI18n && typeof window.antigravityI18n.savePrompts === 'function') {
            try { window.antigravityI18n.savePrompts(cachedPrompts).catch(() => {}); } catch {}
          }
          window.nativeStorage.updateItems({ [STORAGE_KEY]: cachedPrompts }).catch(() => {});
        }
        return false;
      }).catch(() => false);
    }

    function hydrateFromNativeStorage() {
      if (typeof window === 'undefined') return;
      if (window.antigravityI18n && typeof window.antigravityI18n.getPrompts === 'function') {
        window.antigravityI18n.getPrompts().then((shared) => {
          const sharedList = parseStoredList(shared);
          if (sharedList && applyHydratedPrompts(sharedList)) {
            return;
          }
          return hydrateFromLegacyNativeStorage();
        }).catch(() => hydrateFromLegacyNativeStorage());
        return;
      }
      hydrateFromLegacyNativeStorage();
    }

    if (typeof window !== 'undefined' && window.antigravityI18n && typeof window.antigravityI18n.onPromptsChanged === 'function') {
      try {
        window.antigravityI18n.onPromptsChanged((val) => {
          const rawList = parseStoredList(val);
          if (rawList) applyHydratedPrompts(rawList);
        });
      } catch {}
    }

    if (typeof window !== 'undefined' && window.nativeStorage && typeof window.nativeStorage.onChanged === 'function') {
      try {
        window.nativeStorage.onChanged((changes) => {
          if (changes && STORAGE_KEY in changes) {
            const rawList = parseStoredList(changes[STORAGE_KEY]);
            const parsed = rawList ? sanitizePrompts(rawList) : DEFAULT_PROMPTS.slice();
            const current = readPrompts();
            if (JSON.stringify(parsed) !== JSON.stringify(current)) {
              cachedPrompts = parsed;
              try {
                localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
              } catch {}
              notifyListeners();
            }
          }
        });
      } catch {}
    }

    hydrateFromNativeStorage();
    if (typeof document !== 'undefined') {
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', hydrateFromNativeStorage);
      }
      setTimeout(hydrateFromNativeStorage, 200);
      setTimeout(hydrateFromNativeStorage, 800);
    }

    window.__ruPrompts = {
      getPrompts() {
        return readPrompts();
      },
      hydrate: hydrateFromNativeStorage,
      savePrompt(item) {
        if (!item) return;
        const list = readPrompts().slice();
        const id = item.id || ('prompt-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6));
        const tags = Array.isArray(item.tags)
          ? item.tags
          : (typeof item.tags === 'string' ? item.tags.split(',').map(s => s.trim()).filter(Boolean) : []);
        const entry = {
          id: id,
          title: (item.title || UI.newPromptDefaultTitle || 'New Prompt').trim(),
          description: (item.description || '').trim(),
          content: item.content || '',
          tags: tags,
          isBuiltin: !!item.isBuiltin
        };
        const idx = list.findIndex(p => p.id === id);
        if (idx >= 0) {
          list[idx] = entry;
        } else {
          list.unshift(entry);
        }
        writePrompts(list);
        return entry;
      },
      deletePrompt(id) {
        if (!id) return;
        const list = readPrompts().filter(p => p.id !== id);
        writePrompts(list);
      },
      resetToDefaults() {
        writePrompts(DEFAULT_PROMPTS.slice());
      },
      subscribe(fn) {
        if (typeof fn !== 'function') return () => {};
        listeners.add(fn);
        return () => { listeners.delete(fn); };
      }
    };

    // Prompts page component in Customizations
    let __PromptsPageComp = null;
    window.__ruRenderPromptsPage = function renderPromptsPage(D, Nq, searchQuery, SI) {
      if (!__PromptsPageComp) {
        __PromptsPageComp = function PromptsPage({ D, Nq, searchQuery, SI }) {
          const [prompts, setPrompts] = D.useState(() => window.__ruPrompts.getPrompts());
      D.useEffect(() => {
        const unsub = window.__ruPrompts.subscribe(() => {
          setPrompts(window.__ruPrompts.getPrompts());
        });
        setPrompts(window.__ruPrompts.getPrompts());
        window.__ruPrompts.hydrate();
        return unsub;
      }, []);

      const [selectedTag, setSelectedTag] = D.useState('all');
      const [copiedId, setCopiedId] = D.useState(null);
      const [modalState, setModalState] = D.useState(null); // null или { id, title, description, content, tags }

      let navigate = null;
      try {
        if (typeof SI === 'function') navigate = SI();
      } catch {}

      const allTags = D.useMemo(() => {
        const s = new Set();
        prompts.forEach(p => (p.tags || []).forEach(t => s.add(t)));
        return Array.from(s);
      }, [prompts]);

      D.useEffect(() => {
        if (selectedTag !== 'all' && !allTags.includes(selectedTag)) {
          setSelectedTag('all');
        }
      }, [allTags, selectedTag]);

      const q = (searchQuery || '').trim().toLowerCase();
      const filtered = D.useMemo(() => {
        return prompts.filter(p => {
          if (selectedTag !== 'all' && !(p.tags || []).includes(selectedTag)) {
            return false;
          }
          if (!q) return true;
          return (p.title || '').toLowerCase().includes(q) ||
            (p.description || '').toLowerCase().includes(q) ||
            (p.content || '').toLowerCase().includes(q) ||
            (p.tags || []).some(t => t.toLowerCase().includes(q));
        });
      }, [prompts, selectedTag, q]);

      const handleCopy = D.useCallback((p) => {
        const markCopied = () => {
          setCopiedId(p.id);
          setTimeout(() => setCopiedId((prev) => (prev === p.id ? null : prev)), 2000);
        };
        const fallbackCopy = () => {
          const ta = document.createElement('textarea');
          ta.value = p.content;
          document.body.appendChild(ta);
          ta.select();
          const ok = document.execCommand('copy');
          document.body.removeChild(ta);
          if (ok) markCopied();
        };
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(p.content).then(markCopied).catch(() => {
              try { fallbackCopy(); } catch (err) { console.error((UI.copyErrorLog || 'Copy error:'), err); }
            });
          } else {
            fallbackCopy();
          }
        } catch (err) {
          console.error((UI.copyErrorLog || 'Copy error:'), err);
        }
      }, []);

      const handleDelete = D.useCallback((p) => {
        if (confirm((UI.deletePromptConfirm || 'Delete prompt "{title}"?').replace('{title}', p.title))) {
          window.__ruPrompts.deletePrompt(p.id);
        }
      }, []);

      const handleReset = D.useCallback(() => {
        if (confirm(UI.resetPromptsConfirm || 'Reset prompts to defaults?')) {
          window.__ruPrompts.resetToDefaults();
        }
      }, []);

      const handleOpenCreate = D.useCallback(() => {
        setModalState({ id: '', title: '', description: '', content: '', tags: [] });
      }, []);

      const handleOpenEdit = D.useCallback((p) => {
        setModalState({
          id: p.id,
          title: p.title,
          description: p.description,
          content: p.content,
          tags: p.tags ? p.tags.slice() : [],
          isBuiltin: p.isBuiltin
        });
      }, []);

      const handleSaveModal = D.useCallback((formData) => {
        if (!formData.title.trim()) {
          alert(UI.promptTitleRequired || 'Enter prompt title');
          return;
        }
        if (!formData.content.trim()) {
          alert(UI.promptContentRequired || 'Enter prompt content');
          return;
        }
        window.__ruPrompts.savePrompt(formData);
        setModalState(null);
      }, []);

      return D.createElement('div', { className: 'flex flex-col gap-6 w-full animate-in fade-in duration-200' },
        D.createElement(LocalizationSettingsCard, { D, Nq }),
        // Prompts section header and filter bar
        D.createElement('div', { className: 'flex flex-col gap-3' },
          D.createElement('div', { className: 'flex flex-wrap items-center justify-between gap-3' },
            D.createElement('div', { className: 'flex items-center gap-2 min-w-0' },
              D.createElement('h2', { className: 'text-base font-medium text-foreground m-0 truncate' }, UI.myPrompts || 'My Prompts'),
              D.createElement('span', { className: 'inline-flex items-center px-2 py-0.5 rounded-full text-[11px] bg-muted text-muted-foreground shrink-0' }, prompts.length)
            ),
            D.createElement('div', { className: 'flex items-center gap-2 shrink-0' },
              D.createElement('button', {
                type: 'button',
                onClick: handleReset,
                title: UI.resetBtnTitle || 'Reset to defaults',
                className: 'agy-button agy-button-sm inline-flex items-center gap-1.5 h-7 px-2.5 rounded-lg text-xs text-muted-foreground hover:text-foreground hover:bg-secondary border border-border/50 transition-colors cursor-pointer'
              },
                D.createElement(Nq, { name: 'restart_alt', size: 14 }),
                UI.resetBtn || 'Reset'
              ),
              D.createElement('button', {
                type: 'button',
                onClick: handleOpenCreate,
                className: 'agy-button agy-button-sm inline-flex items-center gap-1.5 h-7 px-3 rounded-lg text-xs font-medium bg-secondary text-foreground hover:bg-secondary/80 border border-border/60 transition-colors cursor-pointer'
              },
                D.createElement(Nq, { name: 'add', size: 15 }),
                UI.addPromptBtn || 'Add prompt'
              )
            )
          ),
          D.createElement('div', { className: 'flex flex-wrap items-center gap-1.5 pb-3 border-b border-border/50' },
            D.createElement('button', {
              type: 'button',
              onClick: () => setSelectedTag('all'),
              className: 'agy-pill px-2.5 py-1 rounded-full text-xs cursor-pointer transition-colors ' +
                (selectedTag === 'all'
                  ? 'font-medium bg-secondary text-foreground border border-border'
                  : 'text-muted-foreground hover:text-foreground hover:bg-secondary/50 border border-transparent')
            }, (UI.filterAll || 'All') + ' (' + prompts.length + ')'),
            allTags.map(tag => {
              const count = prompts.filter(p => (p.tags || []).includes(tag)).length;
              const isActive = selectedTag === tag;
              return D.createElement('button', {
                key: tag,
                type: 'button',
                onClick: () => setSelectedTag(tag),
                className: 'agy-pill px-2.5 py-1 rounded-full text-xs cursor-pointer transition-colors ' +
                  (isActive
                    ? 'font-medium bg-secondary text-foreground border border-border'
                    : 'text-muted-foreground hover:text-foreground hover:bg-secondary/50 border border-transparent')
              }, tag + ' (' + count + ')');
            })
          )
        ),

        // Prompts grid
        filtered.length === 0
          ? D.createElement('div', { className: 'flex flex-col items-center justify-center p-12 text-center border border-dashed border-border rounded-xl text-muted-foreground gap-3' },
              D.createElement(Nq, { name: 'bookmark', size: 36, className: 'opacity-40' }),
              D.createElement('p', { className: 'text-sm font-medium' }, UI.noPromptsFound || 'No prompts found'),
              D.createElement('p', { className: 'text-xs opacity-75' }, UI.noPromptsHint || 'Try another query or add a new prompt.'),
              D.createElement('button', {
                type: 'button',
                onClick: handleOpenCreate,
                className: 'agy-button agy-button-sm mt-2 inline-flex items-center gap-1.5 h-8 px-3 rounded-lg text-xs font-medium bg-secondary text-foreground hover:bg-secondary/80 border border-border/60 transition-colors cursor-pointer'
              },
                D.createElement(Nq, { name: 'add', size: 14 }),
                UI.createFirstPromptBtn || 'Create first prompt'
              )
            )
          : D.createElement('div', { className: 'grid grid-cols-1 sm:grid-cols-2 gap-3' },
              filtered.map(p => {
                const isCopied = copiedId === p.id;
                return D.createElement('div', {
                  key: p.id,
                  className: 'agy-card flex flex-col justify-between rounded-xl border border-border/60 bg-card p-4 transition-colors hover:border-border'
                },
                  // Card header
                  D.createElement('div', { className: 'flex flex-col gap-2' },
                    D.createElement('div', { className: 'flex items-start justify-between gap-2' },
                      D.createElement('div', { className: 'flex flex-col min-w-0' },
                        D.createElement('h3', { className: 'font-medium text-foreground text-sm leading-snug break-words m-0' }, p.title),
                        p.description && D.createElement('p', { className: 'text-xs text-muted-foreground mt-0.5 line-clamp-2' }, p.description)
                      ),
                      // Card actions (edit/delete)
                      D.createElement('div', { className: 'flex items-center gap-1 shrink-0' },
                        D.createElement('button', {
                          type: 'button',
                          onClick: () => handleOpenEdit(p),
                          title: UI.editTooltip || 'Edit',
                          className: 'p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors cursor-pointer'
                        }, D.createElement(Nq, { name: 'edit', size: 15 })),
                        D.createElement('button', {
                          type: 'button',
                          onClick: () => handleDelete(p),
                          title: UI.deleteTooltip || 'Delete',
                          className: 'p-1 rounded-md text-muted-foreground hover:text-error hover:bg-error/10 transition-colors cursor-pointer'
                        }, D.createElement(Nq, { name: 'delete', size: 15 }))
                      )
                    ),
                    // Tags
                    p.tags && p.tags.length > 0 && D.createElement('div', { className: 'flex flex-wrap gap-1 mt-0.5' },
                      p.tags.map(t => D.createElement('span', {
                        key: t,
                        className: 'inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-normal bg-muted text-muted-foreground'
                      }, t))
                    ),
                    // Prompt content preview
                    D.createElement('div', {
                      className: 'mt-2 p-2.5 rounded-lg bg-muted/30 border border-border/40 font-mono text-xs text-foreground/90 whitespace-pre-wrap max-h-36 overflow-y-auto select-text leading-relaxed'
                    }, p.content)
                  ),

                  // Card footer
                  D.createElement('div', { className: 'flex items-center justify-end gap-2 mt-4 pt-3 border-t border-border/40' },
                    D.createElement('button', {
                      type: 'button',
                      onClick: () => handleCopy(p),
                      className: 'agy-button agy-button-xs inline-flex items-center gap-1.5 h-7 px-2.5 rounded-lg text-xs transition-colors cursor-pointer ' +
                        (isCopied
                          ? 'bg-success/10 text-success font-medium'
                          : 'bg-secondary/50 text-secondary-foreground hover:bg-secondary hover:text-foreground')
                    },
                      D.createElement(Nq, { name: isCopied ? 'check' : 'content_copy', size: 14 }),
                      isCopied ? (UI.copiedBtn || 'Copied!') : (UI.copyBtn || 'Copy')
                    )
                  )
                );
              })
            ),

        // Модальное окно создания / редактирования
        modalState && D.createElement(PromptEditModal, {
          D: D,
          Nq: Nq,
          initialData: modalState,
          onClose: () => setModalState(null),
          onSave: handleSaveModal
        })
      );
        };
      }
      return D.createElement(__PromptsPageComp, { D, Nq, searchQuery, SI });
    };

    function ThemeLanguageSelect({ D, Nq, value, options, disabled, onChange }) {
      const [open, setOpen] = D.useState(false);
      const [highlightedIndex, setHighlightedIndex] = D.useState(0);
      const rootRef = D.useRef(null);
      const triggerRef = D.useRef(null);

      const selectedIndex = D.useMemo(
        () => Math.max(0, options.findIndex(opt => opt.code === value)),
        [options, value]
      );
      const selectedOption = options[selectedIndex] || options[0] || { code: value || 'ru', name: value || 'ru' };

      D.useEffect(() => {
        if (!open) return;
        setHighlightedIndex(selectedIndex);
        function onPointerDown(e) {
          if (rootRef.current && !rootRef.current.contains(e.target)) {
            setOpen(false);
          }
        }
        document.addEventListener('pointerdown', onPointerDown);
        return () => document.removeEventListener('pointerdown', onPointerDown);
      }, [open, selectedIndex]);

      const selectAt = (idx) => {
        const opt = options[idx];
        if (!opt) return;
        onChange(opt.code);
        setOpen(false);
        if (triggerRef.current) triggerRef.current.focus();
      };

      const handleKeyDown = (e) => {
        if (disabled) return;
        if (!open) {
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setHighlightedIndex(selectedIndex);
            setOpen(true);
          }
          return;
        }
        if (e.key === 'Escape') {
          e.preventDefault();
          setOpen(false);
          if (triggerRef.current) triggerRef.current.focus();
        } else if (e.key === 'ArrowDown') {
          e.preventDefault();
          setHighlightedIndex(i => (i + 1) % options.length);
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          setHighlightedIndex(i => (i - 1 + options.length) % options.length);
        } else if (e.key === 'Home') {
          e.preventDefault();
          setHighlightedIndex(0);
        } else if (e.key === 'End') {
          e.preventDefault();
          setHighlightedIndex(Math.max(0, options.length - 1));
        } else if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          selectAt(highlightedIndex);
        }
      };

      return D.createElement('div', { ref: rootRef, className: 'relative inline-block', onKeyDown: handleKeyDown },
        D.createElement('button', {
          ref: triggerRef,
          type: 'button',
          disabled: disabled,
          'aria-haspopup': 'listbox',
          'aria-expanded': open,
          onClick: () => { if (!disabled) setOpen(v => !v); },
          className: 'agy-select-trigger inline-flex items-center justify-between gap-2 h-8 px-3 rounded-lg bg-secondary/50 hover:bg-secondary border border-border text-xs text-foreground cursor-pointer transition-colors outline-none focus-visible:ring-1 focus-visible:ring-primary min-w-[200px] disabled:opacity-50 disabled:cursor-not-allowed'
        },
          D.createElement('span', { className: 'truncate' }, selectedOption.name + ' (' + selectedOption.code + ')'),
          D.createElement(Nq, {
            name: 'keyboard_arrow_down',
            size: 14,
            className: 'shrink-0 text-muted-foreground transition-transform duration-150 ' + (open ? 'rotate-180' : '')
          })
        ),
        open && !disabled ? D.createElement('div', {
          role: 'listbox',
          className: 'agy-overlay surface-glass absolute left-0 top-full mt-1.5 z-50 min-w-full w-max max-w-[280px] border border-border rounded-xl bg-card text-foreground shadow-lg flex flex-col p-1 max-h-60 overflow-y-auto',
          style: { backgroundColor: 'var(--card)', color: 'var(--foreground)' }
        }, options.map((l, idx) => {
          const isSelected = l.code === value;
          const isHighlighted = idx === highlightedIndex;
          return D.createElement('button', {
            key: l.code,
            type: 'button',
            role: 'option',
            'aria-selected': isSelected,
            onMouseEnter: () => setHighlightedIndex(idx),
            onClick: () => selectAt(idx),
            className: 'agy-overlay-item w-full flex items-center justify-between gap-2.5 px-2.5 py-1.5 rounded-lg text-xs text-left cursor-pointer transition-colors ' +
              (isSelected
                ? 'bg-secondary text-foreground font-medium'
                : isHighlighted
                  ? 'bg-muted/70 text-foreground'
                  : 'text-secondary-foreground hover:bg-muted/70 hover:text-foreground')
          },
            D.createElement('span', { className: 'truncate' }, l.name),
            D.createElement('span', { className: 'inline-flex items-center gap-1.5 shrink-0' },
              D.createElement('span', { className: 'text-[11px] font-mono text-muted-foreground' }, l.code),
              isSelected ? D.createElement(Nq, { name: 'check', size: 14, className: 'shrink-0 text-foreground' }) : null
            )
          );
        })) : null
      );
    }

    // Shared update status & operation store for sidebar Update badge and LocalizationSettingsCard
    let currentUpdateInfo = null;
    const updateListeners = new Set();
    let currentUpdateOp = {
      phase: 'idle', // 'idle' | 'checking' | 'installing' | 'restoring' | 'error'
      statusText: '',
      errorText: '',
      startedAt: 0
    };
    const updateOpListeners = new Set();

    function setSharedUpdateInfo(info) {
      if (!info || typeof info !== 'object') return;
      currentUpdateInfo = info;
      updateListeners.forEach((fn) => {
        try { fn(currentUpdateInfo); } catch {}
      });
    }

    function setSharedUpdateOp(patch) {
      currentUpdateOp = Object.assign({}, currentUpdateOp, patch);
      updateOpListeners.forEach((fn) => {
        try { fn(currentUpdateOp); } catch {}
      });
    }

    function isUpdateOpBusy(op) {
      const p = (op || currentUpdateOp).phase;
      return p === 'checking' || p === 'installing' || p === 'restoring';
    }

    function formatElapsedSec(startedAt) {
      if (!startedAt) return '0:00';
      const sec = Math.max(0, Math.floor((Date.now() - startedAt) / 1000));
      const m = Math.floor(sec / 60);
      const s = sec % 60;
      return m + ':' + (s < 10 ? '0' + s : String(s));
    }

    async function runSharedCheckUpdates(api, fallbackState, m) {
      if (!api || isUpdateOpBusy()) return;
      setSharedUpdateOp({
        phase: 'checking',
        statusText: m('checking', 'Checking for updates...'),
        errorText: '',
        startedAt: Date.now()
      });
      try {
        const res = await api.checkUpdates();
        if (res && res.ok) {
          const nextInfo = {
            update: !!res.update,
            text: res.text || m('statusUpToDate', 'Language pack is up to date.'),
            latestVersion: res.latestVersion || (fallbackState && fallbackState.version) || '2.40.0',
            latestRevision: res.latestRevision || (fallbackState && fallbackState.revision) || 1,
            releaseUrl: res.releaseUrl || (fallbackState && fallbackState.releaseUrl) || 'https://github.com/SPIDIKSY/antigravity-ru/releases/latest'
          };
          setSharedUpdateInfo(nextInfo);
          setSharedUpdateOp({
            phase: 'idle',
            statusText: nextInfo.text,
            errorText: '',
            startedAt: 0
          });
        } else {
          setSharedUpdateOp({
            phase: 'error',
            statusText: '',
            errorText: (res && res.error) || m('statusOffline', 'Could not check updates on GitHub.'),
            startedAt: 0
          });
        }
      } catch (err) {
        setSharedUpdateOp({
          phase: 'error',
          statusText: '',
          errorText: (err && err.message) || String(err),
          startedAt: 0
        });
      }
    }

    async function runSharedApplyLang(api, targetLang, m) {
      if (!api || isUpdateOpBusy()) return;
      const statusText = m('updating', 'Downloading and validating...');
      setSharedUpdateOp({
        phase: 'installing',
        statusText,
        errorText: '',
        startedAt: Date.now()
      });
      try {
        const res = await api.applyLang(targetLang);
        if (res && !res.ok) {
          setSharedUpdateOp({
            phase: 'error',
            statusText: '',
            errorText: res.error || 'Error',
            startedAt: 0
          });
        } else if (res && res.ok) {
          setSharedUpdateOp({
            phase: 'idle',
            statusText,
            errorText: '',
            startedAt: 0
          });
        }
      } catch (err) {
        setSharedUpdateOp({
          phase: 'error',
          statusText: '',
          errorText: (err && err.message) || String(err),
          startedAt: 0
        });
      }
    }

    async function runSharedRestore(api, m) {
      if (!api || isUpdateOpBusy()) return;
      const statusText = m('restoring', 'Restoring original English UI...');
      setSharedUpdateOp({
        phase: 'restoring',
        statusText,
        errorText: '',
        startedAt: Date.now()
      });
      try {
        const res = await api.restore();
        if (res && !res.ok) {
          setSharedUpdateOp({
            phase: 'error',
            statusText: '',
            errorText: res.error || 'Error',
            startedAt: 0
          });
        } else if (res && res.ok) {
          setSharedUpdateOp({
            phase: 'idle',
            statusText,
            errorText: '',
            startedAt: 0
          });
        }
      } catch (err) {
        setSharedUpdateOp({
          phase: 'error',
          statusText: '',
          errorText: (err && err.message) || String(err),
          startedAt: 0
        });
      }
    }

    if (typeof window !== 'undefined' && window.antigravityI18n) {
      if (typeof window.antigravityI18n.onUpdateStatus === 'function') {
        try {
          window.antigravityI18n.onUpdateStatus((st) => {
            if (st) setSharedUpdateInfo(st);
          });
        } catch {}
      }
      if (typeof window.antigravityI18n.getState === 'function') {
        try {
          window.antigravityI18n.getState().then((st) => {
            if (st && st.updateInfo) setSharedUpdateInfo(st.updateInfo);
          }).catch(() => {});
        } catch {}
      }
    }

    let __UpdateBadgeComp = null;
    window.__ruRenderUpdateBadge = function renderUpdateBadge(D, Nq) {
      if (!__UpdateBadgeComp) {
        __UpdateBadgeComp = function SidebarUpdateBadge({ D }) {
          const [info, setInfo] = D.useState(() => currentUpdateInfo);
          const [op, setOp] = D.useState(() => currentUpdateOp);
          const [, setTick] = D.useState(0);

          D.useEffect(() => {
            const infoListener = (next) => setInfo(next);
            const opListener = (next) => setOp(next);
            updateListeners.add(infoListener);
            updateOpListeners.add(opListener);
            if (currentUpdateInfo) setInfo(currentUpdateInfo);
            setOp(currentUpdateOp);
            const api = typeof window !== 'undefined' ? window.antigravityI18n : null;
            if (!currentUpdateInfo && api && typeof api.getState === 'function') {
              api.getState().then((st) => {
                if (st && st.updateInfo) setSharedUpdateInfo(st.updateInfo);
              }).catch(() => {});
            }
            return () => {
              updateListeners.delete(infoListener);
              updateOpListeners.delete(opListener);
            };
          }, []);

          const busyNow = isUpdateOpBusy(op);
          D.useEffect(() => {
            if (!busyNow) return;
            const id = setInterval(() => setTick((t) => t + 1), 1000);
            return () => clearInterval(id);
          }, [busyNow]);

          if (op.phase === 'installing' || op.phase === 'restoring') {
            return D.createElement('span', {
              'data-testid': 'localization-update-badge',
              title: op.statusText || '',
              className: 'ml-auto inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium tabular-nums bg-foreground text-background shrink-0'
            },
              D.createElement('span', { 'data-ru-spin': '1' }),
              formatElapsedSec(op.startedAt)
            );
          }

          if (op.phase === 'checking') {
            return D.createElement('span', {
              'data-testid': 'localization-update-badge',
              title: op.statusText || '',
              className: 'ml-auto inline-flex items-center justify-center px-1.5 py-0.5 rounded-full text-[10px] font-medium bg-secondary text-foreground border border-border/60 shrink-0'
            },
              D.createElement('span', { 'data-ru-spin': '1' })
            );
          }

          if (op.phase === 'error') {
            return D.createElement('span', {
              'data-testid': 'localization-update-badge',
              title: op.errorText || 'Error',
              className: 'ml-auto inline-flex items-center justify-center px-1.5 py-0.5 rounded-full text-[10px] font-semibold bg-error/15 text-error border border-error/40 shrink-0'
            }, '!');
          }

          if (!info || !info.update) return null;
          return D.createElement('span', {
            'data-testid': 'localization-update-badge',
            className: 'ml-auto inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium bg-foreground text-background shrink-0'
          }, 'Update');
        };
      }
      return D.createElement(__UpdateBadgeComp, { D, Nq });
    };

    function LocalizationSettingsCard({ D, Nq }) {
      const api = typeof window !== 'undefined' ? window.antigravityI18n : null;
      const [state, setState] = D.useState(null);
      const [selectedLang, setSelectedLang] = D.useState(LANG.code || 'ru');
      const [autoUpdate, setAutoUpdate] = D.useState(true);
      const [localStatusText, setLocalStatusText] = D.useState('');
      const [localErrorText, setLocalErrorText] = D.useState('');
      const [updateInfo, setUpdateInfo] = D.useState(() => currentUpdateInfo);
      const [op, setOp] = D.useState(() => currentUpdateOp);
      const [, setTick] = D.useState(0);
      const switchLabelId = D.useId();

      D.useEffect(() => {
        const infoListener = (next) => setUpdateInfo(next);
        const opListener = (next) => setOp(next);
        updateListeners.add(infoListener);
        updateOpListeners.add(opListener);
        if (currentUpdateInfo) setUpdateInfo(currentUpdateInfo);
        setOp(currentUpdateOp);
        return () => {
          updateListeners.delete(infoListener);
          updateOpListeners.delete(opListener);
        };
      }, []);

      const busy = isUpdateOpBusy(op);
      D.useEffect(() => {
        if (!busy) return;
        const id = setInterval(() => setTick((t) => t + 1), 1000);
        return () => clearInterval(id);
      }, [busy]);

      D.useEffect(() => {
        if (!api || typeof api.getState !== 'function') return;
        let cancelled = false;
        api.getState().then((st) => {
          if (cancelled || !st) return;
          setState(st);
          if (st.lang) setSelectedLang(st.lang);
          setAutoUpdate(st.autoUpdate !== false);
          if (st.updateInfo) setSharedUpdateInfo(st.updateInfo);
        }).catch(() => {});
        return () => { cancelled = true; };
      }, [api]);

      if (!api) return null;

      const mgr = (state && state.coreManager) || {};
      const m = (k, fb) => mgr[k] || fb;
      const updateAvail = !!(updateInfo && updateInfo.update);
      const statusText = op.statusText || localStatusText;
      const errorText = op.errorText || localErrorText;

      const handleOpenRelease = (url) => {
        const target = url || (state && state.releaseUrl) || 'https://github.com/SPIDIKSY/antigravity-ru/releases/latest';
        if (api && typeof api.openRelease === 'function') {
          api.openRelease(target).catch(() => {});
          return;
        }
        try { window.open(target, '_blank', 'noopener,noreferrer'); } catch {}
      };

      const handleAutoUpdateChange = async (nextVal) => {
        const next = !!nextVal;
        setAutoUpdate(next);
        setLocalErrorText('');
        try {
          const res = await api.setAutoUpdate(next);
          if (res && res.ok) {
            setLocalStatusText(next ? m('autoUpdateOn', 'Auto-update check enabled.') : m('autoUpdateOff', 'Auto-update check disabled.'));
          }
        } catch (err) {
          setLocalErrorText((err && err.message) || String(err));
        }
      };

      const handleCheckUpdates = () => {
        setLocalStatusText('');
        setLocalErrorText('');
        return runSharedCheckUpdates(api, state, m);
      };

      const handleApplyLang = () => {
        setLocalStatusText('');
        setLocalErrorText('');
        return runSharedApplyLang(api, selectedLang, m);
      };

      const handleRestore = () => {
        if (busy) return;
        if (typeof window.confirm === 'function' && !window.confirm(m('confirmRestore', 'Restore original English UI and restart Antigravity?'))) return;
        setLocalStatusText('');
        setLocalErrorText('');
        return runSharedRestore(api, m);
      };

      const langs = (state && Array.isArray(state.langs) && state.langs.length > 0)
        ? state.langs
        : [{ code: LANG.code || 'ru', name: LANG.nativeName || LANG.name || 'Russian' }];

      const hasPendingAction = updateAvail || !!(state && state.lang && selectedLang !== state.lang);

      return D.createElement('div', {
        className: 'agy-card rounded-xl border border-border/60 bg-card p-4 flex flex-col gap-4',
        'data-testid': 'localization-settings-card'
      },
        D.createElement('div', { className: 'flex flex-wrap items-center justify-between gap-3' },
          D.createElement('div', { className: 'flex items-center gap-3 min-w-0' },
            D.createElement('div', { className: 'w-9 h-9 rounded-xl bg-secondary/60 border border-border/60 flex items-center justify-center text-foreground/80 shrink-0' },
              D.createElement(Nq, { name: 'language', size: 18 })
            ),
            D.createElement('div', { className: 'flex flex-col min-w-0' },
              D.createElement('span', { className: 'text-sm font-medium text-foreground truncate' }, m('title', 'Antigravity Localizer')),
              D.createElement('span', { className: 'text-xs text-muted-foreground truncate' }, m('subtitle', 'Language & Update Manager'))
            )
          ),
          state ? D.createElement('button', {
            type: 'button',
            onClick: () => handleOpenRelease(state.releaseUrl),
            title: UI.openReleaseGithub || 'View release on GitHub',
            className: 'inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-mono bg-muted text-muted-foreground hover:text-foreground border border-border/50 transition-colors cursor-pointer shrink-0'
          },
            'v' + (state.version || '2.37.0') + ' (rev ' + (state.revision || 1) + ') · ' + (state.lang || 'ru'),
            D.createElement(Nq, { name: 'open_in_new', size: 11 })
          ) : null
        ),

        busy ? D.createElement('div', {
          'data-ru-upd-progress': '1',
          'data-testid': 'localization-update-progress'
        },
          D.createElement('div', { 'data-ru-upd-progress-row': '1' },
            D.createElement('span', { 'data-ru-upd-progress-left': '1' },
              D.createElement('span', { 'data-ru-spin': '1' }),
              D.createElement('span', { className: 'truncate' }, statusText || m('updating', 'Downloading and validating...'))
            ),
            D.createElement('span', { 'data-ru-upd-progress-time': '1' }, formatElapsedSec(op.startedAt))
          ),
          D.createElement('div', { 'data-ru-upd-track': '1' },
            D.createElement('div', { 'data-ru-upd-bar': '1' })
          )
        ) : null,

        errorText ? D.createElement('div', { className: 'text-xs px-3 py-2 rounded-lg bg-error/10 border border-error/30 text-error' }, errorText) : null,

        updateAvail ? D.createElement('div', {
          'data-testid': 'localization-update-banner',
          className: 'rounded-xl border border-border bg-secondary/40 p-3 flex flex-col gap-2.5'
        },
          D.createElement('div', { className: 'flex flex-wrap items-center justify-between gap-2' },
            D.createElement('div', { className: 'flex items-center gap-2 min-w-0' },
              D.createElement(Nq, { name: 'download', size: 14, className: 'text-foreground shrink-0' }),
              D.createElement('span', { className: 'text-xs font-medium text-foreground' }, updateInfo.text)
            ),
            D.createElement('span', { className: 'inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-mono bg-muted text-muted-foreground border border-border/50 shrink-0' },
              'v' + (updateInfo.latestVersion || (state && state.version) || '2.38.0') + ' (rev ' + (updateInfo.latestRevision || 1) + ')'
            )
          ),
          D.createElement('div', { className: 'flex flex-wrap items-center gap-2' },
            D.createElement('button', {
              type: 'button',
              onClick: () => handleOpenRelease(updateInfo.releaseUrl),
              className: 'agy-button agy-button-sm inline-flex items-center gap-1.5 h-7 px-2.5 rounded-lg text-xs font-medium bg-card text-foreground hover:bg-secondary border border-border transition-colors cursor-pointer'
            },
              D.createElement(Nq, { name: 'open_in_new', size: 13 }),
              UI.openReleaseGithub || 'View release on GitHub'
            ),
            D.createElement('button', {
              type: 'button',
              disabled: busy,
              onClick: handleApplyLang,
              className: 'agy-button agy-button-sm inline-flex items-center gap-1.5 h-7 px-2.5 rounded-lg text-xs font-medium bg-foreground text-background hover:opacity-90 transition-opacity cursor-pointer disabled:opacity-50'
            },
              D.createElement(Nq, { name: 'download', size: 13 }),
              m('btnUpdate', 'Update Now')
            )
          )
        ) : null,

        (state && state.version === '2.38.0' && (!window.__ruMainBundleRev || !window.antigravityI18n || typeof window.antigravityI18n.getUsageStats !== 'function')) ? D.createElement('div', {
          'data-testid': 'localization-core-hint',
          className: 'rounded-xl border border-border bg-secondary/40 p-3 flex flex-col gap-2'
        },
          D.createElement('span', { className: 'text-xs text-foreground' },
            UI.coreUpdateHint || 'Core bundle (app.asar / main.js) is outdated. Run the installer once to enable full features and automatic core updates:'
          ),
          D.createElement('div', { className: 'flex flex-wrap items-center gap-2' },
            D.createElement('code', { className: 'text-[11px] font-mono bg-muted px-2 py-1 rounded-md text-foreground select-all' },
              (typeof process !== 'undefined' && process.platform === 'win32')
                ? 'irm https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install.ps1 | iex'
                : 'curl -fsSL https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install.sh | bash'
            ),
            D.createElement('button', {
              type: 'button',
              onClick: () => {
                const cmd = (typeof process !== 'undefined' && process.platform === 'win32')
                  ? 'irm https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install.ps1 | iex'
                  : 'curl -fsSL https://raw.githubusercontent.com/SPIDIKSY/antigravity-ru/main/install.sh | bash';
                try { navigator.clipboard.writeText(cmd); } catch {}
                setLocalStatusText(UI.copiedCmd || 'Command copied!');
              },
              className: 'agy-button agy-button-sm inline-flex items-center gap-1.5 h-7 px-2.5 rounded-lg text-xs font-medium bg-foreground text-background hover:opacity-90 transition-opacity cursor-pointer'
            },
              D.createElement(Nq, { name: 'content_copy', size: 13 }),
              UI.copyUpdateCmd || 'Copy command'
            )
          )
        ) : null,

        D.createElement('div', { className: 'flex flex-wrap items-center justify-between gap-2.5' },
          D.createElement('div', { className: 'flex flex-wrap items-center gap-2' },
            D.createElement(ThemeLanguageSelect, {
              D: D,
              Nq: Nq,
              value: selectedLang,
              options: langs,
              disabled: busy,
              onChange: setSelectedLang
            }),

            (!updateAvail || (state && selectedLang !== state.lang)) ? D.createElement('button', {
              type: 'button',
              disabled: busy,
              onClick: handleApplyLang,
              className: 'agy-button agy-button-sm inline-flex items-center gap-1.5 h-8 px-3 rounded-lg text-xs font-medium cursor-pointer disabled:opacity-50 ' +
                ((state && selectedLang !== state.lang)
                  ? 'bg-foreground text-background hover:opacity-90 transition-opacity'
                  : 'bg-secondary text-foreground hover:bg-secondary/80 border border-border/60 transition-colors')
            },
              D.createElement(Nq, { name: 'check', size: 14 }),
              m('btnApplyLang', 'Apply Language & Restart')
            ) : null
          ),

          D.createElement('div', { className: 'flex flex-wrap items-center gap-2' },
            D.createElement('button', {
              type: 'button',
              disabled: busy,
              onClick: handleCheckUpdates,
              className: 'agy-button agy-button-sm inline-flex items-center gap-1.5 h-8 px-3 rounded-lg text-xs font-medium bg-transparent text-secondary-foreground hover:text-foreground hover:bg-secondary border border-border/60 transition-colors cursor-pointer disabled:opacity-50'
            },
              D.createElement(Nq, { name: 'restart_alt', size: 14 }),
              m('btnCheck', 'Check for Updates')
            ),

            state && state.canRestore ? D.createElement('button', {
              type: 'button',
              disabled: busy,
              onClick: handleRestore,
              className: 'agy-button agy-button-sm inline-flex items-center gap-1.5 h-8 px-3 rounded-lg text-xs font-medium bg-transparent text-error hover:bg-error/10 border border-border/60 transition-colors cursor-pointer disabled:opacity-50'
            }, m('btnRestore', 'Restore English')) : null
          )
        ),

        D.createElement('div', { className: 'flex items-center justify-between gap-4 pt-3 border-t border-border/50' },
          D.createElement('span', {
            id: switchLabelId,
            onClick: () => { if (!busy) handleAutoUpdateChange(!autoUpdate); },
            className: 'text-xs text-secondary-foreground select-none cursor-pointer'
          }, m('autoUpdateLabel', 'Check for translation updates automatically on startup')),
          D.createElement('button', {
            type: 'button',
            role: 'switch',
            disabled: busy,
            'aria-checked': autoUpdate,
            'aria-labelledby': switchLabelId,
            onClick: () => handleAutoUpdateChange(!autoUpdate),
            className: 'relative inline-flex items-center h-5 w-9 rounded-full transition-colors duration-200 shrink-0 cursor-pointer outline-none focus-visible:ring-1 focus-visible:ring-primary disabled:opacity-50 ' +
              (autoUpdate ? 'bg-foreground' : 'bg-secondary border border-border')
          },
            D.createElement('span', {
              className: 'inline-block h-3.5 w-3.5 rounded-full transition-transform duration-200 shadow-sm ' +
                (autoUpdate ? 'bg-background' : 'bg-muted-foreground'),
              style: { transform: autoUpdate ? 'translateX(19px)' : 'translateX(3px)' }
            })
          )
        ),

        (() => {
          if (!window.__ruSettings) return null;
          window.__ruSettings.useVersion(D);
          const cfg = window.__ruSettings.get();
          const featureRows = [
            { key: 'projectCollections', label: UI.featProjectCollections || 'Project collections & quick filters in sidebar' },
            { key: 'sidebarModeSplit', label: UI.featSidebarModeSplit || 'Split sidebar into Code & Chats tabs' },
            { key: 'homeActivityCard', label: UI.featHomeActivityCard || 'Activity & model usage statistics card on home screen' },
            ...(window.__ruNativeContextIndicator ? [] : [{ key: 'contextIndicator', label: UI.featContextIndicator || 'Context window usage indicator & /compact in chat' }]),
            { key: 'quickPrompts', label: UI.featQuickPrompts || 'Quick prompts library & composer button' },
            { key: 'exportChat', label: UI.featExportChat || 'Export conversation to Markdown' },
            { key: 'pasteAsFile', label: UI.featPasteAsFile || 'Attach long clipboard text as a .txt file (with preview)' },
            { key: 'largeFileAsPath', label: UI.featLargeFileAsPath || 'Insert files over 20 MB as a file path' }
          ];
          return D.createElement('div', { className: 'flex flex-col gap-2.5 pt-3 border-t border-border/50' },
            D.createElement('div', { className: 'text-xs font-medium text-foreground' }, UI.featuresTitle || 'Extra features'),
            featureRows.map(row => {
              const enabled = cfg[row.key] !== false;
              return D.createElement('div', { key: row.key, className: 'flex items-center justify-between gap-4' },
                D.createElement('span', {
                  onClick: () => window.__ruSettings.set({ [row.key]: !enabled }),
                  className: 'text-xs text-secondary-foreground select-none cursor-pointer'
                }, row.label),
                D.createElement('button', {
                  type: 'button',
                  role: 'switch',
                  'aria-checked': enabled,
                  onClick: () => window.__ruSettings.set({ [row.key]: !enabled }),
                  className: 'relative inline-flex items-center h-5 w-9 rounded-full transition-colors duration-200 shrink-0 cursor-pointer outline-none focus-visible:ring-1 focus-visible:ring-primary ' +
                    (enabled ? 'bg-foreground' : 'bg-secondary border border-border')
                },
                  D.createElement('span', {
                    className: 'inline-block h-3.5 w-3.5 rounded-full transition-transform duration-200 shadow-sm ' +
                      (enabled ? 'bg-background' : 'bg-muted-foreground'),
                    style: { transform: enabled ? 'translateX(19px)' : 'translateX(3px)' }
                  })
                )
              );
            })
          );
        })(),

        statusText && !busy && !updateAvail ? D.createElement('div', { className: 'text-xs px-3 py-2 rounded-lg bg-secondary/50 border border-border/60 text-foreground' }, statusText) : null
      );
    }

    // Компонент формы модального окна
    function PromptEditModal({ D, Nq, initialData, onClose, onSave }) {
      const [title, setTitle] = D.useState(initialData.title || '');
      const [tags, setTags] = D.useState((initialData.tags || []).join(', '));
      const [description, setDescription] = D.useState(initialData.description || '');
      const [content, setContent] = D.useState(initialData.content || '');

      D.useEffect(() => {
        function onKeyDown(e) {
          if (e.key === 'Escape') onClose();
        }
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
      }, [onClose]);

      return D.createElement('div', {
        className: 'fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-150',
        onClick: (e) => { if (e.target === e.currentTarget) onClose(); }
      },
        D.createElement('div', {
          className: 'agy-dialog bg-card border border-border rounded-2xl shadow-2xl max-w-xl w-full max-h-full overflow-y-auto p-6 flex flex-col gap-4 animate-in zoom-in-95 duration-150'
        },
          D.createElement('div', { className: 'flex items-center justify-between border-b border-border/60 pb-3' },
            D.createElement('h2', { className: 'text-base font-medium text-foreground m-0' },
              initialData.id ? (UI.modalEditTitle || 'Edit prompt') : (UI.modalNewTitle || 'New prompt')
            ),
            D.createElement('button', {
              type: 'button',
              onClick: onClose,
              className: 'p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors cursor-pointer'
            }, D.createElement(Nq, { name: 'close', size: 18 }))
          ),

          D.createElement('div', { className: 'flex flex-col gap-3' },
            D.createElement('div', { className: 'flex flex-col gap-1' },
              D.createElement('label', { className: 'text-xs font-medium text-foreground' }, UI.labelTitle || 'Title *'),
              D.createElement('input', {
                type: 'text',
                value: title,
                onChange: e => setTitle(e.target.value),
                placeholder: UI.placeholderTitle || 'Title...',
                className: 'agy-field px-3 py-2 rounded-lg bg-muted/50 border border-border text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-primary transition-colors'
              })
            ),

            D.createElement('div', { className: 'flex flex-col gap-1' },
              D.createElement('label', { className: 'text-xs font-medium text-foreground' }, UI.labelTags || 'Tags (comma-separated)'),
              D.createElement('input', {
                type: 'text',
                value: tags,
                onChange: e => setTags(e.target.value),
                placeholder: UI.placeholderTags || 'Tags...',
                className: 'agy-field px-3 py-2 rounded-lg bg-muted/50 border border-border text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-primary transition-colors'
              })
            ),

            D.createElement('div', { className: 'flex flex-col gap-1' },
              D.createElement('label', { className: 'text-xs font-medium text-foreground' }, UI.labelDescription || 'Short description'),
              D.createElement('input', {
                type: 'text',
                value: description,
                onChange: e => setDescription(e.target.value),
                placeholder: UI.placeholderDescription || 'Description...',
                className: 'agy-field px-3 py-2 rounded-lg bg-muted/50 border border-border text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-primary transition-colors'
              })
            ),

            D.createElement('div', { className: 'flex flex-col gap-1' },
              D.createElement('label', { className: 'text-xs font-medium text-foreground' }, UI.labelContent || 'Prompt content *'),
              D.createElement('textarea', {
                rows: 8,
                value: content,
                onChange: e => setContent(e.target.value),
                placeholder: UI.placeholderContent || 'Prompt text...',
                className: 'agy-textarea px-3 py-2 rounded-lg bg-muted/50 border border-border text-xs font-mono text-foreground placeholder:text-muted-foreground outline-none focus:border-primary transition-colors resize-y leading-relaxed'
              })
            )
          ),

          D.createElement('div', { className: 'flex items-center justify-end gap-2 pt-2 border-t border-border/40' },
            D.createElement('button', {
              type: 'button',
              onClick: onClose,
              className: 'agy-button agy-button-sm px-4 py-2 rounded-lg text-xs font-medium text-secondary-foreground hover:bg-secondary transition-colors cursor-pointer'
            }, UI.cancelBtn || 'Cancel'),
            D.createElement('button', {
              type: 'button',
              onClick: () => onSave({
                id: initialData.id,
                title: title,
                tags: tags,
                description: description,
                content: content,
                isBuiltin: initialData.isBuiltin
              }),
              className: 'agy-button agy-button-sm px-4 py-2 rounded-lg text-xs font-medium bg-foreground text-background hover:opacity-90 transition-opacity cursor-pointer'
            }, UI.saveBtn || 'Save')
          )
        )
      );
    }

    // Компонент быстрой кнопки и выпадающего меню в панели ввода чата
    const quickPickerOpeners = [];
    window.__ruOpenQuickPicker = () => {
      const opener = quickPickerOpeners[quickPickerOpeners.length - 1];
      if (typeof opener === 'function') opener();
    };
    let __PromptQuickButtonComp = null;
    window.__ruRenderPromptQuickButton = function renderPromptQuickButton(D, Nq, _lexicalRef, SI, TooltipComp) {
      if (window.__ruSettings && !window.__ruSettings.isEnabled('quickPrompts')) return null;
      if (!__PromptQuickButtonComp) {
        __PromptQuickButtonComp = function PromptQuickButton({ D, Nq, SI, TooltipComp }) {
          if (window.__ruSettings) window.__ruSettings.useVersion(D);
          if (window.__ruSettings && !window.__ruSettings.isEnabled('quickPrompts')) return null;
          const [isOpen, setIsOpen] = D.useState(false);
      const [query, setQuery] = D.useState('');
      const [prompts, setPrompts] = D.useState(() => window.__ruPrompts.getPrompts());
      const tooltipId = D.useId();
      const buttonRef = D.useRef(null);
      const popoverRef = D.useRef(null);

      D.useEffect(() => {
        const unsub = window.__ruPrompts.subscribe(() => {
          setPrompts(window.__ruPrompts.getPrompts());
        });
        setPrompts(window.__ruPrompts.getPrompts());
        window.__ruPrompts.hydrate();
        return unsub;
      }, []);

      D.useEffect(() => {
        const opener = () => setIsOpen(true);
        quickPickerOpeners.push(opener);
        return () => {
          const idx = quickPickerOpeners.lastIndexOf(opener);
          if (idx !== -1) quickPickerOpeners.splice(idx, 1);
        };
      }, []);

      useFloatingComposerPopover(D, isOpen, buttonRef, popoverRef, 320, 384);

      D.useEffect(() => {
        if (!isOpen) return;
        window.__ruPrompts.hydrate();
        const focusRaf = typeof requestAnimationFrame === 'function'
          ? requestAnimationFrame(() => {
              try { popoverRef.current?.querySelector('input')?.focus(); } catch {}
            })
          : 0;
        function onPointerDown(e) {
          if (popoverRef.current && !popoverRef.current.contains(e.target) && !buttonRef.current?.contains(e.target)) {
            setIsOpen(false);
          }
        }
        function onKeyDown(e) {
          if (e.key === 'Escape') setIsOpen(false);
        }
        document.addEventListener('pointerdown', onPointerDown);
        window.addEventListener('keydown', onKeyDown);
        return () => {
          if (focusRaf && typeof cancelAnimationFrame === 'function') {
            cancelAnimationFrame(focusRaf);
          }
          document.removeEventListener('pointerdown', onPointerDown);
          window.removeEventListener('keydown', onKeyDown);
        };
      }, [isOpen]);

      let navigate = null;
      try {
        if (typeof SI === 'function') navigate = SI();
      } catch {}

      const q = query.trim().toLowerCase();
      const items = D.useMemo(() => {
        if (!q) return prompts;
        return prompts.filter(p =>
          (p.title || '').toLowerCase().includes(q) ||
          (p.description || '').toLowerCase().includes(q) ||
          (p.tags || []).some(t => t.toLowerCase().includes(q))
        );
      }, [prompts, q]);

      const handleSelectPrompt = D.useCallback((p) => {
        if (typeof window.__ruInsertIntoActiveEditor === 'function') {
          window.__ruInsertIntoActiveEditor(p.content);
        }
        setIsOpen(false);
      }, []);

      const handleGoToManager = D.useCallback(() => {
        setIsOpen(false);
        if (navigate) {
          navigate({ to: '/customizations/prompts' });
        } else {
          try { window.location.hash = '#/customizations/prompts'; } catch {}
        }
      }, [navigate]);

      return D.createElement('div', { className: 'relative shrink-0 flex items-center' },
        D.createElement('button', {
          ref: buttonRef,
          type: 'button',
          'data-ru-composer-btn': 'prompts',
          'data-tooltip-id': tooltipId,
          'aria-label': UI.myPrompts || 'My Prompts',
          onClick: () => setIsOpen(!isOpen),
          className: 'agy-overlay-item flex items-center justify-center h-7 w-7 rounded-lg transition-colors cursor-pointer outline-none shrink-0 ' +
            (isOpen ? 'bg-secondary text-foreground' : 'text-muted-foreground hover:text-foreground hover:bg-muted')
        }, D.createElement(Nq, { name: 'bookmark', size: 16 })),
        TooltipComp && !isOpen ? D.createElement(TooltipComp, { id: tooltipId, place: 'top' }, UI.myPrompts || 'My Prompts') : null,

        // Quick prompts popover
        isOpen && D.createElement('div', {
          ref: popoverRef,
          'data-ru-popover': 'prompts',
          className: 'agy-overlay surface-glass fixed z-50 w-80 max-h-96 rounded-xl border border-border bg-card text-foreground shadow-lg flex flex-col overflow-hidden',
          style: { backgroundColor: 'var(--card)', color: 'var(--foreground)' }
        },
          // Popover header
          D.createElement('div', { 'data-ru-popover-header': '1', className: 'px-3 py-2.5 border-b border-border/50 flex items-center justify-between gap-2' },
            D.createElement('div', { className: 'flex items-center gap-1.5 min-w-0' },
              D.createElement(Nq, { name: 'bookmark', size: 14, className: 'text-muted-foreground shrink-0' }),
              D.createElement('span', { className: 'text-xs font-medium text-foreground truncate' }, UI.myPrompts || 'My Prompts')
            ),
            D.createElement('span', { 'data-ru-popover-badge': '1', className: 'inline-flex items-center px-2 py-0.5 rounded-full text-[11px] bg-muted text-muted-foreground shrink-0' }, prompts.length)
          ),

          // Search input
          D.createElement('div', { 'data-ru-popover-search': '1', className: 'px-2.5 py-2 border-b border-border/40' },
            D.createElement('div', { 'data-ru-search-box': '1', className: 'agy-field flex items-center gap-2 h-8 px-2.5 rounded-lg bg-secondary/40 border border-border/60 focus-within:border-border text-xs' },
              D.createElement(Nq, { name: 'search', size: 14, className: 'text-muted-foreground shrink-0' }),
              D.createElement('input', {
                type: 'text',
                autoFocus: true,
                value: query,
                onChange: e => setQuery(e.target.value),
                placeholder: UI.searchPromptPlaceholder || 'Search prompt...',
                className: 'w-full bg-transparent outline-none text-foreground placeholder:text-muted-foreground text-xs'
              }),
              query && D.createElement('button', {
                type: 'button',
                'data-ru-clear-btn': '1',
                onClick: () => setQuery(''),
                className: 'text-muted-foreground hover:text-foreground cursor-pointer'
              }, D.createElement(Nq, { name: 'close', size: 13 }))
            )
          ),

          // Prompt list
          D.createElement('div', { 'data-ru-prompt-list': '1', className: 'flex-1 overflow-y-auto max-h-60 p-1.5 flex flex-col gap-0.5' },
            items.length === 0
              ? D.createElement('div', { className: 'p-4 text-center text-xs text-muted-foreground' }, UI.noPromptsFound || 'No prompts found')
              : items.map(p => {
                  const previewText = (p.content || '').replace(/\s+/g, ' ').trim();
                  return D.createElement('button', {
                    key: p.id,
                    type: 'button',
                    'data-ru-prompt-item': '1',
                    onClick: () => handleSelectPrompt(p),
                    className: 'agy-overlay-item w-full flex flex-col gap-0.5 px-2.5 py-2 rounded-lg hover:bg-muted/70 cursor-pointer transition-colors text-left outline-none focus-visible:ring-1 focus-visible:ring-primary'
                  },
                    D.createElement('div', { className: 'flex items-center justify-between gap-2 w-full' },
                      D.createElement('span', { className: 'text-xs font-medium text-foreground truncate' }, p.title),
                      p.tags && p.tags[0] && D.createElement('span', { 'data-ru-prompt-tag': '1', className: 'inline-flex items-center px-1.5 py-0.5 rounded-full text-[10px] bg-muted text-muted-foreground shrink-0' }, p.tags[0])
                    ),
                    p.description && D.createElement('span', { 'data-ru-prompt-desc': '1', className: 'text-[11px] text-muted-foreground line-clamp-1' }, p.description),
                    previewText && D.createElement('span', { 'data-ru-prompt-preview': '1', className: 'text-[11px] text-muted-foreground/80 font-mono line-clamp-1' }, previewText)
                  );
                })
          ),

          // Popover footer
          D.createElement('div', { 'data-ru-popover-footer': '1', className: 'p-1.5 border-t border-border/50' },
            D.createElement('button', {
              type: 'button',
              'data-ru-popover-footer-btn': '1',
              onClick: handleGoToManager,
              className: 'agy-overlay-item w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-xs text-secondary-foreground hover:text-foreground hover:bg-muted/70 transition-colors cursor-pointer'
            },
              D.createElement('span', { className: 'truncate' }, UI.allPromptsTabLink || 'All prompts'),
              D.createElement(Nq, { name: 'open_in_new', size: 13, className: 'text-muted-foreground shrink-0' })
            )
          )
        )
      );
        };
      }
      return D.createElement(__PromptQuickButtonComp, { D, Nq, SI, TooltipComp });
    };
  })();

  // Подсистема экспорта переписки в Markdown (.md)
  (function initChatExport() {
    const IGNORE_SELECTORS = [
      '.sr-only',
      'button',
      '[role="tooltip"]',
      '[data-testid*="floating"]',
      '[data-testid*="hover-actions"]',
      '[data-testid="markdown-table-menu"]',
      '[data-testid="session-message-hover-actions"]',
      '[data-ag-owned="1"]',
      '.ag-prism-thought-overlay',
      '.ag-cs-nav-outline-popover',
      '.ag-cs-nav-outline-trigger',
      '.ag-cs-crab',
      '.ag-cs-dual-stage',
      '.ag-cs-ripple-host',
      '.ag-cs-conv-aura-host',
      '.ag-cs-prism-rim-cv',
      '.ag-cs-smooth-caret'
    ].join(',');

    function shouldSkipNode(el) {
      if (!el || el.nodeType !== 1) return false;
      try {
        if (el.matches && el.matches(IGNORE_SELECTORS)) return true;
      } catch {}
      const cls = typeof el.className === 'string' ? el.className : '';
      if (cls.includes('sr-only') || cls.includes('agy-overlay-item')) return true;
      return false;
    }

    function detectCodeLang(preEl) {
      const codeEl = preEl.querySelector('code');
      const candidates = [codeEl, preEl, preEl.parentElement];
      for (const node of candidates) {
        if (!node) continue;
        const langAttr = node.getAttribute && (node.getAttribute('data-language') || node.getAttribute('data-lang'));
        if (langAttr) return langAttr.trim();
        const cls = typeof node.className === 'string' ? node.className : '';
        const m = cls.match(/language-([a-zA-Z0-9_+#.-]+)/);
        if (m) return m[1];
      }
      const headerBar = preEl.previousElementSibling;
      if (headerBar && headerBar.textContent) {
        const label = headerBar.textContent.replace(/Copy code|Insert in terminal|Copied/gi, '').trim();
        if (label && label.length <= 24 && /^[a-zA-Z0-9_+#.-]+$/.test(label)) {
          return label.toLowerCase();
        }
      }
      return '';
    }

    function extractPreText(preEl) {
      const clone = preEl.cloneNode(true);
      clone.querySelectorAll('button,[role="tooltip"]').forEach(n => n.remove());
      const codeEl = clone.querySelector('code');
      return ((codeEl || clone).textContent || '').replace(/\r\n/g, '\n').replace(/\n+$/, '');
    }

    function tableToMarkdown(tableEl) {
      const rows = Array.from(tableEl.querySelectorAll('tr')).map(tr =>
        Array.from(tr.children).map(cell =>
          inlineToMarkdown(cell).replace(/\s*\n+\s*/g, ' ').replace(/\|/g, '\\|').trim()
        )
      ).filter(r => r.length > 0);
      if (rows.length === 0) return '';
      const colCount = Math.max(...rows.map(r => r.length));
      const pad = (row) => {
        const out = row.slice();
        while (out.length < colCount) out.push('');
        return '| ' + out.join(' | ') + ' |';
      };
      const sep = '| ' + Array(colCount).fill('---').join(' | ') + ' |';
      const lines = [pad(rows[0]), sep];
      for (let i = 1; i < rows.length; i++) lines.push(pad(rows[i]));
      return '\n\n' + lines.join('\n') + '\n\n';
    }

    function inlineToMarkdown(node) {
      if (!node) return '';
      if (node.nodeType === 3) return node.nodeValue || '';
      if (node.nodeType !== 1 || shouldSkipNode(node)) return '';
      const tag = node.tagName.toUpperCase();
      if (tag === 'BR') return '\n';
      if (tag === 'CODE') {
        const txt = (node.textContent || '').replace(/`/g, '\\`');
        return txt ? '`' + txt + '`' : '';
      }
      const inner = Array.from(node.childNodes).map(inlineToMarkdown).join('');
      if (!inner) return '';
      if (tag === 'STRONG' || tag === 'B') return '**' + inner.trim() + '**';
      if (tag === 'EM' || tag === 'I') return '*' + inner.trim() + '*';
      if (tag === 'DEL' || tag === 'S') return '~~' + inner.trim() + '~~';
      if (tag === 'A') {
        const href = node.getAttribute('href') || '';
        if (href && !href.startsWith('javascript:')) return '[' + inner.trim() + '](' + href + ')';
        return inner;
      }
      return inner;
    }

    function blockToMarkdown(node, listDepth) {
      if (!node) return '';
      if (node.nodeType === 3) return node.nodeValue || '';
      if (node.nodeType !== 1 || shouldSkipNode(node)) return '';
      const tag = node.tagName.toUpperCase();

      if (tag === 'PRE') {
        const lang = detectCodeLang(node);
        const code = extractPreText(node);
        const fence = code.includes('```') ? '````' : '```';
        return '\n\n' + fence + lang + '\n' + code + '\n' + fence + '\n\n';
      }
      if (tag === 'TABLE') return tableToMarkdown(node);
      if (/^H[1-6]$/.test(tag)) {
        const lvl = '#'.repeat(Number(tag[1]));
        const txt = inlineToMarkdown(node).trim();
        return txt ? '\n\n' + lvl + ' ' + txt + '\n\n' : '';
      }
      if (tag === 'BLOCKQUOTE') {
        const body = Array.from(node.childNodes).map(n => blockToMarkdown(n, listDepth)).join('').trim();
        if (!body) return '';
        return '\n\n' + body.split('\n').map(l => '> ' + l).join('\n') + '\n\n';
      }
      if (tag === 'UL' || tag === 'OL') {
        const depth = listDepth || 0;
        const ordered = tag === 'OL';
        let idx = 1;
        const items = [];
        for (const child of node.children) {
          if (child.tagName && child.tagName.toUpperCase() === 'LI') {
            const indent = '  '.repeat(depth);
            const marker = ordered ? (idx++) + '. ' : '- ';
            const raw = Array.from(child.childNodes).map(n => blockToMarkdown(n, depth + 1)).join('').trim();
            if (raw) {
              const lines = raw.split('\n');
              items.push(indent + marker + lines[0] + (lines.length > 1 ? '\n' + lines.slice(1).map(l => l ? indent + '  ' + l : '').join('\n') : ''));
            }
          }
        }
        return items.length ? (depth === 0 ? '\n\n' : '\n') + items.join('\n') + (depth === 0 ? '\n\n' : '') : '';
      }
      if (tag === 'HR') return '\n\n---\n\n';
      if (tag === 'P') {
        const txt = Array.from(node.childNodes).map(n => blockToMarkdown(n, listDepth)).join('').trim();
        return txt ? '\n\n' + txt + '\n\n' : '';
      }
      if (tag === 'BR') return '\n';
      if (tag === 'CODE' || tag === 'STRONG' || tag === 'B' || tag === 'EM' || tag === 'I' || tag === 'DEL' || tag === 'S' || tag === 'A') {
        return inlineToMarkdown(node);
      }

      const isBlockDiv = tag === 'DIV' || tag === 'SECTION' || tag === 'ARTICLE' || tag === 'LI';
      const inner = Array.from(node.childNodes).map(n => blockToMarkdown(n, listDepth)).join('');
      return isBlockDiv && inner.trim() ? '\n' + inner : inner;
    }

    function findConversationRoot(anchorEl) {
      if (anchorEl && anchorEl.closest) {
        const scoped = anchorEl.closest('[data-testid="conversation-view"]') || anchorEl.closest('[data-quotable-pane-cascade-id]');
        if (scoped) return scoped;
      }
      return document.querySelector('[data-testid="conversation-view"]') ||
        document.querySelector('[data-quotable-pane-cascade-id]') ||
        document.body;
    }

    function collectMessages(anchorEl) {
      const root = findConversationRoot(anchorEl);
      if (!root) return [];
      const bubbles = root.querySelectorAll('[data-testid="user-message-bubble"], [data-testid="agent-message-bubble"], [data-testid="teammate-message-bubble"]');
      const out = [];
      bubbles.forEach(b => {
        const tid = b.getAttribute('data-testid');
        const role = tid === 'user-message-bubble' ? 'user' : (tid === 'teammate-message-bubble' ? 'teammate' : 'agent');
        const ts = b.getAttribute('data-timestamp') || b.getAttribute('title') || '';
        const contentRoot = tid === 'user-message-bubble'
          ? (b.querySelector('[data-testid="user-message-content"]') || b)
          : b;
        let md = blockToMarkdown(contentRoot, 0)
          .replace(/\r\n/g, '\n')
          .replace(/[ \t]+\n/g, '\n')
          .replace(/\n{3,}/g, '\n\n')
          .trim();
        if (!md && contentRoot.innerText) {
          md = contentRoot.innerText.trim();
        }
        if (md) out.push({ role, timestamp: ts, markdown: md });
      });
      return out;
    }

    let __exportApi = null;
    window.__ruRegisterMarkdownExporter = function registerMarkdownExporter(apiOrFn) {
      if (typeof apiOrFn === 'function') {
        __exportApi = Object.assign(__exportApi || {}, { convertTrajectoryToMarkdown: apiOrFn });
      } else if (apiOrFn && typeof apiOrFn === 'object') {
        __exportApi = Object.assign(__exportApi || {}, apiOrFn);
      }
    };

    const EXPORT_MODE_KEY = 'agy_export_detail_mode';
    const VALID_MODES = ['dialogue', 'compact', 'detailed', 'full'];

    function getSavedExportMode() {
      try {
        const v = localStorage.getItem(EXPORT_MODE_KEY);
        if (v && VALID_MODES.includes(v)) return v;
      } catch {}
      return 'detailed';
    }

    function saveExportMode(mode) {
      if (!VALID_MODES.includes(mode)) return;
      try { localStorage.setItem(EXPORT_MODE_KEY, mode); } catch {}
    }

    function safeJson(val, pretty) {
      try {
        return JSON.stringify(val, (k, v) => {
          if (typeof v === 'bigint') return v.toString();
          if (v instanceof Uint8Array) return '<Uint8Array:' + v.length + '>';
          return v;
        }, pretty ? 2 : 0);
      } catch {
        return String(val || '');
      }
    }

    function fenceCode(text, lang) {
      const body = String(text == null ? '' : text).replace(/\r\n/g, '\n').replace(/\n+$/, '');
      const fence = body.includes('```') ? '````' : '```';
      return fence + (lang || '') + '\n' + body + '\n' + fence;
    }

    function formatAnyCode(val, langHint) {
      if (val == null) return '';
      if (typeof val === 'string') {
        const trimmed = val.trim();
        if (!trimmed) return '';
        if (!langHint && (trimmed.startsWith('{') || trimmed.startsWith('['))) {
          try {
            const parsed = JSON.parse(trimmed);
            return fenceCode(safeJson(parsed, true), 'json');
          } catch {}
        }
        return fenceCode(val, langHint || 'text');
      }
      return fenceCode(safeJson(val, true), langHint || 'json');
    }

    function formatProtoTs(ts) {
      if (!ts) return '';
      try {
        if (typeof ts === 'string') {
          const d = new Date(ts);
          return isNaN(d.getTime()) ? ts : d.toLocaleString();
        }
        if (typeof ts === 'object' && ts.seconds != null) {
          const ms = Number(ts.seconds) * 1000 + Math.floor(Number(ts.nanos || 0) / 1e6);
          const d = new Date(ms);
          return isNaN(d.getTime()) ? '' : d.toLocaleString();
        }
      } catch {}
      return '';
    }

    function pickStepTime(step) {
      const m = step && step.metadata;
      if (!m) return '';
      return formatProtoTs(m.createdAt || m.timestamp || m.startedAt || m.completedAt);
    }

    function cleanUri(uri) {
      if (!uri || typeof uri !== 'string') return '';
      return uri.replace(/^file:\/\/\/?/i, '');
    }

    function extractUserText(val) {
      if (!val) return '';
      if (typeof val.userResponse === 'string' && val.userResponse.trim()) return val.userResponse.trim();
      if (Array.isArray(val.items) && val.items.length) {
        const parts = [];
        for (const item of val.items) {
          if (!item) continue;
          if (typeof item === 'string') { parts.push(item); continue; }
          const c = item.item && item.item.case;
          const v = item.item && item.item.value;
          if (c === 'text' && typeof v === 'string') parts.push(v);
          else if (typeof item.text === 'string') parts.push(item.text);
          else if (c && v) parts.push('[' + c + ': ' + (v.uri || v.path || v.name || safeJson(v, false)) + ']');
        }
        if (parts.length) return parts.join('').trim();
      }
      if (typeof val.text === 'string' && val.text.trim()) return val.text.trim();
      if (typeof val.query === 'string' && val.query.trim()) return val.query.trim();
      return '';
    }

    function extractContentBlocks(blocks) {
      if (!Array.isArray(blocks) || !blocks.length) return [];
      const out = [];
      for (const b of blocks) {
        if (!b || !b.block) continue;
        const c = b.block.case;
        const v = b.block.value;
        if (!v) continue;
        if (c === 'text' || c === 'markdown') {
          const txt = typeof v === 'string' ? v : (v.text || v.content || '');
          if (txt) out.push(txt);
        } else if (c === 'code' || c === 'terminal') {
          const code = v.code || v.output || v.text || v.content || '';
          const lang = v.language || (c === 'terminal' ? 'text' : '');
          if (code) out.push(fenceCode(code, lang));
        } else if (c === 'json') {
          out.push(formatAnyCode(v.json || v, 'json'));
        } else {
          out.push(formatAnyCode(v, 'json'));
        }
      }
      return out;
    }

    function summarizeArgs(args) {
      if (!args) return '';
      let obj = args;
      if (typeof obj === 'string') {
        try { obj = JSON.parse(obj); } catch { return obj.length > 160 ? obj.slice(0, 160) + '...' : obj; }
      }
      if (!obj || typeof obj !== 'object') return String(obj);
      const priorityKeys = ['ServerName', 'ToolName', 'CommandLine', 'TargetFile', 'Path', 'AbsolutePath', 'query', 'Query', 'Url', 'url', 'SearchPath', 'Role', 'TypeName'];
      const picked = [];
      for (const k of priorityKeys) {
        if (obj[k] != null && obj[k] !== '') {
          const s = typeof obj[k] === 'string' ? obj[k] : safeJson(obj[k], false);
          picked.push(k + '=' + (s.length > 80 ? s.slice(0, 80) + '...' : s));
        }
      }
      if (picked.length) return picked.join(', ');
      const raw = safeJson(obj, false);
      return raw.length > 160 ? raw.slice(0, 160) + '...' : raw;
    }

    function formatToolStep(step, detailMode) {
      const sc = step.step && step.step.case;
      const sv = (step.step && step.step.value) || {};
      const metaTool = step.metadata && step.metadata.toolCall;
      const isFull = detailMode === 'full';
      const lines = [];

      if (sc === 'mcpTool') {
        const srv = sv.serverName || 'mcp';
        const tName = (sv.toolCall && sv.toolCall.name) || (metaTool && metaTool.name) || 'tool';
        const argsRaw = (sv.toolCall && sv.toolCall.argumentsJson) || (metaTool && metaTool.argumentsJson) || sv.args;
        const resRaw = sv.resultString || (sv.result && sv.result.value) || sv.result;
        lines.push('### MCP: `' + srv + ' / ' + tName + '`');
        if (isFull) {
          if (argsRaw) lines.push('**Arguments:**', formatAnyCode(argsRaw, 'json'));
          if (resRaw) lines.push('**Result:**', formatAnyCode(resRaw));
        } else if (argsRaw) {
          const sum = summarizeArgs(argsRaw);
          if (sum) lines.push('- Args: `' + sum + '`');
        }
        return lines.join('\n\n');
      }

      if (sc === 'runCommand' || sc === 'sendCommandInput' || sc === 'commandStatus') {
        const cmd = sv.commandLine || sv.command || (sv.args && sv.args.CommandLine) || '';
        const cwd = sv.cwd || '';
        const exitCode = sv.exitCode != null ? sv.exitCode : (sv.statusCode != null ? sv.statusCode : null);
        const out = (sv.combinedOutput && (sv.combinedOutput.full || sv.combinedOutput.truncated)) || sv.output || sv.stdout || '';
        lines.push('### Command' + (cmd ? ': `' + cmd.replace(/`/g, '\\`') + '`' : ''));
        const metaParts = [];
        if (cwd) metaParts.push('cwd: `' + cwd + '`');
        if (exitCode != null) metaParts.push('exit: `' + exitCode + '`');
        if (metaParts.length) lines.push('- ' + metaParts.join(' | '));
        if (isFull && out) {
          lines.push('**Output:**', fenceCode(out, 'text'));
        }
        return lines.join('\n\n');
      }

      if (sc === 'viewFile' || sc === 'viewFileOutline' || sc === 'viewCodeItem') {
        const uri = cleanUri(sv.absolutePathUri || sv.fileUri || (sv.path && sv.path.absoluteUri) || (sv.args && (sv.args.AbsolutePath || sv.args.Path)));
        const range = (sv.startLine != null || sv.endLine != null) ? (' (L' + (sv.startLine || 1) + (sv.endLine ? '-L' + sv.endLine : '') + ')') : '';
        lines.push('### View: `' + (uri || sc) + '`' + range);
        if (isFull) {
          const content = sv.content || sv.text || (sv.result && sv.result.value) || '';
          if (content) lines.push(formatAnyCode(content, 'text'));
        }
        return lines.join('\n\n');
      }

      if (sc === 'listDirectory' || sc === 'find' || sc === 'grepSearch' || sc === 'codeSearch') {
        const target = cleanUri(sv.directoryPathUri || sv.searchPathUri || (sv.args && (sv.args.DirectoryPath || sv.args.SearchPath || sv.args.SearchDirectory)) || '');
        const query = sv.query || sv.pattern || (sv.args && (sv.args.Query || sv.args.Pattern)) || '';
        lines.push('### Search (' + sc + ')' + (query ? ': `' + query + '`' : '') + (target ? ' in `' + target + '`' : ''));
        if (isFull) {
          const res = sv.results || sv.matches || sv.entries || sv.result || sv.output;
          if (res && (!Array.isArray(res) || res.length)) lines.push(formatAnyCode(res));
        }
        return lines.join('\n\n');
      }

      if (sc === 'codeAction' || sc === 'fileChange' || sc === 'move' || sc === 'deleteDirectory') {
        const target = cleanUri(
          (sv.actionSpec && sv.actionSpec.spec && sv.actionSpec.spec.value && sv.actionSpec.spec.value.path && sv.actionSpec.spec.value.path.absoluteUri) ||
          sv.targetFile || sv.absolutePathUri || (sv.args && (sv.args.TargetFile || sv.args.Path)) || ''
        );
        const instr = (sv.actionSpec && sv.actionSpec.instruction) || sv.description || sv.instruction || (sv.args && sv.args.Instruction) || '';
        lines.push('### Edit: `' + (target || sc) + '`');
        if (instr) lines.push(instr);
        if (isFull) {
          const diff = sv.diff || sv.patch || (sv.actionSpec && sv.actionSpec.spec && sv.actionSpec.spec.value && (sv.actionSpec.spec.value.replacementChunks || sv.actionSpec.spec.value.codeContent));
          if (diff) lines.push(formatAnyCode(diff, typeof diff === 'string' ? 'diff' : 'json'));
        }
        return lines.join('\n\n');
      }

      if (sc === 'searchWeb' || sc === 'readUrlContent') {
        const q = sv.query || sv.url || (sv.args && (sv.args.query || sv.args.Url)) || '';
        lines.push('### Web (' + sc + ')' + (q ? ': ' + q : ''));
        if (isFull) {
          const content = sv.summary || sv.content || sv.results || sv.result;
          if (content) lines.push(typeof content === 'string' ? content : formatAnyCode(content, 'json'));
        }
        return lines.join('\n\n');
      }

      if (sc === 'invokeSubagent' || sc === 'browserSubagent') {
        const role = sv.role || (sv.args && sv.args.Role) || '';
        const prompt = sv.prompt || (sv.args && sv.args.Prompt) || '';
        lines.push('### Subagent: `' + (sv.typeName || sc) + (role ? ' (' + role + ')' : '') + '`');
        if (prompt) lines.push(isFull ? '**Prompt:**\n\n' + prompt : '- Prompt: ' + (prompt.length > 140 ? prompt.slice(0, 140) + '...' : prompt));
        if (isFull && sv.result) lines.push('**Result:**', formatAnyCode(sv.result));
        return lines.join('\n\n');
      }

      if (sc === 'askQuestion') {
        const qs = sv.questions || (sv.args && sv.args.questions) || [];
        lines.push('### Ask Question');
        if (Array.isArray(qs)) {
          for (const q of qs) {
            if (q && q.question) lines.push('- ' + q.question);
          }
        }
        return lines.join('\n\n');
      }

      if (sc === 'errorMessage' || step.error) {
        const err = sv.error || step.error || {};
        const msg = err.userErrorMessage || err.shortError || err.fullError || safeJson(err, false);
        lines.push('### Error', fenceCode(msg, 'text'));
        return lines.join('\n\n');
      }

      if (sc === 'generic' || metaTool) {
        const tName = (metaTool && metaTool.name) || sv.toolName || sc || 'tool';
        const args = sv.args || (metaTool && metaTool.argumentsJson);
        lines.push('### Tool: `' + tName + '`');
        if (isFull) {
          if (args) lines.push('**Arguments:**', formatAnyCode(args, 'json'));
          const blocks = extractContentBlocks(sv.result && sv.result.stepRenderInfo && sv.result.stepRenderInfo.contentBlocks);
          if (blocks.length) {
            lines.push('**Output:**', blocks.join('\n\n'));
          } else if (sv.result) {
            lines.push('**Result:**', formatAnyCode(sv.result));
          }
        } else if (args) {
          const sum = summarizeArgs(args);
          if (sum) lines.push('- Args: `' + sum + '`');
        }
        return lines.join('\n\n');
      }

      if (isFull && sv && Object.keys(sv).length) {
        return '### Step: `' + (sc || step.type || 'unknown') + '`\n\n' + formatAnyCode(sv, 'json');
      }
      return '';
    }

    function buildTrajectoryMarkdown(trajectory, title, detailMode, includeTime, fileDiffs) {
      const steps = (trajectory && Array.isArray(trajectory.steps)) ? trajectory.steps : [];
      if (!steps.length) return '';

      const userLabel = UI.exportRoleUser || 'User';
      const agentLabel = UI.exportRoleAgent || 'Agent';
      const parts = ['# ' + title, ''];
      let openAgentTurn = false;

      for (let i = 0; i < steps.length; i++) {
        const step = steps[i];
        if (!step) continue;
        const sc = step.step && step.step.case;
        const sv = (step.step && step.step.value) || {};
        const ts = includeTime ? pickStepTime(step) : '';

        if (sc === 'userInput') {
          const txt = extractUserText(sv);
          if (!txt) continue;
          openAgentTurn = false;
          parts.push('## ' + userLabel + (ts ? ' (' + ts + ')' : ''), '', txt, '');
          continue;
        }

        if (sc === 'plannerResponse') {
          const resp = (sv.response || sv.text || '').trim();
          const thinking = (sv.thinking || sv.thinkingContent || sv.reasoning || '').trim();
          const toolCalls = Array.isArray(sv.toolCalls) ? sv.toolCalls : [];

          if (detailMode === 'dialogue' && !resp) continue;
          if (!resp && !thinking && (!toolCalls.length || detailMode === 'dialogue')) continue;

          if (!openAgentTurn) {
            parts.push('## ' + agentLabel + (ts ? ' (' + ts + ')' : ''), '');
            openAgentTurn = true;
          }
          if (detailMode === 'full' && thinking) {
            parts.push('<details>\n<summary>Thinking</summary>\n\n' + thinking + '\n\n</details>', '');
          }
          if (resp) {
            parts.push(resp, '');
          }
          if (detailMode !== 'dialogue' && toolCalls.length) {
            const callLines = toolCalls.map(tc => {
              const name = tc.name || 'tool';
              if (detailMode === 'full' && tc.argumentsJson) {
                return '- `' + name + '`\n\n' + formatAnyCode(tc.argumentsJson, 'json');
              }
              return '- `' + name + '`';
            });
            parts.push('**Tool calls:**\n' + callLines.join('\n'), '');
          }
          continue;
        }

        if (detailMode === 'dialogue') continue;
        if (sc === 'checkpoint' || sc === 'ephemeralMessage' || sc === 'systemMessage') {
          if (detailMode !== 'full') continue;
        }

        const block = formatToolStep(step, detailMode);
        if (block) {
          if (!openAgentTurn) {
            parts.push('## ' + agentLabel + (ts ? ' (' + ts + ')' : ''), '');
            openAgentTurn = true;
          }
          parts.push(block, '');
        }
      }

      if (detailMode === 'full' && fileDiffs && Array.isArray(fileDiffs.fileDiffs) && fileDiffs.fileDiffs.length) {
        parts.push('## File Diffs', '');
        for (const fd of fileDiffs.fileDiffs) {
          const uri = cleanUri(fd.fileUri || fd.uri || fd.path || '');
          const diff = fd.diff || fd.unifiedDiff || '';
          if (uri) parts.push('### `' + uri + '`');
          if (diff) parts.push(fenceCode(diff, 'diff'));
          else parts.push(formatAnyCode(fd, 'json'));
          parts.push('');
        }
      }

      return parts.join('\n').replace(/\n{3,}/g, '\n\n').trim() + '\n';
    }

    function resolveTitle(anchorEl, fallbackTitle) {
      if (fallbackTitle && String(fallbackTitle).trim()) return String(fallbackTitle).trim();
      const root = findConversationRoot(anchorEl);
      const titleEl = (root && root.querySelector && root.querySelector('[data-testid="conversation-title"], h1')) ||
        document.querySelector('[data-testid="conversation-title"], h1, title');
      return (titleEl && titleEl.textContent ? titleEl.textContent.trim() : '') || 'Antigravity Conversation';
    }

    function resolveCascadeId(anchorEl) {
      if (anchorEl && anchorEl.closest) {
        const el = anchorEl.closest('[data-quotable-pane-cascade-id], [data-cascade-id]');
        const id = el && (el.getAttribute('data-quotable-pane-cascade-id') || el.getAttribute('data-cascade-id'));
        if (id && id !== 'conversation') return id;
      }
      const pane = document.querySelector('[data-quotable-pane-cascade-id], [data-testid="conversation-view"][data-cascade-id]');
      const id = pane && (pane.getAttribute('data-quotable-pane-cascade-id') || pane.getAttribute('data-cascade-id'));
      return id && id !== 'conversation' ? id : '';
    }

    function buildConversationMarkdown(anchorEl, includeTime, fallbackTitle) {
      const msgs = collectMessages(anchorEl);
      if (msgs.length === 0) return { count: 0, text: '' };
      const rawTitle = resolveTitle(anchorEl, fallbackTitle);
      const userLabel = UI.exportRoleUser || 'User';
      const agentLabel = UI.exportRoleAgent || 'Agent';
      const parts = ['# ' + rawTitle, ''];
      for (const msg of msgs) {
        const label = msg.role === 'user' ? userLabel : agentLabel;
        const head = includeTime && msg.timestamp ? '## ' + label + ' (' + msg.timestamp + ')' : '## ' + label;
        parts.push(head, '', msg.markdown, '');
      }
      return {
        count: msgs.length,
        title: rawTitle,
        text: parts.join('\n').replace(/\n{3,}/g, '\n\n').trim() + '\n'
      };
    }

    async function fetchFullConversationMarkdown(cascadeId, anchorEl, includeTime, fallbackTitle, detailMode) {
      const cid = cascadeId || resolveCascadeId(anchorEl);
      const title = resolveTitle(anchorEl, fallbackTitle);
      const mode = VALID_MODES.includes(detailMode) ? detailMode : getSavedExportMode();

      if (mode !== 'compact' && __exportApi && __exportApi.getCascadeTrajectory && cid) {
        try {
          const [trajRes, diffsRes] = await Promise.all([
            __exportApi.getCascadeTrajectory({ cascadeId: cid, verbosity: 3 }),
            mode === 'full' && __exportApi.getTrajectoryFileDiffs
              ? __exportApi.getTrajectoryFileDiffs({ conversationId: cid }).catch(() => null)
              : Promise.resolve(null)
          ]);
          const traj = trajRes && trajRes.trajectory;
          if (traj && Array.isArray(traj.steps) && traj.steps.length) {
            const md = buildTrajectoryMarkdown(traj, title, mode, includeTime, diffsRes);
            if (md && md.trim()) {
              return { count: traj.steps.length, title, text: md, full: true };
            }
          }
        } catch (err) {
          console.warn('[i18n-engine] getCascadeTrajectory fallback:', err);
        }
      }

      if (__exportApi && __exportApi.convertTrajectoryToMarkdown && cid) {
        try {
          const res = await __exportApi.convertTrajectoryToMarkdown({ conversationId: cid });
          if (res && typeof res.markdown === 'string' && res.markdown.trim()) {
            const normalized = res.markdown.replace(/\r\n/g, '\n').trim() + '\n';
            return { count: 1, title, text: normalized, full: true };
          }
        } catch (err) {
          console.warn('[i18n-engine] convertTrajectoryToMarkdown fallback to DOM:', err);
        }
      }
      return buildConversationMarkdown(anchorEl, includeTime, title);
    }

    function safeFileName(title) {
      const base = (title || 'antigravity-chat').replace(/[<>:"/\\|?*\x00-\x1f]/g, '-').replace(/\s+/g, '-').slice(0, 60).replace(/^-+|-+$/g, '') || 'antigravity-chat';
      const d = new Date();
      const pad = (n) => String(n).padStart(2, '0');
      const stamp = d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + '_' + pad(d.getHours()) + pad(d.getMinutes());
      return base + '_' + stamp + '.md';
    }

    async function copyText(text) {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        return;
      }
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }

    function triggerDownload(text, title) {
      const blob = new Blob([text], { type: 'text/markdown;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = safeFileName(title);
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    window.__ruExportConversation = async function exportConversation(mode, cascadeId, fallbackTitle, anchorEl, includeTime, detailMode) {
      const res = await fetchFullConversationMarkdown(cascadeId, anchorEl, includeTime !== false, fallbackTitle, detailMode);
      if (!res || !res.text) return false;
      if (mode === 'copy') {
        await copyText(res.text);
      } else {
        triggerDownload(res.text, res.title);
      }
      return true;
    };

    window.__ruPushSidebarExportMenuItems = function pushSidebarExportMenuItems(items, cascadeId, title, iconFn, focusFn) {
      if (!Array.isArray(items) || !cascadeId) return;
      items.push(
        {
          id: 'export-md-download',
          label: UI.exportDownloadMd || 'Download .md file',
          icon: iconFn ? iconFn('download') : null,
          testId: 'conversation-export-md-menu-item',
          onClick: () => {
            if (focusFn) focusFn();
            void window.__ruExportConversation('download', cascadeId, title, null, true);
          }
        },
        {
          id: 'export-md-copy',
          label: UI.exportCopyMd || 'Copy as Markdown',
          icon: iconFn ? iconFn('article') : null,
          testId: 'conversation-copy-md-menu-item',
          onClick: () => {
            if (focusFn) focusFn();
            void window.__ruExportConversation('copy', cascadeId, title, null, true);
          }
        }
      );
    };

    let __SidebarExportBtnComp = null;
    window.__ruRenderSidebarExportButton = function renderSidebarExportButton(D, Nq, BtnComp, cascadeId, title, TooltipComp) {
      if (window.__ruSettings && !window.__ruSettings.isEnabled('exportChat')) return null;
      if (!__SidebarExportBtnComp) {
        __SidebarExportBtnComp = function SidebarExportButton({ D, Nq, BtnComp, cascadeId, title, TooltipComp }) {
          if (window.__ruSettings) window.__ruSettings.useVersion(D);
          if (window.__ruSettings && !window.__ruSettings.isEnabled('exportChat')) return null;
          const [busy, setBusy] = D.useState(false);
          const [done, setDone] = D.useState(false);
          const tooltipId = D.useId();
          const label = UI.exportDownloadMd || 'Download .md file';

          const onExportClick = D.useCallback(async (e) => {
            e.stopPropagation();
            e.preventDefault();
            if (busy) return;
            setBusy(true);
            try {
              const ok = await window.__ruExportConversation('download', cascadeId, title, null, true);
              if (ok) {
                setDone(true);
                setTimeout(() => setDone(false), 1200);
              }
            } finally {
              setBusy(false);
            }
          }, [busy, cascadeId, title]);

          return D.createElement(D.Fragment, null,
            D.createElement(BtnComp, {
              size: 'icon',
              variant: 'ghost',
              onClick: onExportClick,
              'aria-label': label,
              'data-testid': 'conversation-export-button',
              'data-tooltip-id': tooltipId
            }, D.createElement(Nq, { name: done ? 'check' : 'download', size: 16 })),
            TooltipComp ? D.createElement(TooltipComp, { id: tooltipId, place: 'top' }, label) : null
          );
        };
      }
      return D.createElement(__SidebarExportBtnComp, { D, Nq, BtnComp, cascadeId, title, TooltipComp });
    };

    let __ExportBtnComp = null;
    window.__ruRenderExportChatButton = function renderExportChatButton(D, Nq, TooltipComp) {
      if (window.__ruSettings && !window.__ruSettings.isEnabled('exportChat')) return null;
      if (!__ExportBtnComp) {
        __ExportBtnComp = function ExportChatButton({ D, Nq, TooltipComp }) {
          if (window.__ruSettings) window.__ruSettings.useVersion(D);
          if (window.__ruSettings && !window.__ruSettings.isEnabled('exportChat')) return null;
          const [isOpen, setIsOpen] = D.useState(false);
          const [copied, setCopied] = D.useState(false);
          const [busy, setBusy] = D.useState(false);
          const [emptyErr, setEmptyErr] = D.useState(false);
          const [includeTime, setIncludeTime] = D.useState(true);
          const [detailMode, setDetailMode] = D.useState(getSavedExportMode);
          const [msgCount, setMsgCount] = D.useState(0);
          const tooltipId = D.useId();
          const timeSwitchId = D.useId();
          const btnRef = D.useRef(null);
          const popRef = D.useRef(null);

          useFloatingComposerPopover(D, isOpen, btnRef, popRef, 288, 420);

          D.useEffect(() => {
            if (!isOpen) return;
            setEmptyErr(false);
            setCopied(false);
            setDetailMode(getSavedExportMode());
            try { setMsgCount(collectMessages(btnRef.current).length); } catch { setMsgCount(0); }
            function onPointerDown(e) {
              if (popRef.current && !popRef.current.contains(e.target) && !btnRef.current?.contains(e.target)) {
                setIsOpen(false);
              }
            }
            function onKeyDown(e) {
              if (e.key === 'Escape') setIsOpen(false);
            }
            document.addEventListener('pointerdown', onPointerDown);
            window.addEventListener('keydown', onKeyDown);
            return () => {
              document.removeEventListener('pointerdown', onPointerDown);
              window.removeEventListener('keydown', onKeyDown);
            };
          }, [isOpen]);

          const onSelectMode = D.useCallback((m) => {
            setDetailMode(m);
            saveExportMode(m);
          }, []);

          const runAction = D.useCallback(async (mode) => {
            if (busy) return;
            setBusy(true);
            setEmptyErr(false);
            try {
              const ok = await window.__ruExportConversation(mode, '', '', btnRef.current, includeTime, detailMode);
              if (!ok) {
                setEmptyErr(true);
                return;
              }
              if (mode === 'copy') {
                setCopied(true);
                setTimeout(() => { setCopied(false); setIsOpen(false); }, 1100);
              } else {
                setIsOpen(false);
              }
            } catch {
              setEmptyErr(true);
            } finally {
              setBusy(false);
            }
          }, [busy, includeTime, detailMode]);

          const modeOptions = [
            { id: 'dialogue', label: UI.exportModeDialogue || 'Dialogue only' },
            { id: 'compact', label: UI.exportModeCompact || 'Compact (built-in)' },
            { id: 'detailed', label: UI.exportModeDetailed || 'Detailed (with tools)' },
            { id: 'full', label: UI.exportModeFull || 'Full dump (raw data)' }
          ];

          const labelTitle = UI.exportChatTitle || 'Export Markdown';
          return D.createElement('div', { className: 'relative shrink-0 flex items-center' },
            D.createElement('button', {
              ref: btnRef,
              type: 'button',
              'data-ru-composer-btn': 'export',
              'data-tooltip-id': tooltipId,
              'aria-label': labelTitle,
              onClick: () => setIsOpen(!isOpen),
              className: 'agy-overlay-item flex items-center justify-center h-7 w-7 rounded-lg transition-colors cursor-pointer outline-none shrink-0 ' +
                (isOpen ? 'bg-secondary text-foreground' : 'text-muted-foreground hover:text-foreground hover:bg-muted')
            }, D.createElement(Nq, { name: 'download', size: 16 })),
            TooltipComp && !isOpen ? D.createElement(TooltipComp, { id: tooltipId, place: 'top' }, labelTitle) : null,

            isOpen && D.createElement('div', {
              ref: popRef,
              'data-ru-popover': 'export',
              className: 'agy-overlay surface-glass fixed z-50 w-72 rounded-xl border border-border bg-card text-foreground shadow-lg flex flex-col overflow-hidden',
              style: { backgroundColor: 'var(--card)', color: 'var(--foreground)' }
            },
              D.createElement('div', { 'data-ru-popover-header': '1', className: 'px-3 py-2.5 border-b border-border/50 flex items-center justify-between gap-2' },
                D.createElement('div', { className: 'flex items-center gap-1.5 min-w-0' },
                  D.createElement(Nq, { name: 'article', size: 14, className: 'text-muted-foreground shrink-0' }),
                  D.createElement('span', { className: 'text-xs font-medium text-foreground truncate' }, labelTitle)
                ),
                msgCount > 0 ? D.createElement('span', { 'data-ru-popover-badge': '1', className: 'inline-flex items-center px-2 py-0.5 rounded-full text-[11px] bg-muted text-muted-foreground shrink-0' }, msgCount) : null
              ),
              D.createElement('div', { 'data-ru-export-body': '1', className: 'p-2.5 flex flex-col gap-2' },
                D.createElement('div', { 'data-ru-export-label': '1', className: 'px-0.5 text-[10px] font-medium uppercase tracking-wider text-muted-foreground' },
                  UI.exportDetailLevel || 'Detail level'
                ),
                D.createElement('div', { 'data-ru-export-modes': '1', className: 'grid grid-cols-2 gap-1.5' },
                  modeOptions.map(opt => {
                    const isSelected = detailMode === opt.id;
                    return D.createElement('button', {
                      key: opt.id,
                      type: 'button',
                      'data-ru-export-mode': opt.id,
                      'data-selected': isSelected ? '1' : '0',
                      onClick: () => onSelectMode(opt.id),
                      className: 'agy-overlay-item flex items-center justify-between gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] text-left transition-colors cursor-pointer border ' +
                        (isSelected
                          ? 'font-medium bg-secondary text-foreground border-border'
                          : 'border-transparent bg-muted/30 text-muted-foreground hover:bg-muted/70 hover:text-foreground')
                    },
                      D.createElement('span', { className: 'truncate' }, opt.label),
                      isSelected ? D.createElement(Nq, { name: 'check', size: 12, className: 'shrink-0 text-foreground' }) : null
                    );
                  })
                ),
                D.createElement('div', { 'data-ru-export-actions': '1', className: 'flex flex-col gap-1.5 pt-0.5' },
                  D.createElement('button', {
                    type: 'button',
                    disabled: busy,
                    'data-ru-export-action': 'copy',
                    onClick: () => runAction('copy'),
                    className: 'agy-button agy-button-sm w-full flex items-center justify-center gap-2 h-8 px-3 rounded-lg text-xs font-medium cursor-pointer transition-opacity disabled:opacity-50 ' +
                      (copied ? 'bg-success/10 text-success border border-border/50' : 'bg-foreground text-background hover:opacity-90')
                  },
                    D.createElement(Nq, { name: copied ? 'check' : 'article', size: 14 }),
                    D.createElement('span', { className: 'truncate' }, copied ? (UI.exportCopied || 'Copied!') : (UI.exportCopyMd || 'Copy as Markdown'))
                  ),
                  D.createElement('button', {
                    type: 'button',
                    disabled: busy,
                    'data-ru-export-action': 'download',
                    onClick: () => runAction('download'),
                    className: 'agy-button agy-button-sm w-full flex items-center justify-center gap-2 h-8 px-3 rounded-lg text-xs font-medium bg-secondary text-foreground hover:bg-secondary/80 border border-border/60 transition-colors cursor-pointer disabled:opacity-50'
                  },
                    D.createElement(Nq, { name: 'download', size: 14 }),
                    D.createElement('span', { className: 'truncate' }, UI.exportDownloadMd || 'Download .md file')
                  )
                ),
                D.createElement('div', { 'data-ru-export-switch-row': '1', className: 'pt-2.5 mt-0.5 border-t border-border/50 flex items-center justify-between gap-3' },
                  D.createElement('span', {
                    id: timeSwitchId,
                    onClick: () => setIncludeTime(v => !v),
                    className: 'text-xs text-secondary-foreground select-none cursor-pointer truncate'
                  }, UI.exportIncludeTime || 'Include timestamps'),
                  D.createElement('button', {
                    type: 'button',
                    role: 'switch',
                    'aria-checked': includeTime,
                    'aria-labelledby': timeSwitchId,
                    onClick: () => setIncludeTime(v => !v),
                    className: 'relative inline-flex items-center h-4 w-7 rounded-full transition-colors duration-200 shrink-0 cursor-pointer outline-none focus-visible:ring-1 focus-visible:ring-primary ' +
                      (includeTime ? 'bg-foreground' : 'bg-secondary border border-border')
                  },
                    D.createElement('span', {
                      className: 'inline-block h-3 w-3 rounded-full transition-transform duration-200 shadow-sm ' +
                        (includeTime ? 'bg-background' : 'bg-muted-foreground'),
                      style: { transform: includeTime ? 'translateX(14px)' : 'translateX(2px)' }
                    })
                  )
                ),
                emptyErr && D.createElement('div', { className: 'text-[11px] px-2.5 py-1.5 rounded-lg bg-error/10 border border-error/30 text-error' }, UI.exportEmpty || 'No messages in chat yet')
              )
            )
          );
        };
      }
      return D.createElement(__ExportBtnComp, { D, Nq, TooltipComp });
    };
  })();

  (function initProjectCollectionsModule() {
    const STORAGE_KEY = 'antigravity_ru_project_collections_v1';
    const ICON_PALETTE = ['folder', 'extension', 'code', 'rocket_launch', 'work', 'smart_toy', 'palette', 'terminal', 'star', 'book'];
    const listeners = new Set();
    let version = 0;
    let inlineEditor = null; // { mode: 'create' | 'rename', colId?: string, assignProjectId?: string }

    const ICON_SVGS = {
      folder: '<path d="M3 6a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6z"/>',
      extension: '<path d="M19 11V9a2 2 0 0 0-2-2h-2V5a2 2 0 0 0-4 0v2H7a2 2 0 0 0-2 2v2h2a2 2 0 0 1 0 4H5v2a2 2 0 0 0 2 2h2v-2a2 2 0 0 1 4 0v2h2a2 2 0 0 0 2-2v-2h-2a2 2 0 0 1 0-4h2z"/>',
      code: '<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>',
      rocket_launch: '<path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="M12 15l-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/>',
      work: '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/>',
      smart_toy: '<rect x="4" y="8" width="16" height="12" rx="2"/><path d="M12 2v4"/><circle cx="9" cy="14" r="1"/><circle cx="15" cy="14" r="1"/>',
      palette: '<circle cx="12" cy="12" r="9"/><circle cx="9" cy="10" r="1"/><circle cx="15" cy="10" r="1"/><circle cx="10" cy="15" r="1"/>',
      terminal: '<polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/>',
      star: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
      book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>'
    };

    function normalizeIcon(icon) {
      return typeof icon === 'string' && ICON_PALETTE.includes(icon) ? icon : 'folder';
    }

    function normalizeState(parsed) {
      if (parsed && Array.isArray(parsed.collections) && parsed.assignments && typeof parsed.assignments === 'object') {
        return {
          collections: parsed.collections
            .filter(c => c && typeof c.id === 'string' && typeof c.name === 'string')
            .map(c => ({ id: c.id, name: c.name, icon: normalizeIcon(c.icon), collapsed: !!c.collapsed })),
          assignments: { ...parsed.assignments },
          activeFilter: typeof parsed.activeFilter === 'string' ? parsed.activeFilter : 'all'
        };
      }
      return null;
    }

    function loadState() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const norm = normalizeState(JSON.parse(raw));
          if (norm) return norm;
        }
      } catch {}
      return { collections: [], assignments: {}, activeFilter: 'all' };
    }

    let state = loadState();

    function notify() {
      version += 1;
      listeners.forEach(fn => { try { fn(version); } catch {} });
    }

    function writeLocalCache(st) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(st));
      } catch {}
    }

    function saveState() {
      writeLocalCache(state);
      try {
        if (window.antigravityI18n && typeof window.antigravityI18n.saveCollections === 'function') {
          Promise.resolve(window.antigravityI18n.saveCollections(state)).catch(() => {});
        }
      } catch {}
      notify();
    }

    try {
      if (window.antigravityI18n && typeof window.antigravityI18n.getCollections === 'function') {
        Promise.resolve(window.antigravityI18n.getCollections()).then((remote) => {
          const norm = normalizeState(remote);
          const remoteEmpty = !norm || (norm.collections.length === 0 && Object.keys(norm.assignments).length === 0);
          const localNonEmpty = state.collections.length > 0 || Object.keys(state.assignments).length > 0;
          if (norm && !(remoteEmpty && localNonEmpty)) {
            state = norm;
            writeLocalCache(state);
            notify();
          } else if (localNonEmpty && typeof window.antigravityI18n.saveCollections === 'function') {
            Promise.resolve(window.antigravityI18n.saveCollections(state)).catch(() => {});
          }
        }).catch(() => {});
      }
      if (window.antigravityI18n && typeof window.antigravityI18n.onCollectionsChanged === 'function') {
        window.antigravityI18n.onCollectionsChanged((remote) => {
          const norm = normalizeState(remote);
          if (!norm) return;
          state = norm;
          writeLocalCache(state);
          notify();
        });
      }
      window.addEventListener('storage', (e) => {
        if (e && e.key === STORAGE_KEY) {
          state = loadState();
          notify();
        }
      });
    } catch {}

    function closeCollectionModal() {
      try {
        const prev = document.querySelector('[data-ru-col-modal-backdrop]');
        if (prev) prev.remove();
      } catch {}
    }

    function openCollectionModal(opts) {
      if (typeof document === 'undefined' || !document.body) return;
      closeCollectionModal();
      const mode = opts && opts.mode === 'rename' ? 'rename' : 'create';
      const col = opts && opts.col ? opts.col : null;
      const assignProjectId = opts && opts.assignProjectId ? opts.assignProjectId : null;
      let selectedIcon = normalizeIcon(col ? col.icon : 'folder');

      const backdrop = document.createElement('div');
      backdrop.setAttribute('data-ru-col-modal-backdrop', '1');
      const modal = document.createElement('div');
      modal.setAttribute('data-ru-col-modal', '1');

      const titleEl = document.createElement('div');
      titleEl.setAttribute('data-ru-col-modal-title', '1');
      titleEl.textContent = mode === 'rename'
        ? (UI.renameCollection || 'Rename collection')
        : (UI.newCollection || 'New collection');

      const input = document.createElement('input');
      input.type = 'text';
      input.maxLength = 40;
      input.setAttribute('data-ru-col-modal-input', '1');
      input.placeholder = UI.collectionNamePlaceholder || 'Collection name...';
      input.value = mode === 'rename' && col ? col.name : '';

      const iconsWrap = document.createElement('div');
      iconsWrap.setAttribute('data-ru-col-modal-icons', '1');
      const iconBtns = [];
      for (const ic of ICON_PALETTE) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.setAttribute('data-ru-col-pick-btn', ic);
        btn.setAttribute('data-selected', selectedIcon === ic ? '1' : '0');
        btn.innerHTML = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' + (ICON_SVGS[ic] || ICON_SVGS.folder) + '</svg>';
        btn.addEventListener('click', () => {
          selectedIcon = ic;
          for (const b of iconBtns) {
            b.setAttribute('data-selected', b.getAttribute('data-ru-col-pick-btn') === ic ? '1' : '0');
          }
          input.focus();
        });
        iconBtns.push(btn);
        iconsWrap.appendChild(btn);
      }

      const actions = document.createElement('div');
      actions.setAttribute('data-ru-col-modal-actions', '1');
      const cancelBtn = document.createElement('button');
      cancelBtn.type = 'button';
      cancelBtn.setAttribute('data-ru-col-modal-btn', 'cancel');
      cancelBtn.textContent = UI.cancelBtn || 'Cancel';
      cancelBtn.addEventListener('click', closeCollectionModal);

      const saveBtn = document.createElement('button');
      saveBtn.type = 'button';
      saveBtn.setAttribute('data-ru-col-modal-btn', 'save');
      saveBtn.setAttribute('data-primary', '1');
      saveBtn.textContent = UI.saveBtn || 'Save';

      const submit = () => {
        const trimmed = String(input.value || '').trim();
        if (!trimmed) { closeCollectionModal(); return; }
        if (mode === 'rename' && col) {
          api.renameCollection(col.id, trimmed, selectedIcon);
        } else {
          api.createCollection(trimmed, assignProjectId, selectedIcon);
        }
        closeCollectionModal();
      };

      saveBtn.addEventListener('click', submit);
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') { e.preventDefault(); submit(); }
        else if (e.key === 'Escape') { e.preventDefault(); closeCollectionModal(); }
      });
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) closeCollectionModal();
      });

      actions.appendChild(cancelBtn);
      actions.appendChild(saveBtn);
      modal.appendChild(titleEl);
      modal.appendChild(input);
      modal.appendChild(iconsWrap);
      modal.appendChild(actions);
      backdrop.appendChild(modal);
      document.body.appendChild(backdrop);
      requestAnimationFrame(() => { try { input.focus(); input.select(); } catch {} });
    }

    const api = {
      getState() { return state; },
      getVersion() { return version; },
      getInlineEditor() { return inlineEditor; },
      subscribe(fn) {
        listeners.add(fn);
        return () => listeners.delete(fn);
      },
      openCreate(assignProjectId) {
        openCollectionModal({ mode: 'create', assignProjectId: assignProjectId || null });
      },
      openRename(colId) {
        const col = state.collections.find(c => c.id === colId);
        if (!col) return;
        openCollectionModal({ mode: 'rename', col });
      },
      closeEditor() {
        inlineEditor = null;
        closeCollectionModal();
      },
      createCollection(name, assignProjectId, icon) {
        const trimmed = String(name || '').trim();
        if (!trimmed) return null;
        const id = 'col_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6);
        state = {
          ...state,
          collections: [...state.collections, { id, name: trimmed, icon: normalizeIcon(icon), collapsed: false }],
          assignments: assignProjectId ? { ...state.assignments, [assignProjectId]: id } : state.assignments
        };
        inlineEditor = null;
        saveState();
        return id;
      },
      renameCollection(colId, name, icon) {
        const trimmed = String(name || '').trim();
        if (!trimmed) return;
        state = {
          ...state,
          collections: state.collections.map(c => c.id === colId ? { ...c, name: trimmed, icon: icon ? normalizeIcon(icon) : normalizeIcon(c.icon) } : c)
        };
        inlineEditor = null;
        saveState();
      },
      deleteCollection(colId) {
        const nextAssignments = {};
        for (const [pid, cid] of Object.entries(state.assignments)) {
          if (cid !== colId) nextAssignments[pid] = cid;
        }
        state = {
          collections: state.collections.filter(c => c.id !== colId),
          assignments: nextAssignments,
          activeFilter: state.activeFilter === colId ? 'all' : state.activeFilter
        };
        if (inlineEditor && inlineEditor.colId === colId) inlineEditor = null;
        saveState();
      },
      toggleCollapse(colId) {
        state = {
          ...state,
          collections: state.collections.map(c => c.id === colId ? { ...c, collapsed: !c.collapsed } : c)
        };
        saveState();
      },
      assignProject(projectId, colId) {
        if (!projectId) return;
        const nextAssignments = { ...state.assignments };
        if (!colId) delete nextAssignments[projectId];
        else nextAssignments[projectId] = colId;
        state = { ...state, assignments: nextAssignments };
        saveState();
      },
      setActiveFilter(filterId) {
        const next = (!filterId || filterId === 'all' || state.activeFilter === filterId) ? 'all' : filterId;
        state = { ...state, activeFilter: next };
        saveState();
      }
    };

    window.__ruProjectCollections = api;

    window.__ruUseProjectCollectionsVersion = function useProjectCollectionsVersion(D) {
      const [ver, setVer] = D.useState(() => api.getVersion());
      D.useEffect(() => {
        const unsub = api.subscribe(setVer);
        setVer(api.getVersion());
        return unsub;
      }, []);
      const sVer = window.__ruSettings ? window.__ruSettings.useVersion(D) : 0;
      return ver + ':' + sVer;
    };

    function hideRuTooltip() {
      try {
        const el = document.querySelector('[data-ru-tooltip]');
        if (el) el.remove();
      } catch {}
    }

    function showRuTooltip(target, text) {
      if (typeof document === 'undefined' || !document.body || !target || !text) return;
      hideRuTooltip();
      const tip = document.createElement('div');
      tip.setAttribute('data-ru-tooltip', '1');
      tip.textContent = String(text);
      document.body.appendChild(tip);
      const rect = target.getBoundingClientRect();
      const tipRect = tip.getBoundingClientRect();
      let left = rect.left + (rect.width - tipRect.width) / 2;
      left = Math.max(8, Math.min(window.innerWidth - tipRect.width - 8, left));
      let top = rect.top - tipRect.height - 6;
      if (top < 8) top = rect.bottom + 6;
      tip.style.left = Math.round(left) + 'px';
      tip.style.top = Math.round(top) + 'px';
    }

    window.__ruTransformSidebarItems = function transformSidebarItems(items, surface, groupBy, pinnedSet, projectIdsSet) {
      if (!Array.isArray(items) || surface !== 'sidebar') return items;
      const splitEnabled = !window.__ruSettings || window.__ruSettings.isEnabled('sidebarModeSplit');
      const mode = (window.__ruSettings && window.__ruSettings.get().sidebarMode === 'chats') ? 'chats' : 'code';
      const standaloneIdx = items.findIndex(it =>
        it && (
          it.id === 'section-standalone' ||
          it.sectionId === 'standalone' ||
          it.id === 'header-standalone' ||
          it.id === 'standalone' ||
          it.id === 'header-outside-of-project' ||
          it.id === 'outside-of-project' ||
          (it.type === 'section-header' && (it.title === 'Conversations' || it.dataTitle === 'Conversations'))
        )
      );

      let standaloneEnd = items.length;
      if (standaloneIdx !== -1) {
        for (let i = standaloneIdx + 1; i < items.length; i++) {
          const it = items[i];
          if (it && it.type === 'section-header') {
            standaloneEnd = i;
            break;
          }
        }
      }

      if (splitEnabled && mode === 'chats') {
        if (standaloneIdx !== -1) {
          return items.slice(standaloneIdx, standaloneEnd);
        }
        return items.filter(it => {
          if (!it || it.type !== 'row') return false;
          const owner = it.folderId || it.groupId;
          if (!owner || owner === 'standalone' || owner === 'outside-of-project') return true;
          return (projectIdsSet && typeof projectIdsSet.has === 'function') ? !projectIdsSet.has(owner) : false;
        });
      }

      let workItems = items;
      if (splitEnabled && standaloneIdx !== -1) {
        let removeStart = standaloneIdx;
        if (removeStart > 0 && items[removeStart - 1] && items[removeStart - 1].type === 'spacer') {
          removeStart -= 1;
        }
        workItems = [...items.slice(0, removeStart), ...items.slice(standaloneEnd)];
      }
      if (groupBy !== 'project' && groupBy !== 'repo') {
        return workItems;
      }
      if (window.__ruSettings && !window.__ruSettings.isEnabled('projectCollections')) {
        return workItems;
      }
      const st = api.getState();

      const mainIdx = workItems.findIndex(it =>
        it && it.type === 'section-header' && (
          it.id === 'main-section-header' ||
          it.dataTitle === 'Projects' ||
          it.dataTitle === 'Workspaces' ||
          it.title === 'Projects' ||
          it.title === 'Workspaces'
        )
      );
      if (mainIdx === -1) return workItems;
      if (workItems[mainIdx] && workItems[mainIdx].isCollapsed) return workItems;

      let endIdx = workItems.length;
      for (let i = mainIdx + 1; i < workItems.length; i++) {
        const it = workItems[i];
        if (!it) continue;
        if (it.type === 'section-header') {
          endIdx = i;
          break;
        }
        if (it.type === 'header' && (it.id === 'header-standalone' || it.id === 'standalone')) {
          endIdx = i;
          break;
        }
      }

      const before = workItems.slice(0, mainIdx + 1);
      const middle = workItems.slice(mainIdx + 1, endIdx);
      const after = workItems.slice(endIdx);

      const blocks = [];
      let currentBlock = null;
      const loosePrefix = [];

      for (const it of middle) {
        if (it && it.type === 'spacer') {
          currentBlock = null;
          continue;
        }
        if (it && it.type === 'header') {
          const pid = typeof it.id === 'string' && it.id.startsWith('header-') ? it.id.slice(7) : it.id;
          const isProject = !projectIdsSet || typeof projectIdsSet.has !== 'function' || projectIdsSet.has(pid);
          const isPinned = !!(pinnedSet && typeof pinnedSet.has === 'function' && pinnedSet.has(pid));
          if (isProject && !isPinned) {
            currentBlock = { projectId: pid, items: [it] };
            blocks.push(currentBlock);
            continue;
          }
          currentBlock = null;
          loosePrefix.push(it);
          continue;
        }
        if (currentBlock) {
          const ownerId = it && (it.folderId || it.groupId);
          if (!ownerId || ownerId === currentBlock.projectId) {
            currentBlock.items.push(it);
            continue;
          }
        }
        currentBlock = null;
        loosePrefix.push(it);
      }

      const validColIds = new Set(st.collections.map(c => c.id));
      const counts = {};
      for (const c of st.collections) counts[c.id] = 0;

      const byCol = new Map();
      for (const c of st.collections) byCol.set(c.id, []);
      const unassigned = [];

      for (const blk of blocks) {
        const cid = st.assignments[blk.projectId];
        if (cid && validColIds.has(cid)) {
          byCol.get(cid).push(blk);
          counts[cid] = (counts[cid] || 0) + 1;
        } else {
          unassigned.push(blk);
        }
      }

      const activeFilter = st.activeFilter && validColIds.has(st.activeFilter) ? st.activeFilter : 'all';
      const out = [...before];
      out.push({
        type: 'section-header',
        id: 'ru-collections-bar',
        _ruCollectionsBar: true,
        _ruCounts: counts,
        _ruTotalCount: blocks.length
      });

      if (activeFilter !== 'all') {
        const targetCol = st.collections.find(c => c.id === activeFilter);
        const colBlocks = byCol.get(activeFilter) || [];
        if (colBlocks.length === 0 && targetCol) {
          out.push({
            type: 'section-header',
            id: 'ru-col-empty-' + targetCol.id,
            _ruCollectionEmpty: targetCol
          });
        } else {
          for (const blk of colBlocks) out.push(...blk.items);
        }
      } else {
        for (const col of st.collections) {
          const colBlocks = byCol.get(col.id) || [];
          out.push({
            type: 'section-header',
            id: 'ru-col-' + col.id,
            _ruCollection: col,
            _ruCount: colBlocks.length
          });
          if (!col.collapsed) {
            for (const blk of colBlocks) out.push(...blk.items);
          }
        }
        if (loosePrefix.length > 0) out.push(...loosePrefix);
        for (const blk of unassigned) out.push(...blk.items);
      }

      out.push(...after);
      return out;
    };

    let __ModeTabsComp = null;
    window.__ruRenderSidebarModeTabs = function renderSidebarModeTabs(D, Nq) {
      if (window.__ruSettings && !window.__ruSettings.isEnabled('sidebarModeSplit')) return null;
      if (!__ModeTabsComp) {
        __ModeTabsComp = function SidebarModeTabs({ D, Nq }) {
          if (window.__ruSettings) window.__ruSettings.useVersion(D);
          if (window.__ruSettings && !window.__ruSettings.isEnabled('sidebarModeSplit')) return null;
          const mode = (window.__ruSettings && window.__ruSettings.get().sidebarMode === 'chats') ? 'chats' : 'code';
          const setMode = (next) => {
            if (window.__ruSettings) window.__ruSettings.set({ sidebarMode: next });
          };
          return D.createElement('div', { 'data-ru-mode-tabs': '1' },
            D.createElement('button', {
              type: 'button',
              'data-ru-mode-tab': 'code',
              'data-active': mode === 'code' ? '1' : '0',
              onClick: () => setMode('code')
            },
              D.createElement(Nq, { name: 'code', size: 13 }),
              D.createElement('span', null, UI.modeCode || 'Code')
            ),
            D.createElement('button', {
              type: 'button',
              'data-ru-mode-tab': 'chats',
              'data-active': mode === 'chats' ? '1' : '0',
              onClick: () => setMode('chats')
            },
              D.createElement(Nq, { name: 'chat', size: 13 }),
              D.createElement('span', null, UI.modeChats || 'Chats')
            )
          );
        };
      }
      return D.createElement(__ModeTabsComp, { D, Nq });
    };

    let __AddColBtnComp = null;
    window.__ruRenderAddCollectionButton = function renderAddCollectionButton(D, Nq, TooltipComp) {
      if (window.__ruSettings && !window.__ruSettings.isEnabled('projectCollections')) return null;
      if (!__AddColBtnComp) {
        __AddColBtnComp = function AddCollectionButton({ D, Nq, TooltipComp }) {
          const tipId = D.useId();
          const label = UI.newCollection || 'New collection';
          return D.createElement(D.Fragment, null,
            D.createElement('button', {
              type: 'button',
              'data-tooltip-id': tipId,
              'aria-label': label,
              onClick: (e) => {
                e.stopPropagation();
                api.openCreate(null);
              },
              className: 'flex items-center justify-center w-6 h-6 rounded-full text-muted-foreground hover:bg-sidebar-muted hover:text-foreground transition-colors cursor-pointer'
            }, D.createElement(Nq, { name: 'create_new_folder', size: 15 })),
            TooltipComp ? D.createElement(TooltipComp, { id: tipId, place: 'top' }, label) : null
          );
        };
      }
      return D.createElement(__AddColBtnComp, { D, Nq, TooltipComp });
    };

    let __CollectionsBarComp = null;
    window.__ruRenderCollectionsBar = function renderCollectionsBar(D, Nq, counts, totalCount) {
      if (!__CollectionsBarComp) {
        __CollectionsBarComp = function CollectionsBar({ D, Nq, counts, totalCount }) {
          const [, setVer] = D.useState(() => api.getVersion());
          D.useEffect(() => api.subscribe(setVer), []);
          const st = api.getState();

          const allLabel = UI.collectionsAll || 'All';
          const allTitle = typeof totalCount === 'number' ? allLabel + ' (' + totalCount + ')' : allLabel;

          return D.createElement('div', { 'data-ru-collections-bar': '1' },
            D.createElement('div', { 'data-ru-col-icon-row': '1' },
              st.collections.length > 0 && D.createElement('button', {
                type: 'button',
                'data-ru-col-chip': 'all',
                'data-active': st.activeFilter === 'all' ? '1' : '0',
                'aria-label': allTitle,
                onMouseEnter: (e) => showRuTooltip(e.currentTarget, allTitle),
                onMouseLeave: hideRuTooltip,
                onFocus: (e) => showRuTooltip(e.currentTarget, allTitle),
                onBlur: hideRuTooltip,
                onClick: () => { hideRuTooltip(); api.setActiveFilter('all'); }
              }, D.createElement(Nq, { name: 'folder_open', size: 14 })),
              st.collections.map(col => {
                const cnt = (counts && counts[col.id]) || 0;
                const tip = col.name + ' (' + cnt + ')';
                return D.createElement('button', {
                  key: col.id,
                  type: 'button',
                  'data-ru-col-chip': col.id,
                  'data-active': st.activeFilter === col.id ? '1' : '0',
                  'aria-label': tip,
                  onMouseEnter: (e) => showRuTooltip(e.currentTarget, tip),
                  onMouseLeave: hideRuTooltip,
                  onFocus: (e) => showRuTooltip(e.currentTarget, tip),
                  onBlur: hideRuTooltip,
                  onClick: () => { hideRuTooltip(); api.setActiveFilter(col.id); }
                }, D.createElement(Nq, { name: normalizeIcon(col.icon), size: 14 }));
              }),
              D.createElement('button', {
                type: 'button',
                'data-ru-col-add-chip': '1',
                'aria-label': UI.newCollection || 'New collection',
                onMouseEnter: (e) => showRuTooltip(e.currentTarget, UI.newCollection || 'New collection'),
                onMouseLeave: hideRuTooltip,
                onFocus: (e) => showRuTooltip(e.currentTarget, UI.newCollection || 'New collection'),
                onBlur: hideRuTooltip,
                onClick: () => { hideRuTooltip(); api.openCreate(null); }
              }, D.createElement(Nq, { name: 'add', size: 13 }))
            )
          );
        };
      }
      return D.createElement(__CollectionsBarComp, { D, Nq, counts, totalCount });
    };

    let __CollectionHeaderComp = null;
    window.__ruRenderCollectionHeader = function renderCollectionHeader(D, Nq, col, count) {
      if (!__CollectionHeaderComp) {
        __CollectionHeaderComp = function CollectionHeader({ D, Nq, col, count }) {
          const renameTip = UI.renameCollection || 'Rename collection';
          const deleteTip = UI.deleteCollection || 'Delete collection';
          return D.createElement('div', { 'data-ru-col-header': col.id },
            D.createElement('button', {
              type: 'button',
              'data-ru-col-header-main': '1',
              onClick: () => api.toggleCollapse(col.id)
            },
              D.createElement(Nq, { name: col.collapsed ? 'chevron_right' : 'keyboard_arrow_down', size: 14, className: 'shrink-0' }),
              D.createElement(Nq, { name: normalizeIcon(col.icon), size: 13, className: 'shrink-0' }),
              D.createElement('span', { className: 'truncate' }, col.name),
              D.createElement('span', { 'data-ru-col-chip-count': '1' }, count || 0)
            ),
            D.createElement('div', { 'data-ru-col-header-actions': '1' },
              D.createElement('button', {
                type: 'button',
                'data-ru-col-icon-btn': '1',
                'aria-label': renameTip,
                onMouseEnter: (e) => showRuTooltip(e.currentTarget, renameTip),
                onMouseLeave: hideRuTooltip,
                onClick: (e) => { e.stopPropagation(); hideRuTooltip(); api.openRename(col.id); }
              }, D.createElement(Nq, { name: 'edit', size: 13 })),
              D.createElement('button', {
                type: 'button',
                'data-ru-col-icon-btn': '1',
                'aria-label': deleteTip,
                onMouseEnter: (e) => showRuTooltip(e.currentTarget, deleteTip),
                onMouseLeave: hideRuTooltip,
                onClick: (e) => { e.stopPropagation(); hideRuTooltip(); api.deleteCollection(col.id); }
              }, D.createElement(Nq, { name: 'delete', size: 13 }))
            )
          );
        };
      }
      return D.createElement(__CollectionHeaderComp, { D, Nq, col, count });
    };

    window.__ruRenderCollectionEmpty = function renderCollectionEmpty(D) {
      return D.createElement('div', { 'data-ru-col-empty': '1' },
        UI.collectionEmptyHint || 'No projects in this collection yet. Right-click a project to add it.'
      );
    };

    window.__ruPushProjectCollectionMenuItems = function pushProjectCollectionMenuItems(items, projectId, D, Nq) {
      if (!Array.isArray(items) || !projectId) return items;
      if (window.__ruSettings && !window.__ruSettings.isEnabled('projectCollections')) return items;
      const st = api.getState();
      const currentColId = st.assignments[projectId] || null;
      const subItems = [];
      for (const col of st.collections) {
        subItems.push({
          id: 'ru-col-assign-' + col.id,
          label: col.name,
          checked: currentColId === col.id,
          icon: D.createElement(Nq, { name: currentColId === col.id ? 'check' : normalizeIcon(col.icon), size: 15 }),
          onClick: () => api.assignProject(projectId, col.id)
        });
      }
      if (currentColId) {
        if (subItems.length > 0) subItems.push({ id: 'ru-col-sep-remove', type: 'separator' });
        subItems.push({
          id: 'ru-col-unassign',
          label: UI.removeFromCollection || 'Remove from collection',
          icon: D.createElement(Nq, { name: 'close', size: 15 }),
          onClick: () => api.assignProject(projectId, null)
        });
      }
      if (subItems.length > 0) subItems.push({ id: 'ru-col-sep-new', type: 'separator' });
      subItems.push({
        id: 'ru-col-create-assign',
        label: UI.newCollectionAction || 'New collection...',
        icon: D.createElement(Nq, { name: 'create_new_folder', size: 15 }),
        onClick: () => api.openCreate(projectId)
      });

      const next = items.slice();
      const insertAt = next.findIndex(it => it && it.id === 'pin');
      const menuEntry = {
        id: 'ru-project-collection',
        type: 'submenu',
        label: UI.collectionMenuLabel || 'Collection',
        icon: D.createElement(Nq, { name: 'folder', size: 16 }),
        items: subItems
      };
      if (insertAt >= 0) next.splice(insertAt + 1, 0, menuEntry);
      else next.unshift(menuEntry);
      return next;
    };
  })();

  (function initContextActionsModule() {
    window.__ruRenderContextActions = function renderContextActions(D, Nq, summary, percent, closePopover) {
      const pct = typeof percent === 'number' ? percent : Math.round(((summary && summary.usedFraction) || 0) * 100);
      const isUrgent = pct >= 75;
      const handleCompact = (e) => {
        if (e && e.stopPropagation) e.stopPropagation();
        if (typeof closePopover === 'function') {
          try { closePopover(); } catch {}
        }
        if (typeof window.__ruInsertIntoActiveEditor === 'function') {
          window.__ruInsertIntoActiveEditor('/compact');
        }
      };
      return D.createElement('div', { 'data-ru-ctx-actions': '1' },
        isUrgent && D.createElement('div', { 'data-ru-ctx-warn': '1' },
          UI.contextCompactWarn || 'Context window is nearly full. Compact the chat to keep responses fast and accurate.'
        ),
        D.createElement('button', {
          type: 'button',
          'data-ru-ctx-compact-btn': '1',
          'data-urgent': isUrgent ? '1' : '0',
          onClick: handleCompact
        },
          D.createElement(Nq, { name: 'restart_alt', size: 14 }),
          D.createElement('span', null, UI.contextCompactBtn || 'Compact chat (/compact)')
        )
      );
    };

    let cachedCacheSizeBytes = null;
    function formatCtxTok(n) {
      const v = Number(n) || 0;
      if (v >= 1e6) return (v / 1e6).toFixed(1).replace(/\.0$/, '') + 'M';
      if (v >= 1e3) return (v / 1e3).toFixed(1).replace(/\.0$/, '') + 'K';
      return String(Math.round(v));
    }
    function formatCtxMb(bytes) {
      const b = Number(bytes) || 0;
      if (b <= 0) return '0 MB';
      return Math.max(0.1, b / (1024 * 1024)).toFixed(1) + ' MB';
    }

    let __ContextPopoverComp = null;
    window.__ruRenderContextPopover = function renderContextPopover(D, Nq, summary, percent, closePopover, QuotaComp) {
      if (!__ContextPopoverComp) {
        __ContextPopoverComp = function ContextPopover({ D, Nq, summary, percent, closePopover, QuotaComp }) {
          const [cacheBytes, setCacheBytes] = D.useState(cachedCacheSizeBytes);
          D.useEffect(() => {
            let alive = true;
            if (window.antigravityI18n && typeof window.antigravityI18n.getUsageStats === 'function') {
              Promise.resolve(window.antigravityI18n.getUsageStats()).then((res) => {
                if (alive && res && typeof res.cacheSizeBytes === 'number') {
                  cachedCacheSizeBytes = res.cacheSizeBytes;
                  setCacheBytes(res.cacheSizeBytes);
                }
              }).catch(() => {});
            }
            return () => { alive = false; };
          }, []);

          const s = summary || {};
          const maxTok = Number(s.maxTokens) || 0;
          const usedTok = Number(s.usedTokens) || 0;
          const instrTok = Number(s.instructionTokens) || 0;
          const convTok = Number(s.conversationTokens) || 0;
          const freeTok = maxTok > 0 ? Math.max(0, Number(s.freeTokens) || (maxTok - usedTok)) : 0;
          const pct = typeof percent === 'number' ? percent : (maxTok > 0 ? Math.round((usedTok / maxTok) * 100) : 0);
          const tone = pct >= 90 ? 'high' : pct >= 75 ? 'warn' : 'ok';
          const statusLabel = tone === 'high'
            ? (UI.contextStatusHigh || 'HIGH')
            : tone === 'warn'
              ? (UI.contextStatusWarn || 'WARN')
              : (UI.contextStatusOk || 'OK');
          const fillH = Math.min(100, Math.max(pct, 4));

          const handleCompact = (e) => {
            if (e && e.stopPropagation) e.stopPropagation();
            if (typeof closePopover === 'function') {
              try { closePopover(); } catch {}
            }
            if (typeof window.__ruInsertIntoActiveEditor === 'function') {
              window.__ruInsertIntoActiveEditor('/compact');
            }
          };

          return D.createElement('div', { 'data-ru-ctx-panel': '1' },
            D.createElement('div', { 'data-ru-ctx-main': '1' },
              D.createElement('div', { 'data-ru-ctx-tube-col': '1' },
                D.createElement('div', { 'data-ru-ctx-tube-top': '1' },
                  D.createElement('span', null, maxTok > 0 ? formatCtxTok(maxTok) : '—'),
                  D.createElement('span', { 'data-ru-ctx-pct': '1', 'data-tone': tone }, pct + '%')
                ),
                D.createElement('div', { 'data-ru-ctx-tube-stage': '1' },
                  D.createElement('div', { 'data-ru-ctx-tube': '1' },
                    D.createElement('div', {
                      'data-ru-ctx-tube-fill': '1',
                      'data-tone': tone,
                      style: { height: fillH + '%' }
                    },
                      D.createElement('div', { 'data-ru-ctx-meniscus': '1' })
                    )
                  ),
                  maxTok > 0 && D.createElement('div', { 'data-ru-ctx-ticks': '1' },
                    D.createElement('span', null, formatCtxTok(maxTok * 0.75)),
                    D.createElement('span', null, formatCtxTok(maxTok * 0.5)),
                    D.createElement('span', null, formatCtxTok(maxTok * 0.25))
                  )
                ),
                D.createElement('div', { 'data-ru-ctx-status': '1', 'data-tone': tone }, statusLabel)
              ),
              D.createElement('div', { 'data-ru-ctx-detail-col': '1' },
                D.createElement('div', { 'data-ru-ctx-head': '1' },
                  D.createElement('span', { 'data-ru-ctx-head-title': '1' }, UI.contextWindowTitle || 'Context Window'),
                  D.createElement('span', { 'data-ru-ctx-head-val': '1' },
                    maxTok > 0 ? (formatCtxTok(usedTok) + ' / ' + formatCtxTok(maxTok)) : (pct + '%')
                  )
                ),
                maxTok > 0 && D.createElement('div', { 'data-ru-ctx-bar': '1' },
                  D.createElement('div', {
                    'data-ru-ctx-bar-seg': 'instr',
                    style: { width: Math.min(100, (instrTok / maxTok) * 100) + '%' }
                  }),
                  D.createElement('div', {
                    'data-ru-ctx-bar-seg': 'conv',
                    'data-tone': tone,
                    style: { width: Math.min(100, (convTok / maxTok) * 100) + '%' }
                  })
                ),
                maxTok > 0 && D.createElement('div', { 'data-ru-ctx-rows': '1' },
                  D.createElement('div', { 'data-ru-ctx-row': '1' },
                    D.createElement('span', { 'data-ru-ctx-row-left': '1' },
                      D.createElement('span', { 'data-ru-ctx-dot': 'instr' }),
                      UI.contextInstrLabel || 'Instructions'
                    ),
                    D.createElement('span', { 'data-ru-ctx-row-val': '1' }, formatCtxTok(instrTok))
                  ),
                  D.createElement('div', { 'data-ru-ctx-row': '1' },
                    D.createElement('span', { 'data-ru-ctx-row-left': '1' },
                      D.createElement('span', { 'data-ru-ctx-dot': 'conv', 'data-tone': tone }),
                      UI.contextConvLabel || 'Conversation'
                    ),
                    D.createElement('span', { 'data-ru-ctx-row-val': '1' }, formatCtxTok(convTok))
                  ),
                  D.createElement('div', { 'data-ru-ctx-row': '1' },
                    D.createElement('span', { 'data-ru-ctx-row-left': '1' },
                      D.createElement('span', { 'data-ru-ctx-dot': 'free' }),
                      UI.contextFreeLabel || 'Free'
                    ),
                    D.createElement('span', { 'data-ru-ctx-row-val': '1' }, formatCtxTok(freeTok))
                  )
                ),
                QuotaComp && D.createElement('div', { 'data-ru-ctx-quotas': '1' },
                  D.createElement(QuotaComp, null)
                )
              )
            ),
            D.createElement('div', { 'data-ru-ctx-footer': '1' },
              D.createElement('span', { 'data-ru-ctx-cache': '1' },
                (UI.contextCacheLabel || 'Cache') + ': ',
                D.createElement('strong', null, cacheBytes !== null ? formatCtxMb(cacheBytes) : '—')
              ),
              D.createElement('button', {
                type: 'button',
                'data-ru-ctx-compact-btn': '1',
                'data-urgent': pct >= 75 ? '1' : '0',
                onClick: handleCompact
              },
                D.createElement(Nq, { name: 'restart_alt', size: 13 }),
                D.createElement('span', null, UI.contextCompactBtn || 'Compact (/compact)')
              )
            )
          );
        };
      }
      return D.createElement(__ContextPopoverComp, { D, Nq, summary, percent, closePopover, QuotaComp });
    };
  })();

  (function initHomeActivityCardModule() {
    const DEFAULT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const DEFAULT_WEEKDAYS = ['Mon', 'Wed', 'Fri'];

    function formatTokensCompact(n) {
      const num = Number(n) || 0;
      if (num >= 1e9) return (num / 1e9).toFixed(2).replace(/\.00$/, '') + 'B';
      if (num >= 1e6) return (num / 1e6).toFixed(1).replace(/\.0$/, '') + 'M';
      if (num >= 1e3) return (num / 1e3).toFixed(1).replace(/\.0$/, '') + 'K';
      return String(Math.round(num));
    }

    function dayKeyLocal(ms) {
      const d = new Date(ms);
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      return y + '-' + m + '-' + day;
    }

    function computeGithubHeatmap(usageStats, selectedYear, monthNames) {
      const months = Array.isArray(monthNames) && monthNames.length === 12 ? monthNames : DEFAULT_MONTHS;
      const byDay = (usageStats && usageStats.byDay) || {};
      const now = new Date();
      now.setHours(12, 0, 0, 0);

      let rangeStart;
      let rangeEnd;
      if (selectedYear && selectedYear !== 'last') {
        const y = Number(selectedYear);
        rangeStart = new Date(y, 0, 1, 12, 0, 0, 0);
        rangeEnd = new Date(y, 11, 31, 12, 0, 0, 0);
        if (rangeEnd > now) rangeEnd = new Date(now.getTime());
      } else {
        rangeEnd = new Date(now.getTime());
        rangeStart = new Date(now.getTime());
        rangeStart.setDate(rangeStart.getDate() - 364);
      }

      const gridStart = new Date(rangeStart.getTime());
      gridStart.setDate(gridStart.getDate() - gridStart.getDay()); // Sunday
      const gridEnd = new Date(rangeEnd.getTime());
      gridEnd.setDate(gridEnd.getDate() + (6 - gridEnd.getDay())); // Saturday

      const weeks = [];
      const monthLabels = [];
      let lastMonth = -1;
      let totalTokens = 0;
      let totalCache = 0;
      let totalCalls = 0;
      let maxTokens = 0;

      const cur = new Date(gridStart.getTime());
      let weekIdx = 0;
      while (cur <= gridEnd) {
        const weekCells = [];
        let weekMonth = -1;
        for (let dow = 0; dow < 7; dow++) {
          const inRange = cur >= rangeStart && cur <= rangeEnd;
          const key = dayKeyLocal(cur.getTime());
          const rec = inRange ? byDay[key] : null;
          const tokens = rec ? (Number(rec.tokens) || 0) : 0;
          const calls = rec ? (Number(rec.calls) || 0) : 0;
          const cache = rec ? (Number(rec.cacheReadTokens) || 0) : 0;
          if (inRange) {
            totalTokens += tokens;
            totalCache += cache;
            totalCalls += calls;
            if (tokens > maxTokens) maxTokens = tokens;
            if (cur.getDate() <= 7 && weekMonth === -1) weekMonth = cur.getMonth();
          }
          weekCells.push({ key, inRange, tokens, calls, cache, lvl: 0 });
          cur.setDate(cur.getDate() + 1);
        }
        const firstInRange = weekCells.find(c => c.inRange);
        const mIdx = weekMonth !== -1 ? weekMonth : (firstInRange ? Number(firstInRange.key.slice(5, 7)) - 1 : -1);
        if (mIdx !== -1 && mIdx !== lastMonth) {
          monthLabels.push({ weekIdx, label: months[mIdx] || '' });
          lastMonth = mIdx;
        } else {
          monthLabels.push({ weekIdx, label: '' });
        }
        weeks.push(weekCells);
        weekIdx += 1;
      }

      for (const w of weeks) {
        for (const c of w) {
          if (!c.inRange || (c.tokens <= 0 && c.calls <= 0)) {
            c.lvl = 0;
          } else if (maxTokens <= 0) {
            c.lvl = c.calls >= 8 ? 4 : c.calls >= 4 ? 3 : c.calls >= 2 ? 2 : 1;
          } else {
            const ratio = c.tokens / maxTokens;
            c.lvl = ratio >= 0.72 ? 4 : ratio >= 0.42 ? 3 : ratio >= 0.16 ? 2 : 1;
          }
        }
      }

      let streak = 0;
      const dayMs = 86400000;
      for (let offset = 0; offset < 365; offset++) {
        const key = dayKeyLocal(now.getTime() - offset * dayMs);
        const rec = byDay[key];
        if (rec && (rec.calls > 0 || rec.tokens > 0)) streak += 1;
        else if (offset === 0) continue;
        else break;
      }

      return { weeks, monthLabels, totalTokens, totalCache, totalCalls, streak };
    }

    window.__ruComputeActivityData = computeGithubHeatmap;

    let __rpcCacheData = null;
    let __rpcCacheAt = 0;
    let __rpcInFlight = null;

    function parseRpcTs(ts) {
      if (!ts) return 0;
      if (typeof ts === 'number') return ts > 1e12 ? ts : ts * 1000;
      if (typeof ts === 'string') {
        const d = Date.parse(ts);
        return Number.isNaN(d) ? 0 : d;
      }
      if (typeof ts === 'object') {
        const sec = ts.seconds !== undefined ? Number(ts.seconds) : NaN;
        if (!Number.isNaN(sec) && sec > 0) return sec * 1000;
      }
      return 0;
    }

    function normalizeRpcModelName(raw) {
      if (!raw || typeof raw !== 'string') return 'unknown';
      return raw.replace(/^MODEL_PLACEHOLDER_/i, '').replace(/^MODEL_/i, '').toLowerCase().replace(/_/g, '-');
    }

    async function fetchRpcUsageStats(force) {
      const bridge = window.__ruLsBridge;
      if (!bridge || typeof bridge.getAllTrajectories !== 'function' || typeof bridge.getGenMeta !== 'function') {
        return null;
      }
      const now = Date.now();
      if (!force && __rpcCacheData && (now - __rpcCacheAt) < 60000) {
        return __rpcCacheData;
      }
      if (__rpcInFlight) return __rpcInFlight;

      __rpcInFlight = (async () => {
        try {
          const allRes = await bridge.getAllTrajectories();
          const summaries = (allRes && allRes.trajectorySummaries) || {};
          const entries = Object.entries(summaries);
          entries.sort((a, b) => {
            const ta = parseRpcTs(a[1] && (a[1].lastModifiedTime || a[1].createdTime));
            const tb = parseRpcTs(b[1] && (b[1].lastModifiedTime || b[1].createdTime));
            return tb - ta;
          });
          const limited = entries.slice(0, 100);

          const byDay = {};
          const byModelMap = {};
          const byYearModelMap = {};
          const yearsSet = new Set([String(new Date().getFullYear())]);
          let totalTokens = 0;
          let totalCacheTokens = 0;
          let totalCalls = 0;
          let totalConvos = 0;

          const BATCH = 4;
          for (let i = 0; i < limited.length; i += BATCH) {
            const chunk = limited.slice(i, i + BATCH);
            await Promise.all(chunk.map(async ([cid, sum]) => {
              const fallbackMs = parseRpcTs(sum && (sum.lastModifiedTime || sum.createdTime));
              let offset = 0;
              let pages = 0;
              let convoHas = false;
              while (pages < 20) {
                pages += 1;
                let res;
                try {
                  res = await bridge.getGenMeta(cid, offset);
                } catch { break; }
                const list = res && Array.isArray(res.generatorMetadata) ? res.generatorMetadata : [];
                if (list.length === 0) break;

                for (const gm of list) {
                  if (!gm || typeof gm !== 'object') continue;
                  const cm = gm.metadata && gm.metadata.case === 'chatModel' ? gm.metadata.value : null;
                  const u = (cm && cm.usage) || gm.usage || null;
                  if (!u && !cm) continue;

                  const inp = Number(u && (u.inputTokens ?? u.promptTokens) || 0) || 0;
                  const out = Number(u && (u.outputTokens ?? u.responseTokens ?? u.completionTokens) || 0) || 0;
                  const cache = Number(u && (u.cacheReadTokens ?? u.cachedContentTokenCount) || 0) || 0;
                  const total = inp + out + cache;

                  const ms = parseRpcTs(cm && cm.createdAt) || parseRpcTs(gm.createdAt) || fallbackMs;
                  if (!ms) continue;
                  convoHas = true;

                  const dateKey = dayKeyLocal(ms);
                  const yr = dateKey.slice(0, 4);
                  yearsSet.add(yr);

                  const rawModel = (gm.plannerConfig && gm.plannerConfig.modelName) ||
                    (typeof bridge.resolveModel === 'function' ? bridge.resolveModel((cm && cm.model) || (gm.plannerConfig && gm.plannerConfig.planModel)) : 'unknown');
                  const modelName = normalizeRpcModelName(rawModel);

                  if (!byDay[dateKey]) {
                    byDay[dateKey] = { tokens: 0, inputTokens: 0, outputTokens: 0, cacheReadTokens: 0, calls: 0 };
                  }
                  const dRec = byDay[dateKey];
                  dRec.tokens += total;
                  dRec.inputTokens += inp;
                  dRec.outputTokens += out;
                  dRec.cacheReadTokens += cache;
                  dRec.calls += 1;
                  totalTokens += total;
                  totalCacheTokens += cache;
                  totalCalls += 1;

                  if (!byModelMap[modelName]) {
                    byModelMap[modelName] = { model: modelName, calls: 0, inputTokens: 0, outputTokens: 0, cacheReadTokens: 0, totalTokens: 0 };
                  }
                  const mRec = byModelMap[modelName];
                  mRec.calls += 1;
                  mRec.inputTokens += inp;
                  mRec.outputTokens += out;
                  mRec.cacheReadTokens += cache;
                  mRec.totalTokens += total;

                  if (!byYearModelMap[yr]) byYearModelMap[yr] = {};
                  if (!byYearModelMap[yr][modelName]) {
                    byYearModelMap[yr][modelName] = { model: modelName, calls: 0, inputTokens: 0, outputTokens: 0, cacheReadTokens: 0, totalTokens: 0 };
                  }
                  const ymRec = byYearModelMap[yr][modelName];
                  ymRec.calls += 1;
                  ymRec.inputTokens += inp;
                  ymRec.outputTokens += out;
                  ymRec.cacheReadTokens += cache;
                  ymRec.totalTokens += total;
                }

                offset += list.length;
                if (list.length < 20) break;
              }
              if (convoHas) totalConvos += 1;
            }));
          }

          const byModel = Object.values(byModelMap).sort((a, b) => b.totalTokens - a.totalTokens);
          const byYearModel = {};
          for (const [yr, mMap] of Object.entries(byYearModelMap)) {
            byYearModel[yr] = Object.values(mMap).sort((a, b) => b.totalTokens - a.totalTokens);
          }
          const years = Array.from(yearsSet).sort((a, b) => b.localeCompare(a));

          __rpcCacheData = { byDay, byModel, byYearModel, years, totalTokens, totalCacheTokens, totalCalls, totalConvos };
          __rpcCacheAt = Date.now();
          return __rpcCacheData;
        } catch {
          return null;
        } finally {
          __rpcInFlight = null;
        }
      })();
      return __rpcInFlight;
    }

    window.__ruFetchRpcUsageStats = fetchRpcUsageStats;

    let __HomeActivityComp = null;
    window.__ruRenderHomeActivityCard = function renderHomeActivityCard(D, Nq, useSelector, selectSummaries, QuotaComp) {
      if (window.__ruSettings && !window.__ruSettings.isEnabled('homeActivityCard')) return null;
      if (!__HomeActivityComp) {
        __HomeActivityComp = function HomeActivityCard({ D, Nq, useSelector, selectSummaries, QuotaComp }) {
          if (window.__ruSettings) window.__ruSettings.useVersion(D);
          if (window.__ruSettings && !window.__ruSettings.isEnabled('homeActivityCard')) return null;

          const cfg = window.__ruSettings ? window.__ruSettings.get() : {};
          const collapsed = !!cfg.homeActivityCollapsed;
          const activeTab = cfg.homeActivityTab === 'models' ? 'models' : 'activity';
          const [selectedYear, setSelectedYear] = D.useState('last');
          const [usageStats, setUsageStats] = D.useState(null);
          const [rpcStats, setRpcStats] = D.useState(__rpcCacheData);

          const summariesState = typeof useSelector === 'function' && typeof selectSummaries === 'function'
            ? useSelector(selectSummaries)
            : null;
          const summariesMap = (summariesState && summariesState.summaries) || {};
          const summariesCount = Object.keys(summariesMap).length;

          D.useEffect(() => {
            let alive = true;
            if (window.antigravityI18n && typeof window.antigravityI18n.getUsageStats === 'function') {
              Promise.resolve(window.antigravityI18n.getUsageStats()).then((res) => {
                if (alive && res && typeof res === 'object') setUsageStats(res);
              }).catch(() => {});
            }
            fetchRpcUsageStats(false).then((res) => {
              if (alive && res && typeof res === 'object') setRpcStats(res);
            }).catch(() => {});
            return () => { alive = false; };
          }, [summariesCount]);

          const effectiveStats = D.useMemo(() => {
            const pickBestModels = (rpcList, diskList) => {
              const rList = Array.isArray(rpcList) ? rpcList : [];
              const dList = Array.isArray(diskList) ? diskList : [];
              if (dList.length === 0) return rList;
              const seen = new Set(dList.map(m => m.model));
              const merged = dList.slice();
              for (const rm of rList) {
                if (!rm || seen.has(rm.model)) continue;
                if (/^placeholder-m\d+$/i.test(rm.model)) continue;
                merged.push(rm);
              }
              return merged.sort((a, b) => (b.totalTokens || 0) - (a.totalTokens || 0));
            };

            if (rpcStats && rpcStats.totalCalls > 0) {
              const mergedByDay = Object.assign({}, rpcStats.byDay);
              const yearsSet = new Set(rpcStats.years || []);
              if (usageStats && usageStats.byDay) {
                for (const [k, v] of Object.entries(usageStats.byDay)) {
                  yearsSet.add(k.slice(0, 4));
                  if (!mergedByDay[k]) mergedByDay[k] = v;
                }
              }
              const byYearModel = Object.assign({}, rpcStats.byYearModel || {});
              if (usageStats && usageStats.byYearModel) {
                for (const [yr, dList] of Object.entries(usageStats.byYearModel)) {
                  byYearModel[yr] = pickBestModels(byYearModel[yr], dList);
                }
              }
              return {
                byDay: mergedByDay,
                byModel: pickBestModels(rpcStats.byModel, usageStats && usageStats.byModel),
                byYearModel,
                years: Array.from(yearsSet).sort((a, b) => b.localeCompare(a)),
                totalTokens: rpcStats.totalTokens,
                totalCacheTokens: rpcStats.totalCacheTokens,
                totalCalls: rpcStats.totalCalls,
                totalConvos: Math.max(rpcStats.totalConvos || 0, (usageStats && usageStats.totalConvos) || 0, summariesCount),
                cacheSizeBytes: (usageStats && usageStats.cacheSizeBytes) || 0
              };
            }
            if (usageStats && usageStats.totalCalls > 0) return usageStats;
            const byDay = {};
            const yearsSet = new Set([String(new Date().getFullYear())]);
            for (const item of Object.values(summariesMap)) {
              if (!item || typeof item !== 'object') continue;
              const rawTs = item.lastModifiedTime || item.createdTime || (item.trajectoryMetadata && item.trajectoryMetadata.createdAt);
              let ms = 0;
              if (typeof rawTs === 'number') ms = rawTs > 1e12 ? rawTs : rawTs * 1000;
              else if (typeof rawTs === 'string') ms = Date.parse(rawTs) || 0;
              else if (rawTs && typeof rawTs === 'object' && rawTs.seconds !== undefined) ms = Number(rawTs.seconds) * 1000 || 0;
              if (!ms) continue;
              const key = dayKeyLocal(ms);
              yearsSet.add(key.slice(0, 4));
              if (!byDay[key]) byDay[key] = { tokens: 0, inputTokens: 0, outputTokens: 0, cacheReadTokens: 0, calls: 0 };
              byDay[key].calls += (typeof item.stepCount === 'number' && item.stepCount > 0) ? item.stepCount : 1;
            }
            return {
              byDay,
              byModel: [],
              byYearModel: {},
              years: Array.from(yearsSet).sort((a, b) => b.localeCompare(a)),
              totalTokens: 0,
              totalCacheTokens: 0,
              totalCalls: 0,
              totalConvos: summariesCount
            };
          }, [rpcStats, usageStats, summariesMap, summariesCount]);

          const years = (effectiveStats && Array.isArray(effectiveStats.years) && effectiveStats.years.length > 0)
            ? effectiveStats.years
            : [String(new Date().getFullYear())];

          const heatmap = D.useMemo(
            () => computeGithubHeatmap(effectiveStats, selectedYear, UI.activityMonths),
            [effectiveStats, selectedYear]
          );

          const modelsList = D.useMemo(() => {
            if (!effectiveStats) return [];
            if (selectedYear !== 'last' && effectiveStats.byYearModel && Array.isArray(effectiveStats.byYearModel[selectedYear])) {
              return effectiveStats.byYearModel[selectedYear];
            }
            return Array.isArray(effectiveStats.byModel) ? effectiveStats.byModel : [];
          }, [effectiveStats, selectedYear]);

          const maxModelTokens = modelsList.length > 0 ? (modelsList[0].totalTokens || 1) : 1;
          const weekdays = Array.isArray(UI.activityWeekdays) && UI.activityWeekdays.length === 3 ? UI.activityWeekdays : DEFAULT_WEEKDAYS;

          const setCollapsed = (next) => {
            if (window.__ruSettings) window.__ruSettings.set({ homeActivityCollapsed: !!next });
          };
          const setTab = (tab) => {
            if (window.__ruSettings) window.__ruSettings.set({ homeActivityTab: tab });
          };

          return D.createElement('div', { 'data-ru-home-card': '1' },
            D.createElement('div', { 'data-ru-home-card-head': '1' },
              D.createElement('button', {
                type: 'button',
                onClick: () => setCollapsed(!collapsed),
                style: { background: 'transparent', border: 'none', padding: 0, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'inherit' }
              },
                D.createElement(Nq, { name: collapsed ? 'chevron_right' : 'keyboard_arrow_down', size: 14, className: 'text-muted-foreground shrink-0' }),
                D.createElement(Nq, { name: 'speed', size: 14, className: 'text-muted-foreground shrink-0' }),
                D.createElement('span', { 'data-ru-home-card-title': '1' }, UI.activityTitle || 'Activity & Models')
              ),
              !collapsed && D.createElement('div', { 'data-ru-home-card-controls': '1' },
                D.createElement('div', { 'data-ru-home-tabs': '1' },
                  D.createElement('button', {
                    type: 'button',
                    'data-ru-home-tab': 'activity',
                    'data-active': activeTab === 'activity' ? '1' : '0',
                    onClick: () => setTab('activity')
                  }, UI.activityTabActivity || 'Activity'),
                  D.createElement('button', {
                    type: 'button',
                    'data-ru-home-tab': 'models',
                    'data-active': activeTab === 'models' ? '1' : '0',
                    onClick: () => setTab('models')
                  }, UI.activityTabModels || 'Models')
                ),
                D.createElement('div', { 'data-ru-home-years': '1' },
                  D.createElement('button', {
                    type: 'button',
                    'data-ru-home-year-btn': 'last',
                    'data-active': selectedYear === 'last' ? '1' : '0',
                    onClick: () => setSelectedYear('last')
                  }, UI.activityLastYear || 'Last year'),
                  years.slice(0, 3).map(yr =>
                    D.createElement('button', {
                      key: yr,
                      type: 'button',
                      'data-ru-home-year-btn': yr,
                      'data-active': selectedYear === yr ? '1' : '0',
                      onClick: () => setSelectedYear(yr)
                    }, yr)
                  )
                )
              )
            ),
            !collapsed && activeTab === 'activity' && D.createElement('div', { 'data-ru-home-body': '1' },
              D.createElement('div', { 'data-ru-gh-summary': '1' },
                D.createElement('span', null,
                  D.createElement('strong', null, formatTokensCompact(heatmap.totalTokens)),
                  ' ' + (UI.activityTokensLabel || 'tokens') + ' · ',
                  D.createElement('strong', null, heatmap.totalCalls),
                  ' ' + (UI.activityCallsLabel || 'calls')
                ),
                D.createElement('span', null,
                  (UI.activityStreakLabel || 'Streak') + ': ',
                  D.createElement('strong', null, heatmap.streak + ' ' + (UI.activityDaysShort || 'd'))
                )
              ),
              D.createElement('div', { 'data-ru-gh-wrap': '1' },
                D.createElement('div', { 'data-ru-gh-days': '1' },
                  D.createElement('span', null, ''),
                  D.createElement('span', null, weekdays[0]),
                  D.createElement('span', null, ''),
                  D.createElement('span', null, weekdays[1]),
                  D.createElement('span', null, ''),
                  D.createElement('span', null, weekdays[2]),
                  D.createElement('span', null, '')
                ),
                D.createElement('div', { 'data-ru-gh-main': '1' },
                  D.createElement('div', { 'data-ru-gh-months': '1' },
                    heatmap.monthLabels.map(m =>
                      D.createElement('span', { key: m.weekIdx }, m.label)
                    )
                  ),
                  D.createElement('div', { 'data-ru-gh-grid': '1' },
                    heatmap.weeks.flatMap((week, wi) =>
                      week.map((cell, di) =>
                        D.createElement('div', {
                          key: wi + '-' + di,
                          'data-ru-heatmap-cell': '1',
                          'data-empty': cell.inRange ? '0' : '1',
                          'data-lvl': String(cell.lvl),
                          title: cell.inRange
                            ? (cell.key + ': ' + formatTokensCompact(cell.tokens) + ' ' + (UI.activityTokensLabel || 'tokens') + ' · ' + cell.calls + ' ' + (UI.activityCallsLabel || 'calls'))
                            : ''
                        })
                      )
                    )
                  )
                )
              ),
              D.createElement('div', { 'data-ru-gh-footer': '1' },
                D.createElement('span', null,
                  (UI.activityChatsLabel || 'Chats') + ': ',
                  D.createElement('strong', null, (usageStats && usageStats.totalConvos) || summariesCount),
                  ' · ',
                  (UI.activityCacheLabel || 'Cache') + ': ',
                  D.createElement('strong', null, formatTokensCompact(heatmap.totalCache))
                ),
                D.createElement('div', { 'data-ru-gh-legend': '1' },
                  D.createElement('span', null, UI.activityLess || 'Less'),
                  [0, 1, 2, 3, 4].map(lvl =>
                    D.createElement('div', { key: lvl, 'data-ru-heatmap-cell': '1', 'data-lvl': String(lvl) })
                  ),
                  D.createElement('span', null, UI.activityMore || 'More')
                )
              )
            ),
            !collapsed && activeTab === 'models' && D.createElement('div', { 'data-ru-home-body': '1' },
              D.createElement('div', { 'data-ru-models-layout': '1' },
                D.createElement('div', { 'data-ru-models-list': '1' },
                  modelsList.length === 0
                    ? D.createElement('div', { className: 'text-xs text-muted-foreground py-2' }, UI.activityNoModels || 'No model usage recorded yet')
                    : modelsList.slice(0, 6).map(item => {
                        const pct = Math.max(4, Math.round((item.totalTokens / maxModelTokens) * 100));
                        const cachePct = item.totalTokens > 0 ? Math.round((item.cacheReadTokens / item.totalTokens) * 100) : 0;
                        return D.createElement('div', { key: item.model, 'data-ru-model-row': '1' },
                          D.createElement('div', { 'data-ru-model-top': '1' },
                            D.createElement('span', { 'data-ru-model-name': '1', title: item.model }, item.model),
                            D.createElement('span', { 'data-ru-model-meta': '1' },
                              formatTokensCompact(item.totalTokens) + ' · ' + item.calls + ' ' + (UI.activityCallsLabel || 'calls') + ' · ' + cachePct + '% ' + (UI.activityCacheLabel || 'cache')
                            )
                          ),
                          D.createElement('div', { 'data-ru-model-bar': '1' },
                            D.createElement('div', { 'data-ru-model-bar-fill': '1', style: { width: pct + '%' } })
                          )
                        );
                      })
                ),
                QuotaComp && D.createElement('div', { 'data-ru-models-quotas': '1' },
                  D.createElement(QuotaComp, null)
                )
              )
            )
          );
        };
      }
      return D.createElement(__HomeActivityComp, { D, Nq, useSelector, selectSummaries, QuotaComp });
    };
  })();

  (function initPasteAsFileAndPreview() {
    const LINE_THRESHOLD = 15;
    const CHAR_THRESHOLD = 1500;
    const MAX_TEXT_BYTES = 1048576;
    const CHUNK_MAX_BYTES = 950 * 1024;
    const MAX_PASTE_CHUNKS = 5;
    const MAX_LARGE_FILE_BYTES = 20971520;
    const MAX_CACHE_SIZE = 50;
    let pastedCounter = 0;
    const pastedTextCache = new Map();
    const utf8Encoder = typeof TextEncoder !== 'undefined' ? new TextEncoder() : null;

    function utf8ByteLength(str) {
      if (utf8Encoder) return utf8Encoder.encode(str).length;
      return new Blob([str]).size;
    }

    function splitLongStringByBytes(str, maxBytes) {
      const parts = [];
      let cur = '';
      let curBytes = 0;
      for (const ch of str) {
        const chBytes = utf8ByteLength(ch);
        if (curBytes > 0 && curBytes + chBytes > maxBytes) {
          parts.push(cur);
          cur = ch;
          curBytes = chBytes;
        } else {
          cur += ch;
          curBytes += chBytes;
        }
      }
      if (cur.length > 0) parts.push(cur);
      return parts;
    }

    function splitTextByBytes(text, maxBytes) {
      if (utf8ByteLength(text) <= maxBytes) return [text];
      const chunks = [];
      let cur = '';
      let curBytes = 0;
      let start = 0;
      while (start < text.length) {
        const nl = text.indexOf('\n', start);
        const end = nl === -1 ? text.length : nl + 1;
        const segment = text.slice(start, end);
        const segBytes = utf8ByteLength(segment);
        if (segBytes > maxBytes) {
          if (cur.length > 0) {
            chunks.push(cur);
            cur = '';
            curBytes = 0;
          }
          const subParts = splitLongStringByBytes(segment, maxBytes);
          for (let i = 0; i < subParts.length; i++) {
            if (i < subParts.length - 1) {
              chunks.push(subParts[i]);
            } else {
              cur = subParts[i];
              curBytes = utf8ByteLength(cur);
            }
          }
        } else if (curBytes > 0 && curBytes + segBytes > maxBytes) {
          chunks.push(cur);
          cur = segment;
          curBytes = segBytes;
        } else {
          cur += segment;
          curBytes += segBytes;
        }
        start = end;
      }
      if (cur.length > 0) chunks.push(cur);
      return chunks;
    }

    function cacheText(name, text) {
      if (!name) return;
      if (pastedTextCache.has(name)) pastedTextCache.delete(name);
      pastedTextCache.set(name, text);
      if (pastedTextCache.size > MAX_CACHE_SIZE) {
        const oldest = pastedTextCache.keys().next().value;
        if (oldest !== undefined) pastedTextCache.delete(oldest);
      }
    }

    function formatBytes(bytes) {
      if (bytes < 1024) return bytes + ' B';
      if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
      return (bytes / 1048576).toFixed(1) + ' MB';
    }

    window.__ruTryPasteAsTextFile = function tryPasteAsTextFile(text, onMediaPaste) {
      if (!text || typeof text !== 'string' || typeof onMediaPaste !== 'function') return false;
      if (window.__ruSettings && !window.__ruSettings.isEnabled('pasteAsFile')) return false;
      const lineCount = text.split(/\r\n|\r|\n/).length;
      if (lineCount < LINE_THRESHOLD && text.length < CHAR_THRESHOLD) return false;
      try {
        const byteSize = utf8ByteLength(text);
        const chunks = byteSize > MAX_TEXT_BYTES ? splitTextByBytes(text, CHUNK_MAX_BYTES) : [text];
        if (chunks.length === 0 || chunks.length > MAX_PASTE_CHUNKS) return false;
        const baseIdx = ++pastedCounter;
        for (let i = 0; i < chunks.length; i++) {
          const part = chunks[i];
          const fileName = chunks.length === 1
            ? ('pasted-' + baseIdx + '.txt')
            : ('pasted-' + baseIdx + '-part' + (i + 1) + '.txt');
          cacheText(fileName, part);
          const file = new File([part], fileName, { type: 'text/plain' });
          const res = onMediaPaste({
            kind: 'file',
            type: 'text/plain',
            getAsFile: () => file,
            webkitGetAsEntry: () => null
          });
          if (res && typeof res.catch === 'function') {
            res.catch((err) => {
              try { console.warn('[i18n-engine] pasteAsFile onMediaPaste error:', err); } catch {}
            });
          }
        }
        return true;
      } catch (err) {
        try { console.warn('[i18n-engine] pasteAsFile error:', err); } catch {}
        return false;
      }
    };

    let shiftPasteUntil = 0;
    if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') {
      document.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.code === 'KeyV' || (e.key && e.key.toLowerCase() === 'v'))) {
          shiftPasteUntil = Date.now() + 300;
        }
      }, true);

      document.addEventListener('paste', (e) => {
        try {
          if (Date.now() <= shiftPasteUntil) return;
          if (window.__ruSettings && !window.__ruSettings.isEnabled('pasteAsFile')) return;
          const rawTarget = e.target;
          const target = rawTarget instanceof Element
            ? rawTarget
            : (rawTarget && rawTarget.parentElement) || document.activeElement;
          const editorEl = target && target.closest ? target.closest('[data-lexical-editor="true"]') : null;
          if (!editorEl) return;
          const mediaPasteRef = editorEl.__ruOnMediaPaste;
          const onMediaPaste = mediaPasteRef && typeof mediaPasteRef === 'object' ? mediaPasteRef.current : mediaPasteRef;
          if (typeof onMediaPaste !== 'function') return;
          const dt = e.clipboardData;
          if (!dt) return;
          if (dt.files && dt.files.length > 0) return;
          const text = dt.getData('text/plain');
          if (!text) return;
          if (window.__ruTryPasteAsTextFile(text, onMediaPaste)) {
            e.preventDefault();
            e.stopPropagation();
            e.stopImmediatePropagation();
          }
        } catch (err) {
          try { console.warn('[i18n-engine] capture paste error:', err); } catch {}
        }
      }, true);
    }

    window.__ruShouldInsertLargeFileAsPath = function shouldInsertLargeFileAsPath(file) {
      if (!file) return false;
      if (window.__ruSettings && !window.__ruSettings.isEnabled('largeFileAsPath')) return false;
      return typeof file.size === 'number' && file.size > MAX_LARGE_FILE_BYTES;
    };

    window.__ruInsertFilePathsFallback = function insertFilePathsFallback(paths) {
      if (Array.isArray(paths) && paths.length > 0 && typeof window.__ruInsertIntoActiveEditor === 'function') {
        window.__ruInsertIntoActiveEditor(paths.join('\n'));
        return true;
      }
      return false;
    };

    window.__ruCanPreviewTextMedia = function canPreviewTextMedia(media) {
      if (!media) return false;
      const mime = String(media.mimeType || '').split(';')[0].trim().toLowerCase();
      const name = String(media.description || '').toLowerCase();
      if (mime.startsWith('text/')) return true;
      if (['application/json', 'application/xml', 'application/javascript', 'application/x-typescript', 'application/x-python'].includes(mime)) {
        return true;
      }
      return /\.(txt|md|markdown|json|jsonc|jsonl|csv|xml|html?|css|scss|less|m?c?jsx?|m?c?tsx?|py|sh|bash|zsh|ps1|bat|cmd|ya?ml|toml|ini|cfg|conf|env|log|sql|go|rs|java|kt|kts|cs|c|cc|cpp|cxx|h|hh|hpp|swift|rb|php)$/i.test(name);
    };

    function decodeBytes(bytes) {
      try {
        return new TextDecoder('utf-8').decode(bytes);
      } catch {
        return null;
      }
    }

    let __TextPreviewModalComp = null;
    window.__ruRenderTextPreviewModal = function renderTextPreviewModal(D, Nq, media, onClose, onRemove, readFileFn) {
      if (!media) return null;
      if (!__TextPreviewModalComp) {
        __TextPreviewModalComp = function TextPreviewModal({ D, Nq, media, onClose, onRemove, readFileFn }) {
          const [text, setText] = D.useState(null);
          const [loading, setLoading] = D.useState(true);
          const [error, setError] = D.useState(false);
          const [copied, setCopied] = D.useState(false);

          D.useEffect(() => {
            let cancelled = false;
            setError(false);
            setCopied(false);

            if (media.payload && media.payload.case === 'inlineData' && media.payload.value && media.payload.value.length > 0) {
              const decoded = decodeBytes(media.payload.value);
              if (decoded !== null) {
                setText(decoded);
                setLoading(false);
                return;
              }
            }

            if (media.description && pastedTextCache.has(media.description)) {
              setText(pastedTextCache.get(media.description));
              setLoading(false);
              return;
            }

            if (media.uri && typeof readFileFn === 'function') {
              setLoading(true);
              Promise.resolve(readFileFn(media.uri)).then((res) => {
                if (cancelled) return;
                let out = null;
                if (typeof res === 'string') out = res;
                else if (res instanceof Uint8Array) out = decodeBytes(res);
                else if (res instanceof ArrayBuffer) out = decodeBytes(new Uint8Array(res));
                else if (res && typeof res === 'object') {
                  if (typeof res.content === 'string') out = res.content;
                  else if (typeof res.text === 'string') out = res.text;
                  else if (res.content instanceof Uint8Array) out = decodeBytes(res.content);
                }
                if (out !== null) {
                  setText(out);
                  setError(false);
                } else {
                  setError(true);
                }
                setLoading(false);
              }).catch(() => {
                if (!cancelled) {
                  setError(true);
                  setLoading(false);
                }
              });
              return () => { cancelled = true; };
            }

            setError(true);
            setLoading(false);
            return () => { cancelled = true; };
          }, [media, readFileFn]);

          D.useEffect(() => {
            function onKeyDown(e) {
              if (e.key === 'Escape') onClose();
            }
            window.addEventListener('keydown', onKeyDown);
            return () => window.removeEventListener('keydown', onKeyDown);
          }, [onClose]);

          const hasText = typeof text === 'string';
          const lineCount = hasText ? text.split(/\r\n|\r|\n/).length : 0;
          const charCount = hasText ? text.length : 0;
          const byteCount = hasText ? (() => { try { return new Blob([text]).size; } catch { return text.length; } })() : 0;
          const statsLabel = hasText
            ? (lineCount + ' ' + (UI.pastePreviewLines || 'lines') + ' · ' + charCount + ' ' + (UI.pastePreviewChars || 'chars') + ' · ' + formatBytes(byteCount))
            : '';

          function handleInsert() {
            if (!hasText) return;
            if (typeof window.__ruInsertIntoActiveEditor === 'function') {
              window.__ruInsertIntoActiveEditor(text);
            }
            if (typeof onRemove === 'function') onRemove();
            onClose();
          }

          function handleCopy() {
            if (!hasText) return;
            try {
              navigator.clipboard.writeText(text).then(() => {
                setCopied(true);
                setTimeout(() => setCopied(false), 1500);
              }).catch(() => {});
            } catch {}
          }

          function handleRemove() {
            if (typeof onRemove === 'function') onRemove();
            onClose();
          }

          return D.createElement('div', {
            className: 'fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-150',
            onClick: (e) => { if (e.target === e.currentTarget) onClose(); }
          },
            D.createElement('div', {
              className: 'agy-dialog bg-card border border-border rounded-2xl shadow-2xl max-w-3xl w-full max-h-[85vh] p-5 flex flex-col gap-3 animate-in zoom-in-95 duration-150'
            },
              D.createElement('div', { className: 'flex items-center justify-between gap-3 border-b border-border/60 pb-3' },
                D.createElement('div', { className: 'min-w-0 flex flex-col gap-0.5' },
                  D.createElement('h2', { className: 'text-sm font-medium text-foreground m-0 truncate' }, media.description || 'pasted.txt'),
                  statsLabel ? D.createElement('div', { className: 'text-xs text-muted-foreground' }, statsLabel) : null
                ),
                D.createElement('button', {
                  type: 'button',
                  onClick: onClose,
                  className: 'p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors cursor-pointer shrink-0'
                }, D.createElement(Nq, { name: 'close', size: 18 }))
              ),
              D.createElement('pre', {
                className: 'flex-1 min-h-[180px] max-h-[60vh] overflow-auto rounded-lg bg-muted/50 border border-border p-3 text-xs font-mono text-foreground whitespace-pre-wrap break-words select-text leading-relaxed m-0'
              }, loading
                ? (UI.pastePreviewLoading || 'Loading preview...')
                : error
                  ? (UI.pastePreviewUnavailable || 'Preview unavailable')
                  : text.length === 0
                    ? (UI.pastePreviewEmpty || '(Empty file)')
                    : text),
              D.createElement('div', { className: 'flex items-center justify-between gap-2 pt-2 border-t border-border/40 flex-wrap' },
                D.createElement('div', { className: 'flex items-center gap-2' },
                  D.createElement('button', {
                    type: 'button',
                    disabled: !hasText,
                    onClick: handleInsert,
                    className: 'agy-button agy-button-sm px-3 py-1.5 rounded-lg text-xs font-medium bg-foreground text-background hover:opacity-90 transition-opacity cursor-pointer disabled:opacity-50'
                  }, UI.pastePreviewInsertBtn || 'Insert into chat'),
                  D.createElement('button', {
                    type: 'button',
                    disabled: !hasText,
                    onClick: handleCopy,
                    className: 'agy-button agy-button-sm px-3 py-1.5 rounded-lg text-xs font-medium text-secondary-foreground hover:bg-secondary border border-border transition-colors cursor-pointer disabled:opacity-50'
                  }, copied ? (UI.pastePreviewCopiedBtn || 'Copied!') : (UI.pastePreviewCopyBtn || 'Copy'))
                ),
                D.createElement('div', { className: 'flex items-center gap-2' },
                  D.createElement('button', {
                    type: 'button',
                    onClick: handleRemove,
                    className: 'agy-button agy-button-sm px-3 py-1.5 rounded-lg text-xs font-medium text-error hover:bg-error/10 transition-colors cursor-pointer'
                  }, UI.pastePreviewRemoveBtn || 'Remove'),
                  D.createElement('button', {
                    type: 'button',
                    onClick: onClose,
                    className: 'agy-button agy-button-sm px-3 py-1.5 rounded-lg text-xs font-medium text-secondary-foreground hover:bg-secondary transition-colors cursor-pointer'
                  }, UI.pastePreviewCloseBtn || 'Close')
                )
              )
            )
          );
        };
      }
      return D.createElement(__TextPreviewModalComp, { D, Nq, media, onClose, onRemove, readFileFn });
    };
  })();

  window.__ruTranslateMenu = function translateMenu(items) {
    if (USE_NATIVE_I18N || !Array.isArray(items)) return items;
    for (const item of items) {
      if (item && typeof item.label === 'string') {
        const tr = translateString(item.label);
        if (tr) item.label = tr;
      }
      if (item && Array.isArray(item.submenu)) {
        translateMenu(item.submenu);
      }
    }
    return items;
  };

  console.log('[i18n-engine] Localization (' + (LANG.code || 'en') + ') active with ' + Object.keys(DICT).length + ' strings');
})();
