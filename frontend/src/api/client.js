const API_BASE = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");

class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

async function request(path, options = {}) {
  const isFormData = options.body instanceof FormData;
  const headers = {
    ...(isFormData ? {} : { "Content-Type": "application/json" }),
    ...options.headers,
  };

  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
      credentials: "include",
    });
  } catch {
    throw new ApiError(
      "Could not reach the backend server. Make sure it is running on port 3000.",
      0,
    );
  }

  let data = null;
  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    data = await response.json();
  }

  if (!response.ok) {
    throw new ApiError(
      data?.message || `Request failed with status ${response.status}`,
      response.status,
    );
  }

  return data;
}

export const api = {
  async register({ username, email, password }) {
    return request("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({ username, email, password }),
    });
  },

  async login({ identifier, password }) {
    const trimmed = identifier.trim();
    const payload = trimmed.includes("@")
      ? { email: trimmed, password }
      : { username: trimmed, password };

    return request("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  async logout() {
    return request("/api/auth/logout", {
      method: "POST",
    });
  },

  async getMe() {
    return request("/api/auth/me", {
      method: "GET",
    });
  },

  async getAllPosts() {
    return request("/api/post/all-post", {
      method: "GET",
    });
  },

  async createPost({ imageFile, caption }) {
    const formData = new FormData();
    formData.append("image", imageFile);
    formData.append("caption", caption);

    return request("/api/post/create-post", {
      method: "POST",
      body: formData,
    });
  },

  async updatePost({ id, imageFile, caption }) {
    const formData = new FormData();
    if (imageFile) {
      formData.append("image", imageFile);
    }
    if (typeof caption === "string") {
      formData.append("caption", caption);
    }

    return request(`/api/post/update-post/${id}`, {
      method: "PUT",
      body: formData,
    });
  },

  async deletePost(id) {
    return request(`/api/post/delete-post/${id}`, {
      method: "DELETE",
    });
  },
};

export { ApiError };
