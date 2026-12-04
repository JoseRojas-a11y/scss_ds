const VARIANTS = ['primary', 'secondary', 'outline', 'ghost', 'danger'];
const SIZES = ['sm', 'md', 'lg'];

const VARIANT_LABELS = {
  primary: 'Primary',
  secondary: 'Secondary',
  outline: 'Outline',
  ghost: 'Ghost',
  danger: 'Danger',
};

function createButton({
  label = 'Button',
  variant = 'primary',
  size = 'md',
  disabled = false,
  block = false,
}) {
  const button = document.createElement('button');
  button.type = 'button';

  const classes = ['ds-button', `ds-button--${variant}`, `ds-button--${size}`];
  if (block) {
    classes.push('ds-button--block');
  }
  if (disabled) {
    classes.push('ds-button--disabled');
    button.disabled = true;
  }
  button.className = classes.join(' ');
  button.textContent = label;
  return button;
}

function createRow() {
  const row = document.createElement('div');
  row.style.display = 'flex';
  row.style.flexWrap = 'wrap';
  row.style.alignItems = 'center';
  row.style.gap = '0.75rem';
  return row;
}

function createRowLabel(text) {
  const label = document.createElement('span');
  label.textContent = text;
  label.style.minWidth = '6rem';
  label.style.fontSize = '0.8rem';
  label.style.color = 'var(--ds-text-secondary)';
  return label;
}

function createStack() {
  const stack = document.createElement('div');
  stack.style.display = 'flex';
  stack.style.flexDirection = 'column';
  stack.style.gap = '1rem';
  return stack;
}

export default {
  title: 'Components/Button',
  tags: ['autodocs'],
  argTypes: {
    label: {
      control: 'text',
      description: 'Texto visible dentro del botón',
    },
    variant: {
      control: { type: 'select' },
      options: VARIANTS,
      description: 'Variante semántica del botón',
    },
    size: {
      control: { type: 'select' },
      options: SIZES,
      description: 'Tamaño del botón (espaciado y tipografía)',
    },
    disabled: {
      control: 'boolean',
      description: 'Deshabilita la interacción del botón',
    },
    block: {
      control: 'boolean',
      description: 'Ocupa el 100% del ancho disponible',
    },
  },
  args: {
    label: 'Guardar cambios',
    variant: 'primary',
    size: 'md',
    disabled: false,
    block: false,
  },
  render: (args) => createButton(args),
};

export const Default = {};

export const Secondary = {
  args: {
    label: 'Cancelar',
    variant: 'secondary',
  },
};

export const Outline = {
  args: {
    label: 'Ver detalles',
    variant: 'outline',
  },
};

export const Ghost = {
  args: {
    label: 'Omitir',
    variant: 'ghost',
  },
};

export const Danger = {
  args: {
    label: 'Eliminar elemento',
    variant: 'danger',
  },
};

export const Sizes = {
  parameters: { controls: { disable: true } },
  render: () => {
    const row = createRow();
    for (const size of SIZES) {
      row.appendChild(
        createButton({
          label: `Tamaño ${size.toUpperCase()}`,
          variant: 'primary',
          size,
        })
      );
    }
    return row;
  },
};

export const Disabled = {
  parameters: { controls: { disable: true } },
  render: () => {
    const row = createRow();
    for (const variant of VARIANTS) {
      row.appendChild(
        createButton({
          label: VARIANT_LABELS[variant],
          variant,
          size: 'md',
          disabled: true,
        })
      );
    }
    return row;
  },
};

export const AllVariants = {
  parameters: { controls: { disable: true } },
  render: () => {
    const stack = createStack();

    for (const variant of VARIANTS) {
      const row = createRow();
      row.appendChild(createRowLabel(VARIANT_LABELS[variant]));

      for (const size of SIZES) {
        row.appendChild(
          createButton({
            label: `${VARIANT_LABELS[variant]} ${size}`,
            variant,
            size,
          })
        );
      }

      stack.appendChild(row);
    }

    return stack;
  },
};
