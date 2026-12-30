/** Dates on every page are Eastern time, written as 12/30/26 and 6:30pm. */
export const TIME_ZONE = 'America/New_York';

type DateInput = Date | string | number;

const dateFormat = new Intl.DateTimeFormat('en-US', {
	timeZone: TIME_ZONE,
	year: '2-digit',
	month: '2-digit',
	day: '2-digit',
});

const timeFormat = (seconds: boolean) =>
	new Intl.DateTimeFormat('en-US', {
		timeZone: TIME_ZONE,
		hour: 'numeric',
		minute: '2-digit',
		...(seconds && { second: '2-digit' }),
	});

export const formatDate = (value: DateInput) => dateFormat.format(new Date(value));

export const formatTime = (value: DateInput, seconds = false) =>
	timeFormat(seconds)
		.format(new Date(value))
		.replace(/\s?([AP])M$/, (_match, letter: string) => `${letter.toLowerCase()}m`);

export const formatDateTime = (value: DateInput) => `${formatDate(value)} ${formatTime(value)}`;

/** A calendar day such as `2026-12-30`, which has no time zone. */
export const formatDay = (isoDay: string) => {
	const [year, month, day] = isoDay.slice(0, 10).split('-');
	return `${month}/${day}/${year.slice(-2)}`;
};
