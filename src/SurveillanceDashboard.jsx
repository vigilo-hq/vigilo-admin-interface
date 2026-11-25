
import React, { useEffect, useState } from "react";
import {
  Activity,
  Camera,
  Clock,
  Radio,
  Users,
  AlertTriangle,
  ShieldCheck,
  RefreshCw,
  Plus,
  Maximize2,
  Trash2,
  Flame,
  Focus,
  Video,
  Wifi,
  Monitor,
  Eye,
} from "lucide-react";

const initialCameras = [
  { id: 1, name: "ph3", location: "Station Concourse", level: "Level 1", zone: "Concourse", status: "ONLINE" },
  { id: 2, name: "ph3", location: "Station Concourse", level: "Level 1", zone: "Concourse", status: "ONLINE" },
  { id: 3, name: "ph3", location: "Station Concourse", level: "Level 1", zone: "Concourse", status: "ONLINE" },
];

function SurveillanceDashboard() {
  const [cameras, setCameras] = useState(initialCameras);
  const [layout, setLayout] = useState("2x2");
  const [activeTab, setActiveTab] = useState({});
  const [time, setTime] = useState(new Date());
  const [focusedCamera, setFocusedCamera] = useState(null);

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const addCamera = () => {
    const newCamera = {
      id: Date.now(),
      name: `Camera ${cameras.length + 1}`,
      location: "New Monitoring Zone",
      level: "Level 1",
      zone: "Station",
      status: "ONLINE",
    };
    setCameras((previous) => [...previous, newCamera]);
  };

  const removeCamera = (id) => {
    setCameras((previous) => previous.filter((camera) => camera.id !== id));
  };

  const toggleCameraFeature = (id, feature) => {
    setActiveTab((previous) => ({
      ...previous,
      [id]: {
        ...previous[id],
        [feature]: !previous[id]?.[feature],
      },
    }));
  };

  const reloadDashboard = () => {
    setCameras((previous) =>
      previous.map((camera) => ({ ...camera, status: "ONLINE" }))
    );
    setFocusedCamera(null);
  };

  const displayedCameras = focusedCamera
    ? cameras.filter((camera) => camera.id === focusedCamera)
    : cameras;

  return (
    <div className="dashboard">
      {/* TOP NAVIGATION */}
      <header className="topbar">
        <div className="brand">
          <div className="brand-icon">
            <Activity size={22} />
          </div>

          <div>
            <div className="brand-title">
              Vigilo Edge Server
              <span className="local-badge">
                <span className="green-dot" />
                LOCAL ON-PREM BRAIN
              </span>
            </div>
            <div className="brand-subtitle">
              CENTRAL STATION HUB · OPERATIONS CONTROL ROOM
            </div>
          </div>
        </div>

        <div className="header-actions">
          <div className="layout-options">
            {["1x1", "2x2", "3x3", "Auto"].map((item) => (
              <button
                key={item}
                className={`layout-button ${layout === item ? "selected" : ""}`}
                onClick={() => setLayout(item)}
              >
                {item}
              </button>
            ))}
          </div>

          <button className="register-button" onClick={addCamera}>
            <Plus size={14} /> Register Camera
          </button>

          <button className="reload-button" onClick={reloadDashboard}>
            <RefreshCw size={13} /> Reload
          </button>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="main-content">

        {/* STATISTICS */}
        <section className="stats-grid">
          <StatCard
            title="ACTIVE FEEDS"
            value={`${cameras.length} / ${cameras.length}`}
            subtitle="0 Feeds Standby"
            icon={<Video size={15} />}
          />

          <StatCard
            title="TOTAL PEDESTRIANS"
            value="0"
            subtitle="Live scene headcount"
            icon={<Users size={15} />}
            highlight
          />

          <StatCard
            title="SURGE WARNINGS"
            value="0"
            subtitle="All corridors normal"
            icon={<AlertTriangle size={15} />}
            highlight
          />

          <StatCard
            title="PEAK CHECKPOINT"
            value="Normal"
            subtitle="0 / 0 Threshold"
            icon={<ShieldCheck size={15} />}
            normal
          />

          <StatCard
            title="PUBLIC BROADCAST"
            value="0 Approved"
            subtitle="Control-Room Approved"
            icon={<Radio size={15} />}
          />
        </section>

        {/* CAMERA SECTION HEADER */}
        <div className="section-heading">
          <h2>
            <Camera size={17} />
            Station Multi-Camera Grid
          </h2>

          <div className="section-info">
            Real-time multi-stream inference · Neural Ground Thermal Heatmaps & Spatial Clusters
          </div>
        </div>

        {/* CAMERA GRID */}
        <section
          className={`camera-grid ${
            layout === "1x1"
              ? "grid-one"
              : layout === "3x3"
              ? "grid-three"
              : "grid-two"
          }`}
        >
          {displayedCameras.map((camera, index) => (
            <div className="camera-card" key={camera.id}>

              {/* CAMERA HEADER */}
              <div className="camera-header">
                <div className="camera-details">
                  <div className="camera-name">
                    <Camera size={13} />
                    {camera.name}
                  </div>

                  <div className="camera-location">
                    {camera.location}
                  </div>

                  <div className="camera-coordinates">
                    <span className="green-dot" />
                    {camera.level} - {camera.zone} • (136, 301)
                  </div>
                </div>

                <div className="camera-status">
                  <span className="online-badge">
                    <span className="green-dot" />
                    {camera.status}
                  </span>
                  <span className="internal-badge">INTERNAL ONLY</span>
                </div>
              </div>

              {/* VIDEO AREA */}
              <div className={`video-container video-bg-${index % 3}`}>
                <div className="video-placeholder">
                  <div className="video-icon">
                    <Video size={30} />
                  </div>
                  <span>AWAITING CAMERA STREAM</span>
                  <small>Connect a video source to view live footage</small>
                </div>

                <div className="video-metadata">
                  <span>0.0 FPS · 1920x1080</span>
                  <span><Users size={11} /> 0 (0 Clusters)</span>
                </div>
              </div>

              {/* CAMERA FOOTER */}
              <div className="camera-footer">
                <div className="camera-features">
                  <button
                    className={`feature-button ${
                      activeTab[camera.id]?.active !== false ? "active" : ""
                    }`}
                    onClick={() => toggleCameraFeature(camera.id, "active")}
                  >
                    Active
                  </button>

                  <button
                    className={`feature-button ${
                      activeTab[camera.id]?.internal ? "active" : ""
                    }`}
                    onClick={() => toggleCameraFeature(camera.id, "internal")}
                  >
                    Internal
                  </button>

                  <button
                    className={`feature-button ${
                      activeTab[camera.id]?.heat ? "heat-active" : ""
                    }`}
                    onClick={() => toggleCameraFeature(camera.id, "heat")}
                  >
                    <Flame size={11} /> Heat
                  </button>

                  <button
                    className={`feature-button ${
                      activeTab[camera.id]?.hulls ? "active" : ""
                    }`}
                    onClick={() => toggleCameraFeature(camera.id, "hulls")}
                  >
                    <Eye size={11} /> Hulls
                  </button>
                </div>

                <div className="camera-actions">
                  <button
                    className="small-action"
                    onClick={() =>
                      setFocusedCamera(
                        focusedCamera === camera.id ? null : camera.id
                      )
                    }
                  >
                    <Focus size={12} />
                    Focus
                  </button>

                  <button
                    className="small-action delete-action"
                    onClick={() => removeCamera(camera.id)}
                    title="Remove camera"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </section>

        {cameras.length === 0 && (
          <div className="empty-state">
            <Camera size={35} />
            <h3>No cameras registered</h3>
            <p>Register a camera to start monitoring your station.</p>
            <button className="register-button" onClick={addCamera}>
              <Plus size={14} /> Register Camera
            </button>
          </div>
        )}

        {/* FOOTER */}
        <footer className="dashboard-footer">
          <span><span className="green-dot" /> SYSTEM OPERATIONAL</span>
          <span><Wifi size={12} /> EDGE CONNECTION ACTIVE</span>
          <span><Clock size={12} /> LAST SYNC: {time.toLocaleTimeString()}</span>
        </footer>

      </main>
    </div>
  );
}

function StatCard({ title, value, subtitle, icon, highlight, normal }) {
  return (
    <div className="stat-card">
      <div className="stat-title">
        {title}
        <span>{icon}</span>
      </div>

      <div className={`stat-value ${highlight ? "cyan-value" : ""} ${normal ? "normal-value" : ""}`}>
        {value}
      </div>

      <div className="stat-subtitle">{subtitle}</div>
    </div>
  );
}

export default SurveillanceDashboard;
