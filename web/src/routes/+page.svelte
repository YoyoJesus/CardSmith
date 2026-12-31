<script lang="ts">
	import '../app.css';
	import { onMount } from 'svelte';
	import { cardStore } from '#lib/store.ts';
	import { generateTypstCode } from '#lib/typst-generator.ts';
	import { compileToSvg, compileToPdf, downloadPdf, initCompiler } from '#lib/pdf-compiler.ts';
	import type { BusinessCardData } from '#lib/types.ts';
	import { cardFilename, downloadBlob } from '#lib/download.ts';
	import { AppFooter, AppHeader, SegmentedControl, TabBar, TwoPanelShell, createFooterStore, type EditorTab, type MenuGroup } from 'smithui';
	import CardMakerGuide from '#lib/components/CardMakerGuide.svelte';
	import PreviewPanel from '#lib/components/PreviewPanel.svelte';
	import InfoForm from '#lib/components/forms/InfoForm.svelte';
	import ContactForm from '#lib/components/forms/ContactForm.svelte';
	import SocialForm from '#lib/components/forms/SocialForm.svelte';
	import StyleForm from '#lib/components/forms/StyleForm.svelte';

	let svgPreview = $state('');
	let compileError = $state('');
	let isCompiling = $state(false);
	let isDownloading = $state(false);
	let compilerReady = $state(false);
	let hydrated = $state(false);
	let activeTab = $state('info');
	let view = $state<'preview' | 'code'>('preview');
	let menuButton = $state<HTMLButtonElement>();
	let resetCount = $state(0);
	let compileRequest = 0;

	let debounceTimer: ReturnType<typeof setTimeout>;

	const typstCode = $derived(generateTypstCode($cardStore));

	onMount(() => {
		hydrated = true;
		footerStore.loadFromStorage();
		void initializeCompiler();
	});

	async function initializeCompiler() {
		compilerReady = false;
		compileError = '';
		try {
			await initCompiler();
			compilerReady = true;
			scheduleCompile(0);
		} catch (err) {
			compileError = `Compiler failed to load: ${err instanceof Error ? err.message : String(err)}`;
		}
	}

	function scheduleCompile(delay = 350) {
		clearTimeout(debounceTimer);
		const request = ++compileRequest;
		debounceTimer = setTimeout(() => doCompile(request), delay);
	}

	async function doCompile(request: number) {
		if (!compilerReady) return;
		isCompiling = true;
		compileError = '';
		try {
			const preview = await compileToSvg(typstCode);
			if (request === compileRequest) svgPreview = preview;
		} catch (err) {
			if (request === compileRequest) {
				compileError = err instanceof Error ? err.message : String(err);
			}
		} finally {
			if (request === compileRequest) isCompiling = false;
		}
	}

	function updateField<K extends keyof BusinessCardData>(key: K, value: BusinessCardData[K]) {
		cardStore.update((d) => ({ ...d, [key]: value }));
		scheduleCompile();
	}

	async function handleDownload() {
		isDownloading = true;
		try {
			const pdf = await compileToPdf(typstCode);
			downloadPdf(pdf, cardFilename($cardStore.name, 'pdf'));
		} catch (err) {
			compileError = err instanceof Error ? err.message : String(err);
		} finally {
			isDownloading = false;
		}
	}

	function saveTypst() {
		downloadBlob(new Blob([typstCode], { type: 'text/plain' }), cardFilename($cardStore.name, 'typ'));
	}

	const footerStore = createFooterStore('cardSmithFooterHidden');

	function toggleFooter() {
		footerStore.toggle();
		footerStore.saveToStorage();
	}

	function resetCard() {
		cardStore.reset();
		resetCount += 1;
		scheduleCompile();
	}

	const menu: MenuGroup[] = $derived([
		{ label: 'Other formats', items: [{ label: 'Download Typst', hint: 'The Typst source for this card', onSelect: saveTypst }] },
		{ label: 'View', items: [{ label: $footerStore ? 'Show footer' : 'Hide footer', hint: 'Credits and project links', onSelect: toggleFooter }] },
		{ label: 'Your data', items: [{ label: 'Reset card', hint: 'Clear every field saved in this tab', onSelect: resetCard, danger: true }] },
	]);

	const tabs: EditorTab[] = [
		{ id: 'info', label: 'Info' },
		{ id: 'contact', label: 'Contact' },
		{ id: 'social', label: 'Social' },
		{ id: 'style', label: 'Style', group: 'appearance' },
	];
	const views = [{ id: 'preview', label: 'Preview' }, { id: 'code', label: 'Code' }] as const;

	const title = 'Free Business Card Maker | CardSmith';
	const description =
		'Make a free business card in your browser. Customize the layout, colors and size, see a live preview, and download a PDF or editable Typst file.';
	const canonical = 'https://card.toolsmith.online/';
	const shareImage = `${canonical}cardsmith-social.png`;
	const shareImageAlt = 'CardSmith free business card maker with a sample business card';
	const application = {
		'@context': 'https://schema.org',
		'@type': 'WebApplication',
		name: 'CardSmith',
		url: canonical,
		description,
		image: shareImage,
		applicationCategory: 'DesignApplication',
		browserRequirements: 'Requires JavaScript and WebAssembly',
		offers: { '@type': 'Offer', price: 0 },
	};
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={description} />
	<link rel="canonical" href={canonical} />
	<meta property="og:type" content="website" />
	<meta property="og:site_name" content="CardSmith" />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={description} />
	<meta property="og:url" content={canonical} />
	<meta property="og:image" content={shareImage} />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />
	<meta property="og:image:alt" content={shareImageAlt} />
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content={title} />
	<meta name="twitter:description" content={description} />
	<meta name="twitter:image" content={shareImage} />
	<meta name="twitter:image:alt" content={shareImageAlt} />
	<svelte:element this={"script"} type="application/ld+json">{JSON.stringify(application)}</svelte:element>
