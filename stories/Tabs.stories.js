let tabsInstanceCounter = 0;

const TAB_ITEMS = [
  {
    key: 'general',
    label: 'General',
    content: 'Configuración general del sistema de diseño, tokens globales y prefijos CSS.',
  },
  {
    key: 'details',
    label: 'Detalles',
    content: 'Información técnica de compilación, contrastes WCAG AA y compatibilidad multi-marca.',
  },
  {
    key: 'settings',
    label: 'Configuración',
    content: 'Preferencias visuales, densidad de espaciado y comportamiento de interacción.',
  },
];

function createTabs({
  activeTab = 'general',
  variant = 'underline',
  fullWidth = false,
  disableSettings = false,
}) {
  tabsInstanceCounter += 1;
  const uid = `ds-tabs-${tabsInstanceCounter}`;

  const tabs = document.createElement('div');
  const classes = ['ds-tabs'];
  if (variant === 'pills') classes.push('ds-tabs--pills');
  if (fullWidth) classes.push('ds-tabs--full-width');
  tabs.className = classes.join(' ');

  const tabList = document.createElement('div');
  tabList.className = 'ds-tabs__list';
  tabList.setAttribute('role', 'tablist');
  tabList.setAttribute('aria-label', 'Configuración del proyecto');

  const panels = document.createElement('div');
  panels.className = 'ds-tabs__panels';

  const tabElements = [];
  const panelElements = [];

  const resolvedActive =
    disableSettings && activeTab === 'settings' ? 'general' : activeTab;

  TAB_ITEMS.forEach((item) => {
    const isDisabled = disableSettings && item.key === 'settings';
    const isSelected = item.key === resolvedActive;

    const tab = document.createElement('button');
    tab.type = 'button';
    tab.id = `${uid}-tab-${item.key}`;
    tab.className = 'ds-tabs__tab';
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', `${uid}-panel-${item.key}`);
    tab.setAttribute('aria-selected', isSelected ? 'true' : 'false');
    tab.tabIndex = isSelected ? 0 : -1;
    tab.textContent = item.label;
    if (isDisabled) {
      tab.disabled = true;
    }

    const panel = document.createElement('section');
    panel.id = `${uid}-panel-${item.key}`;
    panel.className = 'ds-tabs__panel';
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', tab.id);
    panel.tabIndex = 0;
    panel.textContent = item.content;
    if (!isSelected) {
      panel.hidden = true;
    }

    tabElements.push(tab);
    panelElements.push(panel);
    tabList.appendChild(tab);
    panels.appendChild(panel);
  });

  const activate = (index, moveFocus = false) => {
    if (tabElements[index]?.disabled) return;
    tabElements.forEach((tab, tabIndex) => {
      const selected = tabIndex === index;
      tab.setAttribute('aria-selected', selected ? 'true' : 'false');
      tab.tabIndex = selected ? 0 : -1;
      panelElements[tabIndex].hidden = !selected;
    });
    if (moveFocus) tabElements[index].focus();
  };

  const getEnabledIndices = () =>
    tabElements.map((tab, idx) => (tab.disabled ? -1 : idx)).filter((idx) => idx !== -1);

  tabElements.forEach((tab, index) => {
    tab.addEventListener('click', () => activate(index));
    tab.addEventListener('keydown', (event) => {
      const enabled = getEnabledIndices();
      if (enabled.length === 0) return;
      const pos = enabled.indexOf(index);
      let nextIndex = null;

      if (event.key === 'ArrowRight') nextIndex = enabled[(pos + 1) % enabled.length];
      if (event.key === 'ArrowLeft') nextIndex = enabled[(pos - 1 + enabled.length) % enabled.length];
      if (event.key === 'Home') nextIndex = enabled[0];
      if (event.key === 'End') nextIndex = enabled[enabled.length - 1];

      if (nextIndex !== null) {
        event.preventDefault();
        activate(nextIndex, true);
      }
    });
  });

  tabs.append(tabList, panels);
  return tabs;
}

export default {
  title: 'Components/Tabs',
  tags: ['autodocs'],
  argTypes: {
    activeTab: {
      control: { type: 'select' },
      options: ['general', 'details', 'settings'],
      description: 'Pestaña seleccionada inicialmente',
    },
    variant: {
      control: { type: 'inline-radio' },
      options: ['underline', 'pills'],
      description: 'Estilo visual de las pestañas',
    },
    fullWidth: {
      control: 'boolean',
      description: 'Distribuye las pestañas en todo el ancho disponible',
    },
    disableSettings: {
      control: 'boolean',
      description: 'Deshabilita la tercera pestaña (Configuración)',
    },
  },
  args: {
    activeTab: 'general',
    variant: 'underline',
    fullWidth: false,
    disableSettings: false,
  },
  render: (args) => createTabs(args),
};

export const Default = {};

export const Pills = {
  args: {
    variant: 'pills',
    activeTab: 'details',
  },
};

export const FullWidth = {
  args: {
    fullWidth: true,
    variant: 'underline',
  },
};

export const DisabledTab = {
  args: {
    disableSettings: true,
    activeTab: 'general',
  },
};

export const AllVariants = {
  parameters: { controls: { disable: true } },
  render: () => {
    const stack = document.createElement('div');
    stack.style.display = 'flex';
    stack.style.flexDirection = 'column';
    stack.style.gap = '1.5rem';

    const variants = [
      { label: 'Underline (Default)', opts: { variant: 'underline', activeTab: 'general' } },
      { label: 'Pills', opts: { variant: 'pills', activeTab: 'details' } },
      { label: 'Full Width', opts: { variant: 'underline', fullWidth: true, activeTab: 'general' } },
      { label: 'Con pestaña deshabilitada', opts: { variant: 'underline', disableSettings: true, activeTab: 'general' } },
    ];

    for (const item of variants) {
      const section = document.createElement('div');
      const heading = document.createElement('p');
      heading.textContent = item.label;
      heading.style.margin = '0 0 0.5rem';
      heading.style.fontSize = '0.8rem';
      heading.style.color = 'var(--ds-text-secondary)';
      section.append(heading, createTabs(item.opts));
      stack.appendChild(section);
    }

    return stack;
  },
};
