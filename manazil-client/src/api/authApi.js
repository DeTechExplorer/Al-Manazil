import api from "./axiosClient";

export const tenantRegister = (data) =>
    api.post("/tenants/register", data);

export const tenantLogin = (data) =>
    api.post("/tenants/login", data);

export const landlordRegister = (data) =>
    api.post("/landlords/register", data);

export const landlordLogin = (data) =>
    api.post("/landlords/login", data);
