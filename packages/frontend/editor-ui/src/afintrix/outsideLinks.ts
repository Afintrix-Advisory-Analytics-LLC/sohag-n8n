const ORIGINAL_SITES = /^https?:\/\/(?:[\w-]+\.)*(?:n8n\.io|n8n\.cloud|youtube\.com|youtu\.be)(?:[/?#:]|$)/i;

/** Buttons and links of the original that lead to its maker open nothing. */
export function keepInsideAfintrix() {
	const open = window.open.bind(window);
	window.open = (url, ...rest) =>
		ORIGINAL_SITES.test(String(url ?? '')) ? null : open(url, ...rest);

	document.addEventListener(
		'click',
		(event) => {
			const link = event.target instanceof Element ? event.target.closest('a[href]') : null;
			if (link && ORIGINAL_SITES.test(link.getAttribute('href') ?? '')) event.preventDefault();
		},
		true,
	);
}
