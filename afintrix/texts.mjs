// Turns a text of the original application into its Afintrix wording.
export const NAME = 'Workflow Automation and Systems Integration';
export const SHORT = 'Workflow Automation';

// Names that programs read, and license names, stay as they are.
const KEEP =
	/@n8n\/[\w-]+|\{'@'\}n8n\/[\w-]+|(?:@[\w.-]+\/)?n8n-nodes-[\w.-]*|\bn8n-[\w-]+|[\w./~-]*\.n8n[\w./-]*|https?:\/\/[^\s"'<>)]*|\bN8N_\w+|x-n8n[\w-]*|n8n Enterprise License|n8n:\/\/\S*/g;

// Words that say enough without a product name in front of them.
const AFTER =
	'Assistant|assistant|AI|Chat|chat|Connect|MCP|Agents?|agents?|API|LLM|LLMs|versions?|instances?|Workflows?|workflows?|users?|accounts?|server|expressions?|credentials?|credits?|docs|documentation|nodes?|data tables?|roles?|login|environment|logs?|projects?|preferences?|plugin|bot|tools?|native|Browser|Form|Trigger|Minimap|training|execution|memory|generated|email|password|app|apps|package|skills?|setup|team|editor';

const EMOJI =
	/(?:\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic}|[\u{1F3FB}-\u{1F3FF}])*|[\u{1F1E6}-\u{1F1FF}]{2})\s?/gu;
const PLAIN_SIGNS = new Set(['©', '®', '™', '↔', '↗', '↩', '▶', '✓', '✔', '✖']);

const OUTSIDE =
	/<a\b[^>]*?href=\\?["'][^"']*(?:n8n\.(?:io|cloud)|youtube\.com|youtu\.be|g2\.com|typeform\.com)[^"']*["'][^>]*>([\s\S]*?)<\/a>/gi;
const FILLER =
	/^(?:<[^>]+>|\s)*(?:more info(?:rmation)?|learn more(?: .*)?|learn (?:how|about) .*|details|docs|documentation|read (?:more|the docs)(?: .*)?|see (?:the )?docs|see how|view (?:the )?docs|here|more|tutorial|info|open docs)[.…]?(?:<[^>]+>|\s)*$/i;

// Links to the original maker are taken out; a sentence keeps its words.
export const withoutOutsideLinks = (text) =>
	text
		.replace(OUTSIDE, (match, label) => (FILLER.test(label) ? '\u0001' : label))
		.replace(/\[([^\]]+)\]\(https?:\/\/[^)]*n8n\.(?:io|cloud)[^)]*\)/gi, (match, label) =>
			FILLER.test(label) ? '\u0001' : label,
		)
		.replace(/\s*(?:<br\s*\/?>\s*)*\(?\u0001\)?\s*(?=[.,;:!?]|$)/g, '')
		.replace(/\u0001/g, '')
		.replace(/ {2,}/g, ' ');

const article = (word) => (/^(?:[aeio]|u(?!se|ni)|MCP|LLM)/i.test(word) ? 'an' : 'a');

export const rename = (text) => {
	const kept = [];
	let out = text.replace(KEEP, (match) => `\u0002${kept.push(match) - 1}\u0003`);
	out = out
		.replace(new RegExp(`\\b([Aa])n? n8n (?=(${AFTER})\\b)`, 'g'), (match, a, word) =>
			(a === 'A' ? 'A' : 'a') + article(word).slice(1) + ' ',
		)
		.replace(new RegExp(`(^|[.!?|]\\s+|>)n8n (${AFTER})\\b`, 'g'), (match, before, word) =>
			before + word[0].toUpperCase() + word.slice(1),
		)
		.replace(new RegExp(`\\bn8n (?=(?:${AFTER})\\b)`, 'gi'), '')
		.replace(/\b([Aa])n (?=n8n\b)/g, '$1 ')
		.replace(/\bn8n\b/gi, SHORT);
	return out.replace(/\u0002(\d+)\u0003/g, (match, index) => kept[Number(index)]);
};

export const withoutEmoji = (text) =>
	text.replace(EMOJI, (match) => (PLAIN_SIGNS.has(match.trim().replace('\uFE0F', '')) ? match : ''));

export const afintrixText = (text) =>
	/n8n|youtu|g2\.com|typeform|\p{Extended_Pictographic}/iu.test(text)
		? withoutEmoji(rename(withoutOutsideLinks(text)))
		: text;

const SMALL = new Set(
	'a an and as at but by for from if in into nor of on or per the to via vs with'.split(' '),
);
// Headings capitalize each main word. Sentences that end with a period stay sentences.
export const heading = (text) => {
	if (/[.:]\s*$|[.!?]\s+\S|\n|<\w/.test(text) || text.split(/\s+/).length > 12) return text;
	return text
		.split(' | ')
		.map((part) => {
			const words = part.split(' ');
			return words
				.map((word, index) => {
					const edge = index === 0 || index === words.length - 1;
					if (!/^["'“‘(]?[a-z][a-z'’-]*[)"'”’?!,…]*$/.test(word)) return word;
					if (!edge && SMALL.has(word)) return word;
					return word.replace(/[a-z]/, (letter) => letter.toUpperCase());
				})
				.join(' ');
		})
		.join(' | ');
};

// Sentences that only lead to a page of the original maker. The link itself is not shown.
const LINK_TAIL =
	/(^|[.!?)]\s+)(?:You can )?(?:learn|read) (?:more|how)\b(?=[^.]*(?:\bin(?: the| our)?\s*$|\bour\s*$|\{(?:documentation|docsLink|docs)\}))[^.]*\.?\s*$/i;
export const withoutLinkTail = (text) =>
	text.replace(LINK_TAIL, (match, before) => before.trimEnd());

// Afintrix sells no plans. Functions that need a license key say that they are not included.
const OTHER_PRODUCTS =
	/^(?:mcpServers|settings\.mcp|settings\.context|settings\.communityNodes|settings\.migrationReport|agents|aiAssistant\.builder\.planMode|insights\.banner)/;
const PLAN =
	/\bupgrad(?:e|ing)\b|\b(?:view|see) plans\b|\b(?:pro|enterprise|community|cloud|higher|paid) (?:plans?|feature)\b|registered community edition|^gain access to more|\byour plan\b/i;
export const withoutPlans = (name, text) => {
	if (!PLAN.test(text) || OTHER_PRODUCTS.test(name)) return text;
	if (/link|button|cta|viewPlans|seePlans|^generic\.upgrade/i.test(name.split('.').slice(-2).join('.')))
		return 'Not Included';
	return /title/i.test(name) ? 'Not Included in This Workspace' : 'This function is not part of this workspace.';
};
