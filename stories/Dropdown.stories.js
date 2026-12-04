let dropdownCounter = 0;

function getItems({ showGroupLabel = true, showDangerItem = true }) {
  const items = [];
  if (showGroupLabel) {
    items.push({ type: 'label', text: 'Mi cuenta' });
  }
  items.push(
    { text: 'Ver perfil' },
    { text: 'Configuración' },
    { text: 'Exportar datos', disabled: true }
  );
  if (showDangerItem) {
    items.push({ type: 'separator' }, { text: 'Cerrar sesión', danger: true });
  }
  return items;
}

function wireDropdown(root) {
  const trigger = root.querySelector('.ds-dropdown__trigger');
  const menu = root.querySelector('.ds-dropdown__menu');
  const items = () => [...menu.querySelectorAll('.ds-dropdown__item:not(:disabled)')];

  const setOpen = (open, { focusFirst = false } = {}) => {
    if (trigger.disabled) return;
    root.classList.toggle('ds-dropdown--open', open);
    trigger.setAttribute('aria-expanded', String(open));
    if (open && focusFirst) items()[0]?.focus();
  };

  trigger.addEventListener('click', () => {
    setOpen(!root.classList.contains('ds-dropdown--open'));
  });

  trigger.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setOpen(true, { focusFirst: true });
    }
  });

  menu.addEventListener('keydown', (event) => {
    const list = items();
    const index = list.indexOf(document.activeElement);
    const moves = {
      ArrowDown: () => list[(index + 1) % list.length],
      ArrowUp: () => list[(index - 1 + list.length) % list.length],
      Home: () => list[0],
      End: () => list[list.length - 1],
    };
    if (moves[event.key]) {
      event.preventDefault();
      moves[event.key]()?.focus();
    }
  });

  root.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && root.classList.contains('ds-dropdown--open')) {
      setOpen(false);
      trigger.focus();
    }
  });

  root.addEventListener('focusout', (event) => {
    if (!root.contains(event.relatedTarget)) setOpen(false);
  });

  menu.addEventListener('click', (event) => {
    const item = event.target.closest('.ds-dropdown__item');
    if (item && !item.disabled) {
      setOpen(false);
      trigger.focus();
    }
  });

  const onDocumentClick = (event) => {
    if (!root.isConnected) {
      document.removeEventListener('click', onDocumentClick);
      return;
    }
    if (!root.contains(event.target)) setOpen(false);
  };
  document.addEventListener('click', onDocumentClick);
}

function createDropdown({
  label,
  align,
  open,
  disabled,
  showGroupLabel = true,
  showDangerItem = true,
  items,
}) {
  dropdownCounter += 1;
  const menuId = `ds-dropdown-menu-${dropdownCounter}`;
  const resolvedOpen = Boolean(open) && !disabled;

  const root = document.createElement('div');
  const classes = ['ds-dropdown'];
  if (align === 'end') classes.push('ds-dropdown--align-end');
  if (disabled) classes.push('ds-dropdown--disabled');
  if (resolvedOpen) classes.push('ds-dropdown--open');
  root.className = classes.join(' ');

  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = 'ds-dropdown__trigger';
  trigger.setAttribute('aria-haspopup', 'menu');
  trigger.setAttribute('aria-controls', menuId);
  trigger.setAttribute('aria-expanded', resolvedOpen ? 'true' : 'false');
  if (disabled) {
    trigger.disabled = true;
  }
  trigger.append(document.createTextNode(`${label} `));

  const chevron = document.createElement('span');
  chevron.className = 'ds-dropdown__chevron';
  chevron.setAttribute('aria-hidden', 'true');
  trigger.appendChild(chevron);

  const menu = document.createElement('ul');
  menu.className = 'ds-dropdown__menu';
  menu.id = menuId;
  menu.setAttribute('role', 'menu');

  const resolvedItems = items || getItems({ showGroupLabel, showDangerItem });
  for (const item of resolvedItems) {
    if (item.type === 'separator') {
      const sep = document.createElement('li');
      sep.setAttribute('role', 'separator');
      sep.className = 'ds-dropdown__separator';
      menu.appendChild(sep);
    } else if (item.type === 'label') {
      const lbl = document.createElement('li');
      lbl.setAttribute('role', 'presentation');
      lbl.className = 'ds-dropdown__label';
      lbl.textContent = item.text;
      menu.appendChild(lbl);
    } else {
      const li = document.createElement('li');
      li.setAttribute('role', 'none');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('role', 'menuitem');
      btn.className = item.danger
        ? 'ds-dropdown__item ds-dropdown__item--danger'
        : 'ds-dropdown__item';
      if (item.disabled) {
        btn.disabled = true;
      }
      btn.textContent = item.text;
      li.appendChild(btn);
      menu.appendChild(li);
    }
  }

  root.append(trigger, menu);
  wireDropdown(root);
  return root;
}

