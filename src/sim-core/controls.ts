import type { Lang } from '../i18n/config';
import { t } from '../i18n/utils';
import { bindUnits, Formatter } from './format';
import { isVisible, resolveText, stepDecimals } from './params';
import { plainSubText, setSubLabel } from './rich-label';
import type { ChoiceOption, ChoiceParam, NumberParam, ParamDef, ParamGroup, ParamValue, ParamValues, TextParam } from './types';

/**
 * Erzeugt aus den Parameter-Definitionen einer Simulation automatisch die
 * Bedienelemente (Schieberegler, Schalter, Auswahlfelder).
 */
export interface ControlsOptions {
  container: HTMLElement;
  lang: Lang;
  defs: readonly ParamDef[];
  groups?: ParamGroup[];
  idPrefix: string;
  onInput: (key: string, value: ParamValue) => void;
  /** Aufgabenmodus zu Beginn (`ctx.hidden`): verbirgt Zusatzangaben der Auswahl-Optionen. */
  taskHidden?: boolean;
  /** Schlüssel der Regler, die die Lösung verraten (`spoiler`, `resultsParam`). */
  spoilerKeys?: ReadonlySet<string>;
}

/**
 * Beschriftung einer Auswahl-Option: „Rn-220 (T½ = 55,6 s)“, im Aufgabenmodus
 * ohne die Zusatzangabe `detail` („Rn-220“). Zahl und Einheit bleiben zusammen.
 */
/**
 * Knöpfe oder Menü? Viele oder lange Einträge (z. B. die Ansichten einer
 * Simulation) als Ausklappmenü, damit die Einstellungen nicht mit einem großen
 * Knopfblock beginnen; kurze Einträge (Einheiten, Funktionen) bleiben Knöpfe.
 */
export function choiceDisplay(def: ChoiceParam, lang: Lang = 'de'): 'buttons' | 'menu' {
  if (def.display) return def.display;
  const n = def.options.length;
  const avg = def.options.reduce((sum, o) => sum + o.label[lang].length, 0) / Math.max(1, n);
  return n >= 7 || (n >= 4 && avg >= 14) ? 'menu' : 'buttons';
}

/**
 * Die Ansicht bzw. der Versuch einer Simulation (Schlüssel `mode`) wird als Menü nicht
 * versteckt, sondern zum Blättern angezeigt: ‹ Name › mit „2 von 8 · alle anzeigen“.
 * Andere lange Listen (z. B. Stoffe) bleiben ein normales Ausklappmenü.
 */
export function isStepperChoice(def: ChoiceParam): boolean {
  return def.key === 'mode';
}

export function choiceOptionLabel(option: ChoiceOption, lang: Lang, taskHidden: boolean): string {
  const label = option.label[lang];
  const detail = option.detail?.[lang]?.trim();
  return detail && !taskHidden ? `${label} (${bindUnits(detail)})` : label;
}

/**
 * Hilfetexte setzen `_` als Index wie die Beschriftungen („v_K“ → v mit
 * tiefgestelltem K), lassen aber Wörter wie die Eingabe-Schreibweise „log_2“
 * im Funktionsplotter stehen (siehe `parseSubText`, Option `prose`).
 */
const HELP_TEXT = { prose: true } as const;

interface ControlView {
  def: ParamDef;
  root: HTMLElement;
  sync(value: ParamValue): void;
  setDisabled(disabled: boolean): void;
  /** Aufgabenmodus an/aus (nur Auswahlen mit Zusatzangaben). */
  setTaskHidden?(hidden: boolean): void;
  /** Kurzform des Werts für die Zusammenfassung einer eingeklappten Gruppe. */
  summary(value: ParamValue): string;
}

/** Gruppe mit Titel: lässt sich auf- und zuklappen und zeigt eingeklappt eine Kurzfassung der Werte. */
interface GroupView {
  root: HTMLElement;
  toggle: HTMLButtonElement;
  body: HTMLElement;
  summary: HTMLElement;
  views: ControlView[];
  open: boolean;
  /** Bei der letzten Aktualisierung sichtbar? (Wird eine Gruppe neu sichtbar, klappt sie auf.) */
  wasVisible: boolean | null;
}

