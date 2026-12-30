import MessageWithButtons from '@n8n/chat/components/MessageWithButtons.vue';
import { MessageComponentKey } from '@n8n/chat/constants/messageComponents';
import type { ChatOptions } from '@n8n/chat/types';

export const defaultOptions: ChatOptions = {
	webhookUrl: 'http://localhost:5678',
	webhookConfig: {
		method: 'POST',
		headers: {},
	},
	target: '#n8n-chat',
	mode: 'window',
	loadPreviousSession: true,
	chatInputKey: 'chatInput',
	chatSessionKey: 'sessionId',
	defaultLanguage: 'en',
	showWelcomeScreen: false,
	initialMessages: ['Hello.', 'How can I assist you today?'],
	i18n: {
		en: {
			title: 'Hello',
			subtitle: 'Start a chat.',
			footer: '',
			getStarted: 'New Conversation',
			inputPlaceholder: 'Type your question',
			closeButtonTooltip: 'Close chat',
			repostButton: 'Repost message',
			reuseButton: 'Reuse message',
		},
	},
	theme: {},
	enableStreaming: false,
	messageComponents: {
		[MessageComponentKey.WITH_BUTTONS]: MessageWithButtons,
	},
};

export const defaultMountingTarget = '#n8n-chat';
