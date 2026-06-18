<script setup lang="ts">
import {
	ChevronLeft,
	ChevronRight,
	RefreshCcw,
	Ellipsis,
	Pencil,
	Trash2,
	Undo2,
} from "@lucide/vue";
import {
	PopoverContent,
	PopoverPortal,
	PopoverRoot,
	PopoverTrigger,
} from "reka-ui";
import { Button } from "@/components/ui/button";
import ChatAvatar from "./ChatAvatar.vue";
import ChatBubble from "./ChatBubble.vue";

const props = withDefaults(
	defineProps<{
		role: "user" | "assistant";
		content: string;
		avatar?: string;
		replyCount?: number;
		replyIndex?: number;
		isLatestNode?: boolean;
		showActions?: boolean;
	}>(),
	{
		replyCount: 1,
		replyIndex: 0,
		isLatestNode: true,
		showActions: true,
	},
);
const replyLimit = 30;
const emit = defineEmits<{
	"previous-reply": [];
	"next-reply": [];
	"regenerate-reply": [];
	"rollback-reply": [];
}>();
</script>
<template>
	<div
		:class="[
			'flex gap-3',
			role === 'user' ? 'justify-end' : 'justify-start',
		]"
	>
		<template v-if="role === 'assistant'">
			<ChatAvatar :src="avatar" />
		</template>

		<div
			:class="[
				'flex max-w-[80%] flex-col',
				role === 'user' ? 'items-end' : 'items-start',
			]"
		>
			<ChatBubble :role="role">
				{{ content }}
			</ChatBubble>

			<div
				v-if="role === 'assistant' && props.showActions"
				class="mt-2 flex h-8 items-center gap-1 text-muted-foreground"
			>
				<Button
					v-if="props.replyCount <= 1"
					variant="ghost"
					size="icon"
					class="size-8"
					aria-label="Regenerate reply"
					title="Regenerate reply"
					@click="emit('regenerate-reply')"
				>
					<RefreshCcw class="size-4" />
				</Button>

				<template v-else>
					<Button
						variant="ghost"
						size="icon"
						class="size-8"
						:disabled="props.replyIndex === 0"
						aria-label="Previous reply"
						title="Previous reply"
						@click="emit('previous-reply')"
					>
						<ChevronLeft class="size-4" />
					</Button>

					<span class="min-w-8 text-center text-xs tabular-nums">
						{{ props.replyIndex + 1 }}/{{ props.replyCount }}
					</span>

					<Button
						v-if="
							replyIndex !== replyCount - 1 ||
							replyCount < replyLimit
						"
						variant="ghost"
						size="icon"
						class="size-8"
						:aria-label="
							props.replyIndex === props.replyCount - 1
								? 'Regenerate reply'
								: 'Next reply'
						"
						:title="
							props.replyIndex === props.replyCount - 1
								? 'Regenerate reply'
								: 'Next reply'
						"
						@click="
							props.replyIndex === props.replyCount - 1
								? emit('regenerate-reply')
								: emit('next-reply')
						"
					>
						<RefreshCcw
							v-if="props.replyCount === 1"
							class="size-4"
						/>
						<ChevronRight
							v-if="props.replyIndex < replyLimit"
							class="size-4"
						/>
					</Button>
					<!-- quick setting popup for a reply -->
					<!-- <Button variant="ghost" size="icon" class="size-8"
						><Ellipsis class="size-4"/>
					</Button> -->

					<PopoverRoot>
						<PopoverTrigger
							variant="ghost"
							size="icon"
							class="size-8"
						>
							<Ellipsis class="size-4" />
						</PopoverTrigger>
						<!-- <PopoverAnchor /> -->
						<PopoverPortal>
							<PopoverContent
								side="right"
								align="start"
								:side-offset="2"
								class="w-48 p-1 bg-muted"
							>
								<button
									class="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-accent"
									@click=""
								>
									<Pencil class="size-4" />
									<span>Edit</span>
								</button>

								<button
									v-if="!props.isLatestNode"
									class="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-accent"
									@click="emit('rollback-reply')"
								>
									<Undo2 class="size-4" />
									<span>Rollback to here</span>
								</button>

								<div class="my-1 border-t" />
								<!-- Remove reply and go back 1 node-->
								<button
									class="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm text-destructive hover:bg-destructive/10"
									@click=""
								>
									<Trash2 class="size-4" />
									<span>Remove from chat</span>
								</button>
							</PopoverContent>
						</PopoverPortal>
					</PopoverRoot>
				</template>
			</div>
		</div>
		<template v-if="role === 'user'">
			<ChatAvatar :src="avatar" />
		</template>
	</div>
</template>
