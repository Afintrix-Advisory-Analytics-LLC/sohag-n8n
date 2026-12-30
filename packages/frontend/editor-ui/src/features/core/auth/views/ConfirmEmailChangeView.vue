<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';

import AuthFrame from '@/afintrix/AuthFrame.vue';
import { useI18n } from '@n8n/i18n';
import { useToast } from '@n8n/composables/useToast';
import { useUsersStore } from '@n8n/stores/users.store';

import { VIEWS } from '@n8n/frontend-constants/views';

const usersStore = useUsersStore();

const locale = useI18n();
const toast = useToast();
const router = useRouter();

const loading = ref(false);
const ready = ref(false);
const newEmail = ref('');

const getToken = () => {
	const { token } = router.currentRoute.value.query;
	return typeof token === 'string' && token.length > 0 ? token : null;
};

const onConfirm = async () => {
	const token = getToken();
	if (!token) return;

	try {
		loading.value = true;
		await usersStore.confirmEmailChange({ token });

		toast.showMessage({
			type: 'success',
			title: locale.baseText('auth.confirmEmailChange.success.title'),
			message: locale.baseText('auth.confirmEmailChange.success.message'),
		});

		// ponytail: end the session so the /signin guest guard renders sign-in.
		// A failed /logout call lands in the catch below with a generic error toast;
		// scope the catch if that mislabel is ever hit in practice.
		await usersStore.logout();
		await router.push({ name: VIEWS.SIGNIN });
	} catch (error) {
		toast.showError(error, locale.baseText('auth.confirmEmailChange.error'));
	}
	loading.value = false;
};

onMounted(async () => {
	const token = getToken();
	if (!token) {
		toast.showError(
			new Error(locale.baseText('auth.confirmEmailChange.missingTokenError')),
			locale.baseText('auth.confirmEmailChange.error'),
		);
		void router.replace({ name: VIEWS.SIGNIN });
		return;
	}

	try {
		// The mutating step runs on confirm, so an email-scanner GET of this link
		// only resolves the token here and never applies the change.
		const resolved = await usersStore.resolveEmailChangeToken({ token });
		newEmail.value = resolved.email;
		ready.value = true;
	} catch (error) {
		toast.showError(error, locale.baseText('auth.confirmEmailChange.tokenValidationError'));
		void router.replace({ name: VIEWS.SIGNIN });
	}
});
</script>

<template>
	<AuthFrame
		:title="locale.baseText('auth.confirmEmailChange.title')"
		:lead="
			ready
				? locale.baseText('auth.confirmEmailChange.message', { interpolate: { newEmail } })
				: ''
		"
	>
		<button
			v-if="ready"
			type="button"
			class="afx-a-btn"
			:disabled="loading"
			data-test-id="confirm-email-change-button"
			@click="onConfirm"
		>
			{{ locale.baseText('auth.confirmEmailChange.button') }}
		</button>
	</AuthFrame>
</template>
