import axios from 'axios';

const api = axios.create({
  // AVANT : baseURL: 'http://localhost:8081/api'
  // MAINTENANT : 
  baseURL: '/api' 
});

export default api;