export class Controls {
  private views: ControlView[] = [];
  /** Hilfetexte, die von den aktuellen Werten abhängen (`help` als Funktion). */
  private dynamicHelp: { def: ParamDef; element: HTMLElement; last: string }[] = [];
  private fmt: Formatter;
  private taskHidden: boolean;
  /** Regler mit `spoiler` gerade ausgeblendet (Aufgabenmodus)? */
  private spoilersHidden = false;
  private lastValues: ParamValues | null = null;
  private groupViews: GroupView[] = [];
  /** Gibt es Regler ohne Gruppe? Dann bleiben alle Gruppen mit Titel zu Beginn zu. */
  private hasPlainGroup = false;

  constructor(private readonly options: ControlsOptions) {
    this.fmt = new Formatter(options.lang);
    this.taskHidden = options.taskHidden ?? false;
    this.build();
  }

  /** Werte und Sichtbarkeit aktualisieren. */
  sync(values: ParamValues): void {
    this.lastValues = values;
    for (const view of this.views) {
      const value = values[view.def.key];
      if (value !== undefined) view.sync(value);
      view.root.hidden = !isVisible(view.def, values) || (this.spoilersHidden && this.isSpoiler(view.def));
    }
    for (const entry of this.dynamicHelp) {
      const text = resolveText(entry.def.help, values, this.options.lang) ?? '';
      if (entry.last !== text) {
        entry.last = text;
        setSubLabel(entry.element, text, HELP_TEXT);
      }
      entry.element.hidden = !text;
    }
    for (const fieldset of this.options.container.querySelectorAll<HTMLElement>('[data-group]')) {
      fieldset.hidden = !fieldset.querySelector('.ctl:not([hidden])');
    }
    this.syncGroups(values);
  }

  /**
   * Auf- und Zuklappen der Gruppen: Beim ersten Aufbau ist die erste sichtbare
   * Gruppe offen (sofern es keine Regler ohne Gruppe gibt), alle anderen zu.
   * Erscheint eine Gruppe später (z. B. durch `visibleIf`), klappt sie auf,
   * damit neue Regler nicht unbemerkt bleiben.
   */
  private syncGroups(values: ParamValues): void {
    const first = this.groupViews.every((g) => g.wasVisible === null);
    let opened = this.hasPlainGroup;
    for (const group of this.groupViews) {
      const visible = !group.root.hidden;
      if (first) {
        if (visible && !opened) {
          this.setGroupOpen(group, true);
          opened = true;
        }
      } else if (visible && group.wasVisible === false) this.setGroupOpen(group, true);
      group.wasVisible = visible;
      if (!group.open && visible) group.summary.textContent = this.groupSummary(group, values);
    }
  }

  private setGroupOpen(group: GroupView, open: boolean): void {
    group.open = open;
    group.toggle.setAttribute('aria-expanded', String(open));
    group.body.hidden = !open;
    group.root.classList.toggle('is-open', open);
    if (!open && this.lastValues) group.summary.textContent = this.groupSummary(group, this.lastValues);
  }

  /** „2 von 3 an“ bei reinen Schaltern, sonst bis zu drei Werte („2,0 m · 0,05 · Looping“). */
  private groupSummary(group: GroupView, values: ParamValues): string {
    const shown = group.views.filter((v) => !v.root.hidden && values[v.def.key] !== undefined);
    if (!shown.length) return '';
    if (shown.every((v) => v.def.type === 'boolean')) {
      const on = shown.filter((v) => values[v.def.key] === true).length;
      return t(this.options.lang, 'sim.groupOn', { n: on, total: shown.length });
    }
    const parts = shown
      .filter((v) => v.def.type !== 'boolean')
      .map((v) => v.summary(values[v.def.key]!))
      .filter(Boolean);
    return parts.slice(0, 3).join(' · ') + (parts.length > 3 ? ' …' : '');
  }

  setDisabled(disabled: boolean): void {
    for (const view of this.views) view.setDisabled(disabled);
  }

