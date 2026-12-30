<script lang="ts" setup>
import { computed } from 'vue';
import { type UsersList } from '@n8n/api-types';
import { useI18n } from '@n8n/i18n';
import { formatDay } from '@n8n/composables/easternDate';

const i18n = useI18n();

const props = defineProps<{ data: UsersList['items'][number] }>();
const formattedDate = computed(() =>
	props.data.lastActiveAt ? formatDay(props.data.lastActiveAt) : i18n.baseText('generic.never'),
);
</script>

<template>
	<span>{{ formattedDate }}</span>
</template>
