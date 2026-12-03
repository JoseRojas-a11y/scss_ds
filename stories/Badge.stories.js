const VARIANTS = ['neutral', 'primary', 'success', 'warning', 'danger'];
const SIZES = ['sm', 'md'];

const VARIANT_LABELS = {
  neutral: 'Neutral',
  primary: 'Primary',
  success: 'Success',
  warning: 'Warning',
  danger: 'Danger',
};

/**
 * Build a single design-system badge.
 * @param {{ text?: string, variant?: string, size?: string, pill?: boolean }} options
 * @returns {HTMLSpanElement}
 */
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

function createGrid() {
  const grid = document.createElement('div');
  grid.style.display = 'grid';
  grid.style.gridTemplateColumns = 'repeat(auto-fill, minmax(11rem, 1fr))';
  grid.style.alignItems = 'center';
  grid.style.gap = '1rem';
  return grid;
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
      description: 'Tamaño del badge',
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

export const Playground = {};

export const AllVariants = {
  parameters: { controls: { disable: true } },
  render: () => {
    const grid = createGrid();

    for (const variant of VARIANTS) {
      grid.appendChild(
        createBadge({
          text: VARIANT_LABELS[variant],
          variant,
          size: 'md',
          pill: true,
        })
      );
    }

    return grid;
  },
};
