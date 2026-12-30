// Gives the texts of the application their Afintrix wording during the image build.
//   node afintrix/apply.mjs pages  <repository>       before the pages are built
//   node afintrix/apply.mjs server <n8n folder>       in the finished image
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { afintrixText, heading, withoutLinkTail, withoutPlans } from './texts.mjs';

const [, , part, root] = process.argv;
const at = (...path) => join(root, ...path);
const readJson = (file) => JSON.parse(readFileSync(file, 'utf8'));


// Sentences around a link that is not shown.
const OWN = {
	'settings.api.view.info':
		'Use your API key to control Workflow Automation from other programs. Try it in the {apiPlayground}.',
};

// License and copyright notices keep their original text.
const NOTICES = /^about\.(?:n8nLicense|license|thirdPartyLicenses|sourceCode)/;
const HEADING = /(?:title|heading|header|headline|\.tab|\.tabs\..*|setupYourAccount|recoverPassword|auth\.changePassword|inviteNewUsers|inviteUser)$/i;

// Texts that the pages show as a heading, whatever the text is called.
const SHOWN_AS_HEADING =
	/(?:<N8nHeading\b[^>]*>|<h[1-3]\b[^>]*>|:(?:title|heading|header)=")\s*(?:\{\{\s*)?\w+\.baseText\(\s*'([^']+)'/g;
function headingNames(folder, found = new Set()) {
	for (const entry of readdirSync(folder, { withFileTypes: true })) {
		if (/^(?:node_modules|dist)$/.test(entry.name)) continue;
		const path = join(folder, entry.name);
		if (entry.isDirectory()) headingNames(path, found);
		else if (entry.name.endsWith('.vue'))
			for (const [, name] of readFileSync(path, 'utf8').matchAll(SHOWN_AS_HEADING)) found.add(name);
	}
	return found;
}

function pages() {
	const file = at('packages/frontend/@n8n/i18n/src/locales/en.json');
	const texts = readJson(file);
	const headings = headingNames(at('packages/frontend/editor-ui/src'));
	headingNames(at('packages/modules'), headings);
	const visit = (node, path) => {
		for (const [key, value] of Object.entries(node)) {
			const name = path ? `${path}.${key}` : key;
			if (typeof value === 'object') visit(value, name);
			else if (!NOTICES.test(name)) {
				const text = OWN[name] ?? withoutPlans(name, withoutLinkTail(afintrixText(value)));
				node[key] = HEADING.test(name) || headings.has(name) ? heading(text) : text;
			}
		}
	};
	visit(texts, '');
	writeFileSync(file, JSON.stringify(texts, null, '\t'));
}

if (part === 'pages') pages();
else if (part === 'server') await import('./server.mjs').then(({ server }) => server(root));
else throw new Error(`Unknown part: ${part}`);
