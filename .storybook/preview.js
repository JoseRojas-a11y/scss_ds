import '../src/main.scss';

/** @type { import('@storybook/html').Preview } */
const preview = {
  globalTypes: {
    theme: {
      name: 'Theme',
      description: 'Global design system theme',
      toolbar: {
        title: 'Theme',
        icon: 'paintbrush',
        items: [
          { value: 'light', title: 'Light (Default)' },
          { value: 'dark', title: 'Dark' },
          { value: 'brand-alt', title: 'Brand Alt' },
          { value: 'brand-emerald', title: 'Brand Emerald' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: {
    theme: 'light',
  },
  decorators: [
    (story, context) => {
      const activeTheme = context.globals.theme || 'light';
      const wrapper = document.createElement('div');
      wrapper.setAttribute('data-theme', activeTheme);
      wrapper.style.backgroundColor = 'var(--ds-bg-canvas)';
      wrapper.style.color = 'var(--ds-text-primary)';
      wrapper.style.padding = '1.5rem';
      wrapper.style.borderRadius = '0.5rem';
      wrapper.style.minHeight = '100px';

      const content = story();
      if (typeof content === 'string') {
        wrapper.innerHTML = content;
      } else if (content instanceof Node) {
        wrapper.appendChild(content);
      }

      return wrapper;
    },
  ],
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
};

export default preview;
