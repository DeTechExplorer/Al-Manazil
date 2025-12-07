import api from "./axiosClient";

export const getPublicProperties = (params = {}) =>
    api.get("/properties", { params });

export const getPropertyById = (id) =>
    api.get(`/properties/${id}`);

export const getMyProperties = () =>
    api.get("/properties/landlord/my-properties");

export const createProperty = (data) =>
    api.post("/properties", data);

export const updateProperty = (id, data) =>
    api.put(`/properties/${id}`, data);
