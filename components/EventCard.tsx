'use client';

import Link from "next/link";
import Image from "next/image";
import posthog from 'posthog-js';

interface Props {
    title: string;
    image: string;
    slug: string;
    venue: string;
    date: string;
    time: string;
    tags?: string[];
}

const EventCard = ({ title, image, slug, venue, date, time, tags = []}: Props) => {
    const handleClick = () => {
        posthog.capture('event_card_clicked', {
            event_title: title,
            event_slug: slug,
            event_venue: venue,
            event_date: date,
            event_time: time,
        });
    };

    return (
        <Link href={`/events/${slug}`} className="event-card" onClick={handleClick}>
            <Image src={image} alt={title} width={410} height={300} className="poster" />

            <div className="flex flex-row gap-2">
                <Image src="/icons/pin.svg" alt="location" width={14} height={14} />
                <p>{venue}</p>
            </div>

            <p className="title">{title}</p>

            <div className="datetime">
                <div>
                    <Image src="/icons/calendar.svg" alt="date" width={14} height={14} />
                    <p>{date}</p>
                </div>
                <div>
                    <Image src="/icons/clock.svg" alt="time" width={14} height={14} />
                    <p>{time}</p>
                </div>
            </div>

            {tags.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-2">
                    {tags.map((tag) => (
                        <span key={tag} className="px-2 py-0.5 text-xs bg-gray-800 rounded border border-gray-700">
                            {tag}
                        </span>
                    ))}
                </div>
            )}
        </Link>
    )
}

export default EventCard
