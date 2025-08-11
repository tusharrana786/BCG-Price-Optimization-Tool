export const BACKEND_URL = "http://localhost:8000";

export const getBackendImageUrl = (path:string) => {
    return `${BACKEND_URL}/${path.replace(/\\/g, '/')}`
}