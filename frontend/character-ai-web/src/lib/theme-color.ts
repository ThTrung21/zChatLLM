export const themeColors = [
	{
		id: "violet",
		label: "Violet",
		primary: "oklch(0.541 0.281 293.009)",
		foreground: "oklch(0.985 0 0)",
	},
	{
		id: "blue",
		label: "Blue",
		primary: "oklch(0.546 0.245 262.881)",
		foreground: "oklch(0.985 0 0)",
	},
	{
		id: "cyan",
		label: "Cyan",
		primary: "oklch(0.609 0.126 221.723)",
		foreground: "oklch(0.145 0 0)",
	},
	{
		id: "emerald",
		label: "Emerald",
		primary: "oklch(0.596 0.145 163.225)",
		foreground: "oklch(0.985 0 0)",
	},
	{
		id: "amber",
		label: "Amber",
		primary: "oklch(0.666 0.179 58.318)",
		foreground: "oklch(0.145 0 0)",
	},
	{
		id: "rose",
		label: "Rose",
		primary: "oklch(0.586 0.253 17.585)",
		foreground: "oklch(0.985 0 0)",
	},
] as const;

export type ThemeColorId = (typeof themeColors)[number]["id"];

const themeColorStorageKey = "chatllm-theme-color";
const defaultThemeColor: ThemeColorId = "violet";

export function getSavedThemeColor(): ThemeColorId {
	const savedColor = localStorage.getItem(themeColorStorageKey);
	const isSupported = themeColors.some((color) => color.id === savedColor);

	return isSupported ? (savedColor as ThemeColorId) : defaultThemeColor;
}

export function applyThemeColor(colorId: ThemeColorId) {
	const color =
		themeColors.find((option) => option.id === colorId) ??
		themeColors.find((option) => option.id === defaultThemeColor)!;
	const root = document.documentElement;

	root.style.setProperty("--primary", color.primary);
	root.style.setProperty("--primary-foreground", color.foreground);
	root.style.setProperty("--ring", color.primary);
	root.dataset.themeColor = color.id;
}

export function saveThemeColor(colorId: ThemeColorId) {
	localStorage.setItem(themeColorStorageKey, colorId);
	applyThemeColor(colorId);
}

export function initializeThemeColor() {
	applyThemeColor(getSavedThemeColor());
}
