import * as auth from '$lib/server/auth';
import { fail, redirect } from '@sveltejs/kit';
import { getRequestEvent } from '$app/server';
import type { Actions, PageServerLoad } from './$types';
import { message, superValidate } from 'sveltekit-superforms';
import { zod4 } from 'sveltekit-superforms/adapters';
import { z } from 'zod/v4';
import { db } from '$lib/server/db';
import { medications } from '$lib/server/db/schema';
import { addHours } from 'date-fns';
import { and, eq } from 'drizzle-orm';

const createMedicationSchema = z.object({
	name: z.string().nonempty(),
	hours: z.number().positive()
});

const takeMedicationSchema = z.object({
	medicationId: z.cuid2()
});

const deleteMedicationSchema = z.object({
	medicationId: z.cuid2()
});

export const load: PageServerLoad = async () => {
	const user = requireLogin();

	const userMedications = await db
		.select()
		.from(medications)
		.where(eq(medications.userId, user.id));

	const createMedicationForm = await superValidate(zod4(createMedicationSchema));

	return {
		user,
		medications: userMedications,
		createMedicationForm
	};
};

export const actions: Actions = {
	logout: async (event) => {
		if (!event.locals.session) {
			return fail(401);
		}
		await auth.invalidateSession(event.locals.session.id);
		auth.deleteSessionTokenCookie(event);

		return redirect(302, '/login');
	},
	createMedication: async ({ request }) => {
		const user = requireLogin();

		const form = await superValidate(request, zod4(createMedicationSchema));

		if (!form.valid) {
			return fail(400, { form });
		}
		const { data } = form;

		const now = new Date();
		const takeNextAt = addHours(now, data.hours);

		await db.insert(medications).values({
			name: data.name,
			userId: user.id,
			intervalHours: data.hours,
			takeNextAt
		});

		return message(form, 'Success');
	},
	takeMedication: async ({ request }) => {
		const user = requireLogin();

		const form = await superValidate(request, zod4(takeMedicationSchema));

		if (!form.valid) {
			return fail(400, { form });
		}
		const { data } = form;

		const [medication] = await db
			.select()
			.from(medications)
			.where(and(eq(medications.userId, user.id), eq(medications.id, data.medicationId)))
			.limit(1);
		if (!medication) {
			return fail(404);
		}

		const now = new Date();
		const takeNextAt = addHours(now, medication?.intervalHours);

		await db
			.update(medications)
			.set({
				lastTakenAt: now,
				takeNextAt
			})
			.where(and(eq(medications.userId, user.id), eq(medications.id, data.medicationId)));

		return message(form, 'Success');
	},
	deleteMedication: async ({ request }) => {
		const user = requireLogin();

		const form = await superValidate(request, zod4(deleteMedicationSchema));

		if (!form.valid) {
			return fail(400, { form });
		}
		const { data } = form;

		await db
			.delete(medications)
			.where(and(eq(medications.userId, user.id), eq(medications.id, data.medicationId)));

		return message(form, 'Success');
	}
};

function requireLogin() {
	const { locals } = getRequestEvent();

	if (!locals.user) {
		return redirect(302, '/login');
	}

	return locals.user;
}
