<script lang="ts" setup>
import BaseLayout from './BaseLayout.vue';
import AfintrixFooter from '@/afintrix/AfintrixFooter.vue';
import AppSidebar from '@/app/components/app/AppSidebar.vue';
</script>

<template>
	<BaseLayout>
		<template #sidebar>
			<AppSidebar />
		</template>
		<RouterView />
		<template #footer>
			<AfintrixFooter />
		</template>
	</BaseLayout>
</template>
