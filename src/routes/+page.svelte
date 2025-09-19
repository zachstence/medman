<script lang="ts">
	import { enhance } from '$app/forms';
	import { superForm } from 'sveltekit-superforms';
	import type { PageProps } from './$types';
	import { format, formatDistanceToNow, isAfter, isBefore } from 'date-fns';

	let { data }: PageProps = $props();

	const createMedicationForm = superForm(data.createMedicationForm);
	const { form: createMedicationFormData, enhance: createMedicationFormEnhance } =
		createMedicationForm;

	const takeMedicationForm = superForm(data.takeMedicationForm);
	const { form: takeMedicationFormData, enhance: takeMedicationFormEnhance } = takeMedicationForm;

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

<hr />

<div class="overflow-x-auto rounded-box border border-base-content/5 bg-base-100">
	<table class="table">
		<thead>
			<tr>
				<th>Name</th>
				<th>Schedule</th>
				<th>Last Taken</th>
				<th>Take Next</th>
			</tr>
		</thead>
		<tbody>
			{#each data.medications as medication}
				{@const canTake = isAfter(Date.now(), medication.takeNextAt)}
				<tr>
					<td>{medication.name}</td>
					<td>Every {medication.intervalHours} hours</td>
					<td>
						<div class="flex flex-col">
							{#if medication.lastTakenAt}
								<span>{formatDistanceToNow(medication.lastTakenAt, { addSuffix: true })}</span>
								<span class="text-xs text-base-content/50">
									{format(medication.lastTakenAt, 'M/d/yy, hh:mm a')}
								</span>
							{/if}
						</div>
					</td>
					<td>
						<div class="flex flex-col">
							{#if canTake}
								Now
							{:else}
								<span>{formatDistanceToNow(medication.takeNextAt, { addSuffix: true })}</span>
								<span class="text-xs text-base-content/50">
									{format(medication.takeNextAt, 'M/d/yy, hh:mm a')}
								</span>
							{/if}
						</div>
					</td>
					<td>
						<form method="POST" action="?/takeMedication" use:takeMedicationFormEnhance>
							<input class="hidden" name="medicationId" value={medication.id} />
							<button class="btn btn-success" disabled={!canTake}>Take</button>
						</form>
					</td>
				</tr>
			{/each}
		</tbody>
	</table>
</div>
