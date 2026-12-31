<script lang="ts">
	import { GuideSection } from 'smithui';

	const image = {
		src: '/sample-business-card.png',
		alt: 'Blue sidebar business card for Avery Morgan, a fictional stationery designer',
		width: 840,
		height: 480,
	};
</script>

<div id="how-it-works">
	<GuideSection
		id="card-making-guide-title"
		title="How to make a business card"
		{image}
		caption="Sample US-size card with the Accent Bar layout."
	>
		{#snippet steps()}
			<li>Add your name and the contact details you want to share. Leave unused fields blank.</li>
					<li>Open Style to pick a layout, card size and colors. Use the live preview to check the result.</li>
					<li>
						Select <strong>Download PDF</strong> to get a file at the selected card size. For source you can edit in
						Typst, select <strong>More</strong>, then <strong>Download Typst</strong>.
					</li>
		{/snippet}
		{#snippet children()}
			<h2>What you can customize</h2>
			<p>
				Choose from four layouts and set your own accent, text and background colors. Include an email address, website
				or social profile to make those details clickable in the PDF. The editable Typst file lets you make further
				changes in a text editor.
			</p>
		{/snippet}
		{#snippet faq()}
			<div>
					<dt>Is CardSmith free?</dt>
					<dd>Yes. You can design and download your card for free without an account.</dd>
				</div>
				<div>
					<dt>Where are my card details stored?</dt>
					<dd>
						CardSmith generates the preview and PDF in your browser. Your details are saved in this tab’s session
						storage when available so you can reload the page and keep editing. Use More → Reset card to clear them.
					</dd>
				</div>
				<div>
					<dt>What card sizes are available?</dt>
					<dd>US (3.5 × 2 in), European (85 × 55 mm), and square (2.5 × 2.5 in).</dd>
				</div>
				<div>
					<dt>Does the PDF include bleed or crop marks?</dt>
					<dd>
						The PDF uses the finished card dimensions without added bleed or crop marks. Check your printer’s file
						requirements, especially for designs with color that runs to the edge.
					</dd>
				</div>
		{/snippet}
		{#snippet links()}
			<a href="/print-business-cards-at-home">Print business cards at home</a>
			<a href="https://www.toolsmith.online/" target="_blank" rel="noopener noreferrer">
				More free tools
			</a>
		{/snippet}
	</GuideSection>
</div>
