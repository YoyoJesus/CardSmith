<script lang="ts">
	import '../app.css';
	import { onMount } from 'svelte';
	import { cardStore } from '#lib/store.ts';
	import { generateTypstCode } from '#lib/typst-generator.ts';
	import { compileToSvg, compileToPdf, downloadPdf, initCompiler } from '#lib/pdf-compiler.ts';
	import type { BusinessCardData } from '#lib/types.ts';
	import { cardFilename, downloadBlob } from '#lib/download.ts';
	import { footerStore } from '#lib/footer-store.ts';
	import AppHeader from '#lib/components/AppHeader.svelte';
	import AppFooter from '#lib/components/AppFooter.svelte';
	import CardMakerGuide from '#lib/components/CardMakerGuide.svelte';
	import TabBar from '#lib/components/TabBar.svelte';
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
	let showCode = $state(false);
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

	const contentTabs = [
		{ id: 'info', label: 'Info' },
		{ id: 'contact', label: 'Contact' },
		{ id: 'social', label: 'Social' },
	];
	const appearanceTabs = [{ id: 'style', label: 'Style' }];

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

<!--
	From lg up, the editor fills one viewport and its panels scroll independently. The guide follows below the editor.
	Keep the prerendered controls inert until hydration so early typing is not lost.
-->
<main>
	<div class="flex min-h-screen flex-col bg-gray-100 lg:h-screen lg:overflow-hidden">
		<AppHeader
			bind:showCode
			{hydrated}
			{isDownloading}
			{compilerReady}
			onDownload={handleDownload}
			onDownloadTypst={saveTypst}
			onReset={() => {
				cardStore.reset();
				scheduleCompile();
			}}
		/>

		<div class="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:min-h-0 lg:flex-1 lg:px-8" inert={!hydrated}>
			<div class="grid grid-cols-1 gap-6 lg:h-full lg:min-h-0 lg:grid-cols-2">
				<!-- Form Panel -->
				<div class="max-h-[calc(100vh-10rem)] overflow-auto rounded-lg bg-white p-6 shadow lg:h-full lg:max-h-none">
					<TabBar content={contentTabs} appearance={appearanceTabs} panelId="editor-panel" bind:activeTab />

					<div id="editor-panel" role="tabpanel" aria-labelledby={`editor-tab-${activeTab}`}>
						{#if activeTab === 'info'}
							<InfoForm data={$cardStore} update={updateField} />
						{:else if activeTab === 'contact'}
							<ContactForm data={$cardStore} update={updateField} />
						{:else if activeTab === 'social'}
							<SocialForm data={$cardStore} update={updateField} />
						{:else if activeTab === 'style'}
							<StyleForm data={$cardStore} update={updateField} />
						{/if}
					</div>
				</div>

				<!-- Preview Panel -->
				<PreviewPanel
					{showCode}
					{typstCode}
					{svgPreview}
					{isCompiling}
					{compilerReady}
					{compileError}
					onRetry={initializeCompiler}
				/>
			</div>
		</div>

		<AppFooter />
	</div>
	<CardMakerGuide />
</main>
