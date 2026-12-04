const DEFAULT_ITEMS = [
  { type: 'label', text: 'Mi cuenta' },
  { text: 'Ver perfil' },
  { text: 'Configuración' },
  { text: 'Exportar datos', disabled: true },
  { type: 'separator' },
  { text: 'Cerrar sesión', danger: true },
];

/**
 * Wires open/close behaviour with Vanilla JS:
 * click on trigger, Escape, click outside, focus leaving the component,
 * and ArrowUp/ArrowDown/Home/End keyboard navigation between items.
 */
const wireDropdown = (root) => {
  const trigger = root.querySelector('.ds-dropdown__trigger');
  const menu = root.querySelector('.ds-dropdown__menu');
  const items = () => [...menu.querySelectorAll('.ds-dropdown__item:not(:disabled)')];

  const setOpen = (open, { focusFirst = false } = {}) => {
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

  // Click outside: the listener removes itself once the story is unmounted.
  const onDocumentClick = (event) => {
    if (!root.isConnected) {
      document.removeEventListener('click', onDocumentClick);
      return;
    }
    if (!root.contains(event.target)) setOpen(false);
  };
  document.addEventListener('click', onDocumentClick);
};

const createDropdown = ({ label, align, open, disabled, items = DEFAULT_ITEMS }) => {
  const root = document.createElement('div');
  root.className = 'ds-dropdown';
  if (align === 'end') root.classList.add('ds-dropdown--align-end');
  if (open) root.classList.add('ds-dropdown--open');

  const menuId = `ds-dropdown-menu-${Math.random().toString(36).slice(2, 8)}`;

  const itemHtml = items
    .map((item) => {
      if (item.type === 'separator') return '<li role="separator" class="ds-dropdown__separator"></li>';
      if (item.type === 'label') return `<li role="presentation" class="ds-dropdown__label">${item.text}</li>`;
      const classes = ['ds-dropdown__item', item.danger ? 'ds-dropdown__item--danger' : '']
        .filter(Boolean)
        .join(' ');
      return `<li role="none"><button type="button" role="menuitem" class="${classes}"${
        item.disabled ? ' disabled' : ''
      }>${item.text}</button></li>`;
    })
    .join('');

  root.innerHTML = `
    <button type="button" class="ds-dropdown__trigger" aria-haspopup="menu"
            aria-controls="${menuId}" aria-expanded="${open ? 'true' : 'false'}"${disabled ? ' disabled' : ''}>
      ${label}
      <span class="ds-dropdown__chevron" aria-hidden="true"></span>
    </button>
    <ul class="ds-dropdown__menu" id="${menuId}" role="menu">${itemHtml}</ul>
  `;

  wireDropdown(root);
  return root;
};

const stage = (child, justify = 'flex-start') => {
  const wrapper = document.createElement('div');
  wrapper.style.minHeight = '280px';
  wrapper.style.display = 'flex';
  wrapper.style.justifyContent = justify;
  wrapper.style.alignItems = 'flex-start';
  wrapper.appendChild(child);
  return wrapper;
};

export default {
  title: 'Components/Dropdown',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Botón disparador con menú contextual flotante (`@include elevation(md)` + `@extend %ds-surface-card`). ' +
          'Soporta etiquetas de grupo, separador, ítems deshabilitados y la opción destructiva `danger`. ' +
          'Interacción con Vanilla JS: clic, `Esc`, clic fuera y navegación con flechas. ' +
          'Clases: `.ds-dropdown`, `--open`, `--align-end`, `__trigger`, `__menu`, `__item`, `__item--danger`, ' +
          '`__separator`, `__label`.',
      },
    },
  },
  argTypes: {
    label: {
      control: 'text',
      description: 'Texto del botón disparador',
    },
    align: {
      control: { type: 'inline-radio' },
      options: ['start', 'end'],
      description: 'Alineación del menú respecto al disparador',
    },
    open: {
      control: 'boolean',
      description: 'Estado inicial abierto/cerrado',
    },
    disabled: {
      control: 'boolean',
      description: 'Deshabilita el disparador',
    },
  },
  args: {
    label: 'Opciones',
    align: 'start',
    open: false,
    disabled: false,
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
  },
};
