export const fontSizes = [10, 12, 14, 16, 18, 20, 22] as const;

export type ChatFontSize = (typeof fontSizes)[number];

const chatFontStorageKey = "chatllm-chat-font-size";

const defaultChatFontSize: ChatFontSize = 14;

export function getSavedChatFontSize(): ChatFontSize {
	const saved = Number(localStorage.getItem(chatFontStorageKey));

	return fontSizes.includes(saved as ChatFontSize)
		? (saved as ChatFontSize)
		: defaultChatFontSize;
}

export function applyChatFontSize(fontSize: ChatFontSize) {
	document.documentElement.style.setProperty(
		"--chat-font-size",
		`${fontSize}px`,
	);
}

export function saveChatFontSize(fontSize: ChatFontSize) {
	localStorage.setItem(chatFontStorageKey, String(fontSize));

	applyChatFontSize(fontSize);
}

export function initializeChatFontSize() {
	applyChatFontSize(getSavedChatFontSize());
}
