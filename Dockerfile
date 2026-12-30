# Afintrix Workflow Automation and Systems Integration.
# Builds the pages from this source and places them on the official image of the same version.
# docker/images/n8n/Dockerfile is the file of the original maker and is not used here.
ARG N8N_VERSION=3.8.0

FROM node:26.15.1-bookworm AS pages
WORKDIR /src
ENV CI=true NODE_OPTIONS=--max-old-space-size=5120
RUN npm install -g pnpm@12.29.0
COPY . .
# The install step of the original expects a Git folder.
RUN --mount=type=cache,target=/pnpm-store git init -q . && pnpm config set store-dir /pnpm-store --global && pnpm install --frozen-lockfile --trust-lockfile --filter n8n-editor-ui...
RUN node afintrix/apply.mjs pages . \
	&& pnpm turbo run build --filter=n8n-editor-ui --concurrency=2 \
	&& mkdir packages/frontend/editor-ui/dist/static/afintrix-chat \
	&& cp packages/frontend/@n8n/chat/dist/chat.bundle.umd.js packages/frontend/@n8n/chat/dist/style.css \
		packages/frontend/editor-ui/dist/static/afintrix-chat/

FROM n8nio/n8n:${N8N_VERSION}
USER root
RUN rm -rf /usr/local/lib/node_modules/n8n/node_modules/n8n-editor-ui/dist/*
COPY --from=pages /src/packages/frontend/editor-ui/dist/ /usr/local/lib/node_modules/n8n/node_modules/n8n-editor-ui/dist/
COPY afintrix /tmp/afintrix
RUN node /tmp/afintrix/apply.mjs server /usr/local/lib/node_modules/n8n && rm -rf /tmp/afintrix
COPY LICENSE.md LICENSE_EE.md NOTICE-AFINTRIX.md /usr/local/share/licenses/n8n/
ENV TZ=America/New_York \
	GENERIC_TIMEZONE=America/New_York \
	N8N_DIAGNOSTICS_ENABLED=false \
	N8N_VERSION_NOTIFICATIONS_ENABLED=false \
	N8N_VERSION_NOTIFICATIONS_WHATS_NEW_ENABLED=false \
	N8N_TEMPLATES_ENABLED=false \
	N8N_PERSONALIZATION_ENABLED=false \
	N8N_HIRING_BANNER_ENABLED=false \
	N8N_DYNAMIC_BANNERS_ENABLED=false \
	N8N_HIDE_USAGE_PAGE=true \
	N8N_COMMUNITY_PACKAGES_ENABLED=false \
	N8N_LICENSE_AUTO_RENEW_ENABLED=false \
	N8N_DISABLED_MODULES=instance-ai,mcp-discovery,mcp-registry,model-catalog
USER node
