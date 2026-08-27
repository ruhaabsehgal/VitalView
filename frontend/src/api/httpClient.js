import axios from 'axios'

// Falls back to the default local dev port so `npm run dev` works out of
// the box without requiring a .env file to be created first.
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000'

export const httpClient = axios.create({
  baseURL: API_BASE_URL,
})
