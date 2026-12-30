import { useToast } from '@n8n/composables/useToast';

import { useCloudPlanStore } from '../cloudPlan.store';
import { getDefaultUpgradeRedirectGuard } from '../registries/upgradeRedirectGuard';
import { useSettingsStore } from '../settings.store';
import type { CloudUpdateLinkSourceType, UTMCampaign } from '../types/pageRedirection';
import { useUsersStore } from '../users.store';

/**
 * Guard consulted before an upgrade redirect. Resolves `true` to proceed, `false`
 * to abort. Required and injected by the caller, so this composable carries no
 * feature dependency of its own (e.g. the AI builder streaming confirmation).
 */
export type UpgradeRedirectGuard = () => Promise<boolean>;

/**
 * Injectable page-redirection composable. The app-facing `usePageRedirectionHelper`
 * wraps this and supplies the guard, which keeps this base free of any feature
 * dependency. A caller that cannot reach the shell — a module package — omits it
 * and gets the guard the shell registered (see `registries/upgradeRedirectGuard`).
 *
 * It lives in `@n8n/stores` rather than `@n8n/composables` because its body is
 * store orchestration end to end — all four stores it reads are in this package,
 * and `@n8n/composables` sits *below* the stores tier (see that package's
 * `packageBoundary.test.ts`), so it cannot reach them.
 */
export function useBasePageRedirectionHelper({ guard }: { guard?: UpgradeRedirectGuard } = {}) {
	const usersStore = useUsersStore();
	const cloudPlanStore = useCloudPlanStore();
	const toast = useToast();
	const settingsStore = useSettingsStore();

	const canAutoLoginToCloudDashboard = () =>
		usersStore.isInstanceOwner && settingsStore.isCloudDeployment;

	/**
	 * `open` reserves the tab in the click so later navigation is not treated as a popup.
	 */
	const goToCloudDashboard = async ({
		redirectionPath,
		mode = 'redirect',
	}: {
		redirectionPath: string;
		mode?: 'open' | 'redirect';
	}): Promise<boolean> => {
		if (!canAutoLoginToCloudDashboard()) {
			return false;
		}

		if (mode === 'redirect') {
			location.href = await cloudPlanStore.generateCloudDashboardAutoLoginLink({
				redirectionPath,
			});
			return true;
		}

		const tab = window.open('', '_blank');
		if (tab) tab.opener = null;
		try {
			const link = await cloudPlanStore.generateCloudDashboardAutoLoginLink({
				redirectionPath,
			});
			if (tab) {
				tab.location.href = link;
			} else {
				location.href = link;
			}
		} catch (error) {
			tab?.close();
			throw error;
		}
		return true;
	};

	/**
	 * If the user is an instance owner in the cloud, it generates an auto-login link to the
	 * Cloud console that redirects the user to the /manage page where they can upgrade to a new n8n version.
	 * Otherwise, it redirect them to our docs.
	 */
	const goToVersions = async () => {
		if (!canAutoLoginToCloudDashboard()) {
			return;
		}

		await goToCloudDashboard({ redirectionPath: '/manage' });
	};

	const goToDashboard = async () => {
		await goToCloudDashboard({ redirectionPath: '/dashboard' });
	};

	/** Afintrix sells no plans: a function that is not part of the workspace says so. */
	const goToUpgrade = async (
		_source: CloudUpdateLinkSourceType,
		_utm_campaign: UTMCampaign,
		_mode: 'open' | 'redirect' = 'open',
	) => {
		const shouldProceed = await (guard ?? getDefaultUpgradeRedirectGuard())();
		if (!shouldProceed) return;

		toast.showMessage({
			type: 'info',
			title: 'Not Available',
			message: 'This function is not part of your Afintrix workspace.',
		});
	};

	return {
		goToCloudDashboard,
		goToDashboard,
		goToVersions,
		goToUpgrade,
	};
}
