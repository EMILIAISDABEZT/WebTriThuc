import React, { useState } from "react";
import UserPage from "./pages/UserPage";
import AdminPage from "./pages/AdminPage";
import "./App.css";

function App() {
  const [currentPage, setCurrentPage] = useState("home");

  const handleNavigation = (page) => {
    setCurrentPage(page);
    window.scrollTo(0, 0);
  };

  return (
    <div className="app">
      {/* Navigation Bar */}
      <nav className="navbar">
        <div className="nav-container">
          <div className="nav-logo">🍳 Hệ Gợi Ý Công Thức Nấu Ăn</div>
          <div className="nav-menu">
            <button
              className={`nav-link ${currentPage === "user" ? "active" : ""}`}
              onClick={() => handleNavigation("user")}
            >
              👤 Người dùng
            </button>
            <button
              className={`nav-link ${currentPage === "admin" ? "active" : ""}`}
              onClick={() => handleNavigation("admin")}
            >
              ⚙️ Quản trị viên
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="app-content">
        {currentPage === "user" && <UserPage />}
        {currentPage === "admin" && <AdminPage />}
      </main>

      {/* Footer */}
      <footer className="app-footer">
        <p>© 2024 Hệ thống gợi ý công thức nấu ăn dựa trên cơ sở tri thức. Phát triển bởi nhóm học tập.</p>
      </footer>
    </div>
  );
}

export default App;