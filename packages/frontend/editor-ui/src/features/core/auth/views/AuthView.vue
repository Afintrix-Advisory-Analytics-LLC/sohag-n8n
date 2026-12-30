<script setup lang="ts">
import { computed } from 'vue';
import type { FormFieldValueUpdate, IFormBoxConfig } from '@/Interface';
import type { EmailOrLdapLoginIdAndPassword } from './SigninView.vue';

import AuthFrame from '@/afintrix/AuthFrame.vue';
import { createFormEventBus, N8nFormInputs, N8nLink } from '@n8n/design-system';

const props = withDefaults(
	defineProps<{
		/** The standard form box. Omit it when the default slot renders the card instead. */
		form?: IFormBoxConfig;
		formLoading?: boolean;
		subtitle?: string;
		title?: string;
		pageTitle?: string;
		lead?: string;
		notice?: string;
	}>(),
	{
		form: undefined,
		formLoading: false,
		subtitle: undefined,
		title: undefined,
		pageTitle: undefined,
		lead: undefined,
		notice: undefined,
	},
);

const emit = defineEmits<{
	update: [FormFieldValueUpdate];
	submit: [values: EmailOrLdapLoginIdAndPassword];
	secondaryClick: [];
}>();

const formBus = createFormEventBus();

const heading = computed(() => props.title ?? props.form?.title ?? '');

const onUpdate = (e: FormFieldValueUpdate) => {
	emit('update', e);
};

const onSubmit = (data: unknown) => {
	emit('submit', data as EmailOrLdapLoginIdAndPassword);
};
</script>

<template>
	<AuthFrame
		:title="heading"
		:page-title="pageTitle"
		:text="subtitle"
		:lead="lead"
		:notice="notice"
	>
		<slot>
			<div v-if="form" class="n8n-form-box" data-test-id="auth-form">
				<div class="afx-a-fields">
					<N8nFormInputs
						:inputs="form.inputs"
						:event-bus="formBus"
						:column-view="true"
						@update="onUpdate"
						@submit="onSubmit"
					/>
				</div>
				<p v-if="form.redirectText && form.redirectLink" class="afx-a-row">
					<N8nLink :to="form.redirectLink" :underline="false">{{ form.redirectText }}</N8nLink>
				</p>
				<button
					v-if="form.buttonText"
					type="button"
					class="afx-a-btn"
					data-test-id="form-submit-button"
					:disabled="formLoading"
					@click="formBus.emit('submit')"
				>
					{{ form.buttonText }}
				</button>
			</div>
		</slot>
	</AuthFrame>
</template>
