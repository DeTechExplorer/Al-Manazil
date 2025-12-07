import { useEffect, useState } from "react";
import { getPublicProperties } from "../api/propertyApi";

const HomePage = () => {
    const [properties, setProperties] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const load = async () => {
            try {
                setLoading(true);
                const res = await getPublicProperties();
                setProperties(res.data.properties || []);
            } catch (err) {
                console.error("Error loading properties:", err);
                setError("Failed to load properties");
            } finally {
                setLoading(false);
            }
        };

        load();
    }, []);

    if (loading) return <div>Loading properties...</div>;
    if (error) return <div>{error}</div>;

    return (
        <div>
            <h1>Manazil – Properties</h1>

        </div>
    );
};

export default HomePage;
