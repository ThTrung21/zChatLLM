function escapeHtml(value: string): string {
	return value
		.replaceAll("&", "&amp;")
		.replaceAll("<", "&lt;")
		.replaceAll(">", "&gt;")
		.replaceAll('"', "&quot;")
		.replaceAll("'", "&#39;");
}

export function formatChatText(value: string): string {
	const escaped = escapeHtml(value);

	return escaped
		.replace(/\*\*\*([^*]+?)\*\*\*/g, "<strong><em>$1</em></strong>")
		.replace(/\*\*([^*]+?)\*\*/g, "<strong>$1</strong>")
		.replace(/\*([^*]+?)\*/g, "<em>$1</em>")
		.replace(/~~([^~]+?)~~/g, "<del>$1</del>")
		.replace(/`([^`]+?)`/g, "<code>$1</code>")
		.replace(/\n/g, "<br>");
}
