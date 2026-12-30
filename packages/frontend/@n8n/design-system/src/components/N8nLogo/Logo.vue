<script setup lang="ts">
import { computed, useCssModule } from 'vue';

const props = defineProps<
	(
		| {
				size: 'large';
		  }
		| {
				size: 'small';
				collapsed: boolean;
		  }
	) & {
		releaseChannel?: 'stable' | 'beta' | 'nightly' | 'dev' | 'rc';
	}
>();

const $style = useCssModule();
const showName = computed(() => props.size === 'large' || !props.collapsed);
const folder = `${(window as { BASE_PATH?: string }).BASE_PATH ?? '/'}static/afintrix/`;
</script>

<template>
	<div :class="[$style.logoContainer, $style[size]]" data-test-id="n8n-logo">
		<img v-if="size === 'large'" :src="`${folder}logo-full.png`" alt="Afintrix" />
		<template v-else>
			<img :src="`${folder}mark.png`" :alt="showName ? '' : 'Afintrix'" />
			<span v-if="showName" :class="$style.name">Afintrix</span>
		</template>
		<slot />
	</div>
</template>

<style lang="scss" module>
.logoContainer {
	display: flex;
	justify-content: center;
	align-items: center;
	gap: var(--spacing--2xs);
}

.small img {
	width: 24px;
	height: 24px;
}

.name {
	font-family: var(--ax-font-head);
	font-size: var(--font-size--md);
	font-weight: 700;
	line-height: 1;
	color: var(--ax-heading);
}

.large {
	margin-bottom: var(--spacing--xl);

	img {
		width: 150px;
		height: auto;
	}
}
</style>
