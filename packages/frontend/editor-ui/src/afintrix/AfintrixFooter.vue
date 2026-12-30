<script lang="ts" setup>
import { COPYRIGHT } from './copyright';
</script>

<template>
	<footer :class="$style.footer">{{ COPYRIGHT }}</footer>
</template>

<style lang="scss" module>
.footer {
	padding: 12px 16px;
	text-align: center;
	font-size: 12px;
	line-height: 1.5;
	color: var(--ax-muted);
	background-color: var(--ax-canvas);
}
</style>
