<script setup lang="ts">
import { COPYRIGHT } from './copyright';
import { watchEffect } from 'vue';
import './auth.css';

const props = withDefaults(
	defineProps<{
		title: string;
		pageTitle?: string;
		text?: string;
		lead?: string;
		notice?: string;
	}>(),
	{ pageTitle: '', text: '', lead: '', notice: '' },
);

watchEffect(() => {
	document.title = `Afintrix - ${props.pageTitle || props.title}`;
});

const CAPABILITIES = [
	'Visual workflow editor and reusable templates',
	'Application connectors and custom API requests',
	'Scheduled, app event, and webhook triggers',
	'Conditional branching and loop processing',
	'Data mapping, transformation, and custom code',
	'Credential management for integrations',
	'Execution history and troubleshooting',
	'Error-handling workflows and retry settings',
];

const POLICIES = [
	['Privacy Policy And Data Use Disclaimer', 'privacy-policy-and-data-use-disclaimer'],
	['Terms of Service', 'terms-of-service-policy'],
	['Cookies and Tracking Technologies', 'cookies-and-tracking-technologies-policy'],
	['Accessibility Statement', 'accessibility-statement-policy'],
];

const logo = `${window.BASE_PATH ?? '/'}static/afintrix/logo-full.png`;
</script>

<template>
	<div class="afx-a">
		<aside class="afx-a-brand">
			<div class="afx-a-pitch">
				<p class="afx-a-tagline">Financial Oversight, Governance, and Business Advisory Support</p>
				<div class="afx-a-app">
					<h2>Workflow Automation and Systems Integration</h2>
					<p>Coordinate recurring business processes across connected applications.</p>
					<ul class="afx-a-caps">
						<li v-for="capability in CAPABILITIES" :key="capability">{{ capability }}</li>
					</ul>
				</div>
			</div>
		</aside>
		<main class="afx-a-main">
			<div class="afx-a-col">
				<img class="afx-a-logo" :src="logo" alt="Afintrix" />
				<div class="afx-a-intro">
					<h1>{{ title }}</h1>
					<p v-if="text">{{ text }}</p>
				</div>
				<div class="afx-a-card">
					<p v-if="lead" class="afx-a-lead">{{ lead }}</p>
					<p v-if="notice" class="afx-a-notice">{{ notice }}</p>
					<div :class="{ 'afx-a-form': lead }"><slot /></div>
				</div>
				<footer class="afx-a-foot">
					<p>{{ COPYRIGHT }}</p>
					<nav aria-label="Policies">
						<a
							v-for="[label, page] in POLICIES"
							:key="page"
							:href="`https://afintrix.com/${page}/`"
							target="_blank"
							rel="noopener noreferrer"
							>{{ label }}</a
						>
					</nav>
				</footer>
			</div>
		</main>
	</div>
</template>
