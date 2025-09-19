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

const createMedicationSchema = z.object({
	name: z.string().nonempty(),
	hours: z.number().positive()
});

export const load: PageServerLoad = async () => {
	const user = requireLogin();

	const createMedicationForm = await superValidate(zod4(createMedicationSchema));

	return { user, createMedicationForm };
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
		console.log(form);

		if (!form.valid) {
			fail(400, { form });
		}
		const { data } = form;

		const now = new Date();
		const takeNextAt = addHours(now, data.hours);

		await db.insert(medications).values({
			name: data.name,
			userId: user.id,
			takeNextAt
		});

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