  /** Aufgabenmodus (`ctx.hidden`) an/aus: Zusatzangaben der Auswahl-Optionen verbergen bzw. zeigen. */
  setTaskHidden(hidden: boolean): void {
    if (hidden === this.taskHidden) return;
    this.taskHidden = hidden;
    for (const view of this.views) view.setTaskHidden?.(hidden);
  }

  /** Regler, die die Lösung verraten, aus- bzw. wieder einblenden (Aufgabenmodus). */
  setSpoilersHidden(hidden: boolean): void {
    if (hidden === this.spoilersHidden) return;
    this.spoilersHidden = hidden;
    if (this.lastValues) this.sync(this.lastValues);
  }

  private isSpoiler(def: ParamDef): boolean {
    return !!def.spoiler || !!this.options.spoilerKeys?.has(def.key);
  }

  private build(): void {
    const { container, defs, groups = [], lang } = this.options;
    container.textContent = '';
    const order: (ParamGroup | null)[] = [null, ...groups];
    for (const group of order) {
      // Textwerte mit `control: false` stehen nur im Link, ohne Eingabefeld
      const members = defs.filter((d) => (d.group ?? null) === (group?.id ?? null) && !(d.type === 'text' && d.control === false));
      if (!members.length) continue;
      const fieldset = document.createElement('div');
      fieldset.className = 'ctl-group';
      fieldset.dataset.group = group?.id ?? '';
      const views = members.map((def) => this.createView(def));
      this.views.push(...views);
      if (!group) {
        this.hasPlainGroup = true;
        fieldset.append(...views.map((v) => v.root));
        container.append(fieldset);
        continue;
      }
      // Kopfzeile als Knopf (Muster „Disclosure“): Titel links, eingeklappt rechts die Kurzfassung
      const titleId = `${this.options.idPrefix}-group-${group.id}`;
      const bodyId = `${titleId}-body`;
      const toggle = document.createElement('button');
      toggle.type = 'button';
      toggle.className = 'ctl-group__toggle';
      toggle.setAttribute('aria-controls', bodyId);
      const title = document.createElement('span');
      title.className = 'ctl-group__title';
      title.id = titleId;
      setSubLabel(title, group.label[lang]);
      const summary = document.createElement('span');
      summary.className = 'ctl-group__summary';
      const chevron = document.createElement('span');
      chevron.className = 'ctl-group__chevron';
      chevron.setAttribute('aria-hidden', 'true');
      toggle.append(title, summary, chevron);
      const body = document.createElement('div');
      body.className = 'ctl-group__body';
      body.id = bodyId;
      body.append(...views.map((v) => v.root));
      fieldset.setAttribute('role', 'group');
      fieldset.setAttribute('aria-labelledby', titleId);
      fieldset.append(toggle, body);
      container.append(fieldset);
      const view: GroupView = { root: fieldset, toggle, body, summary, views, open: true, wasVisible: null };
      this.setGroupOpen(view, false);
      toggle.addEventListener('click', () => this.setGroupOpen(view, !view.open));
      this.groupViews.push(view);
    }
  }

  private createView(def: ParamDef): ControlView {
    switch (def.type) {
      case 'number':
        return this.numberView(def);
      case 'boolean':
        return this.booleanView(def);
      case 'choice':
        return this.choiceView(def);
      case 'text':
        return this.textView(def);
    }
  }

