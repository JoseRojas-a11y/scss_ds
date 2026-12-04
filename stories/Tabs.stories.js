export default {
  title: 'Components/Tabs',
  tags: ['autodocs'],
  render: () => {
    const tabs = document.createElement('div');
    tabs.className = 'ds-tabs';

    const tabList = document.createElement('div');
    tabList.className = 'ds-tabs__list';
    tabList.setAttribute('role', 'tablist');
    tabList.setAttribute('aria-label', 'Configuración');

    const panels = document.createElement('div');
    panels.className = 'ds-tabs__panels';

    const items = [
      ['general', 'General', 'Configuración general del proyecto.'],
      ['details', 'Detalles', 'Información detallada del componente seleccionado.'],
      ['settings', 'Configuración', 'Preferencias visuales y de interacción.'],
    ];

    const tabElements = [];
    const panelElements = [];

    items.forEach(([id, label, content], index) => {
      const tab = document.createElement('button');
      tab.type = 'button';
      tab.id = `ds-tab-${id}`;
      tab.className = 'ds-tabs__tab';
      tab.setAttribute('role', 'tab');
      tab.setAttribute('aria-controls', `ds-panel-${id}`);
      tab.setAttribute('aria-selected', index === 0 ? 'true' : 'false');
      tab.tabIndex = index === 0 ? 0 : -1;
      tab.textContent = label;

      const panel = document.createElement('section');
      panel.id = `ds-panel-${id}`;
      panel.className = 'ds-tabs__panel';
      panel.setAttribute('role', 'tabpanel');
      panel.setAttribute('aria-labelledby', `ds-tab-${id}`);
      panel.tabIndex = 0;
      panel.textContent = content;
      if (index !== 0) panel.hidden = true;

      tabElements.push(tab);
      panelElements.push(panel);
      tabList.appendChild(tab);
      panels.appendChild(panel);
    });

    const activate = (index, moveFocus = false) => {
      tabElements.forEach((tab, tabIndex) => {
        const selected = tabIndex === index;
        tab.setAttribute('aria-selected', selected ? 'true' : 'false');
        tab.tabIndex = selected ? 0 : -1;
        panelElements[tabIndex].hidden = !selected;
      });
      if (moveFocus) tabElements[index].focus();
    };

    tabElements.forEach((tab, index) => {
      tab.addEventListener('click', () => activate(index));
      tab.addEventListener('keydown', (event) => {
        let nextIndex = null;
        if (event.key === 'ArrowRight') nextIndex = (index + 1) % tabElements.length;
        if (event.key === 'ArrowLeft') nextIndex = (index - 1 + tabElements.length) % tabElements.length;
        if (event.key === 'Home') nextIndex = 0;
        if (event.key === 'End') nextIndex = tabElements.length - 1;

        if (nextIndex !== null) {
          event.preventDefault();
          activate(nextIndex, true);
        }
      });
    });

    tabs.append(tabList, panels);
    return tabs;
  },
};

export const Default = {};

export const AllPanels = {
  render: () => {
    const wrapper = document.createElement('div');
    const items = [
      ['general', 'General', 'General'],
      ['details', 'Detalles', 'Detalles'],
      ['settings', 'Configuración', 'Configuración'],
    ];
    wrapper.innerHTML = items
      .map(([id, label, content]) =>
        `<section style="margin-bottom:0.75rem"><strong>${label}</strong><p>${content}</p></section>`
      )
      .join('');
    return wrapper;
  },
};
