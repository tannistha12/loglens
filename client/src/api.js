import axios from "axios";

const api = axios.create({ baseURL: "/api" });

export const errorMessage = (e) => e.response?.data?.error || e.message || "Request failed";

export const uploadLog = (file) => {
  const form = new FormData();
  form.append("file", file);
  return api.post("/analyses", form).then((r) => r.data);
};
export const listAnalyses = () => api.get("/analyses").then((r) => r.data);
export const getAnalysis = (id) => api.get(`/analyses/${id}`).then((r) => r.data);
export const deleteAnalysis = (id) => api.delete(`/analyses/${id}`).then((r) => r.data);
