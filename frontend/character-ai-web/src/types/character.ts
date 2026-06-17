export interface Conversation {
	id: string;
	title: string;
}

export interface Character {
	id: string;
	name: string;
	image: string;
	description?: string;
	recentConversations: Conversation[];
}
