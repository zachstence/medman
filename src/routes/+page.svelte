<script lang="ts">
	import { enhance } from '$app/forms';
	import { superForm } from 'sveltekit-superforms';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const createMedicationForm = superForm(data.createMedicationForm);
	const { form: createMedicationFormData, enhance: createMedicationFormEnhance } =
		createMedicationForm;

	const maybeS = $derived($createMedicationFormData.hours !== 1 ? 's' : '');

	$inspect('maybeS', maybeS);
	$inspect($createMedicationFormData);
</script>

<h1>Hi, {data.user.username}!</h1>
<p>Your user ID is {data.user.id}.</p>
<form method="post" action="?/logout" use:enhance>
	<button>Sign out</button>
</form>

<hr />

<form method="POST" action="?/createMedication" use:createMedicationFormEnhance>
	<h2>New Medication</h2>

	<fieldset class="fieldset">
		<legend class="fieldset-legend">Name</legend>
		<input name="name" type="text" class="input" bind:value={$createMedicationFormData.name} />
	</fieldset>

	<!-- TODO more flexible ScheduleInput component -->
	<fieldset class="fieldset">
		<legend class="fieldset-legend">Schedule</legend>
		<div class="flex items-center gap-2">
			<span class="text-base">Every</span>
			<input
				name="hours"
				type="number"
				class="input w-16"
				bind:value={$createMedicationFormData.hours}
			/>
			<span class="text-base">hours</span>
		</div>
	</fieldset>

	<button class="btn">Create</button>
</form>
