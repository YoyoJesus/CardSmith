<script lang="ts">
	import '../../app.css';
</script>

<svelte:head>
	<title>How to Print Business Cards at Home | CardSmith</title>
	<meta
		name="description"
		content="Print a CardSmith PDF at actual size, measure a test card, and set up a sheet of business cards to trim at home."
	/>
	<link rel="canonical" href="https://card.toolsmith.online/print-business-cards-at-home" />
</svelte:head>

<header class="border-b border-gray-200 bg-white">
	<div class="mx-auto max-w-4xl px-4 py-4 sm:px-6">
		<a href="/" class="rounded-sm font-semibold text-blue-800 underline underline-offset-4">CardSmith</a>
	</div>
</header>

<main class="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-10">
	<article class="rounded-lg border border-gray-200 bg-white p-5 shadow-sm sm:p-10">
		<h1 class="text-3xl font-bold tracking-tight sm:text-4xl">How to print business cards at home</h1>
		<p class="mt-4 max-w-prose leading-relaxed text-gray-700">
			Start with one test card on plain paper. Check the size and legibility before switching to cardstock or setting up
			a batch. You’ll need a PDF viewer, a ruler and a way to trim the cards.
		</p>

		<ol class="mt-8 list-decimal space-y-7 ps-6 marker:font-semibold">
			<li class="ps-1">
				<h2 class="text-xl font-semibold">Download a card-size PDF</h2>
				<p class="mt-2 leading-relaxed text-gray-700">
					In CardSmith, choose a size in Style and select Download PDF. Open the file in a PDF viewer and check the page
					count. For a single card, check that all the details fit on the first page. If a line wraps or runs onto
					another page, shorten it, drop an optional field or try a different layout, then export again.
				</p>
			</li>
			<li class="ps-1">
				<h2 class="text-xl font-semibold">Print a proof at 100%</h2>
				<p class="mt-2 leading-relaxed text-gray-700">
					Open the PDF viewer’s print dialog. Choose the paper loaded in your printer, such as Letter or A4. Set the
					scale to <strong>Actual size</strong> or <strong>100%</strong>. If the viewer offers to pick a tray based on
					the PDF page size, leave that option off. In Acrobat, look under Page Sizing &amp; Handling → Size.
					<a
						href="https://helpx.adobe.com/acrobat/desktop/print-documents/set-up-and-print-pdfs/page-size.html"
						class="rounded-sm font-medium text-blue-700 underline underline-offset-4"
						>Adobe’s print sizing instructions</a
					>
				</p>
			</li>
			<li class="ps-1">
				<h2 class="text-xl font-semibold">Measure the proof before trimming</h2>
				<p class="mt-2 leading-relaxed text-gray-700">
					Measure the printed card area against the size you picked. A US card should be 3.5 × 2 inches, a European card
					85 × 55 mm, and a square card 2.5 × 2.5 inches. If a white card blends into the proof paper, temporarily set a
					light background color in CardSmith to see where the edges land. Restore the intended color before the final
					export.
				</p>
			</li>
			<li class="ps-1">
				<h2 class="text-xl font-semibold">Set up cardstock and cut to size</h2>
				<p class="mt-2 leading-relaxed text-gray-700">
					Check which paper weights and feed trays your printer supports. For several cards on one sheet, use a page
					layout app that can place a PDF at its original size. Set its document to your paper size, duplicate the card
					inside the printable area, and leave space for cutting. Add trim guides there if you need them. Print one
					sheet at 100%, measure again, and use a paper trimmer for straight edges.
				</p>
			</li>
		</ol>

		<section aria-labelledby="print-troubleshooting" class="mt-8 rounded-lg bg-blue-50 p-5 sm:p-6">
			<h2 id="print-troubleshooting" class="text-xl font-semibold">If the print looks wrong</h2>
			<dl class="mt-3 space-y-4 leading-relaxed text-gray-700">
				<div>
					<dt class="font-semibold text-gray-900">The card fills the sheet or measures too small</dt>
					<dd>Check for Fit or Shrink settings in the viewer and printer driver, then reprint at 100%.</dd>
				</div>
				<div>
					<dt class="font-semibold text-gray-900">There is a white sliver along a colored edge</dt>
					<dd>
						CardSmith’s PDF ends at the finished card edge. A white background is easier to trim at home. If you need
						color past the cut line, add bleed in a page layout app before printing.
					</dd>
				</div>
			</dl>
		</section>

		<a
			href="/"
			class="mt-8 inline-block rounded-md bg-blue-700 px-4 py-2 font-medium text-white hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
			>Open the business card maker</a
		>
	</article>
</main>
