export const themeColors = [
	{
		id: "violet",
		label: "Violet",
		preview: "oklch(0.60 0.18 293)",
		light: "oklch(0.61 0.19 293)",
		dark: "oklch(0.58 0.16 293)",
		foreground: "oklch(0.985 0 0)",
	},
	{
		id: "blue",
		label: "Blue",
		preview: "oklch(0.59 0.17 263)",
		light: "oklch(0.60 0.18 263)",
		dark: "oklch(0.57 0.14 263)",
		foreground: "oklch(0.985 0 0)",
	},
	{
		id: "cyan",
		label: "Cyan",
		preview: "oklch(0.65 0.11 222)",
		light: "oklch(0.69 0.13 222)",
		dark: "oklch(0.62 0.09 222)",
		foreground: "oklch(0.985 0 0)",
	},
	{
		id: "teal",
		label: "Teal",
		preview: "oklch(0.543 0.093 194)",
		light: "oklch(0.60 0.093 194)",
		dark: "oklch(0.543 0.093 194)",
		foreground: "oklch(0.985 0 0)",
	},
	{
		id: "emerald",
		label: "Emerald",
		preview: "oklch(0.62 0.12 163)",
		light: "oklch(0.63 0.13 163)",
		dark: "oklch(0.60 0.10 163)",
		foreground: "oklch(0.985 0 0)",
	},
	{
		id: "amber",
		label: "Amber",
		preview: "oklch(0.71 0.14 58)",
		light: "oklch(0.74 0.16 58)",
		dark: "oklch(0.68 0.12 58)",
		foreground: "oklch(0.985 0 0)",
	},
	{
		id: "rose",
		label: "Rose",
		preview: "oklch(0.62 0.17 18)",
		light: "oklch(0.63 0.18 18)",
		dark: "oklch(0.60 0.15 18)",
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

// export function applyThemeColor(colorId: ThemeColorId) {
// 	const color =
// 		themeColors.find((option) => option.id === colorId) ??
// 		themeColors.find((option) => option.id === defaultThemeColor)!;
// 	const root = document.documentElement;

// 	root.style.setProperty("--primary", color.primary);
// 	root.style.setProperty("--primary-foreground", color.foreground);
// 	root.style.setProperty("--ring", color.primary);
// 	root.dataset.themeColor = color.id;
// }
export function applyThemeColor(colorId: ThemeColorId) {
	const color =
		themeColors.find((option) => option.id === colorId) ??
		themeColors.find((option) => option.id === defaultThemeColor)!;

	const root = document.documentElement;

	const isDark = root.classList.contains("dark");
	const primary = isDark ? color.dark : color.light;

	root.style.setProperty("--primary", primary);
	root.style.setProperty("--primary-foreground", color.foreground);
	root.style.setProperty("--ring", primary);

	root.dataset.themeColor = color.id;
}

export function saveThemeColor(colorId: ThemeColorId) {
	localStorage.setItem(themeColorStorageKey, colorId);
	applyThemeColor(colorId);
}

export function initializeThemeColor() {
	applyThemeColor(getSavedThemeColor());
}
