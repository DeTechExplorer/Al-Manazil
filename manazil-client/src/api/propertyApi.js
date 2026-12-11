import api from "./axiosClient";

export const getPublicProperties = (params = {}) =>
    api.get("/properties", { params });

export const getAllListings = async () => {
    const all = [];
    for (let page = 1; page <= 50; page += 1) {
        const { data } = await getPublicProperties({ page, limit: 100 });
        all.push(...(data.properties || []));
        if (all.length >= (data.total ?? 0) || (data.properties || []).length === 0) break;
    }
    return all;
};

export const getPropertyById = (id) =>
    api.get(`/properties/${id}`);

export const getMyProperties = () =>
    api.get("/properties/landlord/my-properties");

export const createProperty = (data) =>
    api.post("/properties", data);

export const updateProperty = (id, data) =>
    api.put(`/properties/${id}`, data);
