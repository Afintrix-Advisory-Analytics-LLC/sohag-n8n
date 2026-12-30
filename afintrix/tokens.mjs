// Writes the Afintrix colors, fonts and radii of tokens.json as the style file the pages use.
// Run it after a change of tokens.json: node afintrix/tokens.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const here = import.meta.dirname;
const tokens = JSON.parse(readFileSync(join(here, 'tokens.json'), 'utf8'));
const target = join(
	here,
	'../packages/frontend/@n8n/design-system/src/css/_afintrix-tokens.scss',
);

const map = (mode) =>
	`$${mode}: (\n${Object.entries(tokens[mode])
		.map(([name, value]) => `\t'${name}': (${value}),`)
		.join('\n')}\n);\n`;
const mixin = (mode) =>
	`@mixin ${mode} {\n${Object.entries(tokens[mode])
		.map(([name, value]) => `\t--${name}: ${value};`)
		.join('\n')}\n}\n`;

writeFileSync(
	target,
	[
		'// Written by afintrix/tokens.mjs from afintrix/tokens.json. Change the values there.\n',
		map('light'),
		map('dark'),
		mixin('light'),
		mixin('dark'),
	].join('\n'),
);
