'use client';

import { useState } from "react";
import posthog from "posthog-js";
import { createBooking } from "@/lib/actions/booking.actions";
import { emailError, EVENT_CAPACITY } from "@/lib/booking";

interface Props {
    eventId: string;
    slug: string;
    title: string;
    bookingCount: number | null;
}

export default function BookEvent({ eventId, slug, title, bookingCount }: Props) {
    const [email, setEmail] = useState('');
    const [submitted, setSubmitted] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [soldOut, setSoldOut] = useState(false);
    const full = soldOut || (bookingCount !== null && bookingCount >= EVENT_CAPACITY);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (loading || full) return;

        const address = email.trim();
        const validationError = emailError(address);
        setError(validationError);
        if (validationError) return;

        setLoading(true);
        try {
            const result = await createBooking({ eventId, email: address });
            if (!result.success) {
                if (result.full) setSoldOut(true);
                else setError(result.error);
                return;
            }
            setSubmitted(true);
            posthog.capture('event_booked', { eventId, slug, is_demo: result.isDemo });
        } catch {
            setError('Unable to complete your booking. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    if (submitted) {
        return (
            <div role="status" className="bg-green-900/50 border border-green-600 rounded-lg p-4">
                <p className="text-green-400 font-semibold">Booking Confirmed!</p>
                <p className="text-sm text-green-300">You booked a spot for {title}.</p>
            </div>
        );
    }

    if (full) return <p role="status">This event is full.</p>;

    return (
        <div id="book-event">
            <form onSubmit={handleSubmit} noValidate>
                <div>
                    <label htmlFor="email">Email Address</label>
                    <input
                        id="email"
                        type="email"
                        autoComplete="email"
                        required
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        placeholder="Enter your email address"
                        className="w-full border border-gray-600 focus:outline-none focus:ring-2 focus:ring-primary"
                        disabled={loading}
                    />
                </div>
                {error && <p role="alert" className="text-red-400">{error}</p>}
                <button type="submit" className="button-submit disabled:opacity-60" disabled={loading}>
                    {loading ? 'Processing...' : 'Submit'}
                </button>
            </form>
            {bookingCount !== null && (
                <span className="text-sm text-gray-400">Spots remaining: {EVENT_CAPACITY - bookingCount}</span>
            )}
        </div>
    );
}
