import api from "./api";

export interface Resume {
  id: string;
  userId: string;
  originalUrl: string;
  parsedMetadata?: string;
  createdAt: string;
  atsScore?: number;
  tailoredCount?: number;
}

export const resumeService = {
  // Get all resumes for the user
  async listResumes(limit = 10, offset = 0) {
    try {
      const response = await api.get("/resume", {
        params: { limit, offset },
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
        },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get single resume
  async getResume(id: string) {
    try {
      const response = await api.get(`/resume/${id}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
        },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Upload resume file
  async uploadResume(file: File, userId?: string) {
    try {
      const formData = new FormData();
      formData.append("file", file);
      if (userId) {
        formData.append("userId", userId);
      }

      const response = await api.post("/resume/upload", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
        },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Download resume file
  async downloadResume(resumeId: string) {
    try {
      // Get resume metadata
      const resume = await this.getResume(resumeId);

      // Download the file
      const response = await api.get(`/resume/${resumeId}`, {
        responseType: "blob",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
        },
      });

      // Create blob URL and trigger download
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `resume-${resumeId}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.parentElement?.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      throw error;
    }
  },

  // Download from stored path
  async downloadResumeByPath(filePath: string, filename: string) {
    const hostUrl = api.defaults.baseURL?.replace("/api", "") || "http://localhost:4000";
    const fullPath = filePath.startsWith("http") ? filePath : `${hostUrl}${filePath}`;
    try {
      const response = await api.get(fullPath, {
        responseType: "blob",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
        },
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", filename);
      document.body.appendChild(link);
      link.click();
      link.parentElement?.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      // Fallback: try direct download
      const link = document.createElement("a");
      link.href = fullPath;
      link.setAttribute("download", filename);
      document.body.appendChild(link);
      link.click();
      link.parentElement?.removeChild(link);
    }
  },

  // Delete resume
  async deleteResume(id: string) {
    try {
      const response = await api.delete(`/resume/${id}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
        },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get ATS score
  async getATSScore(id: string) {
    try {
      const response = await api.get(`/resume/${id}/ats-score`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
        },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },
};
