import EventList from "@/components/EventList";
import { getAllEvents } from "@/lib/actions/event.actions";

export const dynamic = 'force-dynamic';

const Page = async () => {
    const events = await getAllEvents();

    return (
        <section>
            <h1 className="text-center">The Hub for Every Student <br /> Event You Can&apos;t Miss</h1>
            <p className="text-center mt-5">Socials, Festivals, Game Nights, and More, All in One Place</p>
            <EventList events={events} />
        </section>
    );
};

export default Page;
