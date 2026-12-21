'use client';

import { useState } from "react";
import EventCard from "@/components/EventCard";
import type { getAllEvents } from "@/lib/actions/event.actions";

type Events = Awaited<ReturnType<typeof getAllEvents>>;

export default function EventList({ events }: { events: Events }) {
    const [search, setSearch] = useState('');
    const [selectedTags, setSelectedTags] = useState<string[]>([]);
    const allTags = [...new Set(events.flatMap(event => event.tags))];
    const query = search.trim().toLowerCase();

    const filteredEvents = events.filter(event => {
        const matchesSearch = !query || [event.title, event.description, event.venue]
            .some(value => value.toLowerCase().includes(query));
        return matchesSearch && selectedTags.every(tag => event.tags.includes(tag));
    });

    function toggleTag(tag: string) {
        setSelectedTags(tags => tags.includes(tag)
            ? tags.filter(item => item !== tag)
            : [...tags, tag]);
    }

    const tagStyle = "cursor-pointer rounded-md border border-gray-600 bg-gray-900 px-3 py-1.5 text-sm text-gray-300 hover:border-primary aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-dark-100";

    return (
        <div className="mt-20 space-y-7">
            <div className="max-w-4xl mx-auto space-y-3">
                <input
                    type="search"
                    aria-label="Search events by title, description, or venue"
                    placeholder="Search events by title, description, or venue..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-600 rounded-lg bg-gray-900 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary"
                />
                <div role="group" aria-label="Filter by tag" className="flex flex-wrap gap-2">
                    <button type="button" className={tagStyle} aria-pressed={!selectedTags.length}
                            onClick={() => setSelectedTags([])}>
                        All Tags
                    </button>
                    {allTags.map(tag => (
                        <button key={tag} type="button" className={tagStyle}
                                aria-pressed={selectedTags.includes(tag)} onClick={() => toggleTag(tag)}>
                            {tag}
                        </button>
                    ))}
                </div>
                <p role="status" className="text-sm text-gray-400">
                    Showing {filteredEvents.length} of {events.length} events
                </p>
            </div>

            <h3>Featured Events</h3>
            {filteredEvents.length ? (
                <ul className="events">
                    {filteredEvents.map(event => (
                        <li key={event.slug}><EventCard {...event} /></li>
                    ))}
                </ul>
            ) : (
                <p className="text-gray-400">
                    {events.length ? 'No events found matching your search.' : 'No events available.'}
                </p>
            )}
        </div>
    );
}
