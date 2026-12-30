const countFormat = new Intl.NumberFormat();
const compactFormat = new Intl.NumberFormat(undefined, {
	notation: 'compact',
	maximumFractionDigits: 1,
});
// One call can cost a fraction of a cent, so small amounts keep up to four decimals.
const smallUsdFormat = new Intl.NumberFormat(undefined, {
	style: 'currency',
	currency: 'USD',
	minimumFractionDigits: 2,
	maximumFractionDigits: 4,
});
const usdFormat = new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD' });

export function formatCount(value: number): string {
	return countFormat.format(value);
}

/** Token counts get large, so the cards show them short, such as `1.2M`. */
export function formatCompact(value: number): string {
	return compactFormat.format(value);
}

/** An estimated cost in US dollars. */
export function formatUsd(value: number): string {
	return (Math.abs(value) < 1 ? smallUsdFormat : usdFormat).format(value);
}

/** A time of a call, in Eastern time. */
export function formatDateTime(isoDate: string): string {
	return formatEasternDateTime(isoDate);
}

/** A duration in seconds, such as `1.5 s`. */
export function formatSeconds(milliseconds: number): string {
	return `${countFormat.format(Math.round(milliseconds / 100) / 10)} s`;
}

/** A UTC day, `YYYY-MM-DD`, as the server groups the calls. */
export function formatUtcDay(isoDay: string): string {
	return formatDay(isoDay);
}import { formatDateTime as formatEasternDateTime, formatDay } from '@n8n/composables/easternDate';