function stage(child, justify = 'flex-start') {
  const wrapper = document.createElement('div');
  wrapper.style.minHeight = '280px';
  wrapper.style.display = 'flex';
  wrapper.style.justifyContent = justify;
  wrapper.style.alignItems = 'flex-start';
  wrapper.appendChild(child);
  return wrapper;
}

export default {
  title: 'Components/Dropdown',
  tags: ['autodocs'],
  argTypes: {
    label: {
      control: 'text',
      description: 'Texto del botón disparador',
    },
    align: {
      control: { type: 'inline-radio' },
      options: ['start', 'end'],
      description: 'Alineación horizontal del menú respecto al disparador',
    },
    open: {
      control: 'boolean',
      description: 'Estado inicial abierto/cerrado (ignorado si disabled está activo)',
    },
    disabled: {
      control: 'boolean',
      description: 'Deshabilita el disparador',
    },
    showGroupLabel: {
      control: 'boolean',
      description: 'Muestra la cabecera de grupo en el menú',
    },
    showDangerItem: {
      control: 'boolean',
      description: 'Muestra el separador y la acción destructiva',
    },
  },
  args: {
    label: 'Opciones',
    align: 'start',
    open: false,
    disabled: false,
    showGroupLabel: true,
    showDangerItem: true,
  },
  render: (args) => stage(createDropdown(args), args.align === 'end' ? 'flex-end' : 'flex-start'),
};

export const Default = {};

export const Abierto = {
  args: {
    open: true,
  },
};

export const AlineadoAlFinal = {
  name: 'Alineado al final',
  args: {
    label: 'Acciones',
    align: 'end',
    open: true,
  },
};

export const SoloAcciones = {
  name: 'Acciones con opción danger',
  args: {
    label: 'Proyecto',
    open: true,
  },
  render: (args) =>
    stage(
      createDropdown({
        ...args,
        items: [
          { text: 'Renombrar' },
          { text: 'Duplicar' },
          { text: 'Mover a…' },
          { type: 'separator' },
          { text: 'Eliminar proyecto', danger: true },
        ],
      })
    ),
};

export const Deshabilitado = {
  args: {
    disabled: true,
    open: false,
  },
};

export const AllVariants = {
  parameters: { controls: { disable: true } },
  render: () => {
    const grid = document.createElement('div');
    grid.style.display = 'grid';
    grid.style.gridTemplateColumns = 'repeat(auto-fit, minmax(15rem, 1fr))';
    grid.style.gap = '1.5rem';
    grid.style.minHeight = '280px';
    grid.style.alignItems = 'start';

    const closedBox = document.createElement('div');
    closedBox.appendChild(
      createDropdown({ label: 'Cerrado', align: 'start', open: false, disabled: false })
    );

    const openStartBox = document.createElement('div');
    openStartBox.appendChild(
      createDropdown({ label: 'Abierto (Start)', align: 'start', open: true, disabled: false })
    );

    const openEndBox = document.createElement('div');
    openEndBox.style.display = 'flex';
    openEndBox.style.justifyContent = 'flex-end';
    openEndBox.appendChild(
      createDropdown({ label: 'Abierto (End)', align: 'end', open: true, disabled: false })
    );

    const disabledBox = document.createElement('div');
    disabledBox.appendChild(
      createDropdown({ label: 'Deshabilitado', align: 'start', open: false, disabled: true })
    );

    grid.append(closedBox, openStartBox, openEndBox, disabledBox);
    return grid;
  },
};
