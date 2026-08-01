import axios from "axios";

const BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

const client = axios.create({
  baseURL: BASE_URL,
});

/**
 * Upload a resume PDF file. Returns the created candidate record,
 * including the extracted raw resume text.
 */
export async function uploadResume(file) {
  const formData = new FormData();
  formData.append("file", file);

  const { data } = await client.post("/upload-resume", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data;
}

/** Extract technical/professional skills from a stored resume. */
export async function extractSkills(candidateId) {
  const { data } = await client.post("/extract-skills", {
    candidate_id: candidateId,
  });
  return data;
}

/** Compare the resume against a job description and get a match score. */
export async function matchJob(candidateId, jobDescription) {
  const { data } = await client.post("/match-job", {
    candidate_id: candidateId,
    job_description: jobDescription,
  });
  return data;
}

/** Get resume improvement suggestions relative to a job description. */
export async function getSuggestions(candidateId, jobDescription) {
  const { data } = await client.post("/suggestions", {
    candidate_id: candidateId,
    job_description: jobDescription,
  });
  return data;
}

/** Get recommended job roles based on the candidate's extracted skills. */
export async function recommendJobs(candidateId) {
  const { data } = await client.post("/recommend-jobs", {
    candidate_id: candidateId,
  });
  return data;
}

/** Fetch all candidates for the recruiter dashboard. */
export async function getRecruiterDashboard() {
  const { data } = await client.get("/recruiter");
  return data;
}

/** Toggle a candidate's shortlist status. */
export async function toggleShortlist(candidateId) {
  const { data } = await client.post(`/recruiter/${candidateId}/shortlist`);
  return data;
}

export default client;
