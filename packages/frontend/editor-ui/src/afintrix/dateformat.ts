import { TIME_ZONE } from '@n8n/composables/easternDate';
import original from '../../node_modules/dateformat';

// The build uses this file wherever a page imports `dateformat`.
const parts = new Intl.DateTimeFormat('en-US', {
	timeZone: TIME_ZONE,
	hourCycle: 'h23',
	year: 'numeric',
	month: 'numeric',
	day: 'numeric',
	hour: 'numeric',
	minute: 'numeric',
	second: 'numeric',
});

/** The same moment, as a date whose local fields read as Eastern time. */
const toEastern = (value: Date | string | number) => {
	const date = new Date(value);
	const part = Object.fromEntries(
		parts.formatToParts(date).map(({ type, value: text }) => [type, Number(text)]),
	);
	return new Date(
		part.year,
		part.month - 1,
		part.day,
		part.hour,
		part.minute,
		part.second,
		date.getMilliseconds(),
	);
};

const afintrixMask = (mask: string) =>
	mask
		.replace(
			/yyyy-mm-dd|(?:yyyy )?mmmm? d{1,2}S?(?:,? ?yyyy)?|d{1,2} mmmm?(?:,? yyyy)?/g,
			'mm/dd/yy',
		)
		.replace(/HH:MM(:ss(?:\.l)?)?/g, (match, seconds: string = '') => `h:MM${seconds}tt`)
		.replace(/\s*Z$/, '');

const dateformat = (value?: Date | string | number, mask = 'mm/dd/yy', ...rest: boolean[]) =>
	original(toEastern(value ?? new Date()), afintrixMask(mask), ...rest);

export default dateformat;