</svelte:head>

{#snippet header()}
	<AppHeader
		brand="CardSmith"
		title="Free business card maker"
		{menu}
		bind:menuButton
		inert={!hydrated}
		primary={{
			label: isDownloading ? 'Generating...' : 'Download PDF',
			onSelect: handleDownload,
			disabled: isDownloading || !compilerReady,
		}}
	>
		{#snippet links()}<a href="#how-it-works">How it works</a>{/snippet}
		{#snippet viewActions()}
			<SegmentedControl label="Right panel view" options={views} bind:value={view} />
		{/snippet}
	</AppHeader>
{/snippet}

{#snippet left()}
	<TabBar {tabs} panelId="editor-panel" bind:activeTab />
	<div id="editor-panel" role="tabpanel" aria-labelledby={'editor-panel-' + activeTab}>
		{#if activeTab === 'info'}
			<InfoForm data={$cardStore} update={updateField} />
		{:else if activeTab === 'contact'}
			<ContactForm data={$cardStore} update={updateField} />
		{:else if activeTab === 'social'}
			<SocialForm data={$cardStore} update={updateField} />
		{:else if activeTab === 'style'}
			{#key resetCount}
				<StyleForm data={$cardStore} update={updateField} />
			{/key}
		{/if}
	</div>
{/snippet}

{#snippet preview()}
	<PreviewPanel
		showCode={view === 'code'}
		{typstCode}
		{svgPreview}
		{isCompiling}
		{compilerReady}
		{compileError}
		onRetry={initializeCompiler}
	/>
{/snippet}

{#snippet footer()}
	<AppFooter
		hidden={$footerStore}
		onHide={() => { toggleFooter(); menuButton?.focus(); }}
		name="CardSmith"
		version={__APP_VERSION__}
		repoUrl="https://github.com/YoyoJesus/CardSmith"
	>
		<span>by <a href="https://asternberg.xyz" target="_blank" rel="noopener noreferrer">Austin Sternberg</a></span>
		<span>Built with <a href="https://typst.app" target="_blank" rel="noopener noreferrer">Typst</a></span>
	</AppFooter>
{/snippet}

<TwoPanelShell {header} {left} {preview} {footer} inert={!hydrated} />
<CardMakerGuide />
