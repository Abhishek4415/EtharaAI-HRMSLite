import axios from "axios";

const API = axios.create({
  baseURL: "https://etharaai-hrmslite.onrender.com",
});

export default API;
