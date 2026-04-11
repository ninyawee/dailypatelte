import type { TransitionConfig } from 'svelte/transition';

/**
 * Hero reveal: fly up + scale in combined.
 * Used for the Lady Silhouette entrance.
 */
export function heroReveal(
	_node: Element,
	{ delay = 0, duration = 500 }: { delay?: number; duration?: number } = {}
): TransitionConfig {
	return {
		delay,
		duration,
		css: (t: number) => {
			const eased = t;
			return `
				opacity: ${eased};
				transform: translateY(${(1 - eased) * 40}px) scale(${0.9 + eased * 0.1});
			`;
		}
	};
}
