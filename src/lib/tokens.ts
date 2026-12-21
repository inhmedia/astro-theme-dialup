/**
 * The theme's design tokens as a lookup table, read straight from tokens.css.
 * Badge colours are named in site.config.ts and resolved here at build time,
 * so tokens.css stays the single source of truth.
 */
import css from '../styles/tokens.css?raw';
import { parseTokens } from './color.ts';

export const tokens = parseTokens(css);