  /**
   * Hilfetext eines Reglers. Feste Hinweise liegen hinter einem ⓘ-Knopf
   * (`toggle`, gehört in die Kopfzeile des Reglers); Hinweise, die von den
   * Werten abhängen, bleiben immer sichtbar, weil sie aktuelle Rückmeldungen sind.
   */
  private helpText(def: ParamDef): { text: HTMLElement; toggle: HTMLButtonElement | null } | null {
    if (!def.help) return null;
    const p = document.createElement('p');
    p.className = 'ctl__help';
    if (typeof def.help === 'function') {
      // Text hängt von den Werten ab: wird in `sync` gesetzt (bis dahin ausgeblendet)
      p.hidden = true;
      this.dynamicHelp.push({ def, element: p, last: '' });
      return { text: p, toggle: null };
    }
    const { lang, idPrefix } = this.options;
    setSubLabel(p, def.help[lang], HELP_TEXT);
    p.id = `${idPrefix}-${def.key}-help`;
    p.hidden = true;
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'ctl__info';
    toggle.textContent = 'i';
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-controls', p.id);
    const name = plainSubText(def.label[lang]);
    toggle.setAttribute('aria-label', t(lang, 'sim.helpShow', { label: name }));
    toggle.title = t(lang, 'sim.helpShow', { label: name });
    toggle.addEventListener('click', () => {
      p.hidden = !p.hidden;
      toggle.setAttribute('aria-expanded', String(!p.hidden));
    });
    return { text: p, toggle };
  }

  private displayNumber(def: NumberParam, value: number): string {
    if (def.display) return def.display(value, this.options.lang);
    const text = this.fmt.num(value, Math.max(stepDecimals(def.step), 0));
    return def.unit ? `${text} ${def.unit}` : text;
  }

  private numberView(def: NumberParam): ControlView {
    const { lang, idPrefix, onInput } = this.options;
    const id = `${idPrefix}-${def.key}`;
    const root = document.createElement('div');
    root.className = 'ctl ctl--number';

    const head = document.createElement('div');
    head.className = 'ctl__head';
    const label = document.createElement('label');
    label.htmlFor = id;
    label.className = 'ctl__label';
    setSubLabel(label, def.label[lang]);
    head.append(label);

    const range = document.createElement('input');
    range.type = 'range';
    range.id = id;
    range.className = 'ctl__range';
    range.min = String(def.min);
    range.max = String(def.max);
    range.step = String(def.step);

    let text: HTMLInputElement | null = null;
    let output: HTMLOutputElement | null = null;
    if (def.display) {
      output = document.createElement('output');
      output.className = 'ctl__value';
      output.htmlFor.add(id);
      head.append(output);
    } else {
      text = document.createElement('input');
      text.type = 'text';
      text.inputMode = 'decimal';
      text.className = 'ctl__number';
      // Platz für die längste Zahl im Wertebereich (Vorzeichen, Ziffern, Komma und Nachkommastellen)
      const places = stepDecimals(def.step);
      const digits = (v: number) => String(Math.trunc(Math.abs(v))).length + (v < 0 ? 1 : 0);
      text.style.setProperty('--ctl-chars', String(Math.max(digits(def.min), digits(def.max)) + (places ? places + 1 : 0)));
      text.setAttribute('aria-label', plainSubText(def.label[lang]));
      text.autocomplete = 'off';
      text.spellcheck = false;
      const wrap = document.createElement('span');
      wrap.className = 'ctl__number-wrap';
      wrap.append(text);
      if (def.unit) {
        const unit = document.createElement('span');
        unit.className = 'ctl__unit';
        unit.textContent = def.unit;
        wrap.append(unit);
      }
      head.append(wrap);
    }

    // Feinstellung: − und + links und rechts vom Regler verstellen um genau einen Schritt
    // (gedrückt halten wiederholt). Auf dem Tablet trifft man so Werte, die mit dem Finger
    // auf dem kurzen Regler kaum zu treffen sind.
    const row = document.createElement('div');
    row.className = 'ctl__slider';
    const plain = plainSubText(def.label[lang]);
    const nudgeButton = (dir: -1 | 1) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'ctl__nudge';
      button.textContent = dir < 0 ? '−' : '+';
      button.tabIndex = -1; // Tastatur: Pfeiltasten am Regler und im Zahlenfeld
      button.setAttribute('aria-label', t(lang, dir < 0 ? 'ctl.decrease' : 'ctl.increase', { label: plain }));
      let timer = 0;
      const stop = () => {
        window.clearTimeout(timer);
        timer = 0;
      };
      const step = () => commit(current + dir * def.step);
      const repeat = (delay: number) => {
        timer = window.setTimeout(() => {
          step();
          repeat(Math.max(40, delay * 0.85));
        }, delay);
      };
      button.addEventListener('pointerdown', (event) => {
        if (button.disabled || event.button !== 0) return;
        event.preventDefault();
        step();
        stop();
        repeat(420);
      });
      for (const type of ['pointerup', 'pointerleave', 'pointercancel', 'blur'] as const) button.addEventListener(type, stop);
      // Klick ohne Zeiger (z. B. Bildschirmleser)
      button.addEventListener('click', (event) => {
        if (event.detail === 0) step();
      });
      return button;
    };
    const minus = nudgeButton(-1);
    const plus = nudgeButton(1);
    row.append(minus, range, plus);

