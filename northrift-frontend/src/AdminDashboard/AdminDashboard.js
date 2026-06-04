import React, { useEffect, useState } from "react";

function AdminDashboard() {
  const [messages, setMessages] = useState([]);
  const [section, setSection] = useState("about");
  const [content, setContent] = useState("");
  const [stats, setStats] = useState({ totalUsers: 0, totalMessages: 0 });
  const [activeTab, setActiveTab] = useState("sections");

  // Leadership state
  const [leaders, setLeaders] = useState([]);
  const [newLeader, setNewLeader] = useState({ name: "", role: "", bio: "" });

  // Messages state
  const [officialMessages, setOfficialMessages] = useState({
    chairman: { name: "", message: "", profilePicture: null },
    "executive-secretary": { name: "", message: "", profilePicture: null },
    treasurer: { name: "", message: "", profilePicture: null }
  });

  // Gallery state
  const [gallery, setGallery] = useState([]);
  const [newGalleryItem, setNewGalleryItem] = useState({ caption: "" });

  // Downloads state
  const [downloads, setDownloads] = useState([]);
  const [newDownload, setNewDownload] = useState({ title: "", description: "" });

  const token = localStorage.getItem("token");

  // Load messages
  useEffect(() => {
    fetch("http://localhost:5000/contact", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => {
        setMessages(data);
        setStats((prev) => ({ ...prev, totalMessages: data.length }));
      })
      .catch((err) => console.error("Error loading messages:", err));
  }, [token]);

  // Load section content
  useEffect(() => {
    fetch(`http://localhost:5000/content/${section}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => setContent(data.content || ""))
      .catch((err) => console.error("Error loading section:", err));
  }, [section, token]);

  // Load user stats
  useEffect(() => {
    fetch("http://localhost:5000/admin/stats", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => setStats((prev) => ({ ...prev, totalUsers: data.totalUsers })))
      .catch((err) => console.error("Error loading stats:", err));
  }, [token]);

  // Load leadership
  useEffect(() => {
    if (activeTab === "leadership") {
      loadLeadership();
    }
  }, [activeTab, token]);

  // Load gallery
  useEffect(() => {
    if (activeTab === "gallery") {
      loadGallery();
    }
  }, [activeTab, token]);

  // Load downloads
  useEffect(() => {
    if (activeTab === "downloads") {
      loadDownloads();
    }
  }, [activeTab, token]);

  // Load official messages
  useEffect(() => {
    if (activeTab === "messages") {
      loadOfficialMessages();
    }
  }, [activeTab, token]);

  const loadLeadership = async () => {
    try {
      const res = await fetch("http://localhost:5000/leadership", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setLeaders(data);
    } catch (err) {
      console.error("Error loading leadership:", err);
    }
  };

  const loadOfficialMessages = async () => {
    try {
      const officials = ["chairman", "executive-secretary", "treasurer"];
      const messages = {};
      for (const official of officials) {
        const res = await fetch(`http://localhost:5000/messages/${official}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        messages[official] = {
          name: data.name || "",
          message: data.message || "",
          profilePicture: data.profilePicture || null
        };
      }
      setOfficialMessages(messages);
    } catch (err) {
      console.error("Error loading messages:", err);
    }
  };

  const loadGallery = async () => {
    try {
      const res = await fetch("http://localhost:5000/gallery", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setGallery(data);
    } catch (err) {
      console.error("Error loading gallery:", err);
    }
  };

  const loadDownloads = async () => {
    try {
      const res = await fetch("http://localhost:5000/downloads", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setDownloads(data);
    } catch (err) {
      console.error("Error loading downloads:", err);
    }
  };

  // Update section
  const handleUpdateSection = async (e) => {
    e.preventDefault();
    const res = await fetch("http://localhost:5000/content/update-section", {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ section, content }),
    });
    const data = await res.json();
    alert(data.message);
  };

  // Leadership handlers
  const handleAddLeader = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append("name", newLeader.name);
    formData.append("role", newLeader.role);
    formData.append("bio", newLeader.bio);
    if (e.target.profilePicture.files[0]) {
      formData.append("profilePicture", e.target.profilePicture.files[0]);
    }

    const res = await fetch("http://localhost:5000/leadership", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    });
    const data = await res.json();
    if (data.success) {
      setNewLeader({ name: "", role: "", bio: "" });
      e.target.reset();
      loadLeadership();
    }
  };

  const handleDeleteLeader = async (id) => {
    if (confirm("Are you sure you want to delete this leader?")) {
      await fetch(`http://localhost:5000/leadership/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      loadLeadership();
    }
  };

  // Official messages handlers
  const handleUpdateMessage = async (official, e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append("name", officialMessages[official].name);
    formData.append("message", officialMessages[official].message);
    if (e.target.profilePicture.files[0]) {
      formData.append("profilePicture", e.target.profilePicture.files[0]);
    }

    const res = await fetch(`http://localhost:5000/messages/${official}`, {
      method: "PUT",
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    });
    const data = await res.json();
    if (data.success) {
      alert("Message updated successfully");
      try {
        await loadOfficialMessages();
      } catch (err) {
        console.warn('Message updated, but refresh failed:', err);
      }
    }
  };

  // Gallery handlers
  const handleAddGalleryItem = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append("caption", newGalleryItem.caption);
    formData.append("image", e.target.image.files[0]);

    const res = await fetch("http://localhost:5000/gallery", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    });
    const data = await res.json();
    if (data.success) {
      setNewGalleryItem({ caption: "" });
      e.target.reset();
      loadGallery();
    }
  };

  const handleDeleteGalleryItem = async (id) => {
    if (confirm("Are you sure you want to delete this image?")) {
      await fetch(`http://localhost:5000/gallery/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      loadGallery();
    }
  };

  // Downloads handlers
  const handleAddDownload = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append("title", newDownload.title);
    formData.append("description", newDownload.description);
    formData.append("document", e.target.document.files[0]);

    const res = await fetch("http://localhost:5000/downloads", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    });
    const data = await res.json();
    if (data.success) {
      setNewDownload({ title: "", description: "" });
      e.target.reset();
      loadDownloads();
    }
  };

  const handleDeleteDownload = async (id) => {
    if (confirm("Are you sure you want to delete this download?")) {
      await fetch(`http://localhost:5000/downloads/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      loadDownloads();
    }
  };

  return (
    <div style={{ fontFamily: "Arial, sans-serif", background: "#f4f6f9", minHeight: "100vh" }}>
      <header style={{ background: "#1a3a8a", color: "#fff", padding: "1rem", textAlign: "center" }}>
        <h1>Admin Dashboard</h1>
      </header>

      <nav style={{ background: "#fff", padding: "1rem", borderBottom: "1px solid #ddd" }}>
        <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
          {["sections", "leadership", "messages", "gallery", "downloads", "messages-list", "stats"].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              style={{
                padding: "0.5rem 1rem",
                background: activeTab === tab ? "#1a3a8a" : "#f0f0f0",
                color: activeTab === tab ? "#fff" : "#000",
                border: "none",
                borderRadius: "4px",
                cursor: "pointer",
              }}
            >
              {tab.replace("-", " ").replace(/\b\w/g, l => l.toUpperCase())}
            </button>
          ))}
        </div>
      </nav>

      <main style={{ padding: "2rem" }}>
        {activeTab === "sections" && (
          <div style={{ background: "#fff", borderRadius: "6px", padding: "1rem", marginBottom: "1rem" }}>
            <h2>Edit Website Sections</h2>
            <form onSubmit={handleUpdateSection}>
              <select value={section} onChange={(e) => setSection(e.target.value)}>
                <option value="about">About</option>
                <option value="departments">Departments</option>
                <option value="mission">Mission</option>
                <option value="vision">Vision</option>
                <option value="contact">Contact</option>
              </select>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Section content will load here..."
                required
                style={{ width: "100%", padding: "0.5rem", marginTop: "0.5rem", minHeight: "200px" }}
              />
              <button type="submit" style={{ background: "#1a3a8a", color: "#fff", padding: "0.75rem 1.5rem", border: "none", marginTop: "0.5rem" }}>
                Update Section
              </button>
            </form>
          </div>
        )}

        {activeTab === "leadership" && (
          <div>
            <div style={{ background: "#fff", borderRadius: "6px", padding: "1rem", marginBottom: "1rem" }}>
              <h2>Add New Leader</h2>
              <form onSubmit={handleAddLeader}>
                <input
                  type="text"
                  placeholder="Name"
                  value={newLeader.name}
                  onChange={(e) => setNewLeader({ ...newLeader, name: e.target.value })}
                  required
                  style={{ width: "100%", padding: "0.5rem", marginBottom: "0.5rem" }}
                />
                <input
                  type="text"
                  placeholder="Role"
                  value={newLeader.role}
                  onChange={(e) => setNewLeader({ ...newLeader, role: e.target.value })}
                  required
                  style={{ width: "100%", padding: "0.5rem", marginBottom: "0.5rem" }}
                />
                <textarea
                  placeholder="Bio"
                  value={newLeader.bio}
                  onChange={(e) => setNewLeader({ ...newLeader, bio: e.target.value })}
                  style={{ width: "100%", padding: "0.5rem", marginBottom: "0.5rem", minHeight: "100px" }}
                />
                <input type="file" name="profilePicture" accept="image/*" style={{ marginBottom: "0.5rem" }} />
                <button type="submit" style={{ background: "#1a3a8a", color: "#fff", padding: "0.75rem 1.5rem", border: "none" }}>
                  Add Leader
                </button>
              </form>
            </div>

            <div style={{ background: "#fff", borderRadius: "6px", padding: "1rem" }}>
              <h2>Current Leaders</h2>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "1rem" }}>
                {leaders.map((leader) => (
                  <div key={leader._id} style={{ border: "1px solid #ddd", padding: "1rem", borderRadius: "6px" }}>
                    {leader.profilePicture && (
                      <img src={`http://localhost:5000${leader.profilePicture}`} alt={leader.name} style={{ width: "100px", height: "100px", borderRadius: "50%", objectFit: "cover", marginBottom: "0.5rem" }} />
                    )}
                    <h3>{leader.name}</h3>
                    <p><strong>{leader.role}</strong></p>
                    <p>{leader.bio}</p>
                    <button onClick={() => handleDeleteLeader(leader._id)} style={{ background: "#dc3545", color: "#fff", padding: "0.5rem", border: "none", borderRadius: "4px", marginTop: "0.5rem" }}>
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === "messages" && (
          <div>
            {Object.entries(officialMessages).map(([official, message]) => (
              <div key={official} style={{ background: "#fff", borderRadius: "6px", padding: "1rem", marginBottom: "1rem" }}>
                <h2>Edit {official.replace("-", " ").replace(/\b\w/g, l => l.toUpperCase())} Message</h2>
                <form onSubmit={(e) => handleUpdateMessage(official, e)}>
                  <input
                    type="text"
                    placeholder="Official name"
                    value={message.name}
                    onChange={(e) => setOfficialMessages({
                      ...officialMessages,
                      [official]: { ...message, name: e.target.value }
                    })}
                    style={{ width: "100%", padding: "0.5rem", marginBottom: "0.5rem" }}
                    required
                  />
                  <textarea
                    value={message.message}
                    onChange={(e) => setOfficialMessages({
                      ...officialMessages,
                      [official]: { ...message, message: e.target.value }
                    })}
                    placeholder="Enter message..."
                    style={{ width: "100%", padding: "0.5rem", marginBottom: "0.5rem", minHeight: "200px" }}
                  />
                  <input type="file" name="profilePicture" accept="image/*" style={{ marginBottom: "0.5rem" }} />
                  <button type="submit" style={{ background: "#1a3a8a", color: "#fff", padding: "0.75rem 1.5rem", border: "none" }}>
                    Update Message
                  </button>
                </form>
              </div>
            ))}
          </div>
        )}

        {activeTab === "gallery" && (
          <div>
            <div style={{ background: "#fff", borderRadius: "6px", padding: "1rem", marginBottom: "1rem" }}>
              <h2>Add Gallery Image</h2>
              <form onSubmit={handleAddGalleryItem}>
                <input
                  type="text"
                  placeholder="Caption"
                  value={newGalleryItem.caption}
                  onChange={(e) => setNewGalleryItem({ ...newGalleryItem, caption: e.target.value })}
                  style={{ width: "100%", padding: "0.5rem", marginBottom: "0.5rem" }}
                />
                <input type="file" name="image" accept="image/*" required style={{ marginBottom: "0.5rem" }} />
                <button type="submit" style={{ background: "#1a3a8a", color: "#fff", padding: "0.75rem 1.5rem", border: "none" }}>
                  Add Image
                </button>
              </form>
            </div>

            <div style={{ background: "#fff", borderRadius: "6px", padding: "1rem" }}>
              <h2>Gallery Images</h2>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: "1rem" }}>
                {gallery.map((item) => (
                  <div key={item._id} style={{ border: "1px solid #ddd", padding: "1rem", borderRadius: "6px" }}>
                    <img src={`http://localhost:5000${item.image}`} alt={item.caption} style={{ width: "100%", height: "150px", objectFit: "cover", marginBottom: "0.5rem" }} />
                    <p>{item.caption}</p>
                    <button onClick={() => handleDeleteGalleryItem(item._id)} style={{ background: "#dc3545", color: "#fff", padding: "0.5rem", border: "none", borderRadius: "4px", marginTop: "0.5rem" }}>
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === "downloads" && (
          <div>
            <div style={{ background: "#fff", borderRadius: "6px", padding: "1rem", marginBottom: "1rem" }}>
              <h2>Add Download</h2>
              <form onSubmit={handleAddDownload}>
                <input
                  type="text"
                  placeholder="Title"
                  value={newDownload.title}
                  onChange={(e) => setNewDownload({ ...newDownload, title: e.target.value })}
                  required
                  style={{ width: "100%", padding: "0.5rem", marginBottom: "0.5rem" }}
                />
                <textarea
                  placeholder="Description"
                  value={newDownload.description}
                  onChange={(e) => setNewDownload({ ...newDownload, description: e.target.value })}
                  style={{ width: "100%", padding: "0.5rem", marginBottom: "0.5rem", minHeight: "100px" }}
                />
                <input type="file" name="document" accept=".pdf,.doc,.docx" required style={{ marginBottom: "0.5rem" }} />
                <button type="submit" style={{ background: "#1a3a8a", color: "#fff", padding: "0.75rem 1.5rem", border: "none" }}>
                  Add Download
                </button>
              </form>
            </div>

            <div style={{ background: "#fff", borderRadius: "6px", padding: "1rem" }}>
              <h2>Downloads</h2>
              <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                {downloads.map((item) => (
                  <div key={item._id} style={{ border: "1px solid #ddd", padding: "1rem", borderRadius: "6px" }}>
                    <h3>{item.title}</h3>
                    <p>{item.description}</p>
                    <p><small>File: {item.filename}</small></p>
                    <button onClick={() => handleDeleteDownload(item._id)} style={{ background: "#dc3545", color: "#fff", padding: "0.5rem", border: "none", borderRadius: "4px", marginTop: "0.5rem" }}>
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === "messages-list" && (
          <div style={{ background: "#fff", borderRadius: "6px", padding: "1rem", marginBottom: "1rem" }}>
            <h2>Contact Messages</h2>
            <table border="1" width="100%">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Message</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {messages.map((msg, i) => (
                  <tr key={i}>
                    <td>{msg.name}</td>
                    <td>{msg.email}</td>
                    <td>{msg.message}</td>
                    <td>{new Date(msg.createdAt).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === "stats" && (
          <div style={{ background: "#fff", borderRadius: "6px", padding: "1rem" }}>
            <h2>Statistics</h2>
            <p>Total Users Logged In: {stats.totalUsers}</p>
            <p>Total Messages Sent: {stats.totalMessages}</p>
          </div>
        )}
      </main>
    </div>
  );
}

export default AdminDashboard;
