<script setup lang="ts">
import { reactive, ref } from 'vue';
import { useRouter } from 'vue-router';

import { useToast } from '@n8n/composables/useToast';
import { useI18n } from '@n8n/i18n';
import { createPasswordRules } from '@n8n/design-system';

import { useSettingsStore } from '@n8n/stores/settings.store';
import { useUsersStore } from '@n8n/stores/users.store';

import type { IFormBoxConfig } from '@/Interface';
import { VIEWS } from '@n8n/frontend-constants/views';

import AuthView from './AuthView.vue';

const settingsStore = useSettingsStore();
const usersStore = useUsersStore();

const toast = useToast();
const locale = useI18n();
const router = useRouter();

const passwordMinLength = settingsStore.userManagement.passwordMinLength ?? 8;
const loading = ref(false);
const formConfig: IFormBoxConfig = reactive({
	title: 'Set Up Administrator Account',
	buttonText: locale.baseText('auth.setup.next'),
	inputs: [
		{
			name: 'email',
			properties: {
				label: locale.baseText('auth.email'),
				type: 'email',
				required: true,
				validationRules: [{ name: 'VALID_EMAIL' }],
				autocomplete: 'email',
				capitalize: true,
			},
		},
		{
			name: 'firstName',
			properties: {
				label: locale.baseText('auth.firstName'),
				maxlength: 32,
				required: true,
				autocomplete: 'given-name',
				capitalize: true,
			},
		},
		{
			name: 'lastName',
			properties: {
				label: locale.baseText('auth.lastName'),
				maxlength: 32,
				required: true,
				autocomplete: 'family-name',
				capitalize: true,
			},
		},
		{
			name: 'password',
			properties: {
				label: locale.baseText('auth.password'),
				type: 'password',
				required: true,
				validationRules: [createPasswordRules(passwordMinLength)],
				infoText: locale.baseText('auth.defaultPasswordRequirements', {
					interpolate: { minimum: passwordMinLength },
				}),
				autocomplete: 'new-password',
				capitalize: true,
			},
		},
	],
});

const onSubmit = async (values: { [key: string]: string | boolean }) => {
	try {
		const forceRedirectedHere = settingsStore.showSetupPage;
		loading.value = true;
		await usersStore.createOwner(
			values as { firstName: string; lastName: string; email: string; password: string },
		);
		if (forceRedirectedHere) {
			// Route through root so the guard can land the new owner on Instance AI when enabled.
			await router.push('/');
		} else {
			await router.push({ name: VIEWS.USERS_SETTINGS });
		}
	} catch (error) {
		toast.showError(error, locale.baseText('auth.setup.settingUpOwnerError'));
	}
	loading.value = false;
};
</script>

<template>
	<AuthView
		subtitle="Create the administrator account for this Afintrix workspace."
		notice="Authorized Afintrix users only."
		:form="formConfig"
		:form-loading="loading"
		data-test-id="setup-form"
		@submit="onSubmit"
	/>
</template>
