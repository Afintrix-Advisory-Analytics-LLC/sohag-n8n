<script setup lang="ts">
import type { IFormInputs, InputAutocompletePropType } from '@/Interface';
import AuthFrame from '@/afintrix/AuthFrame.vue';
import {
	MFA_AUTHENTICATION_RECOVERY_CODE_INPUT_MAX_LENGTH,
	MFA_AUTHENTICATION_CODE_INPUT_MAX_LENGTH,
	MFA_FORM,
} from '@/app/constants';
import { mfaEventBus } from '../auth.eventBus';
import { computed, onMounted, ref, watch } from 'vue';
import { useI18n } from '@n8n/i18n';
import { toRefs } from '@vueuse/core';

import { N8nFormInputs } from '@n8n/design-system';
// ---------------------------------------------------------------------------
// #region Props
// ---------------------------------------------------------------------------

const props = defineProps<{
	reportError: boolean;
	/** True while the parent verifies the submitted code. */
	verifying: boolean;
}>();

// #endregion

// ---------------------------------------------------------------------------
// #region Reactive properties
// ---------------------------------------------------------------------------

const hasAnyChanges = ref(false);
const formBus = ref(mfaEventBus);
const showRecoveryCodeForm = ref(false);
const formError = ref('');
const { reportError } = toRefs(props);
const mfaFormRef = ref<{ $el?: HTMLElement } | null>(null);

// ---------------------------------------------------------------------------
// #region Composable
// ---------------------------------------------------------------------------

const i18 = useI18n();

// #endregion

// ---------------------------------------------------------------------------
// #region Emit
// ---------------------------------------------------------------------------

const emit = defineEmits<{
	onFormChanged: [formField: string];
	onBackClick: [formField: string];
	submit: [{ mfaCode: string; mfaRecoveryCode: string }];
}>();

// #endregion

// ---------------------------------------------------------------------------
// #region Methods
// ---------------------------------------------------------------------------

const formField = (
	name: string,
	label: string,
	placeholder: string,
	maxlength: number,
	focus = true,
	autocomplete: InputAutocompletePropType = 'off',
) => {
	return {
		name,
		initialValue: '',
		properties: {
			label,
			placeholder,
			maxlength,
			capitalize: true,
			validateOnBlur: false,
			focusInitially: focus,
			autocomplete,
		},
	};
};

const onRecoveryCodeClick = () => {
	// Do not change the form while the parent verifies the code that the user sent.
	if (props.verifying) return;

	formError.value = '';
	showRecoveryCodeForm.value = true;
	hasAnyChanges.value = false;
	emit('onFormChanged', MFA_FORM.MFA_RECOVERY_CODE);
};

const onBackClick = () => {
	if (!showRecoveryCodeForm.value) {
		emit('onBackClick', MFA_FORM.MFA_TOKEN);
		return;
	}

	showRecoveryCodeForm.value = false;
	hasAnyChanges.value = true;
	emit('onBackClick', MFA_FORM.MFA_RECOVERY_CODE);
	focusMfaCodeAfterPasswordManager();
};

const onSubmit = (formData: unknown) => {
	const data = formData as { mfaCode: string; mfaRecoveryCode: string };

	formError.value = !showRecoveryCodeForm.value
		? i18.baseText('mfa.code.invalid')
		: i18.baseText('mfa.recovery.invalid');
	emit('submit', data);
};

const focusMfaCodeAfterPasswordManager = () => {
	setTimeout(() => {
		if (mfaFormRef.value) {
			const container = mfaFormRef.value.$el;
			if (!container) return;
			const inputElement = container.querySelector('input[name="mfaCode"]') as HTMLInputElement;
			if (inputElement) {
				inputElement.focus();
			}
		}
	}, 200);
};

