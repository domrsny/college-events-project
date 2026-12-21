import mongoose from 'mongoose';
import { Event, Booking, type IEvent, type IBooking } from '@/database';

async function openDatabase(uri: string) {
    const connection = await mongoose.createConnection(uri, { bufferCommands: false }).asPromise();
    return {
        Event: connection.model<IEvent>('Event', Event.schema),
        Booking: connection.model<IBooking>('Booking', Booking.schema),
    };
}

type DatabaseCache = Partial<Record<'demo' | 'main', ReturnType<typeof openDatabase>>>;

declare global {
    var eventDatabases: DatabaseCache | undefined;
}

// Cache pending connections too, so concurrent requests share one pool per mode.
const databases = global.eventDatabases ??= {};

export default async function connectDB(useDemo = false) {
    const mode = useDemo ? 'demo' : 'main';
    const variable = useDemo ? 'MONGODB_DEMO_URI' : 'MONGODB_URI';
    const uri = process.env[variable];
    if (!uri) throw new Error(`Please define ${variable} inside .env.local`);

    return databases[mode] ??= openDatabase(uri).catch(error => {
        delete databases[mode];
        throw error;
    });
}
