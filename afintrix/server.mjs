// Gives the finished server its Afintrix emails, form pages, node texts and messages.
// The files of the original with an Enterprise license (.ee) and its license code stay as they are.
import { readdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import Module from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Script } from 'node:vm';
import { emails } from './email.mjs';
import { afintrixText, rename, withoutOutsideLinks } from './texts.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const { wrap } = Module;
const read = (file) => readFileSync(file, 'utf8');

function filesIn(folder, found = []) {
	for (const entry of readdirSync(folder, { withFileTypes: true })) {
		const path = join(folder, entry.name);
		if (/\.ee(?:\.|$)/.test(entry.name) || entry.name === 'node_modules') continue;
		if (entry.isDirectory()) filesIn(path, found);
		else found.push(path);
	}
	return found;
}

// Stops the build when a text of the original is no longer where it was, for example after an update.
function change(file, ...edits) {
	let text = read(file);
	for (const [from, to] of edits) {
		if (!(typeof from === 'string' ? text.includes(from) : from.test(text)))
			throw new Error(`${file}: not found: ${from}`);
		text = text.replaceAll(typeof from === 'string' ? from : new RegExp(from, 'g'), to);
	}
	if (file.endsWith('.js')) new Script(Module.wrap(text), { filename: file });
	writeFileSync(file, text);
}

// ---- pages that the server makes itself: forms, approvals, connection results -------------------

const font = (name) =>
	readFileSync(join(HERE, 'fonts', `${name}.woff2`)).toString('base64');
const FONTS = `<style>${[
	['Poppins', 400, 'Poppins-400'],
	['Poppins', 600, 'Poppins-600'],
	['Montserrat', '100 900', 'Montserrat-Variable'],
]
	.map(
		([family, weight, file]) =>
			`@font-face{font-family:'${family}';font-weight:${weight};font-display:swap;src:url(data:font/woff2;base64,${font(file)}) format('woff2')}`,
	)
	.join('')}h1,h2{font-family:Montserrat,Poppins,sans-serif!important;font-weight:600!important}</style>`;

const COLORS = {
	'#ff6d5a': '#1e39d6',
	'#6a5bdd': '#1e39d6',
	'#7e8186': '#70788f',
	'#909298': '#70788f',
	'#525356': '#121ca4',
	'#525456': '#121ca4',
	'#555555': '#393a56',
	'#555': '#393a56',
	'#71747a': '#393a56',
	'#dbdfe7': '#e4e7f0',
	'#fbfcfe': '#f6f7fb',
	'#f2f0ff': '#eef1fd',
};

const GOOGLE = /<link\b[^>]*fonts\.(?:googleapis|gstatic)\.com[^>]*>\s*/g;
const SIGNATURE =
	/<a\b[^>]*(?:n8n\.io|n8nWebsiteLink)[^>]*>\s*(?:Form automated|Automated)\s+with\s*(?:<svg[\s\S]*?<\/svg>|\{\{> n8nLogo\}\}|n8n)?\s*<\/a>/g;

