export default {
  title: 'Components/DemoChip',
  tags: ['autodocs'],
  argTypes: {
    label: {
      control: 'text',
      description: 'Texto visible dentro del chip',
    },
    variant: {
      control: { type: 'select' },
      options: ['neutral', 'primary', 'success', 'warning', 'danger'],
      description: 'Variante semántica del componente',
    },
    disabled: {
      control: 'boolean',
      description: 'Deshabilita la interacción del chip',
    },
  },
  args: {
    label: 'Design Token',
    variant: 'neutral',
    disabled: false,
  },
  render: ({ label, variant, disabled }) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `ds-demo-chip ds-demo-chip--${variant}`;
    if (disabled) {
      button.classList.add('ds-demo-chip--disabled');
      button.disabled = true;
    }
    button.textContent = label;
    return button;
  },
};

export const Default = {};

export const Primary = {
  args: {
    label: 'Primary Action',
    variant: 'primary',
  },
};

export const Success = {
  args: {
    label: 'WCAG AA Pass',
    variant: 'success',
  },
};

export const Warning = {
  args: {
    label: 'Needs Review',
    variant: 'warning',
  },
};

export const Danger = {
  args: {
    label: 'Contrast Fail',
    variant: 'danger',
  },
};

export const AllVariants = {
  render: () => {
    const container = document.createElement('div');
    container.style.display = 'flex';
    container.style.flexWrap = 'wrap';
    container.style.gap = '0.75rem';

    const variants = [
      { variant: 'neutral', label: 'Neutral' },
      { variant: 'primary', label: 'Primary' },
      { variant: 'success', label: 'Success' },
      { variant: 'warning', label: 'Warning' },
      { variant: 'danger', label: 'Danger' },
    ];

    for (const item of variants) {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = `ds-demo-chip ds-demo-chip--${item.variant}`;
      chip.textContent = item.label;
      container.appendChild(chip);
    }

    return container;
  },
};
