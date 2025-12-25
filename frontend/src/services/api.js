const BASE_URL = "http://localhost:5000";

export const fetchStudents = async () => {
  const response = await fetch(`${BASE_URL}/api/students`);
  if (!response.ok) {
    throw new Error("Failed to fetch students");
  }
  return response.json();
};
