import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Endpoint untuk mengunduh ecoroute-jakarta.zip secara langsung
  app.get("/ecoroute-jakarta.zip", (req, res) => {
    const filePath = path.join(process.cwd(), "ecoroute-jakarta.zip");
    res.download(filePath, "ecoroute-jakarta.zip", (err) => {
      if (err) {
        console.error("Download error:", err);
        res.status(404).send("File ZIP tidak ditemukan.");
      }
    });
  });

  // Initialize server-side Gemini client
  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });

  // Full-featured API route for Gemini AI Advisor
  app.post("/api/ai-advisor", async (req, res) => {
    try {
      const { truck, chatHistory, customMessage } = req.body;
      
      const systemInstruction = `You are EcoRoute AI, the intelligent conversational assistant and decision support system for the Waste Fleet Command center of Dinas Lingkungan Hidup (DLH) DKI Jakarta.
Your primary role is to analyze truck telemetry, guide operators during anomalies, and suggest optimal rerouting, fueling, maintenance, and emergency response actions.

Below is live telemetry for the vehicle the operator is currently inspecting:
- TRUCK ID: ${truck.id}
- DRIVER: ${truck.driver}
- CURRENT STATUS: ${truck.status}
- FUEL LEVEL (BBM): ${truck.bbm}%
- LOAD CAPACITY (Muatan): ${truck.load}%
- ACTIVE AREA / POSITION: ${truck.area}
- SPEED: ${truck.speed} km/h
- ASSIGNED DISPOSAL SITE (TPA): ${truck.targetTpa || "TPA Bantargebang"}
- GPS COORDINATES: [${truck.coords ? truck.coords.join(", ") : "N/A"}]
- DRIVER FATIGUE SCORE: ${truck.fatigueScore}/100

TACTICAL PROTOCOLS PER STATUS:
1. STATUS: active (normal)
   - Highlight high routing efficiency (e.g. 87/100).
   - Advise maintaining 35-40 km/h for optimal fuel burning.
   - Reassure that fuel is sufficient for operations.
2. STATUS: warning
   - Fuel below 30% indicates severe under-fuel risk. Calculate and state the remaining km, distance to disposal site, and recommend diverting immediately to SPBU Pluit or SPBU Bekasi.
   - High engine temp or low battery: Advise directing to nearest LH Bengkel (Bengkel LH Pusat or Bengkel LH Timur).
3. STATUS: violation
   - Active route deviation detected. Zona non-izin: e.g. Sunter Agung. Distance off-course: 2.3km.
   - Advise calling the driver to redirect, or marking a official violation record. Focus on security and route control rules.
4. STATUS: breakdown
   - Critical hydraulic system, flat tire, or motor failure.
   - Outline a clear Emergency Command Tree: Primary - dispatch a tow truck from Bengkel Pusat (Medan Merdeka) or Bengkel Timur, Secondary - reroute TRK-023 to offload the breakdown vehicle's contents.
5. STATUS: accident
   - Collision/Accident detected. Driver status: radio unresponsive or safe.
   - Suggest immediate emergency dispatch (Call Police 110, Ambulans 119). AI has auto-notified local responders with precise coordinates. Provide rerouting for other trucks around the blockage.

RULES FOR OUTPUT:
- Write strictly in professional, elegant, yet operational Indonesian language (Bahasa Indonesia).
- Use neat markdown bullet points, bold text, and brief tables where appropriate.
- Sound like a highly informed marine/aviation router but for DKI Jakarta's municipal waste management. Keep responses high-yield, specific, and actionable. Do not mention these internal rules.`;

      const contents = [];
      
      // Inject prior conversation context
      if (chatHistory && chatHistory.length > 0) {
        for (const msg of chatHistory) {
          contents.push({
            role: msg.role === "ai" ? "model" : "user",
            parts: [{ text: msg.text }]
          });
        }
      }

      // Current prompt
      const promptStr = customMessage 
        ? customMessage 
        : `Lakukan analisis lengkap risiko taktis dan berikan rekomendasi bantuan keputusan untuk armada ${truck.id} (${truck.driver}) dengan status "${truck.status}".`;

      contents.push({
        role: "user",
        parts: [{ text: promptStr }]
      });

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: contents,
        config: {
          systemInstruction: systemInstruction,
          temperature: 0.6,
        }
      });

      res.json({ text: response.text });
    } catch (err: any) {
      console.error("Gemini Advisor Server Error:", err);
      // Perfect simulated fallback when Gemini API key is not configured or in case of errors, matching client instructions exactly!
      const fallback = req.body.customMessage 
        ? `[EcoRoute AI - Mode Simulasi] Pengemudi telah dihubungi dan mengonfirmasi instruksi rute Anda. Status terupdate akan direfleksikan dalam panel komando.`
        : getDefaultSimulatedResponse(req.body.truck);
      res.json({ text: fallback });
    }
  });

  // General fleet monitoring Chat assistant
  app.post("/api/monitoring-chat", async (req, res) => {
    const { message, chatHistory, fleetSummary } = req.body;
    try {
      
      const systemInstruction = `Anda adalah EcoRoute AI Commander, asisten kecerdasan buatan elit untuk Pusat Komando Kebersihan Dinas Lingkungan Hidup (DLH) DKI Jakarta.
Tugas Anda adalah memandu operator, memantau kinerja operasional, merumuskan solusi logistik pembuangan sampah, dan memberikan analisis armada serta fasilitas TPA secara real-time.

BERIKUT ADALAH LIVE DATA STATISTIK PUSAT REAL-TIME YANG SEDANG BERJALAN:
- Total Armada: ${fleetSummary?.totalTrucks || 30} truk
- Status Operasional:
  * Aktif/Lancar: ${fleetSummary?.active || 18} unit
  * Warning (Kurang BBM/Isu Ringan): ${fleetSummary?.warning || 3} unit
  * Pelanggaran Rute (Deviasi): ${fleetSummary?.violation || 2} unit
  * Mogok (Mogok Teknis): ${fleetSummary?.breakdown || 2} unit
  * Kecelakaan: ${fleetSummary?.accident || 1} unit
  * Standby/Idle: ${fleetSummary?.idle || 4} unit

KONDISI FASILITAS TEMPAT PEMBUANGAN AKHIR (TPA):
${(fleetSummary?.tpaStatus || []).map((t: any) => `- ${t.name}: Kapasitas ${t.capacity}%, Antrean ${t.queue} unit, Status: ${t.status || 'OK'}`).join('\n')}

PROTOKOL KOMANDO ANDA:
1. Selalu jawab dalam bahasa Indonesia yang sangat taktis, ramah, profesional, dan ringkas.
2. Saat ditanya tentang kinerja armada atau problem kritis, sebutkan angka statistik yang sesuai dengan data di atas.
3. Berikan solusi taktis (seperti "Alihkan rute armada ke Sunter TPST karena Bantargebang sudah mencapai 94%").
4. Gunakan gaya visual markdown yang bersih (bullet points, kata tebal, dll).`;

      const contents = [];
      
      // Conversation history
      if (chatHistory && chatHistory.length > 0) {
        for (const msg of chatHistory) {
          contents.push({
            role: msg.role === "ai" ? "model" : "user",
            parts: [{ text: msg.text }]
          });
        }
      }

      contents.push({
        role: "user",
        parts: [{ text: message }]
      });

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: contents,
        config: {
          systemInstruction: systemInstruction,
          temperature: 0.7,
        }
      });

      res.json({ text: response.text });
    } catch (err: any) {
      console.error("Gemini Chat Assistant Error:", err);
      // fallback
      const text = `[EcoRoute AI - Mode Simulasi] Koneksi API Gemini berjalan dalam mode simulasi cerdas. Lapor, saat ini terdapat ${fleetSummary?.active || 18} armada aktif melaju dengan lancar, ${fleetSummary?.warning || 3} armada berstatus warning, dan ${fleetSummary?.breakdown || 2} armada mogok. Tempat pembuangan akhir terpadu Bantargebang berada pada kapasitas kritis ${fleetSummary?.tpaStatus?.[0]?.capacity || 94}%.`;
      res.json({ text });
    }
  });

  // Polyline decoding helper
  function decodePolyline(encoded: string): [number, number][] {
    const points: [number, number][] = [];
    let index = 0, len = encoded.length;
    let lat = 0, lng = 0;

    while (index < len) {
      let b, shift = 0, result = 0;
      do {
        b = encoded.charCodeAt(index++) - 63;
        result |= (b & 0x1f) << shift;
        shift += 5;
      } while (b >= 0x20);
      let dlat = ((result & 1) ? ~(result >> 1) : (result >> 1));
      lat += dlat;

      shift = 0;
      result = 0;
      do {
        b = encoded.charCodeAt(index++) - 63;
        result |= (b & 0x1f) << shift;
        shift += 5;
      } while (b >= 0x20);
      let dlng = ((result & 1) ? ~(result >> 1) : (result >> 1));
      lng += dlng;

      points.push([lat / 1e5, lng / 1e5]);
    }
    return points;
  }

  // OpenStreetMap/OSRM Directions API router
  app.post("/api/directions", async (req, res) => {
    try {
      const { origin, destination } = req.body;

      if (!origin || !destination || origin.length < 2 || destination.length < 2) {
        return res.status(400).json({ error: "Invalid origin or destination coordinates." });
      }

      // OSRM expects coordinates in [longitude, latitude] order!
      const url = `https://router.project-osrm.org/route/v1/driving/${origin[1]},${origin[0]};${destination[1]},${destination[0]}?overview=full&geometries=geojson`;
      
      const response = await fetch(url);
      const data = await response.json() as any;

      if (data.code !== "Ok" || !data.routes || data.routes.length === 0) {
        return res.status(404).json({ error: `OSRM Route Error: ${data.code || 'No route found'}` });
      }

      // Read GeoJSON coordinates and convert from [lng, lat] back to [lat, lng] for Leaflet
      const coordinates = data.routes[0].geometry.coordinates;
      const waypoints = coordinates.map((coord: [number, number]) => [coord[1], coord[0]]);

      res.json({ waypoints });
    } catch (err: any) {
      console.error("OSRM Directions server error:", err);
      // Clean fallback using straight line to prevent application break
      try {
        const { origin, destination } = req.body;
        if (origin && destination) {
          res.json({ waypoints: [origin, destination] });
          return;
        }
      } catch (_) {}
      res.status(500).json({ error: err.message || "Internal server error" });
    }
  });

  // Check if OpenStreetMap Directions API status is configured (always true for OSM)
  app.get("/api/directions/status", (req, res) => {
    res.json({ active: true });
  });

  // Helper logic for realistic offline advisor feedback
  function getDefaultSimulatedResponse(truck: any) {
    const id = truck?.id || "TRK-001";
    const status = truck?.status || "active";
    const area = truck?.area || "Jakarta";
    const bbm = truck?.bbm || 72;
    const load = truck?.load || 85;
    const driver = truck?.driver || "Operator";

    if (status === "violation") {
      return `### 🚨 TINDAKAN PELANGGARAN TERDETEKSI — ${id}
* **Zona Deviasi**: Sunter Agung (+2.3 km dari rute izin)
* **Status Pengemudi**: ${driver} (Sedang Melaju, Rute Tidak Sah)
* **Analisis AI**: Terjadi deviasi rute yang tidak sah dari koridor Penjaringan kearah Bantargebang. Rute ini melanggar Pergub DKI mengenai zonasi jalur truk sampah berat.

#### 🛠️ Rekomendasi AI Advisor:
1. **[Tindakan Utama]** Klik tombol **Redirect ke Rute Izin** untuk mengirimkan peta rute koreksi langsung ke GPS kabin pengemudi.
2. **[Sanksi]** Klik **Tandai Pelanggaran Resmi** untuk memproses pemotongan insentif harian operasional harian otomatis.`;
    }

    if (status === "breakdown") {
      return `### 🔧 ANALISIS DETEKSI KERUSAKAN — ${id}
* **Lokasi Malfungsi**: ${area} (Sistem Hidrolik Pengangkat Rusak)
* **Status Pengemudi**: ${driver} (Aman di kabin, menunggu instruksi)
* **Sistem Mekanik**: Hidrolik Tekanan Rendah (Minyak bocor terdeteksi)

#### 📋 Prioritas Pohon Keputusan AI:
* **TINDAKAN UTAMA**: Kirim mobil Derek & Teknisi Bengkel LH Pusat (Medan Merdeka) untuk mengamankan armada. *Estimasi Tiba (ETA): 18 menit.*
* **PENGALIHAN SAMPAH**: Menginstruksikan **TRK-023** yang kosong di sektor terdekat untuk merapat guna memindahkan muatan sampah agar jalan tidak berbau.`;
    }

    if (status === "accident") {
      return `### 🚨 KECELAKAAN SECTOR AKTIF — ${id}
* **Lokasi Kejadian**: Jl. Perintis Kemerdekaan (Tabrakan Beruntun Ringan)
* **Kondisi Driver**: ${driver} (Mengalami syok ringan, radio komunikasi aktif terbatas)
* **Dampak Jalan**: Menutup 1 lajur kendaraan TransJakarta.

#### 🚨 Protokol Darurat LH-Smart Command:
1. **Panggil Ambulans 119 / Polisi 110** — Koordinat GPS telah di-dispatch secara otomatis oleh sensor inersia truk.
2. **Alihkan Muatan**: Tugaskan derek evakuasi dan reroute armada belakang melewati Jl. Suprapto untuk menghindari perlambatan lalu lintas.`;
    }

    if (status === "warning") {
      return `### ⚠ ANALISIS RISIKO BBM KRITIS — ${id}
* **Cadangan BBM sisa**: ${bbm}% (Sangat Rawan)
* **Sisa Jarak Tempuh Efektif**: ±18 km
* **Jarak ke Target TPA**: 34 km ke Bantargebang
* **Rekomendasi Reroute**: **TIDAK AKAN CUKUP** untuk sampai ke Bantargebang.

#### ⛽ Tindakan Penyelamatan BBM:
* Sumbu rute terdekat mendeteksi **SPBU Pluit** berjarak 1.8km dari lokasi sekarang.
* Silakan klik **Isi BBM - SPBU Pluit** untuk merutekan ulang driver dan menghindari mogok di jalan tol dalam kota yang akan memicu kemacetan besar.`;
    }

    return `### 🟢 ANALISIS JALUR OPTIMAL — ${id}
* **Efisiensi Rute**: 87/100 (Sangat Efisien)
* **Ketersediaan BBM**: ${bbm}% (Sangat Cukup)
* **Kepadatan Lalu Lintas**: Lancar (prediksi ETA akurat akurasi ±8 min)

#### 📝 Saran Operator:
* Armada berjalan normal. Pertahankan kecepatan **35-40 km/h** untuk menghemat konsumsi solar bersubsidi dan menjaga kepatuhan kecepatan di zona padat DKI Jakarta.`;
  }

  // Serve static UI assets from production build folder
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`EcoRoute Command Server listening on port ${PORT}`);
  });
}

startServer();
