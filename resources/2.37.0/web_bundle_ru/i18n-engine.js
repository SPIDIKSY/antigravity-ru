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
    while (el) {
      if (IGNORE_TAGS.has(el.tagName)) return true;
      if (
        el.classList &&
        (el.classList.contains('token') ||
         el.classList.contains('prism') ||
         el.classList.contains('monaco-editor') ||
         el.classList.contains('cm-editor') ||
         el.classList.contains('xterm'))
      ) {
        return true;
      }
      if (el.getAttribute && el.getAttribute('data-notranslate') !== null) {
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

  function translateNode(node) {
    if (!node) return;
    if (node.nodeType === Node.TEXT_NODE) {
      const cur = node.nodeValue;
      if (!cur || seenTextNodes.get(node) === cur) return;
      if (isIgnored(node)) {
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

  try {
    const origNodeValueDesc = Object.getOwnPropertyDescriptor(Node.prototype, 'nodeValue');
    if (origNodeValueDesc && origNodeValueDesc.set) {
      const origSet = origNodeValueDesc.set;
      Object.defineProperty(Node.prototype, 'nodeValue', {
        get: origNodeValueDesc.get,
        set: function (val) {
          if (this.nodeType === Node.TEXT_NODE && typeof val === 'string' && !isIgnored(this)) {
            const trans = translateString(val);
            if (trans) val = trans;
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
            const trans = translateString(val);
            if (trans) val = trans;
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

  function startObserver() {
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

    translateNode(document.body || document.documentElement);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', startObserver);
  } else {
    startObserver();
  }

  // Закрепление проектов (папок) вверху боковой панели.
  // Хранилище: постоянный файл app_storage.json через window.nativeStorage (не сбрасывается при смене аккаунта и портов)
  // + localStorage как быстрый синхронный кэш для первого кадра.
  // Формат записи: { id: string, ids: string[], uris: string[], name: string }
  // Позволяет находить и сохранять проект при смене аккаунта по пути к папке на диске и названию.
  (function initPinnedProjects() {
    const STORAGE_KEY = 'antigravity_ru_pinned_projects';
    const listeners = new Set();
    const projectRegistry = new Map();
    let cachedList = null;

    function normalizeUri(uri) {
      if (!uri || typeof uri !== 'string') return null;
      let s = uri.trim();
      try { s = decodeURIComponent(s); } catch {}
      s = s.replace(/\\/g, '/');
      s = s.replace(/^file:\/\/(localhost)?\/?/i, '');
      s = s.replace(/^\/+([a-zA-Z]:)/, '$1');
      s = s.replace(/\/+/g, '/');
      s = s.replace(/\/+$/, '');
      return s.toLowerCase();
    }

    function sanitizeList(raw) {
      if (!Array.isArray(raw)) return [];
      return raw.map((x) => {
        if (x && typeof x === 'object' && x.id) {
          const ids = Array.isArray(x.ids) ? x.ids.filter((id) => typeof id === 'string') : [];
          if (!ids.includes(x.id)) ids.push(x.id);
          return {
            id: x.id,
            ids: ids,
            uris: Array.isArray(x.uris) ? x.uris.filter((u) => typeof u === 'string') : [],
            name: typeof x.name === 'string' ? x.name : ''
          };
        }
        if (typeof x === 'string') {
          return { id: x, ids: [x], uris: [], name: '' };
        }
        return null;
      }).filter(Boolean);
    }

    function readList() {
      if (cachedList !== null) return cachedList;
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        cachedList = sanitizeList(parsed);
      } catch {
        cachedList = [];
      }
      return cachedList;
    }

    function notifyListeners() {
      listeners.forEach((fn) => {
        try { fn(); } catch {}
      });
    }

    function writeList(list) {
      cachedList = list;
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
      } catch {}
      if (typeof window !== 'undefined' && window.nativeStorage && typeof window.nativeStorage.updateItems === 'function') {
        try {
          window.nativeStorage.updateItems({ [STORAGE_KEY]: list }).catch(() => {});
        } catch {}
      }
      notifyListeners();
    }

    // Фоновая гидратация из системного постоянного файла app_storage.json
    function hydrateFromNativeStorage() {
      if (typeof window === 'undefined' || !window.nativeStorage || typeof window.nativeStorage.getItems !== 'function') {
        return;
      }
      window.nativeStorage.getItems().then((items) => {
        if (items && Array.isArray(items[STORAGE_KEY])) {
          const fromDisk = sanitizeList(items[STORAGE_KEY]);
          const current = readList();
          if (
            (fromDisk.length > 0 || current.length === 0) &&
            JSON.stringify(fromDisk) !== JSON.stringify(current)
          ) {
            cachedList = fromDisk;
            try {
              localStorage.setItem(STORAGE_KEY, JSON.stringify(fromDisk));
            } catch {}
            notifyListeners();
          }
        } else if (cachedList && cachedList.length > 0) {
          window.nativeStorage.updateItems({ [STORAGE_KEY]: cachedList }).catch(() => {});
        }
      }).catch(() => {});
    }

    if (typeof window !== 'undefined' && window.nativeStorage && typeof window.nativeStorage.onChanged === 'function') {
      try {
        window.nativeStorage.onChanged((changes) => {
          if (changes && STORAGE_KEY in changes) {
            const val = changes[STORAGE_KEY];
            const parsed = Array.isArray(val) ? sanitizeList(val) : [];
            const current = readList();
            if (JSON.stringify(parsed) !== JSON.stringify(current)) {
              cachedList = parsed;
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
      setTimeout(hydrateFromNativeStorage, 150);
      setTimeout(hydrateFromNativeStorage, 600);
    }

    // Находит индекс записи в list по id / URI / имени.
    function findIndex(list, projectId, folderUris, name) {
      if (!Array.isArray(list)) return -1;
      const normUris = (folderUris || []).map(normalizeUri).filter(Boolean);
      const normName = name && typeof name === 'string' ? name.trim().toLowerCase() : '';

      // 1. Поиск по UUID (текущий или известный прошлый UUID этого же проекта)
      if (projectId) {
        for (let i = 0; i < list.length; i++) {
          const e = list[i];
          if (!e) continue;
          if (e.id === projectId) return i;
          if (Array.isArray(e.ids) && e.ids.includes(projectId)) return i;
        }
      }

      // 2. Поиск по нормализованному пути к папке (сохранение между разными аккаунтами)
      if (normUris.length > 0) {
        for (let i = 0; i < list.length; i++) {
          const e = list[i];
          if (!e || !e.uris || !e.uris.length) continue;
          const entryUris = e.uris.map(normalizeUri).filter(Boolean);
          const match = normUris.some((u) => entryUris.includes(u));
          if (match) return i;
        }
      }

      // 3. Поиск по точному имени проекта
      if (normName) {
        for (let i = 0; i < list.length; i++) {
          const e = list[i];
          if (!e || !e.name) continue;
          if (e.name.trim().toLowerCase() === normName) return i;
        }
      }

      return -1;
    }

    // Извлечение путей и названия из любого объекта проекта
    window.__ruGetProjectInfo = function(project) {
      if (!project) return null;
      const uris = [];
      function addUri(u) {
        if (!u) return;
        if (typeof u === 'string') {
          const trimmed = u.trim();
          if (trimmed && !uris.includes(trimmed)) uris.push(trimmed);
        } else if (typeof u === 'object') {
          if (typeof u.folderUri === 'string') addUri(u.folderUri);
          if (typeof u.uri === 'string') addUri(u.uri);
          if (u.type) {
            if (typeof u.type === 'string') addUri(u.type);
            if (u.type.case === 'folderUri' && typeof u.type.value === 'string') addUri(u.type.value);
            if (u.type.case === 'gitFolder' && u.type.value) {
              if (typeof u.type.value.folderUri === 'string') addUri(u.type.value.folderUri);
              if (typeof u.type.value === 'string') addUri(u.type.value);
            }
          }
        }
      }

      const resources = project.projectResources && Array.isArray(project.projectResources.resources)
        ? project.projectResources.resources : [];
      for (const r of resources) addUri(r);

      const envs = project.environments && Array.isArray(project.environments.environments)
        ? project.environments.environments : [];
      for (const env of envs) {
        const envRes = env && env.resources && Array.isArray(env.resources.resources) ? env.resources.resources : [];
        for (const r of envRes) addUri(r);
      }

      addUri(project.workspaceUri);
      addUri(project.folderUri);
      addUri(project.rootUri);
      addUri(project.path);
      if (Array.isArray(project.folderUris)) {
        for (const u of project.folderUris) addUri(u);
      }
      if (Array.isArray(project.workspaceUris)) {
        for (const u of project.workspaceUris) addUri(u);
      }

      const name = typeof project.name === 'string' ? project.name.trim() : '';
      const id = typeof project.id === 'string' ? project.id : '';
      const info = { id, uris, name };
      if (id) projectRegistry.set(id, info);
      return info;
    };

    window.__ruRegisterProjects = function(projects) {
      if (!Array.isArray(projects)) return;
      for (const p of projects) {
        if (!p) continue;
        if (p.project) window.__ruGetProjectInfo(p.project);
        else if (p.id) window.__ruGetProjectInfo(p);
      }
    };

    function isNonProjectGroupId(id) {
      if (!id || typeof id !== 'string') return true;
      return (
        id === 'standalone' ||
        id === 'all' ||
        id === 'outside-of-project' ||
        id === 'main-section-header' ||
        id === 'pinned' ||
        id === 'pinned-projects' ||
        id === 'section-coordinator' ||
        id.startsWith('inbox-') ||
        id.startsWith('status-') ||
        id.startsWith('location-') ||
        id.startsWith('repo:') ||
        id.startsWith('convgroup:') ||
        id.startsWith('section-')
      );
    }

    let pendingAliasTimer = null;
    const pendingAliases = new Map();

    // Сохраняет новые псевдонимы ID/URI проектов асинхронно и без notifyListeners(),
    // чтобы чистый вызов orderGroups внутри React useMemo никогда не запускал цикл перерендеров (#301).
    function schedulePassiveAliasSync() {
      if (pendingAliasTimer !== null) return;
      pendingAliasTimer = setTimeout(() => {
        pendingAliasTimer = null;
        if (pendingAliases.size === 0) return;
        const patches = Array.from(pendingAliases.entries());
        pendingAliases.clear();

        const base = readList();
        const nextList = base.map((e) => ({
          ...e,
          ids: Array.isArray(e.ids) ? e.ids.slice() : (e.id ? [e.id] : []),
          uris: Array.isArray(e.uris) ? e.uris.slice() : []
        }));
        let changed = false;

        for (const [entryId, patch] of patches) {
          const target = nextList.find((e) => e.id === entryId);
          if (!target) continue;
          for (const aid of patch.ids) {
            if (aid && !target.ids.includes(aid)) {
              target.ids.push(aid);
              changed = true;
            }
          }
          for (const uri of patch.uris) {
            if (uri && !target.uris.includes(uri)) {
              target.uris.push(uri);
              changed = true;
            }
          }
          if (patch.name && !target.name) {
            target.name = patch.name;
            changed = true;
          }
        }

        if (changed) {
          cachedList = nextList;
          try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(nextList));
          } catch {}
          if (typeof window !== 'undefined' && window.nativeStorage && typeof window.nativeStorage.updateItems === 'function') {
            try {
              window.nativeStorage.updateItems({ [STORAGE_KEY]: nextList }).catch(() => {});
            } catch {}
          }
        }
      }, 0);
    }

    window.__ruPinnedProjects = {
      isPinned(id, folderUris, name) {
        const cached = id ? projectRegistry.get(id) : null;
        const uris = folderUris || (cached && cached.uris);
        const pName = name || (cached && cached.name);
        return findIndex(readList(), id, uris, pName) !== -1;
      },
      toggle(id, folderUris, name) {
        if (!id) return;
        const cached = projectRegistry.get(id);
        const uris = folderUris || (cached && cached.uris) || [];
        const pName = name || (cached && cached.name) || '';
        const list = readList().slice();
        const idx = findIndex(list, id, uris, pName);
        if (idx === -1) {
          list.push({ id: id, ids: [id], uris: uris, name: pName });
        } else {
          list.splice(idx, 1);
        }
        writeList(list);
      },
      reorderFromList(orderedIds, uriMap) {
        if (!Array.isArray(orderedIds)) return;
        const list = readList();
        if (list.length <= 1) return;
        const map = uriMap || window.__ruProjectUriCache;
        const next = [];
        for (const id of orderedIds) {
          const info = (map && map.get ? map.get(id) : null) || projectRegistry.get(id);
          const idx = findIndex(list, id, info && info.uris, info && info.name);
          if (idx !== -1) {
            const entry = list[idx];
            if (!next.some((e) => e.id === entry.id)) next.push(entry);
          }
        }
        for (const entry of list) {
          if (!next.some((e) => e.id === entry.id)) next.push(entry);
        }
        if (next.length === list.length && next.some((e, i) => e.id !== list[i].id)) {
          writeList(next);
        }
      },
      orderGroups(groups, uriMapOrProjects) {
        if (!Array.isArray(groups)) return { pinned: [], unpinned: [] };
        if (Array.isArray(uriMapOrProjects)) {
          window.__ruRegisterProjects(uriMapOrProjects);
        }
        const list = readList();
        if (list.length === 0) return { pinned: [], unpinned: groups };
        const map = (uriMapOrProjects && typeof uriMapOrProjects.get === 'function')
          ? uriMapOrProjects
          : window.__ruProjectUriCache;
        const pinned = [];
        const unpinned = [];
        let needsSync = false;

        for (const g of groups) {
          if (!g || isNonProjectGroupId(g.id)) {
            unpinned.push(g);
            continue;
          }
          const rawId = g.id.endsWith(':merged') ? g.id.slice(0, -7) : g.id;
          if (isNonProjectGroupId(rawId)) {
            unpinned.push(g);
            continue;
          }
          const info = (map && map.get ? (map.get(rawId) || map.get(g.id)) : null) ||
            projectRegistry.get(rawId) || projectRegistry.get(g.id);
          const folderUris = info && Array.isArray(info.uris) ? info.uris : [];
          const name = (info && info.name) || (g.label && typeof g.label === 'string' ? g.label : '');
          const idx = findIndex(list, rawId, folderUris, name);

          if (idx !== -1) {
            pinned.push({ group: g, order: idx });
            const entry = list[idx];
            const entryIds = Array.isArray(entry.ids) ? entry.ids : (entry.id ? [entry.id] : []);
            const entryUris = Array.isArray(entry.uris) ? entry.uris : [];
            const missingId = rawId && rawId !== entry.id && !entryIds.includes(rawId);
            const missingUris = folderUris.filter((u) => u && !entryUris.includes(u));
            const missingName = name && !entry.name;
            if (missingId || missingUris.length > 0 || missingName) {
              let patch = pendingAliases.get(entry.id);
              if (!patch) {
                patch = { ids: new Set(), uris: new Set(), name: '' };
                pendingAliases.set(entry.id, patch);
              }
              if (missingId) patch.ids.add(rawId);
              for (const u of missingUris) patch.uris.add(u);
              if (missingName && !patch.name) patch.name = name;
              needsSync = true;
            }
          } else {
            unpinned.push(g);
          }
        }

        if (needsSync) {
          schedulePassiveAliasSync();
        }
        pinned.sort((a, b) => a.order - b.order);
        return { pinned: pinned.map((x) => x.group), unpinned: unpinned };
      },
      subscribe(fn) {
        if (typeof fn !== 'function') return () => {};
        listeners.add(fn);
        return () => { listeners.delete(fn); };
      }
    };
  })();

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
      if (typeof window !== 'undefined' && window.nativeStorage && typeof window.nativeStorage.updateItems === 'function') {
        try {
          window.nativeStorage.updateItems({ [STORAGE_KEY]: list }).catch(() => {});
        } catch {}
      }
      notifyListeners();
    }

    function hydrateFromNativeStorage() {
      if (typeof window === 'undefined' || !window.nativeStorage || typeof window.nativeStorage.getItems !== 'function') {
        return;
      }
      window.nativeStorage.getItems().then((items) => {
        if (!items) return;
        if (Array.isArray(items[STORAGE_KEY])) {
          const fromDisk = sanitizePrompts(items[STORAGE_KEY]);
          const current = readPrompts();
          if (fromDisk.length > 0) {
            if (JSON.stringify(fromDisk) !== JSON.stringify(current)) {
              cachedPrompts = fromDisk;
              try {
                localStorage.setItem(STORAGE_KEY, JSON.stringify(fromDisk));
              } catch {}
              notifyListeners();
            }
            return;
          }
        }
        for (const oldKey of OLD_STORAGE_KEYS) {
          if (Array.isArray(items[oldKey])) {
            const fromOldDisk = sanitizePrompts(items[oldKey]);
            const merged = mergeWithUserPrompts(fromOldDisk);
            cachedPrompts = merged;
            try {
              localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
            } catch {}
            window.nativeStorage.updateItems({ [STORAGE_KEY]: merged }).catch(() => {});
            notifyListeners();
            return;
          }
        }
        if (cachedPrompts && cachedPrompts.length > 0) {
          window.nativeStorage.updateItems({ [STORAGE_KEY]: cachedPrompts }).catch(() => {});
        }
      }).catch(() => {});
    }

    if (typeof window !== 'undefined' && window.nativeStorage && typeof window.nativeStorage.onChanged === 'function') {
      try {
        window.nativeStorage.onChanged((changes) => {
          if (changes && STORAGE_KEY in changes) {
            const val = changes[STORAGE_KEY];
            const parsed = Array.isArray(val) ? sanitizePrompts(val) : DEFAULT_PROMPTS.slice();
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

    // Компонент страницы «Мои промпты» в разделе «Дополнения»
    let __PromptsPageComp = null;
    window.__ruRenderPromptsPage = function renderPromptsPage(D, Nq, searchQuery, SI) {
      if (!__PromptsPageComp) {
        __PromptsPageComp = function PromptsPage({ D, Nq, searchQuery, SI }) {
          const [prompts, setPrompts] = D.useState(() => window.__ruPrompts.getPrompts());
      D.useEffect(() => {
        return window.__ruPrompts.subscribe(() => {
          setPrompts(window.__ruPrompts.getPrompts());
        });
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
        // Верхняя панель: теги фильтрации и кнопки управления
        D.createElement('div', { className: 'flex flex-wrap items-center justify-between gap-3 border-b border-border/60 pb-4' },
          D.createElement('div', { className: 'flex flex-wrap items-center gap-1.5' },
            D.createElement('button', {
              type: 'button',
              onClick: () => setSelectedTag('all'),
              className: 'px-2.5 py-1 rounded-lg text-xs font-medium cursor-pointer transition-colors ' +
                (selectedTag === 'all'
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-secondary/40 text-secondary-foreground hover:bg-secondary hover:text-foreground')
            }, (UI.filterAll || 'All') + ' (' + prompts.length + ')'),
            allTags.map(tag => {
              const count = prompts.filter(p => (p.tags || []).includes(tag)).length;
              const isActive = selectedTag === tag;
              return D.createElement('button', {
                key: tag,
                type: 'button',
                onClick: () => setSelectedTag(tag),
                className: 'px-2.5 py-1 rounded-lg text-xs font-medium cursor-pointer transition-colors ' +
                  (isActive
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-secondary/40 text-secondary-foreground hover:bg-secondary hover:text-foreground')
              }, tag + ' (' + count + ')');
            })
          ),
          D.createElement('div', { className: 'flex items-center gap-2' },
            D.createElement('button', {
              type: 'button',
              onClick: handleReset,
              title: UI.resetBtnTitle || 'Reset to defaults',
              className: 'inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer border border-border/40'
            },
              D.createElement(Nq, { name: 'restart_alt', size: 14 }),
              UI.resetBtn || 'Reset'
            ),
            D.createElement('button', {
              type: 'button',
              onClick: handleOpenCreate,
              className: 'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-primary text-primary-foreground hover:bg-primary/90 transition-colors cursor-pointer shadow-sm'
            },
              D.createElement(Nq, { name: 'add', size: 16 }),
              UI.addPromptBtn || 'Add prompt'
            )
          )
        ),

        // Список / Сетка карточек
        filtered.length === 0
          ? D.createElement('div', { className: 'flex flex-col items-center justify-center p-12 text-center border border-dashed border-border rounded-xl text-muted-foreground gap-3' },
              D.createElement(Nq, { name: 'bookmark', size: 36, className: 'opacity-40' }),
              D.createElement('p', { className: 'text-sm font-medium' }, UI.noPromptsFound || 'No prompts found'),
              D.createElement('p', { className: 'text-xs opacity-75' }, UI.noPromptsHint || 'Try another query or add a new prompt.'),
              D.createElement('button', {
                type: 'button',
                onClick: handleOpenCreate,
                className: 'mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-primary text-primary-foreground hover:bg-primary/90 transition-colors cursor-pointer'
              },
                D.createElement(Nq, { name: 'add', size: 14 }),
                UI.createFirstPromptBtn || 'Create first prompt'
              )
            )
          : D.createElement('div', { className: 'grid grid-cols-1 md:grid-cols-2 gap-4' },
              filtered.map(p => {
                const isCopied = copiedId === p.id;
                return D.createElement('div', {
                  key: p.id,
                  className: 'flex flex-col justify-between rounded-xl border border-border bg-card p-4 transition-all duration-150 hover:border-border/80 hover:shadow-md'
                },
                  // Верх карточки
                  D.createElement('div', { className: 'flex flex-col gap-2' },
                    D.createElement('div', { className: 'flex items-start justify-between gap-2' },
                      D.createElement('div', { className: 'flex flex-col min-w-0' },
                        D.createElement('h3', { className: 'font-semibold text-foreground text-sm leading-snug break-words' }, p.title),
                        p.description && D.createElement('p', { className: 'text-xs text-muted-foreground mt-0.5 line-clamp-2' }, p.description)
                      ),
                      // Кнопки управления (редактировать/удалить)
                      D.createElement('div', { className: 'flex items-center gap-1 shrink-0' },
                        D.createElement('button', {
                          type: 'button',
                          onClick: () => handleOpenEdit(p),
                          title: UI.editTooltip || 'Edit',
                          className: 'p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer'
                        }, D.createElement(Nq, { name: 'edit', size: 15 })),
                        D.createElement('button', {
                          type: 'button',
                          onClick: () => handleDelete(p),
                          title: UI.deleteTooltip || 'Delete',
                          className: 'p-1 rounded-md text-muted-foreground hover:text-red-500 hover:bg-red-500/10 transition-colors cursor-pointer'
                        }, D.createElement(Nq, { name: 'delete', size: 15 }))
                      )
                    ),
                    // Теги
                    p.tags && p.tags.length > 0 && D.createElement('div', { className: 'flex flex-wrap gap-1 mt-1' },
                      p.tags.map(t => D.createElement('span', {
                        key: t,
                        className: 'inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium bg-secondary text-secondary-foreground'
                      }, t))
                    ),
                    // Блок содержимого
                    D.createElement('div', {
                      className: 'mt-2 p-2.5 rounded-lg bg-muted/40 border border-border/50 font-mono text-xs text-foreground/90 whitespace-pre-wrap max-h-36 overflow-y-auto select-text leading-relaxed'
                    }, p.content)
                  ),

                  // Нижние действия
                  D.createElement('div', { className: 'flex items-center justify-end gap-2 mt-4 pt-3 border-t border-border/40' },
                    D.createElement('button', {
                      type: 'button',
                      onClick: () => handleCopy(p),
                      className: 'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs transition-colors cursor-pointer ' +
                        (isCopied
                          ? 'bg-green-500/10 text-green-600 dark:text-green-400 font-medium'
                          : 'bg-secondary/40 text-secondary-foreground hover:bg-secondary hover:text-foreground')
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

    function LocalizationSettingsCard({ D, Nq }) {
      const api = typeof window !== 'undefined' ? window.antigravityI18n : null;
      const [state, setState] = D.useState(null);
      const [selectedLang, setSelectedLang] = D.useState(LANG.code || 'ru');
      const [autoUpdate, setAutoUpdate] = D.useState(true);
      const [statusText, setStatusText] = D.useState('');
      const [updateAvail, setUpdateAvail] = D.useState(false);
      const [errorText, setErrorText] = D.useState('');
      const [busy, setBusy] = D.useState(false);

      D.useEffect(() => {
        if (!api || typeof api.getState !== 'function') return;
        let cancelled = false;
        api.getState().then((st) => {
          if (cancelled || !st) return;
          setState(st);
          if (st.lang) setSelectedLang(st.lang);
          setAutoUpdate(st.autoUpdate !== false);
        }).catch(() => {});
        return () => { cancelled = true; };
      }, [api]);

      if (!api) return null;

      const mgr = (state && state.coreManager) || {};
      const m = (k, fb) => mgr[k] || fb;

      const handleAutoUpdateChange = async (e) => {
        const next = !!e.target.checked;
        setAutoUpdate(next);
        setErrorText('');
        try {
          const res = await api.setAutoUpdate(next);
          if (res && res.ok) {
            setStatusText(next ? m('autoUpdateOn', 'Auto-update check enabled.') : m('autoUpdateOff', 'Auto-update check disabled.'));
          }
        } catch (err) {
          setErrorText((err && err.message) || String(err));
        }
      };

      const handleCheckUpdates = async () => {
        if (busy) return;
        setBusy(true);
        setErrorText('');
        try {
          const res = await api.checkUpdates();
          if (res && res.ok) {
            setStatusText(res.text || m('statusUpToDate', 'Language pack is up to date.'));
            setUpdateAvail(!!res.update);
          } else {
            setErrorText((res && res.error) || m('statusOffline', 'Could not check updates on GitHub.'));
          }
        } finally {
          setBusy(false);
        }
      };

      const handleApplyLang = async () => {
        if (busy) return;
        setBusy(true);
        setErrorText('');
        setStatusText(m('updating', 'Downloading and validating...'));
        try {
          const res = await api.applyLang(selectedLang);
          if (res && !res.ok) {
            setErrorText(res.error || 'Error');
            setStatusText('');
          }
        } catch (err) {
          setErrorText((err && err.message) || String(err));
          setStatusText('');
        } finally {
          setBusy(false);
        }
      };

      const handleRestore = async () => {
        if (busy) return;
        if (typeof window.confirm === 'function' && !window.confirm(m('confirmRestore', 'Restore original English UI and restart Antigravity?'))) return;
        setBusy(true);
        setErrorText('');
        try {
          const res = await api.restore();
          if (res && !res.ok) setErrorText(res.error || 'Error');
        } finally {
          setBusy(false);
        }
      };

      const langs = (state && Array.isArray(state.langs) && state.langs.length > 0)
        ? state.langs
        : [{ code: LANG.code || 'ru', name: LANG.nativeName || LANG.name || 'Russian' }];

      return D.createElement('div', {
        className: 'rounded-xl border border-border bg-card p-4 flex flex-col gap-3 shadow-xs',
        'data-testid': 'localization-settings-card'
      },
        D.createElement('div', { className: 'flex flex-wrap items-center justify-between gap-2' },
          D.createElement('div', { className: 'flex items-center gap-2 min-w-0' },
            D.createElement(Nq, { name: 'language', size: 18, className: 'text-primary shrink-0' }),
            D.createElement('div', { className: 'flex flex-col min-w-0' },
              D.createElement('span', { className: 'text-sm font-semibold text-foreground truncate' }, m('title', 'Antigravity Localizer')),
              D.createElement('span', { className: 'text-xs text-muted-foreground truncate' }, m('subtitle', 'Language & Update Manager'))
            )
          ),
          state ? D.createElement('span', { className: 'text-[11px] font-mono px-2 py-0.5 rounded-md bg-secondary text-secondary-foreground' },
            'v' + (state.version || '2.37.0') + ' (rev ' + (state.revision || 1) + ') · ' + (state.lang || 'ru')
          ) : null
        ),

        D.createElement('div', { className: 'flex flex-wrap items-center gap-2' },
          D.createElement('select', {
            value: selectedLang,
            disabled: busy,
            onChange: e => setSelectedLang(e.target.value),
            className: 'px-3 py-1.5 rounded-lg bg-muted/60 border border-border text-xs text-foreground outline-none focus:border-primary min-w-[190px]'
          }, langs.map(l => D.createElement('option', { key: l.code, value: l.code }, l.name + ' (' + l.code + ')'))),

          D.createElement('button', {
            type: 'button',
            disabled: busy,
            onClick: handleApplyLang,
            className: 'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-primary text-primary-foreground hover:bg-primary/90 transition-colors cursor-pointer disabled:opacity-50'
          },
            D.createElement(Nq, { name: 'check', size: 14 }),
            updateAvail ? m('btnUpdate', 'Update Now') : m('btnApplyLang', 'Apply Language & Restart')
          ),

          D.createElement('button', {
            type: 'button',
            disabled: busy,
            onClick: handleCheckUpdates,
            className: 'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-secondary text-secondary-foreground hover:bg-muted transition-colors cursor-pointer border border-border/40 disabled:opacity-50'
          },
            D.createElement(Nq, { name: 'restart_alt', size: 14 }),
            m('btnCheck', 'Check for Updates')
          ),

          state && state.canRestore ? D.createElement('button', {
            type: 'button',
            disabled: busy,
            onClick: handleRestore,
            className: 'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-destructive hover:bg-destructive/10 transition-colors cursor-pointer border border-border/40 disabled:opacity-50'
          }, m('btnRestore', 'Restore English')) : null
        ),

        D.createElement('label', { className: 'inline-flex items-center gap-2 text-xs text-muted-foreground cursor-pointer select-none w-fit' },
          D.createElement('input', {
            type: 'checkbox',
            checked: autoUpdate,
            onChange: handleAutoUpdateChange,
            className: 'rounded border-border cursor-pointer'
          }),
          D.createElement('span', null, m('autoUpdateLabel', 'Check for translation updates automatically on startup'))
        ),

        statusText ? D.createElement('div', { className: 'text-xs px-3 py-2 rounded-lg bg-primary/10 border border-primary/25 text-foreground' }, statusText) : null,
        errorText ? D.createElement('div', { className: 'text-xs px-3 py-2 rounded-lg bg-destructive/10 border border-destructive/25 text-destructive' }, errorText) : null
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
        className: 'fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150',
        onClick: (e) => { if (e.target === e.currentTarget) onClose(); }
      },
        D.createElement('div', {
          className: 'bg-card border border-border rounded-2xl shadow-2xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 flex flex-col gap-4 animate-in zoom-in-95 duration-150'
        },
          D.createElement('div', { className: 'flex items-center justify-between border-b border-border/60 pb-3' },
            D.createElement('h2', { className: 'text-base font-semibold text-foreground m-0' },
              initialData.id ? (UI.modalEditTitle || 'Edit prompt') : (UI.modalNewTitle || 'New prompt')
            ),
            D.createElement('button', {
              type: 'button',
              onClick: onClose,
              className: 'p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer'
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
                className: 'px-3 py-2 rounded-lg bg-muted/50 border border-border text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-primary transition-colors'
              })
            ),

            D.createElement('div', { className: 'flex flex-col gap-1' },
              D.createElement('label', { className: 'text-xs font-medium text-foreground' }, UI.labelTags || 'Tags (comma-separated)'),
              D.createElement('input', {
                type: 'text',
                value: tags,
                onChange: e => setTags(e.target.value),
                placeholder: UI.placeholderTags || 'Tags...',
                className: 'px-3 py-2 rounded-lg bg-muted/50 border border-border text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-primary transition-colors'
              })
            ),

            D.createElement('div', { className: 'flex flex-col gap-1' },
              D.createElement('label', { className: 'text-xs font-medium text-foreground' }, UI.labelDescription || 'Short description'),
              D.createElement('input', {
                type: 'text',
                value: description,
                onChange: e => setDescription(e.target.value),
                placeholder: UI.placeholderDescription || 'Description...',
                className: 'px-3 py-2 rounded-lg bg-muted/50 border border-border text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-primary transition-colors'
              })
            ),

            D.createElement('div', { className: 'flex flex-col gap-1' },
              D.createElement('label', { className: 'text-xs font-medium text-foreground' }, UI.labelContent || 'Prompt content *'),
              D.createElement('textarea', {
                rows: 8,
                value: content,
                onChange: e => setContent(e.target.value),
                placeholder: UI.placeholderContent || 'Prompt text...',
                className: 'px-3 py-2 rounded-lg bg-muted/50 border border-border text-xs font-mono text-foreground placeholder:text-muted-foreground outline-none focus:border-primary transition-colors resize-y leading-relaxed'
              })
            )
          ),

          D.createElement('div', { className: 'flex items-center justify-end gap-2 pt-2 border-t border-border/40' },
            D.createElement('button', {
              type: 'button',
              onClick: onClose,
              className: 'px-4 py-2 rounded-lg text-xs font-medium text-secondary-foreground hover:bg-muted transition-colors cursor-pointer'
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
              className: 'px-4 py-2 rounded-lg text-xs font-medium bg-primary text-primary-foreground hover:bg-primary/90 transition-colors cursor-pointer shadow-sm'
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
      if (!__PromptQuickButtonComp) {
        __PromptQuickButtonComp = function PromptQuickButton({ D, Nq, SI, TooltipComp }) {
          const [isOpen, setIsOpen] = D.useState(false);
      const [query, setQuery] = D.useState('');
      const [prompts, setPrompts] = D.useState(() => window.__ruPrompts.getPrompts());
      const tooltipId = D.useId();
      const buttonRef = D.useRef(null);
      const popoverRef = D.useRef(null);

      D.useEffect(() => {
        return window.__ruPrompts.subscribe(() => {
          setPrompts(window.__ruPrompts.getPrompts());
        });
      }, []);

      D.useEffect(() => {
        const opener = () => setIsOpen(true);
        quickPickerOpeners.push(opener);
        return () => {
          const idx = quickPickerOpeners.lastIndexOf(opener);
          if (idx !== -1) quickPickerOpeners.splice(idx, 1);
        };
      }, []);

      D.useEffect(() => {
        if (!isOpen) return;
        function onPointerDown(e) {
          if (popoverRef.current && !popoverRef.current.contains(e.target) && !buttonRef.current?.contains(e.target)) {
            setIsOpen(false);
          }
        }
        document.addEventListener('pointerdown', onPointerDown);
        return () => document.removeEventListener('pointerdown', onPointerDown);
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
          'data-tooltip-id': tooltipId,
          'aria-label': UI.myPrompts || 'My Prompts',
          onClick: () => setIsOpen(!isOpen),
          className: 'agy-overlay-item flex items-center justify-center h-7 w-7 rounded-lg transition-colors cursor-pointer outline-none shrink-0 ' +
            (isOpen ? 'bg-secondary text-foreground' : 'text-muted-foreground hover:text-foreground hover:bg-muted')
        }, D.createElement(Nq, { name: 'bookmark', size: 16 })),
        TooltipComp && !isOpen ? D.createElement(TooltipComp, { id: tooltipId, place: 'top' }, UI.myPrompts || 'My Prompts') : null,

        // Всплывающее меню
        isOpen && D.createElement('div', {
          ref: popoverRef,
          className: 'absolute bottom-full mb-2 left-0 z-50 w-80 max-h-96 rounded-xl border border-border bg-card shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-100'
        },
          // Шапка меню
          D.createElement('div', { className: 'p-2.5 border-b border-border/60 flex items-center justify-between gap-2 bg-muted/30' },
            D.createElement('div', { className: 'flex items-center gap-1.5' },
              D.createElement(Nq, { name: 'bookmark', size: 15, className: 'text-primary' }),
              D.createElement('span', { className: 'text-xs font-semibold text-foreground' }, UI.myPrompts || 'My Prompts')
            ),
            D.createElement('span', { className: 'text-[10px] text-muted-foreground bg-secondary px-1.5 py-0.5 rounded' }, prompts.length)
          ),

          // Поле быстрого поиска
          D.createElement('div', { className: 'p-2 border-b border-border/40' },
            D.createElement('div', { className: 'flex items-center gap-1.5 px-2 py-1 rounded-lg bg-muted/60 border border-border/50 text-xs' },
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
                onClick: () => setQuery(''),
                className: 'text-muted-foreground hover:text-foreground cursor-pointer'
              }, D.createElement(Nq, { name: 'close', size: 13 }))
            )
          ),

          // Список элементов
          D.createElement('div', { className: 'flex-1 overflow-y-auto max-h-56 p-1 flex flex-col gap-0.5 [scrollbar-gutter:stable]' },
            items.length === 0
              ? D.createElement('div', { className: 'p-4 text-center text-xs text-muted-foreground' }, UI.noPromptsFound || 'No prompts found')
              : items.map(p => {
                  return D.createElement('div', {
                    key: p.id,
                    onClick: () => handleSelectPrompt(p),
                    className: 'flex flex-col gap-0.5 p-2 rounded-lg hover:bg-muted cursor-pointer transition-colors text-left group'
                  },
                    D.createElement('div', { className: 'flex items-center justify-between gap-1.5' },
                      D.createElement('span', { className: 'text-xs font-medium text-foreground group-hover:text-primary transition-colors truncate' }, p.title),
                      p.tags && p.tags[0] && D.createElement('span', { className: 'text-[9px] px-1.5 py-0.2 rounded bg-secondary text-secondary-foreground shrink-0' }, p.tags[0])
                    ),
                    p.description && D.createElement('span', { className: 'text-[11px] text-muted-foreground line-clamp-1' }, p.description),
                    D.createElement('span', { className: 'text-[10px] text-muted-foreground/75 font-mono line-clamp-1 mt-0.5' }, p.content)
                  );
                })
          ),

          // Подвал меню
          D.createElement('div', { className: 'p-2 border-t border-border/60 bg-muted/20 flex items-center justify-between text-xs' },
            D.createElement('button', {
              type: 'button',
              onClick: handleGoToManager,
              className: 'text-xs text-primary hover:underline flex items-center gap-1 cursor-pointer font-medium'
            },
              D.createElement(Nq, { name: 'open_in_new', size: 13 }),
              UI.allPromptsTabLink || 'All prompts →'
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
      '[data-testid="session-message-hover-actions"]'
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

    let __convertTrajectoryToMarkdown = null;
    window.__ruRegisterMarkdownExporter = function registerMarkdownExporter(fn) {
      if (typeof fn === 'function') __convertTrajectoryToMarkdown = fn;
    };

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

    async function fetchFullConversationMarkdown(cascadeId, anchorEl, includeTime, fallbackTitle) {
      const cid = cascadeId || resolveCascadeId(anchorEl);
      const title = resolveTitle(anchorEl, fallbackTitle);
      if (__convertTrajectoryToMarkdown && cid) {
        try {
          const res = await __convertTrajectoryToMarkdown({ conversationId: cid });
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

    window.__ruExportConversation = async function exportConversation(mode, cascadeId, fallbackTitle, anchorEl, includeTime) {
      const res = await fetchFullConversationMarkdown(cascadeId, anchorEl, includeTime !== false, fallbackTitle);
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
      if (!__SidebarExportBtnComp) {
        __SidebarExportBtnComp = function SidebarExportButton({ D, Nq, BtnComp, cascadeId, title, TooltipComp }) {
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
      if (!__ExportBtnComp) {
        __ExportBtnComp = function ExportChatButton({ D, Nq, TooltipComp }) {
          const [isOpen, setIsOpen] = D.useState(false);
          const [copied, setCopied] = D.useState(false);
          const [busy, setBusy] = D.useState(false);
          const [emptyErr, setEmptyErr] = D.useState(false);
          const [includeTime, setIncludeTime] = D.useState(true);
          const [msgCount, setMsgCount] = D.useState(0);
          const tooltipId = D.useId();
          const btnRef = D.useRef(null);
          const popRef = D.useRef(null);

          D.useEffect(() => {
            if (!isOpen) return;
            setEmptyErr(false);
            setCopied(false);
            try { setMsgCount(collectMessages(btnRef.current).length); } catch { setMsgCount(0); }
            function onPointerDown(e) {
              if (popRef.current && !popRef.current.contains(e.target) && !btnRef.current?.contains(e.target)) {
                setIsOpen(false);
              }
            }
            document.addEventListener('pointerdown', onPointerDown);
            return () => document.removeEventListener('pointerdown', onPointerDown);
          }, [isOpen]);

          const runAction = D.useCallback(async (mode) => {
            if (busy) return;
            setBusy(true);
            setEmptyErr(false);
            try {
              const ok = await window.__ruExportConversation(mode, '', '', btnRef.current, includeTime);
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
          }, [busy, includeTime]);

          const labelTitle = UI.exportChatTitle || 'Export Markdown';
          return D.createElement('div', { className: 'relative shrink-0 flex items-center' },
            D.createElement('button', {
              ref: btnRef,
              type: 'button',
              'data-tooltip-id': tooltipId,
              'aria-label': labelTitle,
              onClick: () => setIsOpen(!isOpen),
              className: 'agy-overlay-item flex items-center justify-center h-7 w-7 rounded-lg transition-colors cursor-pointer outline-none shrink-0 ' +
                (isOpen ? 'bg-secondary text-foreground' : 'text-muted-foreground hover:text-foreground hover:bg-muted')
            }, D.createElement(Nq, { name: 'download', size: 16 })),
            TooltipComp && !isOpen ? D.createElement(TooltipComp, { id: tooltipId, place: 'top' }, labelTitle) : null,

            isOpen && D.createElement('div', {
              ref: popRef,
              className: 'agy-overlay-item absolute bottom-full mb-2 left-0 z-50 w-64 rounded-xl border border-border bg-card shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-100'
            },
              D.createElement('div', { className: 'p-2.5 border-b border-border/60 flex items-center justify-between gap-2 bg-muted/30' },
                D.createElement('div', { className: 'flex items-center gap-1.5 min-w-0' },
                  D.createElement(Nq, { name: 'article', size: 15, className: 'text-primary shrink-0' }),
                  D.createElement('span', { className: 'text-xs font-semibold text-foreground truncate' }, labelTitle)
                ),
                msgCount > 0 ? D.createElement('span', { className: 'text-[10px] text-muted-foreground bg-secondary px-1.5 py-0.5 rounded shrink-0' }, msgCount) : null
              ),
              D.createElement('div', { className: 'p-2 flex flex-col gap-1.5' },
                D.createElement('button', {
                  type: 'button',
                  disabled: busy,
                  onClick: () => runAction('copy'),
                  className: 'w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-primary text-primary-foreground hover:opacity-90 text-xs font-medium cursor-pointer transition-opacity disabled:opacity-50'
                },
                  D.createElement(Nq, { name: copied ? 'check' : 'article', size: 14 }),
                  D.createElement('span', { className: 'truncate' }, copied ? (UI.exportCopied || 'Copied!') : (UI.exportCopyMd || 'Copy as Markdown'))
                ),
                D.createElement('button', {
                  type: 'button',
                  disabled: busy,
                  onClick: () => runAction('download'),
                  className: 'w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-secondary text-secondary-foreground hover:bg-muted text-xs font-medium cursor-pointer transition-colors disabled:opacity-50'
                },
                  D.createElement(Nq, { name: 'download', size: 14 }),
                  D.createElement('span', { className: 'truncate' }, UI.exportDownloadMd || 'Download .md file')
                ),
                D.createElement('label', { className: 'flex items-center gap-2 px-1 pt-1 text-[11px] text-muted-foreground cursor-pointer select-none' },
                  D.createElement('input', {
                    type: 'checkbox',
                    checked: includeTime,
                    onChange: e => setIncludeTime(!!e.target.checked),
                    className: 'rounded border-border cursor-pointer'
                  }),
                  D.createElement('span', { className: 'truncate' }, UI.exportIncludeTime || 'Include timestamps')
                ),
                emptyErr && D.createElement('div', { className: 'text-[11px] text-destructive px-1 pt-0.5' }, UI.exportEmpty || 'No messages in chat yet')
              )
            )
          );
        };
      }
      return D.createElement(__ExportBtnComp, { D, Nq, TooltipComp });
    };
  })();

  window.__ruTranslateMenu = function translateMenu(items) {
    if (!Array.isArray(items)) return items;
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
