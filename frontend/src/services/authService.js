const API_URL =
  (process.env.REACT_APP_API_URL || "http://localhost:5001") + "/api/auth";

// ✅ Register (no change needed unless using username there too)
export const registerUser = async (userData) => {
  const response = await fetch(`${API_URL}/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(userData),
  });
  return response.json();
};

// ✅ FIXED: use username instead of email
export const loginUser = async (username, password) => {
  const response = await fetch(`${API_URL}/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }), // 🔥 changed here
  });

  const data = await response.json();

  if (response.ok) {
    localStorage.setItem("token", data.token);
    localStorage.setItem("role", data.role);
    localStorage.setItem("name", data.name);
  }

  return data;
};

// ✅ Logout
export const logoutUser = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("role");
  localStorage.removeItem("name");
};
// ✅ Google OAuth Login
export const googleLoginUser = async (credential) => {
  const response = await fetch(`${API_URL}/google`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ credential }),
  });

  const data = await response.json();

  if (response.ok && data.token) {
    localStorage.setItem("token", data.token);
    localStorage.setItem("role", data.role);
    localStorage.setItem("name", data.name);
  }

  return data;
};

const authHeaders = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
});

export const getProfile = async () => {
  const response = await fetch(`${API_URL}/profile`, {
    method: "GET",
    headers: authHeaders(),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || data.error || "Failed to load profile");
  return data;
};

export const updateProfile = async (profileData) => {
  const response = await fetch(`${API_URL}/profile`, {
    method: "PUT",
    headers: authHeaders(),
    body: JSON.stringify(profileData),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || data.error || "Failed to update profile");
  return data;
};

export const changePassword = async (passwordData) => {
  const response = await fetch(`${API_URL}/change-password`, {
    method: "PUT",
    headers: authHeaders(),
    body: JSON.stringify(passwordData),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || data.error || "Failed to update password");
  return data;
};
