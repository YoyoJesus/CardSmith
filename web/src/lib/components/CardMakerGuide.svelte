<script lang="ts">
	const linkClass =
		'rounded-sm text-blue-700 underline underline-offset-2 hover:text-blue-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600';
</script>

<section aria-labelledby="how-it-works" class="border-t border-gray-200 bg-white text-gray-700">
	<div class="mx-auto flex max-w-7xl flex-col gap-12 px-4 py-12 sm:px-6 lg:px-8">
		<div class="grid items-start gap-8 lg:grid-cols-2 lg:gap-12">
			<div>
				<h2 id="how-it-works" class="text-2xl font-bold text-gray-900">How to make a business card</h2>
				<ol class="mt-4 list-decimal space-y-3 pl-5">
					<li>Add your name and the contact details you want to share. Leave unused fields blank.</li>
					<li>Open Style to pick a layout, card size and colors. Use the live preview to check the result.</li>
					<li>
						Select <strong>Download PDF</strong> to get a file at the selected card size. For source you can edit in
						Typst, select <strong>More</strong>, then <strong>Download Typst</strong>.
					</li>
				</ol>
			</div>
			<figure class="min-w-0">
				<img
					src="/sample-business-card.png"
					alt="Blue sidebar business card for Avery Morgan, a fictional stationery designer"
					width="840"
					height="480"
					loading="lazy"
					class="h-auto w-full border border-gray-200 shadow"
				/>
				<figcaption class="mt-2 text-sm text-gray-600">Sample US-size card with the Accent Bar layout.</figcaption>
			</figure>
		</div>

		<div>
			<h2 class="text-2xl font-bold text-gray-900">What you can customize</h2>
			<p class="mt-4 max-w-3xl">
				Choose from four layouts and set your own accent, text and background colors. Include an email address, website
				or social profile to make those details clickable in the PDF. The editable Typst file lets you make further
				changes in a text editor.
			</p>
		</div>

		<div>
			<h2 class="text-2xl font-bold text-gray-900">Frequently asked questions</h2>
			<dl class="mt-4 grid gap-x-12 gap-y-6 md:grid-cols-2">
				<div>
					<dt class="font-semibold text-gray-900">Is CardSmith free?</dt>
					<dd class="mt-1">Yes. You can design and download your card for free without an account.</dd>
				</div>
				<div>
					<dt class="font-semibold text-gray-900">Where are my card details stored?</dt>
					<dd class="mt-1">
						CardSmith generates the preview and PDF in your browser. Your details are saved in this tab’s session
						storage when available so you can reload the page and keep editing. Use More → Reset card to clear them.
					</dd>
				</div>
				<div>
					<dt class="font-semibold text-gray-900">What card sizes are available?</dt>
					<dd class="mt-1">US (3.5 × 2 in), European (85 × 55 mm), and square (2.5 × 2.5 in).</dd>
				</div>
				<div>
					<dt class="font-semibold text-gray-900">Does the PDF include bleed or crop marks?</dt>
					<dd class="mt-1">
						The PDF uses the finished card dimensions without added bleed or crop marks. Check your printer’s file
						requirements, especially for designs with color that runs to the edge.
					</dd>
				</div>
			</dl>
		</div>

		<nav aria-label="Related links" class="flex flex-wrap gap-x-6 gap-y-3 border-t border-gray-200 pt-6">
			<a href="/print-business-cards-at-home" class={linkClass}>Print business cards at home</a>
			<a href="https://www.toolsmith.online/" target="_blank" rel="noopener noreferrer" class={linkClass}>
				More free tools
			</a>
		</nav>
	</div>
</section>
