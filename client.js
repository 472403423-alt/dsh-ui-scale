window.__ModuleLoader__.load({
  id: '@local/ui-scale',
  factory(require) {
    const React = require('react');
    const h = React.createElement;

    const NS = 'ui-scale';
    const CONTENT_KEY = 'dsh.ui-scale.content.v1';
    const SIDEBAR_KEY = 'dsh.ui-scale.sidebar.v1';
    const CONTENT_MIN = 10;
    const CONTENT_MAX = 32;
    const SIDEBAR_MIN = 10;
    const SIDEBAR_MAX = 24;
    const SIDEBAR_BASE = 14;

    function clamp(value, min, max) {
      if (!Number.isFinite(value)) return null;
      return Math.min(max, Math.max(min, value));
    }

    function readStored(key, min, max, fallback) {
      try {
        const value = Number.parseFloat(localStorage.getItem(key));
        const clamped = clamp(value, min, max);
        if (clamped !== null) return clamped;
      } catch (error) {
        // Storage unavailable; fall through to the fallback.
      }
      return fallback;
    }

    function currentContentPx() {
      let fallback = CONTENT_MIN;
      try {
        const value = getComputedStyle(document.body).getPropertyValue('--dsh-content-font-size');
        const match = value && value.match(/([\d.]+)px/);
        if (match) fallback = clamp(Number.parseFloat(match[1]), CONTENT_MIN, CONTENT_MAX) ?? CONTENT_MIN;
      } catch (error) {
        // Keep the fallback when computed styles are unavailable.
      }
      return fallback;
    }

    /** Topmost element defining the sidebar's own custom property is the sidebar root. */
    function findSidebarRoot() {
      const has = (el) => {
        try {
          return getComputedStyle(el).getPropertyValue('--dsh-sidebar-inline-padding').trim() !== '';
        } catch (error) {
          return false;
        }
      };
      for (const el of document.querySelectorAll('*')) {
        if (!has(el)) continue;
        if (el.parentElement && has(el.parentElement)) continue;
        return el;
      }
      return null;
    }

    const touched = new Set();

    function clearSidebar() {
      for (const el of touched) {
        el.style.removeProperty('font-size');
        el.style.removeProperty('line-height');
      }
      touched.clear();
    }

    /** Scale every sidebar subtree node's used font sizes inline; returns node count. */
    function applySidebar(factor) {
      clearSidebar();
      if (Math.abs(factor - 1) < 0.001) return 0;
      const root = findSidebarRoot();
      if (!root) return 0;
      const els = [root, ...root.querySelectorAll('*')];
      // Read every used size BEFORE writing any: descendants inherit the root's
      // font-size, so writing first would compound the factor on re-application.
      const reads = [];
      for (const el of els) {
        let cs;
        try {
          cs = getComputedStyle(el);
        } catch (error) {
          continue;
        }
        reads.push({
          el,
          size: Number.parseFloat(cs.fontSize),
          line: cs.lineHeight && cs.lineHeight.endsWith('px') ? Number.parseFloat(cs.lineHeight) : Number.NaN,
        });
      }
      let count = 0;
      for (const r of reads) {
        if (Number.isFinite(r.size) && r.size > 4 && r.size < 200) {
          r.el.style.setProperty('font-size', `${(r.size * factor).toFixed(1)}px`, 'important');
          count += 1;
        }
        if (Number.isFinite(r.line) && r.line > 4) {
          r.el.style.setProperty('line-height', `${(r.line * factor).toFixed(1)}px`, 'important');
        }
      }
      for (const el of els) touched.add(el);
      return count;
    }

    const zh = {
      content: '会话字号',
      contentDescription: '放大会话内容文字，突破内置 22px 上限（10–32px）。作者：4T影音工作室。',
      sidebar: '侧栏字号',
      sidebarDescription: '放大侧栏会话列表等文字（10–24px），默认 14px。作者：4T影音工作室。',
      decrease: '减小字号',
      increase: '增大字号',
    };
    const en = {
      content: 'Conversation font size',
      contentDescription: 'Scale conversation text past the built-in 22px cap (10–32px). Author: 4T影音工作室.',
      sidebar: 'Sidebar font size',
      sidebarDescription: 'Scale sidebar list text (10–24px); default is 14px. Author: 4T影音工作室.',
      decrease: 'Decrease font size',
      increase: 'Increase font size',
    };

    function Stepper({ value, min, max, unit, labelDecrease, labelIncrease, onChange }) {
      const step = (delta) => onChange(Math.min(max, Math.max(min, value + delta)));
      const button = (label, glyph, disabled, onClick) => h('button', {
        type: 'button',
        'aria-label': label,
        disabled,
        onClick,
        style: {
          width: 22,
          height: 22,
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          border: '1px solid var(--dsw-alias-border-l3)',
          borderRadius: 6,
          background: 'var(--dsw-alias-button-elevated-fill, transparent)',
          color: 'var(--dsw-alias-label-primary)',
          cursor: 'pointer',
          fontSize: 13,
          lineHeight: '20px',
          padding: 0,
          opacity: disabled ? 0.4 : 1,
        },
      }, glyph);
      return h('div', { style: { display: 'flex', alignItems: 'center', gap: 8, flex: 'none' } },
        button(labelDecrease, '−', value <= min, () => step(-1)),
        h('span', {
          style: {
            color: 'var(--dsw-alias-label-primary)',
            fontSize: 13,
            minWidth: 44,
            textAlign: 'center',
            fontVariantNumeric: 'tabular-nums',
          },
        }, value + unit),
        button(labelIncrease, '+', value >= max, () => step(1)),
      );
    }

    function Row({ t, title, description, value, min, max, unit, onChange }) {
      return h('div', {
        style: {
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
        },
      }, h('div', { style: { minWidth: 0 } },
        h('div', { style: { color: 'var(--dsw-alias-label-primary)' } }, t(title)),
        h('div', { style: { color: 'var(--dsw-alias-label-secondary)', fontSize: 12, marginTop: 2 } }, t(description)),
      ), h(Stepper, {
        value,
        min,
        max,
        unit,
        labelDecrease: t('decrease'),
        labelIncrease: t('increase'),
        onChange,
      }));
    }

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'ui-scale: row dictionaries');

        const state = {
          content: readStored(CONTENT_KEY, CONTENT_MIN, CONTENT_MAX, currentContentPx()),
          sidebar: readStored(SIDEBAR_KEY, SIDEBAR_MIN, SIDEBAR_MAX, SIDEBAR_BASE),
          meta: { contentComputed: '', sidebarElements: 0 },
        };
        const listeners = new Set();
        const emit = () => {
          for (const listener of [...listeners]) listener();
        };
        let refresh = () => {};

        ctx.effect(() => {
          const tag = document.createElement('style');
          tag.dataset.plugin = '@local/ui-scale';
          tag.dataset.pluginCss = '@local/ui-scale/ui-scale.css';
          document.head.appendChild(tag);
          refresh = () => {
            tag.textContent = `body{--dsh-content-font-size:${state.content}px!important;}`;
            const sidebarElements = applySidebar(state.sidebar / SIDEBAR_BASE);
            let computed = '';
            try {
              computed = getComputedStyle(document.body).getPropertyValue('--dsh-content-font-size').trim();
            } catch (error) {
              computed = '?';
            }
            state.meta = { contentComputed: computed, sidebarElements };
          };
          refresh();
          // React re-renders replace sidebar nodes; re-apply after DOM changes.
          // childList only, so our own inline style writes never trigger a loop.
          let timer = 0;
          const observer = new MutationObserver(() => {
            clearTimeout(timer);
            timer = setTimeout(() => refresh(), 150);
          });
          observer.observe(document.body, { childList: true, subtree: true });
          return () => {
            clearTimeout(timer);
            observer.disconnect();
            clearSidebar();
            tag.remove();
          };
        }, 'ui-scale: override stylesheet');

        const persist = (key, value) => {
          try { localStorage.setItem(key, String(value)); } catch (error) { /* live value still applied */ }
        };
        const actions = {
          setContent(value) {
            const next = clamp(value, CONTENT_MIN, CONTENT_MAX);
            if (next === null || next === state.content) return;
            state.content = next;
            persist(CONTENT_KEY, next);
            refresh();
            emit();
          },
          setSidebar(value) {
            const next = clamp(value, SIDEBAR_MIN, SIDEBAR_MAX);
            if (next === null || next === state.sidebar) return;
            state.sidebar = next;
            persist(SIDEBAR_KEY, next);
            refresh();
            emit();
          },
        };

        function useSnapshot() {
          const take = () => ({ content: state.content, sidebar: state.sidebar, meta: state.meta });
          const [snapshot, setSnapshot] = React.useState(take);
          React.useEffect(() => {
            const listener = () => setSnapshot(take());
            listeners.add(listener);
            return () => listeners.delete(listener);
          }, []);
          return snapshot;
        }

        const t = ctx.locale.bind(NS);

        function ContentRow() {
          const snapshot = useSnapshot();
          return h(Row, {
            t,
            title: 'content',
            description: `${t('contentDescription')}（computed ${snapshot.meta.contentComputed || '?'}）`,
            value: snapshot.content,
            min: CONTENT_MIN,
            max: CONTENT_MAX,
            unit: 'px',
            onChange: actions.setContent,
          });
        }

        function SidebarRow() {
          const snapshot = useSnapshot();
          return h(Row, {
            t,
            title: 'sidebar',
            description: `${t('sidebarDescription')}（命中 ${snapshot.meta.sidebarElements ?? 0} 个节点）`,
            value: snapshot.sidebar,
            min: SIDEBAR_MIN,
            max: SIDEBAR_MAX,
            unit: 'px',
            onChange: actions.setSidebar,
          });
        }

        ctx.slots.inject('settings.general.item', () => ctx.slots.register({
          name: 'settings.general.item',
          id: 'ui-scale-content',
          order: 12,
          locale: NS,
        }, ContentRow));

        ctx.slots.inject('settings.general.item', () => ctx.slots.register({
          name: 'settings.general.item',
          id: 'ui-scale-sidebar',
          order: 13,
          locale: NS,
        }, SidebarRow));
      },
    };
  },
});