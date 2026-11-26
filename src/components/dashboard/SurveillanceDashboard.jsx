
import { useState } from "react";
import {
  Activity,
  Camera,
  Users,
  AlertTriangle,
  MapPin,
  Radio,
} from "lucide-react";

import Navbar from "../layout/Navbar";
import StatCard from "./StatCard";
import CameraCard from "./CameraCard";
import CameraLayoutControls from "./CameraLayoutControls";
import RegisterCameraModal from "../cameras/RegisterCameraModal";
import { initialCameras } from "../data/cameras";

export default function SurveillanceDashboard() {
  const [cameras, setCameras] = useState(initialCameras);
  const [modalOpen, setModalOpen] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [activePage, setActivePage] = useState("overview");
  const [cameraLayout, setCameraLayout] = useState("2");

  const onlineCount = cameras.filter(
    (camera) => camera.status === "Online"
  ).length;

  const peopleCount = cameras.reduce(
    (total, camera) => total + (Number(camera.people) || 0),
    0
  );

  const surgeWarnings = 0;

  const peakCamera = cameras.reduce(
    (highest, camera) =>
      (Number(camera.people) || 0) > (Number(highest?.people) || 0)
        ? camera
        : highest,
    null
  );

  const publicCameraCount = cameras.filter(
    (camera) => camera.publicVisibility
  ).length;

  const handleRegisterCamera = (camera) => {
    setCameras((prev) => {
      const duplicate = prev.some(
        (existing) =>
          existing.id.toLowerCase() === camera.id.toLowerCase()
      );

      if (duplicate) {
        window.alert("Camera identifier already exists.");
        return prev;
      }

      return [...prev, camera];
    });
  };

  const handleRefresh = () => {
    if (refreshing) return;

    setRefreshing(true);

    // UI-only refresh feedback
    setTimeout(() => setRefreshing(false), 700);
  };

  const navigateTo = (section) => {
    setActivePage(section);

    document.getElementById(section)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const gridClass = {
    "1": "camera-layout-1",
    "2": "camera-layout-2",
    "3": "camera-layout-3",
    auto: "camera-layout-auto",
  }[cameraLayout];

  return (
    <div className="min-h-screen bg-[#14191f] text-slate-200">
      <Navbar
        activePage={activePage}
        onNavigate={navigateTo}
        onRegisterCamera={() => setModalOpen(true)}
        onRefresh={handleRefresh}
        refreshing={refreshing}
      />

      <main className="mx-auto max-w-[1600px] px-4 pb-10 pt-6 sm:px-6 lg:px-9">

        {/* HEADING */}
        <section
          id="overview"
          className="mb-6 flex scroll-mt-24 flex-col justify-between gap-3 sm:flex-row sm:items-end"
        >
          <div>
            
            <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-[28px]">
              Overview
            </h1>
            
          </div>
        </section>

        {/* FIVE STAT CARDS */}
        <section className="stats-grid mb-7">
          <StatCard
            icon={Camera}
            label="Active feeds"
            value={`${onlineCount} / ${cameras.length}`}
            detail="Connected camera feeds"
            accent="cyan"
          />

          <StatCard
            icon={Users}
            label="Total pedestrians"
            value={peopleCount.toLocaleString()}
            detail="Live scene headcount"
            accent="blue"
          />

          <StatCard
            icon={AlertTriangle}
            label="Surge warnings"
            value={surgeWarnings}
            detail="Crowd density alerts"
            accent="amber"
          />

          <StatCard
            icon={MapPin}
            label="Peak checkpoint"
            value={peakCamera?.name || "Normal"}
            detail={
              peakCamera
                ? `${peakCamera.people || 0} people detected`
                : "No checkpoints available"
            }
            accent="violet"
          />

          <StatCard
            icon={Radio}
            label="Public broadcast"
            value={`${publicCameraCount} Approved`}
            detail="Public feeds approved"
            accent="emerald"
          />
        </section>

        {/* CAMERA SECTION */}
        <section id="cameras" className="scroll-mt-24">

          {/* CAMERA TOOLBAR */}
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-slate-200">
                Station multi-camera grid
              </h2>

              <p className="mt-1 text-[10px] text-slate-500">
                {cameras.length} registered monitoring points
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-end">
              <span className="hidden text-[9px] text-slate-500 lg:block">
                Choose camera density
              </span>

              <CameraLayoutControls
                value={cameraLayout}
                onChange={setCameraLayout}
              />
            </div>
          </div>

          {/* CAMERA GRID */}
          <div
            className={`camera-grid-layout ${gridClass} ${
              refreshing ? "dashboard-refreshing" : ""
            }`}
          >
            {cameras.map((camera) => (
              <CameraCard key={camera.id} camera={camera} />
            ))}
          </div>

          {/* EMPTY STATE */}
          {cameras.length === 0 && (
            <div className="rounded-xl border border-[#29343d] bg-[#192028] px-6 py-14 text-center">
              <Camera size={25} className="mx-auto mb-3 text-slate-500" />

              <h3 className="text-sm font-medium text-slate-300">
                No camera feeds registered
              </h3>

              <p className="mt-1 text-xs text-slate-500">
                Register a camera to begin monitoring.
              </p>

              <button
                onClick={() => setModalOpen(true)}
                className="mt-4 rounded-lg bg-[#294349] px-4 py-2 text-xs text-[#a8d9d9] transition hover:bg-[#34555c]"
              >
                Register camera
              </button>
            </div>
          )}
        </section>

        <footer className="mt-8 flex items-center justify-between border-t border-[#273039] pt-4">
          <div className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            <span className="text-[9px] text-slate-500">
              Vigilo monitoring interface
            </span>
          </div>

          <span className="text-[9px] text-slate-600">
            Frontend preview
          </span>
        </footer>
      </main>

      <RegisterCameraModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onRegister={handleRegisterCamera}
      />
    </div>
  );
}
