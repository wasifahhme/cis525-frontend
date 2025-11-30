import { useState, useEffect } from "react";

const BACKEND_URL = import.meta.env.VITE_CRUD_BACKEND_URL;

export default function ItineraryListPage({ userEmail, switchToForm, viewItinerary }) {
    const [itineraries, setItineraries] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (userEmail) {
            fetchItineraries();
        }
    }, [userEmail]);

    async function fetchItineraries() {
        setLoading(true);
        setError(null);
        
        const params = new URLSearchParams({ email: userEmail });
        const url = `${BACKEND_URL}/get_all_itineraries?${params.toString()}`;

        try {
            const response = await fetch(url);
            if (!response.ok) {
                const errData = await response.json();
                throw new Error(errData.detail || "Failed to fetch itineraries.");
            }
            const data = await response.json();
            setItineraries(data);
        } catch (err) {
            console.error("Fetch Itineraries Error:", err);
            setError(err.message || "Could not load saved itineraries.");
        } finally {
            setLoading(false);
        }
    }

    const generateGoogleMapsUrl = (itineraryData) => {

        if (!itineraryData || !itineraryData.itinerary || !Array.isArray(itineraryData.itinerary)) {
            return null;
        }

        const days = itineraryData.itinerary;
        if (days.length === 0) return null;

        try {

            const origin = encodeURIComponent(days[0].driving_summary.start);


            const lastDay = days[days.length - 1];
            const destination = encodeURIComponent(lastDay.driving_summary.end);


            const waypoints = days.slice(0, days.length - 1)
                .map(day => encodeURIComponent(day.driving_summary.end))
                .join('|');


            let url = `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${destination}`;

            if (waypoints) {
                url += `&waypoints=${waypoints}`;
            }

            return url;

        } catch (e) {
            console.error("Error generating map URL", e);
            return null;
        }
    };

    if (loading) {
        return <div style={{ textAlign: 'center', padding: '50px' }}>Loading saved itineraries...</div>;
    }

    if (error) {
        return <div style={{ textAlign: 'center', padding: '50px', color: 'red' }}>Error: {error}</div>;
    }

    return (
        <div style={{ maxWidth: 800, margin: "auto", padding: 20 }}>
            <h2 style={{ textAlign: "center", marginBottom: "1.5rem" }}>
                Saved Itineraries for {userEmail}
            </h2>

            {itineraries.length === 0 ? (
                <>
                    <p style={{ textAlign: 'center' }}>You haven't saved any itineraries yet.</p>
                    <div style={{ textAlign: 'center' }}>
                        <button onClick={switchToForm} style={{ padding: '10px 15px', background: '#007bff', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' }}>
                            Go to Generator
                        </button>
                    </div>
                </>
            ) : (
                <ul style={{ listStyle: 'none', padding: 0 }}>
                    {itineraries.map((item) => {
                        const mapUrl = generateGoogleMapsUrl(item.itinerary_data);

                        return (
                            <li
                                key={item.itinerary_id}
                                style={{
                                    padding: '15px',
                                    border: '1px solid #ddd',
                                    marginBottom: '10px',
                                    borderRadius: '8px',
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    flexWrap: 'wrap', // Allows buttons to wrap on small screens
                                    gap: '10px'
                                }}
                            >
                                <span style={{ fontWeight: 'bold', flex: 1, minWidth: '200px' }}>
                                    {item.itinerary_name}
                                </span>

                                <div style={{ display: 'flex', gap: '8px' }}>
                                    {/* MAP BUTTON */}
                                    {mapUrl && (
                                        <a
                                            href={mapUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            style={{
                                                padding: '8px 12px',
                                                background: '#4285F4', // Google Blue
                                                color: 'white',
                                                textDecoration: 'none',
                                                borderRadius: '5px',
                                                fontSize: '14px',
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '5px'
                                            }}
                                        >
                                            {/* Simple SVG Map Icon */}
                                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                <polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"></polygon>
                                                <line x1="8" y1="2" x2="8" y2="18"></line>
                                                <line x1="16" y1="6" x2="16" y2="22"></line>
                                            </svg>
                                            Map
                                        </a>
                                    )}

                                    <button
                                        onClick={() => viewItinerary(item.itinerary_data)}
                                        style={{ padding: '8px 12px', background: '#28a745', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontSize: '14px' }}
                                    >
                                        Details
                                    </button>
                                </div>
                            </li>
                        );
                    })}
                </ul>
            )}
        </div>
    );
}