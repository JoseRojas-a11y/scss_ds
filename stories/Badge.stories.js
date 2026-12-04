const VARIANTS = ['neutral', 'primary', 'success', 'warning', 'danger'];
const SIZES = ['sm', 'md'];

const VARIANT_LABELS = {
  neutral: 'Neutral',
  primary: 'Primary',
  success: 'Success',
  warning: 'Warning',
  danger: 'Danger',
};

function createBadge({ text = 'Badge', variant = 'neutral', size = 'md', pill = false }) {
  const badge = document.createElement('span');

  const classes = ['ds-badge', `ds-badge--${variant}`, `ds-badge--${size}`];
  if (pill) {
    classes.push('ds-badge--pill');
  }
  badge.className = classes.join(' ');
  badge.textContent = text;
  return badge;
}

function createRow() {
  const row = document.createElement('div');
  row.style.display = 'flex';
  row.style.flexWrap = 'wrap';
  row.style.alignItems = 'center';
  row.style.gap = '0.75rem';
  return row;
}

function createStack() {
  const stack = document.createElement('div');
  stack.style.display = 'flex';
  stack.style.flexDirection = 'column';
  stack.style.gap = '1rem';
  return stack;
}

export default {
  title: 'Components/Badge',
  tags: ['autodocs'],
  argTypes: {
    text: {
      control: 'text',
      description: 'Texto visible dentro del badge',
    },
    variant: {
      control: { type: 'select' },
      options: VARIANTS,
      description: 'Variante semántica del badge',
    },
    size: {
      control: { type: 'select' },
      options: SIZES,
      description: 'Tamaño del badge (sm o md)',
    },
    pill: {
      control: 'boolean',
      description: 'Aplica radio completo (forma de píldora)',
    },
  },
  args: {
    text: 'Design Token',
    variant: 'neutral',
    size: 'md',
    pill: false,
  },
  render: (args) => createBadge(args),
};

export const Default = {};

export const Primary = {
  args: {
    text: 'Nuevo',
    variant: 'primary',
  },
};

export const Success = {
  args: {
    text: 'WCAG AA Pass',
    variant: 'success',
  },
};

export const Warning = {
  args: {
    text: 'En revisión',
    variant: 'warning',
  },
};

export const Danger = {
  args: {
    text: 'Error crítico',
    variant: 'danger',
  },
};

export const Pill = {
  args: {
    text: 'v1.0.0',
    variant: 'primary',
    pill: true,
  },
};

export const Sizes = {
  parameters: { controls: { disable: true } },
  render: () => {
    const row = createRow();
    for (const size of SIZES) {
      row.appendChild(
        createBadge({
          text: `Badge ${size.toUpperCase()}`,
          variant: 'primary',
          size,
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

    const standardRow = createRow();
    for (const variant of VARIANTS) {
      standardRow.appendChild(
        createBadge({
          text: `${VARIANT_LABELS[variant]} (md)`,
          variant,
          size: 'md',
          pill: false,
        })
      );
    }

    const pillRow = createRow();
    for (const variant of VARIANTS) {
      pillRow.appendChild(
        createBadge({
          text: `${VARIANT_LABELS[variant]} (sm pill)`,
          variant,
          size: 'sm',
          pill: true,
        })
      );
    }

    stack.append(standardRow, pillRow);
    return stack;
  },
};
