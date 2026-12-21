'use server';

import { cookies } from "next/headers";
import { isObjectIdOrHexString, mongo } from "mongoose";
import connectDB from "@/lib/mongodb";
import { isDemoMode } from "@/lib/demo-utils";
import { emailError, EVENT_CAPACITY } from "@/lib/booking";

async function bookingContext(eventId: string) {
    if (typeof eventId !== 'string' || !isObjectIdOrHexString(eventId)) throw new Error('Invalid event ID');
    const cookieStore = await cookies();
    const isDemo = isDemoMode(cookieStore);
    const { Booking } = await connectDB(isDemo);

    if (isDemo) {
        const sessionId = cookieStore.get('demo-session-id')?.value;
        if (!sessionId) throw new Error('Missing demo session');
        return { Booking, filter: { eventId, isDemo, sessionId } };
    }
    return { Booking, filter: { eventId, isDemo } };
}

export async function createBooking({ eventId, email }: { eventId: string; email: string }) {
    try {
        const address = email.trim();
        const error = emailError(address);
        if (error) return { success: false, error } as const;

        const { Booking, filter } = await bookingContext(eventId);
        // Wait for the unique spot index before accepting the first booking.
        await Booking.init();
        const bookings = await Booking.find(filter).select('spot').limit(EVENT_CAPACITY).lean();
        const taken = new Set(bookings.map(booking => booking.spot));
        let remaining = EVENT_CAPACITY - bookings.length;

        // A competing request can claim a spot after the read. Each collision
        // consumes one of the remaining places, including when older rows lack a number.
        for (let spot = 1; remaining > 0 && spot <= EVENT_CAPACITY; spot++) {
            if (taken.has(spot)) continue;
            try {
                await Booking.create({ ...filter, email: address, spot });
                return { success: true, isDemo: filter.isDemo } as const;
            } catch (error) {
                if (!(error instanceof mongo.MongoServerError && error.code === 11000 && error.keyPattern?.spot)) {
                    throw error;
                }
                remaining--;
            }
        }
        return { success: false, full: true, error: 'This event is full.' } as const;
    } catch (e) {
        console.error('Booking creation failed:', e);
        return { success: false, error: 'Unable to complete your booking. Please try again.' } as const;
    }
}

export async function getBookingCount(eventId: string) {
    try {
        const { Booking, filter } = await bookingContext(eventId);
        return await Booking.countDocuments(filter);
    } catch (e) {
        console.error('Failed to get booking count:', e);
        return null;
    }
}
