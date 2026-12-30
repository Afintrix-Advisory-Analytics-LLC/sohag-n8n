import type { EnterpriseEditionFeatureValue } from '@/Interface';

type Licensed = Partial<Record<EnterpriseEditionFeatureValue, unknown>>;

// Pages that only offer a paid plan of the original when none of these functions is licensed.
const PAGES: Array<[string, EnterpriseEditionFeatureValue[]]> = [
	['/home/variables', ['variables']],
	['/settings/roles', ['customRoles']],
	['/settings/project-roles', ['customRoles']],
	['/settings/instance-roles', ['customRoles']],
	['/settings/authentication', ['saml', 'oidc', 'ldap']],
	['/settings/sso', ['saml', 'oidc']],
	['/settings/ldap', ['ldap']],
	['/settings/security', ['mfaEnforcement', 'personalSpacePolicy', 'dataRedaction']],
	['/settings/external-secrets', ['externalSecrets']],
	['/settings/environments', ['sourceControl']],
	['/settings/promotions', ['sourceControl']],
	['/settings/workers', ['workerView']],
	['/settings/log-streaming', ['logStreaming']],
];
// Pages of the original maker.
const NEVER = ['/settings/usage', '/settings/community-nodes', '/templates', '/resource-center'];

const under = (path: string, page: string) => path === page || path.startsWith(`${page}/`);

export const isPageIncluded = (path: string, licensed: Licensed) => {
	if (NEVER.some((page) => under(path, page))) return false;
	const entry = PAGES.find(([page]) => under(path, page));
	return !entry || entry[1].some((feature) => licensed[feature]);
};
