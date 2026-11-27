const API_BASE = import.meta.env.VITE_API_URL || "";

/**
 * API client for the Vigilo On-Premise Multi-Camera Edge Server.
 */
export const api = {
  /**
   * Fetches station-wide aggregated telemetry.
   */
  /**
   * Fetches comprehensive system diagnostics, host runtime telemetry, and real-time Geo Server sync payloads.
   */
  async getDiagnostics() {
    const res = await fetch(`${API_BASE}/api/diagnostics`);
    if (!res.ok) throw new Error(`Failed to fetch diagnostics: ${res.statusText}`);
    return res.json();
  },

  async getOverview() {
    const res = await fetch(`${API_BASE}/api/overview`);
    if (!res.ok) throw new Error(`Failed to fetch overview: ${res.statusText}`);
    return res.json();
  },

  /**
   * Fetches all registered CCTV cameras with real-time stats.
   */
  async getCameras() {
    const res = await fetch(`${API_BASE}/api/cameras`);
    if (!res.ok) throw new Error(`Failed to fetch cameras: ${res.statusText}`);
    const data = await res.json();
    return Array.isArray(data) ? data : (data.cameras || []);
  },

  /**
   * Registers a new CCTV camera with coordinates and ingestion source.
   */
  async registerCamera(payload) {
    const res = await fetch(`${API_BASE}/api/cameras`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || err.detail || `Registration failed: ${res.statusText}`);
    }
    return res.json();
  },

  /**
   * Safely halts and deregisters a CCTV camera feed.
   */
  async deleteCamera(camId) {
    const res = await fetch(`${API_BASE}/api/cameras/${camId}`, {
      method: "DELETE",
    });
    if (!res.ok) throw new Error(`Failed to delete camera ${camId}`);
    return res.json();
  },

  /**
   * Toggles power-saving standby mode on/off for a specific camera.
   */
  async togglePower(camId) {
    const res = await fetch(`${API_BASE}/api/cameras/${camId}/toggle`, {
      method: "POST",
    });
    if (!res.ok) throw new Error(`Failed to toggle camera power: ${camId}`);
    return res.json();
  },

  /**
   * Toggles control room approval for public station visibility.
   */
  async setPublicApproval(camId, isPublic) {
    const res = await fetch(`${API_BASE}/api/cameras/${camId}/public`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_public: isPublic, approved: isPublic }),
    });
    if (!res.ok) throw new Error(`Failed to update public visibility: ${camId}`);
    return res.json();
  },

  /**
   * Toggles ground heatmap and spatial cluster overlays.
   */
  async setDisplayOptions(camId, { heatmap, clusters }) {
    const params = new URLSearchParams();
    if (heatmap !== undefined) params.append("heatmap", String(heatmap));
    if (clusters !== undefined) params.append("clusters", String(clusters));
    const res = await fetch(`${API_BASE}/api/cameras/${camId}/options?${params.toString()}`, {
      method: "POST",
    });
    if (!res.ok) throw new Error(`Failed to update display options: ${camId}`);
    return res.json();
  },

  /**
   * Rapidly tests TCP socket reachability for an IP camera host and port.
   */
  async testConnection({ ip, port, timeout = 2.0 }) {
    const res = await fetch(`${API_BASE}/api/cameras/test`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ip: ip.trim(),
        port: parseInt(port, 10),
        timeout,
      }),
    });
    if (!res.ok) throw new Error(`Test request failed: ${res.statusText}`);
    return res.json();
  },

  /**
   * Generates live stream URL for a given camera ID.
   */
  getStreamUrl(camId, key = 0) {
    return `${API_BASE}/api/cameras/${camId}/stream?t=${key}`;
  },
};