const onInput = ({ target: { value, name } }: { target: { value: string; name: string } }) => {
	const isSubmittingMfaCode = name === 'mfaCode';
	const inputValidLength = isSubmittingMfaCode
		? MFA_AUTHENTICATION_CODE_INPUT_MAX_LENGTH
		: MFA_AUTHENTICATION_RECOVERY_CODE_INPUT_MAX_LENGTH;

	if (value.length !== inputValidLength) {
		hasAnyChanges.value = false;
		return;
	}

	hasAnyChanges.value = true;

	const dataToSubmit = isSubmittingMfaCode
		? { mfaCode: value, mfaRecoveryCode: '' }
		: { mfaCode: '', mfaRecoveryCode: value };

	onSubmit(dataToSubmit);
};

const mfaRecoveryCodeFieldWithDefaults = () => {
	return formField(
		'mfaRecoveryCode',
		i18.baseText('mfa.recovery.input.label'),
		i18.baseText('mfa.recovery.input.placeholder'),
		MFA_AUTHENTICATION_RECOVERY_CODE_INPUT_MAX_LENGTH,
	);
};

const mfaCodeFieldWithDefaults = () => {
	return formField(
		'mfaCode',
		i18.baseText('mfa.code.input.label'),
		i18.baseText('mfa.code.input.placeholder'),
		MFA_AUTHENTICATION_CODE_INPUT_MAX_LENGTH,
		false,
		'one-time-code',
	);
};

// Disable the field during verification. This tells the user that the code was sent.
const formInputs = computed<IFormInputs>(() => {
	const field = showRecoveryCodeForm.value
		? mfaRecoveryCodeFieldWithDefaults()
		: mfaCodeFieldWithDefaults();
	return [{ ...field, properties: { ...field.properties, disabled: props.verifying } }];
});

const onSaveClick = () => {
	formBus.value.emit('submit');
};

// A disabled field loses the focus. If the verification fails, focus the field again
// and select the code, so that the user can type a new code immediately.
watch(
	() => props.verifying,
	(verifying) => {
		if (verifying) return;
		const name = showRecoveryCodeForm.value ? 'mfaRecoveryCode' : 'mfaCode';
		const input = mfaFormRef.value?.$el?.querySelector<HTMLInputElement>(`input[name="${name}"]`);
		input?.focus();
		input?.select();
	},
	{ flush: 'post' },
);

// #endregion

// ---------------------------------------------------------------------------
// #region Lifecycle hooks
// ---------------------------------------------------------------------------

onMounted(() => {
	focusMfaCodeAfterPasswordManager();
});

// #endregion
</script>

<template>
	<AuthFrame
		:title="
			showRecoveryCodeForm
				? i18.baseText('mfa.recovery.modal.title')
				: i18.baseText('mfa.code.modal.title')
		"
	>
		<div class="afx-a-fields">
			<N8nFormInputs
				ref="mfaFormRef"
				data-test-id="mfa-login-form"
				:inputs="formInputs"
				:event-bus="formBus"
				@input="onInput"
				@submit="onSubmit"
			/>
		</div>
		<p v-if="reportError" class="afx-a-msg afx-a-msg--error">{{ formError }}</p>
		<p v-if="!showRecoveryCodeForm" class="afx-a-row">
			<button
				type="button"
				class="afx-a-link"
				data-test-id="mfa-enter-recovery-code-button"
				:disabled="verifying"
				@click="onRecoveryCodeClick"
			>
				{{
					i18.baseText(
						reportError ? 'mfa.recovery.input.info.action' : 'mfa.code.input.info.action',
					)
				}}
			</button>
		</p>
		<button
			type="button"
			class="afx-a-btn"
			:disabled="verifying || !hasAnyChanges"
			@click="onSaveClick"
		>
			{{
				showRecoveryCodeForm
					? i18.baseText('mfa.recovery.button.verify')
					: i18.baseText('mfa.code.button.continue')
			}}
		</button>
		<button
			type="button"
			class="afx-a-btn afx-a-btn--alt"
			:disabled="verifying"
			@click="onBackClick"
		>
			{{ i18.baseText('mfa.button.back') }}
		</button>
	</AuthFrame>
</template>
