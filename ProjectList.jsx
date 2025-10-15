import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/api";

const ProjectList = () => {
  const [projects, setProjects] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalProjects, setTotalProjects] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const limit = 10;

  useEffect(() => {
    fetchProjects();
  }, [currentPage, navigate, limit]);

  const fetchProjects = async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("accessToken");
      if (!token) {
        setError("No authentication token found. Please login again.");
        navigate("/login");
        return;
      }

      console.log(`🔄 Fetching page ${currentPage} with ${limit} projects...`);

      let res;
      const skip = (currentPage - 1) * limit;

      try {
        // Try the exact parameters from Postman screenshot
        res = await api.get(`/project?total=true&skip=${skip}&limit=${limit}`);
        console.log("✅ Success with Postman parameters");
      } catch (firstError) {
        console.log("Postman parameters failed, trying page/limit...");
        try {
          res = await api.get(`/project?page=${currentPage}&limit=${limit}`);
          console.log("✅ Success with page/limit parameters");
        } catch (secondError) {
          console.log("Page/limit failed, trying skip/limit...");
          res = await api.get(`/project?skip=${skip}&limit=${limit}`);
          console.log("✅ Success with skip/limit parameters");
        }
      }

      console.log("📦 API response:", res.data);

      let projectsData = [];
      let totalCount = 0;

      // Based on Postman screenshot: { totalRecords: 60, data: [...] }
      if (res.data && Array.isArray(res.data.data)) {
        projectsData = res.data.data;
        totalCount = res.data.totalRecords || res.data.total || 0;
      } else if (Array.isArray(res.data)) {
        // Fallback if response is directly an array
        projectsData = res.data;
        totalCount = res.data.length;
      } else if (res.data && typeof res.data === 'object') {
        // Handle other possible response structures
        projectsData = res.data.projects || res.data.items || [];
        totalCount = res.data.totalRecords || res.data.total || res.data.count || 0;
      } else {
        console.warn("Unexpected API response structure:", res.data);
        projectsData = [];
        totalCount = 0;
      }

      console.log(`✅ Showing ${projectsData.length} projects on page ${currentPage}, Total: ${totalCount} projects`);
      setProjects(projectsData);
      setTotalProjects(totalCount);

    } catch (error) {
      console.error("❌ Failed to fetch projects", error);
      
      if (error.response?.status === 400) {
        setError("Bad request - Invalid pagination parameters");
      } else if (error.response?.status === 401) {
        setError("Invalid access token. Please login again.");
        localStorage.removeItem("accessToken");
        localStorage.removeItem("refreshToken");
        setTimeout(() => navigate("/login"), 2000);
      } else {
        setError(error.response?.data?.message || "Failed to load projects");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    navigate("/login");
  };

  const totalPages = Math.ceil(totalProjects / limit);

  const formatAddress = (address) => {
    if (typeof address === 'object' && address !== null) {
      return address.location || address.address || JSON.stringify(address);
    }
    return address;
  };

  const getProjectName = (project) => {
    return project.nameEn || project.name || "Unnamed Project";
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div style={styles.headerContent}>
          <h1 style={styles.title}>Projects</h1>
          <button 
            style={styles.logoutButton}
            onClick={handleLogout}
          >
            Logout
          </button>
        </div>
      </div>

      <div style={styles.content}>
        {error && (
          <div style={styles.errorCard}>
            <div style={styles.errorHeader}>
              <strong>Error Loading Projects</strong>
            </div>
            <p style={styles.errorMessage}>{error}</p>
          </div>
        )}

        {loading ? (
          <div style={styles.loadingCard}>
            <div style={styles.spinner}></div>
            <p>Loading projects...</p>
          </div>
        ) : projects.length === 0 ? (
          <div style={styles.emptyCard}>
            <p>No projects found.</p>
          </div>
        ) : (
          <>
            <div style={styles.statsCard}>
              <div style={styles.stats}>
                <span>Page {currentPage} of {totalPages}</span>
                <span>•</span>
                <span>Total: {totalProjects} projects</span>
                <span>•</span>
                <span>Showing: {projects.length} projects</span>
              </div>
            </div>
            
            <div style={styles.projectsGrid}>
              {projects.map((project, index) => (
                <div key={project.id || project._id || index} style={styles.projectCard}>
                  <h3 style={styles.projectName}>
                    {getProjectName(project)}
                  </h3>
                  
                  <div style={styles.projectDetails}>
                    {project.category && (
                      <div style={styles.detailItem}>
                        <span style={styles.detailLabel}>Category:</span>
                        <span style={styles.detailValue}>{project.category}</span>
                      </div>
                    )}
                    
                    {project.address && (
                      <div style={styles.detailItem}>
                        <span style={styles.detailLabel}>Address:</span>
                        <span style={styles.detailValue}>{formatAddress(project.address)}</span>
                      </div>
                    )}
                    
                    {project.note && (
                      <div style={styles.detailItem}>
                        <span style={styles.detailLabel}>Note:</span>
                        <span style={styles.detailValue}>{project.note}</span>
                      </div>
                    )}

                    {project.type && (
                      <div style={styles.detailItem}>
                        <span style={styles.detailLabel}>Type:</span>
                        <span style={styles.detailValue}>{project.type}</span>
                      </div>
                    )}

                    {project.financeStatus && (
                      <div style={styles.detailItem}>
                        <span style={styles.detailLabel}>Finance:</span>
                        <span style={styles.detailValue}>{project.financeStatus}</span>
                      </div>
                    )}

                    {project.number && (
                      <div style={styles.detailItem}>
                        <span style={styles.detailLabel}>Number:</span>
                        <span style={styles.detailValue}>{project.number}</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {totalPages > 1 && (
              <div style={styles.pagination}>
                <button
                  style={{
                    ...styles.paginationButton,
                    ...(currentPage === 1 ? styles.paginationButtonDisabled : {})
                  }}
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                >
                  ← Previous
                </button>
                
                <span style={styles.pageInfo}>
                  Page {currentPage} of {totalPages}
                </span>
                
                <button
                  style={{
                    ...styles.paginationButton,
                    ...(currentPage === totalPages || projects.length < limit ? styles.paginationButtonDisabled : {})
                  }}
                  onClick={() => setCurrentPage(prev => prev + 1)}
                  disabled={currentPage === totalPages || projects.length < limit}
                >
                  Next →
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

const styles = {
  container: {
    minHeight: "100vh",
    backgroundColor: "#f8f9fa",
  },
  header: {
    backgroundColor: "white",
    borderBottom: "1px solid #e1e5e9",
    padding: "20px 0",
  },
  headerContent: {
    maxWidth: "1200px",
    margin: "0 auto",
    padding: "0 20px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  title: {
    margin: 0,
    color: "#333",
    fontSize: "28px",
    fontWeight: "600",
  },
  logoutButton: {
    padding: "8px 16px",
    border: "1px solid #dc3545",
    backgroundColor: "white",
    color: "#dc3545",
    borderRadius: "6px",
    cursor: "pointer",
    fontSize: "14px",
    fontWeight: "500",
  },
  content: {
    maxWidth: "1200px",
    margin: "0 auto",
    padding: "30px 20px",
  },
  errorCard: {
    backgroundColor: "#f8d7da",
    border: "1px solid #f5c6cb",
    borderRadius: "8px",
    padding: "20px",
    textAlign: "center",
    marginBottom: "20px",
  },
  errorHeader: {
    color: "#721c24",
    fontSize: "16px",
    marginBottom: "8px",
  },
  errorMessage: {
    color: "#721c24",
    margin: "0",
  },
  loadingCard: {
    backgroundColor: "white",
    border: "1px solid #e1e5e9",
    borderRadius: "8px",
    padding: "40px",
    textAlign: "center",
  },
  spinner: {
    width: "40px",
    height: "40px",
    border: "4px solid #f3f3f3",
    borderTop: "4px solid #007bff",
    borderRadius: "50%",
    animation: "spin 1s linear infinite",
    margin: "0 auto 16px auto",
  },
  emptyCard: {
    backgroundColor: "white",
    border: "1px solid #e1e5e9",
    borderRadius: "8px",
    padding: "40px",
    textAlign: "center",
  },
  statsCard: {
    backgroundColor: "white",
    border: "1px solid #e1e5e9",
    borderRadius: "8px",
    padding: "16px 20px",
    marginBottom: "20px",
  },
  stats: {
    display: "flex",
    gap: "12px",
    alignItems: "center",
    fontSize: "14px",
    color: "#666",
    flexWrap: "wrap",
  },
  projectsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(350px, 1fr))",
    gap: "20px",
    marginBottom: "30px",
  },
  projectCard: {
    backgroundColor: "white",
    border: "1px solid #e1e5e9",
    borderRadius: "8px",
    padding: "20px",
    transition: "box-shadow 0.2s",
  },
  projectName: {
    margin: "0 0 16px 0",
    color: "#333",
    fontSize: "18px",
    fontWeight: "600",
  },
  projectDetails: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },
  detailItem: {
    display: "flex",
    gap: "8px",
  },
  detailLabel: {
    fontWeight: "500",
    color: "#666",
    fontSize: "14px",
    minWidth: "70px",
  },
  detailValue: {
    color: "#333",
    fontSize: "14px",
    flex: 1,
  },
  pagination: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    gap: "20px",
  },
  paginationButton: {
    padding: "10px 20px",
    border: "1px solid #007bff",
    backgroundColor: "#007bff",
    color: "white",
    borderRadius: "6px",
    cursor: "pointer",
    fontSize: "14px",
    fontWeight: "500",
  },
  paginationButtonDisabled: {
    backgroundColor: "#6c757d",
    borderColor: "#6c757d",
    cursor: "not-allowed",
    opacity: 0.6,
  },
  pageInfo: {
    fontSize: "14px",
    color: "#666",
    fontWeight: "500",
  },
};

// Add CSS for spinner animation
const spinnerStyle = document.createElement('style');
spinnerStyle.textContent = `
  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
`;
document.head.appendChild(spinnerStyle);

export default ProjectList;