const page = (html) =>
	withoutOutsideLinks(
		html
			.replace(SIGNATURE, '<a href="https://afintrix.com" target="_blank" rel="noopener" style="color:#70788f;font-weight:600;font-size:12px;text-decoration:none">Powered by Afintrix</a>')
			.replace(GOOGLE, (link) => (/rel=["']?preconnect/.test(link) ? '' : FONTS))
			.replaceAll('https://n8n.io/favicon.ico', '/static/afintrix/favicon.png')
			.replace(/(["']?)Open Sans\1/g, 'Poppins')
			.replaceAll('rgb(90, 76, 194)', '#1e39d6')
			.replace(/rgba\(99, ?77, ?255/g, 'rgba(30, 57, 214')
			.replace(/634DFF0F/g, '1E39D60F')
			.replace(/#[0-9a-f]{6}\b|#[0-9a-f]{3}\b/gi, (color) => COLORS[color.toLowerCase()] ?? color)
			.replace(/<title>n8n - /g, '<title>Afintrix - '),
	);

function pages(root) {
	for (const file of filesIn(join(root, 'templates'))) {
		if (/n8nLogo/.test(file)) continue;
		let html = page(read(file)).replace(/(>)([^<>{}]*\bn8n\b[^<>{}]*)(<)/g, (match, open, text, close) => open + rename(text) + close);
		html = html
			.replaceAll('Problem loading form', 'Problem Loading Form')
			.replaceAll("Form Trigger isn't listening yet", "Form Trigger Isn't Listening Yet");
		if (/saml-|oauth-error/.test(file)) html = html.replace('</title>', `</title>${FONTS}`);
		writeFileSync(file, html);
	}
}

// ---- emails -------------------------------------------------------------------------------------

const SUBJECTS = {
	'You have been invited to n8n': 'You Have Been Invited to Afintrix Workflow Automation',
	'n8n password reset': 'Reset Your Password',
	'Confirm your n8n email change': 'Confirm Your New Email Address',
	'Your n8n email was changed': 'Your Email Address Was Changed',
	'Your n8n API key was revoked': 'Your API Key Was Revoked',
	'Your n8n MCP client access was revoked': 'Your Client Access Was Revoked',
	'Your agent reached its monthly budget alert': 'Your Agent Reached Its Budget Alert',
	'Your workflows need changes before the upgrade to n8n ': 'Your Workflows Need Changes Before the Upgrade to Version ',
	'⚠️ Your workflow failed. Get alerts next time': 'Your Workflow Failed',
	'n8n has automatically autodeactivated a workflow': 'A Workflow Was Turned Off',
	' has shared an n8n workflow with you': ' Has Shared a Workflow With You',
	' has shared an n8n credential with you': ' Has Shared a Credential With You',
	' has invited you to a project': ' Has Invited You to a Project',
};

function mail(root) {
	const folder = join(root, 'dist/user-management/email');
	const present = readdirSync(join(folder, 'templates'))
		.filter((name) => name.endsWith('.handlebars'))
		.map((name) => name.replace('.handlebars', ''));
	const written = emails.map(({ name, html }) => {
		writeFileSync(join(folder, 'templates', `${name}.handlebars`), html);
		return name;
	});
	const missing = present.filter((name) => !written.includes(name));
	if (missing.length) throw new Error(`Emails without an Afintrix version: ${missing.join(', ')}`);

	change(
		join(folder, 'user-management-mailer.js'),
		...Object.entries(SUBJECTS),
		[
			/new Intl\.DateTimeFormat\('en-GB', \{[^}]*\}\)/,
			"new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', month: '2-digit', day: '2-digit', year: '2-digit' })",
		],
	);
	// The logo comes from the Afintrix design, so the original logo is no longer attached.
	change(
		join(folder, 'node-mailer.js'),
		[/attachments: \[\s*\{[^}]*\},?\s*\]/, 'attachments: []'],
		// Links in the plain text part keep working.
		[/return \(html\s*\.replace/, "return (html.replace(/&#x3D;/g, '=').replace"],
	);
}

// ---- nodes --------------------------------------------------------------------------------------

const LABELS = {
	n8n: 'Workflow Automation',
	'n8n Trigger': 'Workflow Automation Trigger',
	'n8n API': 'Workflow Automation API',
	'n8n Binary File': 'Binary File',
	'Let n8n format': 'Format Automatically',
};
const label = (text) => LABELS[text] ?? afintrixText(text);
const SPOKEN = new Set(['displayName', 'description', 'placeholder', 'hint', 'searchHint', 'propertyHint', 'content']);

function nodeTexts(node) {
	if (Array.isArray(node)) return node.forEach(nodeTexts);
	if (!node || typeof node !== 'object') return;
	for (const [key, value] of Object.entries(node)) {
		if (typeof value !== 'string') nodeTexts(value);
		else if (SPOKEN.has(key) || (key === 'name' && 'value' in node)) node[key] = label(value);
		else if (key === 'default') {
			if (/^(?:https?:\/\/)?[\w.]*n8n\.io\S*$/.test(value)) node[key] = '';
			else if (/^Hi there|^## I'm a note/.test(value))
				node[key] = afintrixText(value).replace(/My name is Nathan\. /, '');
		}
	}
}

// Sample nodes of the training courses of the original maker.
const TRAINING = /^n8nTraining/;

function nodes(packageFolder) {
	const types = join(packageFolder, 'dist/types/nodes.json');
	const list = JSON.parse(read(types));
	for (const node of list) {
		nodeTexts(node);
		if (node.defaults?.name) node.defaults.name = label(node.defaults.name);
		if (node.codex?.resources) delete node.codex.resources;
		delete node.documentationUrl;
		if (TRAINING.test(node.name)) node.hidden = true;
	}
	writeFileSync(types, JSON.stringify(list));

	const credentials = join(packageFolder, 'dist/types/credentials.json');
	const accounts = JSON.parse(read(credentials));
	nodeTexts(accounts);
	writeFileSync(credentials, JSON.stringify(accounts));
}

// Messages that a workflow sends carry the Afintrix name.
function signatures(folder) {
	let changed = 0;
	for (const file of filesIn(folder)) {
		if (!file.endsWith('.js')) continue;
		const before = read(file);
		if (!/\bn8n\b/.test(before)) continue;
		let after = before
			.replace(/\[n8n\]\(\$\{link\}\)/g, '[Afintrix](${link})')
			.replace(/(<a href="\$\{link\}"[^>]*>)n8n<\/a>/g, '$1Afintrix</a>')
			.replace(/\|n8n>/g, '|Afintrix>')
			.replace(/\|n8n workflow>/g, '|workflow>')
			.replace(/this n8n workflow<\/a>/g, 'this workflow</a>')
			.replace(/\?utm_source=n8n-internal&utm_medium=powered_by&utm_campaign=\$\{encodeURIComponent\([^)]*\)\}\$\{instanceId \? '_' \+ instanceId : ''\}/g, '')
			.replace(/\$\{attributionText\}n8n\\n\$\{'https:\/\/n8n\.io'\}/g, "${attributionText}Afintrix\\n${'https://afintrix.com'}")
			.replace(/return `https:\/\/n8n\.io\/\?utm_source=n8n-internal[^`]*`/g, 'return `https://afintrix.com`')
			.replace(/return `https:\/\/n8n\.io\/`/g, 'return `https://afintrix.com`')
			.replace(/This (message|email) was sent automatically with n8n/g, 'This $1 was sent automatically with Afintrix');
		if (after === before) continue;
		new Script(Module.wrap(after), { filename: file });
		writeFileSync(file, after);
		changed++;
	}
	if (changed < 9) throw new Error(`Only ${changed} files with a message signature were found`);
}

// The hosted chat page uses the chat files of this server, not a copy from the internet.
function chat(langchain) {
	const folder = join(langchain, 'dist/nodes/trigger/ChatTrigger');
	change(
		join(folder, 'templates.js'),
		[/<link href="https:\/\/cdn\.jsdelivr\.net\/npm\/normalize[^>]*>/, '<style>body{margin:0;line-height:1.15}button,input,textarea{font:inherit;margin:0}</style>'],
		['https://cdn.jsdelivr.net/npm/@n8n/chat/dist/style.css', '/static/afintrix-chat/style.css'],
		['<script type="module">', '<script src="/static/afintrix-chat/chat.bundle.umd.js"></script>\n\t\t\t<script type="module">'],
		[/import \{ createChat \} from 'https:\/\/cdn\.jsdelivr\.net[^']*';/, 'const { createChat } = window.N8nChat;'],
		['<title>Chat</title>', `<title>Afintrix - Chat</title>${FONTS}`],
	);
	change(join(folder, 'ChatTrigger.node.js'), [/Hi there! 👋/, 'Hello'], [/My name is Nathan\. /, '']);
}

// ---- messages of the server ---------------------------------------------------------------------

// Not shown to people who use the application: start messages, commands, license code.
const INTERNAL =
	/[\\/](?:commands|config|databases|deprecation|eventbus|license|scaling|telemetry|posthog|instance-ai|task-runners|security-audit|community-packages)[\\/]|[\\/](?:license|constants|command-registry|abstract-server|server|load-nodes-and-credentials|telemetry[^\\/]*)\.js$/;
const TEXT = /(["'`])((?:(?!\1)[^\\\n]|\\.)*?)\1/g;
const LOG = /\blogger\.\w+\($|\blog\($/;

function messages(folder) {
	let changed = 0;
	for (const file of filesIn(folder)) {
		if (!file.endsWith('.js') || INTERNAL.test(file)) continue;
		const before = read(file);
		if (!/\bn8n\b/.test(before)) continue;
		const after = before
			.split('\n')
			.map((line) =>
				/^\s*(?:\/\/|\*|\/\*)|require\(|sourceMappingURL/.test(line) || !/\bn8n\b/.test(line)
					? line
					: line.replace(TEXT, (match, quote, text, at) =>
							/\s/.test(text) && /(?:^|[\s(])n8n(?=[\s.,!?:;'’)]|$)/.test(text) && !LOG.test(line.slice(0, at)) && !/SELECT|npm |npx |\$ n8n|["'`]n8n\b|n8n\.["'`]|n8n\. prefix/.test(text)
								? quote + rename(text) + quote
								: match,
						),
			)
			.join('\n');
		if (after === before) continue;
		new Script(Module.wrap(after), { filename: file });
		writeFileSync(file, after);
		changed++;
	}
	return changed;
}

export function server(root) {
	const modules = join(root, 'node_modules');
	const base = join(modules, 'n8n-nodes-base');
	const langchain = join(modules, '@n8n/n8n-nodes-langchain');

	pages(root);
	mail(root);
	signatures(join(base, 'dist/nodes'));
	signaturesInUtils(base);
	chat(langchain);
	[base, langchain].forEach(nodes);
	change(
		join(root, 'dist/oauth/oauth.service.js'),
		["client_name: 'n8n'", "client_name: 'Afintrix'"],
		["client_uri: 'https://n8n.io/'", "client_uri: 'https://afintrix.com/'"],
	);
	const count = ['dist', 'node_modules/n8n-core/dist', 'node_modules/n8n-workflow/dist/cjs']
		.map((path) => join(root, path))
		.filter(existsSync)
		.map(messages);
	console.log(`Afintrix wording applied. Files with changed messages: ${count.join(', ')}`);
}

function signaturesInUtils(base) {
	const utilities = join(base, 'dist/utils/utilities.js');
	change(utilities, [/return `https:\/\/n8n\.io\/\?utm_source=n8n-internal[^`]*`/, 'return `https://afintrix.com`']);
	const emailPages = join(base, 'dist/utils/sendAndWait/email-templates.js');
	const html = page(read(emailPages))
		.replaceAll('My form', 'Afintrix')
		.replace(/https:\/\/n8n\.io\/\?[^`]*/g, 'https://afintrix.com');
	if (/n8n\.io|with\s+n8n/.test(html)) throw new Error(`${emailPages}: signature not replaced`);
	new Script(Module.wrap(html), { filename: emailPages });
	writeFileSync(emailPages, html);
}
