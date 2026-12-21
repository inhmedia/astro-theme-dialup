// A Sätteri plugin (Astro's default Markdown processor) that makes each code
// block focusable, so a long line can be scrolled from the keyboard.

/** @type {import('satteri').HastPluginDefinition} */
export const scrollableCode = {
  name: 'dialup-scrollable-code',
  element: {
    filter: ['pre'],
    visit(node, ctx) {
      ctx.setProperty(node, 'tabIndex', 0);
    },
  },
};