    root.append(head, row);
    const help = this.helpText(def);
    if (help) {
      if (help.toggle) label.after(help.toggle);
      root.append(help.text);
    }

    let current = def.default;
    const decimals = stepDecimals(def.step);
    const commit = (value: number) => {
      if (Number.isFinite(value)) onInput(def.key, value);
    };

    range.addEventListener('input', () => commit(Number(range.value)));
    if (text) {
      const input = text;
      // Leerzeichen (auch schmale, z. B. aus kopierten „125 000“) zählen nicht
      const parse = () => Number(input.value.replace(/[\s\u00A0\u202F]/g, '').replace(/−/g, '-').replace(',', '.'));
      // Getippten Text (z. B. „25 000“ oder „2,50“) auf die Anzeigeform des
      // übernommenen Werts zurücksetzen. Erst nach der Übernahme (Microtask),
      // damit `current` den gerundeten und begrenzten Wert enthält.
      const reformat = () =>
        queueMicrotask(() => {
          const shown = this.fmt.plain(current, decimals);
          if (input.value !== shown) input.value = shown;
        });
      input.addEventListener('change', () => {
        const value = parse();
        if (Number.isFinite(value)) commit(value);
        else input.value = this.fmt.plain(current, decimals);
      });
      input.addEventListener('blur', reformat);
      input.addEventListener('keydown', (event) => {
        if (event.key === 'Enter') {
          input.dispatchEvent(new Event('change'));
          reformat();
        } else if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
          event.preventDefault();
          const factor = event.shiftKey ? 10 : 1;
          commit(current + (event.key === 'ArrowUp' ? 1 : -1) * def.step * factor);
        }
      });
    }

    return {
      def,
      root,
      sync: (value) => {
        const n = Number(value);
        current = n;
        minus.disabled = range.disabled || n <= def.min;
        plus.disabled = range.disabled || n >= def.max;
        if (Number(range.value) !== n) range.value = String(n);
        const percent = ((n - def.min) / (def.max - def.min)) * 100;
        range.style.setProperty('--fill', `${percent}%`);
        // Eingabefeld ohne Tausendertrennung, damit sich der Wert bearbeiten lässt
        if (text && document.activeElement !== text) text.value = this.fmt.plain(n, decimals);
        if (output) output.value = this.displayNumber(def, n);
        range.setAttribute('aria-valuetext', this.displayNumber(def, n));
      },
      summary: (value) => this.displayNumber(def, Number(value)),
      setDisabled: (disabled) => {
        range.disabled = disabled;
        minus.disabled = disabled || current <= def.min;
        plus.disabled = disabled || current >= def.max;
        if (text) text.disabled = disabled;
      },
    };
  }

  private booleanView(def: ParamDef & { type: 'boolean' }): ControlView {
    const { lang, idPrefix, onInput } = this.options;
    const root = document.createElement('div');
    root.className = 'ctl ctl--boolean';
    const label = document.createElement('label');
    label.className = 'switch';
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.id = `${idPrefix}-${def.key}`;
    input.className = 'switch__input';
    input.setAttribute('role', 'switch');
    const track = document.createElement('span');
    track.className = 'switch__track';
    track.setAttribute('aria-hidden', 'true');
    const text = document.createElement('span');
    text.className = 'switch__label';
    setSubLabel(text, def.label[lang]);
    label.append(input, track, text);
    root.append(label);
    const help = this.helpText(def);
    if (help) {
      if (help.toggle) {
        const head = document.createElement('div');
        head.className = 'ctl__head ctl__head--switch';
        head.append(label, help.toggle);
        root.append(head);
      }
      root.append(help.text);
    }
    input.addEventListener('change', () => onInput(def.key, input.checked));
    return {
      def,
      root,
      sync: (value) => {
        input.checked = value === true;
      },
      summary: () => '',
      setDisabled: (disabled) => {
        input.disabled = disabled;
      },
    };
  }

  /** Eingabefeld für freien Text; jede Eingabe wird sofort übernommen. */
  private textView(def: TextParam): ControlView {
    const { lang, idPrefix, onInput } = this.options;
    const id = `${idPrefix}-${def.key}`;
    const root = document.createElement('div');
    root.className = 'ctl ctl--text';
    const head = document.createElement('div');
    head.className = 'ctl__head';
    const label = document.createElement('label');
    label.htmlFor = id;
    label.className = 'ctl__label';
    setSubLabel(label, def.label[lang]);
    head.append(label);
    const input = document.createElement('input');
    input.type = 'text';
    input.id = id;
    input.className = 'ctl__text';
    input.autocomplete = 'off';
    input.spellcheck = false;
    input.setAttribute('autocapitalize', 'off');
    input.maxLength = def.maxLength ?? 80;
    if (def.placeholder) input.placeholder = def.placeholder[lang];
    root.append(head, input);
    const help = this.helpText(def);
    if (help) {
      if (help.toggle) label.after(help.toggle);
      root.append(help.text);
    }
    // Anzeige und gespeicherter Wert können verschieden sein (Dezimalkomma auf Deutsch, Punkt im Link)
    const shown = (value: ParamValue) => (def.inputFormat ? def.inputFormat.show(String(value), lang) : String(value));
    input.addEventListener('input', () => onInput(def.key, def.inputFormat ? def.inputFormat.store(input.value, lang) : input.value));
    input.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') input.blur();
    });
    return {
      def,
      root,
      sync: (value) => {
        const text = shown(value);
        if (document.activeElement !== input && input.value !== text) input.value = text;
      },
      summary: (value) => {
        const text = shown(value);
        return text.length > 14 ? `${text.slice(0, 13)}…` : text;
      },
      setDisabled: (disabled) => {
        input.disabled = disabled;
      },
    };
  }

  /** Auswahl als Ausklappmenü (viele oder lange Einträge). */
  private menuView(def: ChoiceParam): ControlView {
    const { lang, idPrefix, onInput } = this.options;
    const root = document.createElement('div');
    root.className = 'ctl ctl--choice ctl--menu';
    const head = document.createElement('div');
    head.className = 'ctl__head';
    const label = document.createElement('label');
    label.className = 'ctl__label';
    const id = `${idPrefix}-${def.key}`;
    label.htmlFor = id;
    setSubLabel(label, def.label[lang]);
    head.append(label);
    const select = document.createElement('select');
    select.className = 'ctl__select';
    select.id = id;
    const items: { option: ChoiceOption; el: HTMLOptionElement }[] = [];
    for (const option of def.options) {
      const el = document.createElement('option');
      el.value = option.value;
      el.textContent = plainSubText(choiceOptionLabel(option, lang, this.taskHidden));
      select.append(el);
      items.push({ option, el });
    }
    select.addEventListener('change', () => onInput(def.key, select.value));

    // Blättern (nur Ansicht/Versuch): Pfeile links und rechts, in der Mitte der Name und
    // „2 von 8 · alle anzeigen“. Darüber liegt unsichtbar das Menü selbst: Ein Tipp auf
    // die Mitte öffnet die ganze Liste (auf dem Handy die gewohnte Auswahl des Systems).
    let stepper: { prev: HTMLButtonElement; next: HTMLButtonElement; name: HTMLElement; count: HTMLElement } | null = null;
    if (isStepperChoice(def)) {
      root.classList.add('ctl--stepper');
      const row = document.createElement('div');
      row.className = 'ctl__stepper';
      const arrow = (dir: -1 | 1) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'ctl__step';
        button.textContent = dir < 0 ? '‹' : '›';
        button.setAttribute('aria-label', t(lang, dir < 0 ? 'ctl.prevOption' : 'ctl.nextOption', { label: plainSubText(def.label[lang]) }));
        button.addEventListener('click', () => {
          const n = def.options.length;
          const i = def.options.findIndex((o) => o.value === select.value);
          onInput(def.key, def.options[(((i < 0 ? 0 : i) + dir) % n + n) % n]!.value);
        });
        return button;
      };
      const center = document.createElement('div');
      center.className = 'ctl__step-center';
      const name = document.createElement('span');
      name.className = 'ctl__step-name';
      name.setAttribute('aria-hidden', 'true');
      const count = document.createElement('span');
      count.className = 'ctl__step-count';
      count.setAttribute('aria-hidden', 'true');
      select.classList.add('ctl__step-select');
      center.append(name, count, select);
      stepper = { prev: arrow(-1), next: arrow(1), name, count };
      row.append(stepper.prev, center, stepper.next);
      root.append(head, row);
    } else root.append(head, select);
    const showStep = () => {
      if (!stepper) return;
      const i = Math.max(0, def.options.findIndex((o) => o.value === select.value));
      stepper.name.textContent = select.options[i]?.textContent ?? '';
      stepper.count.textContent = t(lang, 'ctl.stepCount', { i: i + 1, n: def.options.length });
    };

    const help = this.helpText(def);
    if (help) {
      if (help.toggle) head.append(help.toggle);
      root.append(help.text);
    }
    return {
      def,
      root,
      sync: (value) => {
        select.value = String(value);
        showStep();
      },
      summary: (value) => plainSubText(def.options.find((o) => o.value === value)?.label[lang] ?? ''),
      setDisabled: (disabled) => {
        select.disabled = disabled;
        if (stepper) stepper.prev.disabled = stepper.next.disabled = disabled;
      },
      setTaskHidden: (hidden) => {
        for (const { option, el } of items) el.textContent = plainSubText(choiceOptionLabel(option, lang, hidden));
        showStep();
      },
    };
  }

  private choiceView(def: ChoiceParam): ControlView {
    if (choiceDisplay(def, this.options.lang) === 'menu') return this.menuView(def);
    const { lang, idPrefix, onInput } = this.options;
    const root = document.createElement('fieldset');
    root.className = 'ctl ctl--choice';
    const legend = document.createElement('legend');
    legend.className = 'ctl__label';
    setSubLabel(legend, def.label[lang]);
    const group = document.createElement('div');
    group.className = 'segmented';
    const inputs: HTMLInputElement[] = [];
    const detailed: { option: ChoiceOption; span: HTMLElement }[] = [];
    for (const option of def.options) {
      const label = document.createElement('label');
      label.className = 'segmented__option';
      const input = document.createElement('input');
      input.type = 'radio';
      input.name = `${idPrefix}-${def.key}`;
      input.value = option.value;
      input.className = 'segmented__input';
      input.addEventListener('change', () => {
        if (input.checked) onInput(def.key, option.value);
      });
      const span = document.createElement('span');
      setSubLabel(span, choiceOptionLabel(option, lang, this.taskHidden));
      if (option.detail) detailed.push({ option, span });
      label.append(input, span);
      group.append(label);
      inputs.push(input);
    }
    root.append(legend, group);
    const help = this.helpText(def);
    if (help) {
      if (help.toggle) legend.append(help.toggle);
      root.append(help.text);
    }
    return {
      def,
      root,
      sync: (value) => {
        for (const input of inputs) input.checked = input.value === value;
      },
      summary: (value) => plainSubText(def.options.find((o) => o.value === value)?.label[lang] ?? ''),
      setDisabled: (disabled) => {
        for (const input of inputs) input.disabled = disabled;
      },
      setTaskHidden: (hidden) => {
        for (const { option, span } of detailed) setSubLabel(span, choiceOptionLabel(option, lang, hidden));
      },
    };
  }
}
