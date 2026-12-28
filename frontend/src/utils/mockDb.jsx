// Companies now come from the backend (master database)
import API from "../api/axios";

let companies = [];
export const loadCompanies = async () => { companies = (await API.get("/companies")).data; };
export const getCompany = (subdomain) => companies.find((c) => c.subdomain === subdomain);