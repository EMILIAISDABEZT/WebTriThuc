import React, { useEffect, useState } from "react";
import "../styles/AdminPage.css";

export default function AdminPage() {
  const [rules, setRules] = useState([]);
  const [editingIndex, setEditingIndex] = useState(null);
  const [password, setPassword] = useState("");
  const [authorized, setAuthorized] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  const [newRule, setNewRule] = useState({
    id: "",
    if: [],
    then: "",
    recipe: "",
    video: ""
  });

  useEffect(() => {
    if (authorized) {
      fetch("http://127.0.0.1:5000/api/rules")
        .then((res) => res.json())
        .then((data) => {
          setRules(data.rules || []);
          setHasChanges(false);
        })
        .catch((err) => {
          console.error("Lỗi tải rules:", err);
          alert("❌ Không thể tải dữ liệu luật từ server!");
        });
    }
  }, [authorized]);

  const handleLogin = () => {
    if (password === "admin123") {
      setAuthorized(true);
    } else {
      alert("❌ Sai mật khẩu quản trị!");
    }
  };

  const saveChanges = async () => {
    try {
      const response = await fetch("http://127.0.0.1:5000/api/rules", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rules }),
      });
      
      const data = await response.json();
      
      if (response.ok) {
        alert("✅ " + data.message);
        setHasChanges(false);
      } else {
        alert("❌ " + (data.message || "Có lỗi xảy ra!"));
      }
    } catch (err) {
      alert("❌ Lỗi kết nối đến server: " + err.message);
    }
  };

  const handleChange = (index, field, value) => {
    const updated = [...rules];
    updated[index][field] = value;
    setRules(updated);
    setHasChanges(true);
  };

  const addRule = () => {
    if (!newRule.id.trim() || !newRule.then.trim()) {
      alert("⚠️ Vui lòng nhập ID và tên món!");
      return;
    }
    
    // Kiểm tra ID đã tồn tại không
    if (rules.some((r) => r.id === newRule.id)) {
      alert("⚠️ ID này đã tồn tại! Vui lòng sử dụng ID khác.");
      return;
    }
    
    setRules([...rules, newRule]);
    setNewRule({ id: "", if: [], then: "", recipe: "", video: "" });
    setHasChanges(true);
  };

  const deleteRule = (index) => {
    if (window.confirm("🗑️ Bạn có chắc muốn xóa luật này không?")) {
      const updated = rules.filter((_, i) => i !== index);
      setRules(updated);
      setHasChanges(true);
    }
  };

  if (!authorized) {
    return (
      <div className="admin-login-container">
        <div className="login-card">
          <div className="login-header">
            <h2>🔐 Đăng nhập Quản trị viên</h2>
            <p>Vui lòng nhập mật khẩu để truy cập</p>
          </div>
          <div className="login-form">
            <input
              type="password"
              placeholder="Nhập mật khẩu"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === "Enter") handleLogin();
              }}
              className="password-input"
            />
            <button onClick={handleLogin} className="btn btn-login">
              🔓 Đăng nhập
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-page">
      <div className="admin-container">
        <header className="admin-header">
          <h1>🧠 Quản lý Cơ sở Tri thức</h1>
          <p className="subtitle">Quản lý các luật và công thức nấu ăn</p>
        </header>

        <div className="admin-toolbar">
          <span className={`status ${hasChanges ? "unsaved" : "saved"}`}>
            {hasChanges ? "⚠️ Có thay đổi chưa lưu" : "✅ Đã lưu"}
          </span>
          <button onClick={saveChanges} className="btn btn-save">
            💾 Lưu tất cả thay đổi
          </button>
        </div>

        {/* Form thêm luật mới */}
        <div className="add-rule-section">
          <h2>➕ Thêm luật mới</h2>
          <div className="add-rule-form">
            <input
              placeholder="ID (ví dụ: R101)"
              className="input input-id"
              value={newRule.id}
              onChange={(e) => setNewRule({ ...newRule, id: e.target.value })}
            />
            <input
              placeholder="Tên món ăn"
              className="input input-dish"
              value={newRule.then}
              onChange={(e) => setNewRule({ ...newRule, then: e.target.value })}
            />
            <input
              placeholder="Nguyên liệu (phân tách bằng dấu phẩy: co_thit_ga, co_sa)"
              className="input input-ingredients"
              value={newRule.if.join(", ")}
              onChange={(e) =>
                setNewRule({
                  ...newRule,
                  if: e.target.value.split(",").map((s) => s.trim()),
                })
              }
            />
            <input
              placeholder="Link YouTube (ví dụ: https://youtube.com/watch?v=...)"
              className="input input-video"
              value={newRule.video}
              onChange={(e) => setNewRule({ ...newRule, video: e.target.value })}
            />
            <button onClick={addRule} className="btn btn-add">
              ➕ Thêm
            </button>
          </div>
        </div>

        {/* Danh sách luật */}
        <div className="rules-list">
          <h2>📋 Danh sách các luật ({rules.length})</h2>
          {rules.length === 0 ? (
            <p className="no-rules">Chưa có luật nào. Hãy thêm luật mới!</p>
          ) : (
            rules.map((rule, index) => (
              <div key={rule.id || index} className="rule-card">
                <div className="rule-header">
                  <div className="rule-title">
                    <span className="rule-id">{rule.id}</span>
                    <span className="rule-name">{rule.then}</span>
                  </div>
                  <button
                    onClick={() => deleteRule(index)}
                    className="btn btn-delete"
                    title="Xóa luật này"
                  >
                    🗑️ Xóa
                  </button>
                </div>

                <div className="rule-field">
                  <label>📝 Điều kiện (if):</label>
                  <input
                    className="input input-full"
                    value={rule.if?.join(", ") || ""}
                    onChange={(e) =>
                      handleChange(
                        index,
                        "if",
                        e.target.value.split(",").map((s) => s.trim())
                      )
                    }
                    placeholder="co_thit_ga, co_gung"
                  />
                </div>

                <div className="rule-field">
                  <label>🍽️ Kết luận (then - Tên món):</label>
                  <input
                    className="input input-full"
                    value={rule.then}
                    onChange={(e) => handleChange(index, "then", e.target.value)}
                    placeholder="Gà kho gừng"
                  />
                </div>

                <div className="rule-field">
                  <label>📖 Công thức (recipe):</label>
                  <textarea
                    className="input textarea"
                    rows={4}
                    value={rule.recipe || ""}
                    onChange={(e) =>
                      handleChange(index, "recipe", e.target.value)
                    }
                    placeholder="Mô tả các bước nấu ăn..."
                  />
                </div>

                <div className="rule-field">
                  <label>🎥 Link Video hướng dẫn (URL):</label>
                  <input
                    className="input input-full"
                    value={rule.video || ""}
                    onChange={(e) => handleChange(index, "video", e.target.value)}
                    placeholder="https://www.youtube.com/watch?v=..."
                  />
                </div>
              </div>
            ))
          )}
        </div>

        <div className="admin-footer">
          <button onClick={saveChanges} className="btn btn-save btn-large">
            💾 Lưu tất cả thay đổi
          </button>
        </div>
      </div>
    </div>
  );
}
