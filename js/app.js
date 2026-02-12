class AudioTriggerMonitor {
  constructor() {
    // Audio context
    this.audioContext = null;
    this.analyser = null;
    this.microphone = null;
    this.dataArray = null;
    this.animationId = null;

    // Settings
    this.highThreshold = 0.5;
    this.lowThreshold = 0.2;
    this.sensitivity = 10000;
    this.cumulativeCount = 3;
    this.timeWindow = 5.0;
    this.cooldownPeriod = 2.0; // 2-second deadzone

    // State
    this.isMonitoring = false;
    this.soundFiles = [];
    this.lowThresholdHits = [];
    this.lastTriggerTime = 0;
    this.audioLevels = [];
    this.maxLevels = 500;

    // Canvas
    this.canvas = document.getElementById("canvas");
    this.ctx = this.canvas.getContext("2d");
    this.setupCanvas();

    // Audio elements for playback
    this.audioElements = [];

    this.setupEventListeners();
    this.loadMicrophones();
  }

  setupCanvas() {
    // Set canvas size to match display size
    const rect = this.canvas.getBoundingClientRect();
    this.canvas.width = rect.width;
    this.canvas.height = rect.height;
  }

  setupEventListeners() {
    // Sliders
    document.getElementById("highThreshold").addEventListener("input", (e) => {
      this.highThreshold = e.target.value / 100;
      document.getElementById("highThresholdValue").textContent =
        this.highThreshold.toFixed(2);
    });

    document.getElementById("lowThreshold").addEventListener("input", (e) => {
      this.lowThreshold = e.target.value / 100;
      document.getElementById("lowThresholdValue").textContent =
        this.lowThreshold.toFixed(2);
    });

    document.getElementById("sensitivity").addEventListener("input", (e) => {
      const value = parseInt(e.target.value);
      this.sensitivity = value * 1000;

      let label;
      if (value < 5) label = "Very High";
      else if (value < 15) label = "High";
      else if (value < 25) label = "Normal";
      else if (value < 35) label = "Low";
      else label = "Very Low";

      document.getElementById("sensitivityValue").textContent = label;
    });

    document
      .getElementById("cumulativeCount")
      .addEventListener("input", (e) => {
        this.cumulativeCount = parseInt(e.target.value);
      });

    document.getElementById("timeWindow").addEventListener("input", (e) => {
      this.timeWindow = parseFloat(e.target.value);
    });

    // File input
    document.getElementById("soundFiles").addEventListener("change", (e) => {
      this.loadSoundFiles(e.target.files);
    });

    // Buttons
    document.getElementById("startBtn").addEventListener("click", () => {
      this.startMonitoring();
    });

    document.getElementById("stopBtn").addEventListener("click", () => {
      this.stopMonitoring();
    });

    // Resize canvas
    window.addEventListener("resize", () => {
      this.setupCanvas();
    });
  }

  async loadMicrophones() {
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      const audioInputs = devices.filter(
        (device) => device.kind === "audioinput",
      );

      const select = document.getElementById("micSelect");
      select.innerHTML = "";

      if (audioInputs.length === 0) {
        select.innerHTML = '<option value="">No microphones found</option>';
        return;
      }

      audioInputs.forEach((device, index) => {
        const option = document.createElement("option");
        option.value = device.deviceId;
        option.textContent = device.label || `Microphone ${index + 1}`;
        select.appendChild(option);
      });
    } catch (error) {
      console.error("Error loading microphones:", error);
      alert("Error accessing microphones. Please grant microphone permission.");
    }
  }

  loadSoundFiles(files) {
    this.soundFiles = Array.from(files);
    const fileList = document.getElementById("fileList");

    if (this.soundFiles.length > 0) {
      fileList.style.display = "block";
      fileList.innerHTML = "";

      this.soundFiles.forEach((file) => {
        const div = document.createElement("div");
        div.className = "file-item";
        div.textContent = `🔊 ${file.name}`;
        fileList.appendChild(div);
      });
    } else {
      fileList.style.display = "none";
    }
  }

  async startMonitoring() {
    if (this.soundFiles.length === 0) {
      this.updateStatus("Please select sound files first!", "stopped");
      return;
    }

    try {
      const deviceId = document.getElementById("micSelect").value;

      // Get microphone stream
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          deviceId: deviceId ? { exact: deviceId } : undefined,
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      });

      // Create audio context
      this.audioContext = new (
        window.AudioContext || window.webkitAudioContext
      )();
      this.analyser = this.audioContext.createAnalyser();
      this.analyser.fftSize = 2048;
      this.analyser.smoothingTimeConstant = 0.3;

      this.microphone = this.audioContext.createMediaStreamSource(stream);
      this.microphone.connect(this.analyser);

      this.dataArray = new Uint8Array(this.analyser.frequencyBinCount);

      this.isMonitoring = true;
      this.audioLevels = [];
      this.lowThresholdHits = [];
      this.lastTriggerTime = 0;

      document.getElementById("startBtn").disabled = true;
      document.getElementById("stopBtn").disabled = false;
      this.updateStatus("Monitoring...", "monitoring");

      this.monitorLoop();
    } catch (error) {
      console.error("Error starting monitoring:", error);
      alert("Error accessing microphone: " + error.message);
    }
  }

  stopMonitoring() {
    this.isMonitoring = false;

    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
    }

    if (this.microphone) {
      this.microphone.disconnect();
      this.microphone = null;
    }

    if (this.audioContext) {
      this.audioContext.close();
      this.audioContext = null;
    }

    document.getElementById("startBtn").disabled = false;
    document.getElementById("stopBtn").disabled = true;
    this.updateStatus("Stopped", "stopped");
  }

  calculateRMS() {
    this.analyser.getByteTimeDomainData(this.dataArray);

    let sum = 0;
    for (let i = 0; i < this.dataArray.length; i++) {
      const normalized = (this.dataArray[i] - 128) / 128;
      sum += normalized * normalized;
    }

    const rms = Math.sqrt(sum / this.dataArray.length);
    const normalizedRMS = Math.min((rms * this.sensitivity) / 1000, 1.0);

    return Math.max(normalizedRMS, 0);
  }

  monitorLoop() {
    if (!this.isMonitoring) return;

    const level = this.calculateRMS();
    this.audioLevels.push(level);

    if (this.audioLevels.length > this.maxLevels) {
      this.audioLevels.shift();
    }

    const currentTime = Date.now() / 1000;

    // Check cooldown
    if (currentTime - this.lastTriggerTime >= this.cooldownPeriod) {
      // Check high threshold
      if (level >= this.highThreshold) {
        this.trigger("high");
        this.lastTriggerTime = currentTime;
      }
      // Check low threshold for cumulative
      else if (level >= this.lowThreshold) {
        this.lowThresholdHits.push(currentTime);

        // Remove old hits
        this.lowThresholdHits = this.lowThresholdHits.filter(
          (time) => currentTime - time <= this.timeWindow,
        );

        // Check cumulative trigger
        if (this.lowThresholdHits.length >= this.cumulativeCount) {
          this.trigger("cumulative");
          this.lastTriggerTime = currentTime;
          this.lowThresholdHits = [];
        }
      }
    }

    this.drawCanvas();
    this.animationId = requestAnimationFrame(() => this.monitorLoop());
  }

  drawCanvas() {
    const width = this.canvas.width;
    const height = this.canvas.height;

    // Clear canvas
    this.ctx.fillStyle = "#ffffff";
    this.ctx.fillRect(0, 0, width, height);

    // Draw grid
    this.ctx.strokeStyle = "#e0e0e0";
    this.ctx.lineWidth = 1;
    for (let i = 0; i <= 10; i++) {
      const y = (height / 10) * i;
      this.ctx.beginPath();
      this.ctx.moveTo(0, y);
      this.ctx.lineTo(width, y);
      this.ctx.stroke();
    }

    // Draw threshold lines
    const highY = height - this.highThreshold * height;
    const lowY = height - this.lowThreshold * height;

    // High threshold (red)
    this.ctx.strokeStyle = "#f44336";
    this.ctx.lineWidth = 2;
    this.ctx.setLineDash([10, 5]);
    this.ctx.beginPath();
    this.ctx.moveTo(0, highY);
    this.ctx.lineTo(width, highY);
    this.ctx.stroke();

    // Low threshold (orange)
    this.ctx.strokeStyle = "#ff9800";
    this.ctx.lineWidth = 2;
    this.ctx.setLineDash([10, 5]);
    this.ctx.beginPath();
    this.ctx.moveTo(0, lowY);
    this.ctx.lineTo(width, lowY);
    this.ctx.stroke();

    // Draw audio levels
    if (this.audioLevels.length > 1) {
      this.ctx.strokeStyle = "#2196F3";
      this.ctx.lineWidth = 2;
      this.ctx.setLineDash([]);
      this.ctx.beginPath();

      const step = width / this.maxLevels;

      for (let i = 0; i < this.audioLevels.length; i++) {
        const x = i * step;
        const y = height - this.audioLevels[i] * height;

        if (i === 0) {
          this.ctx.moveTo(x, y);
        } else {
          this.ctx.lineTo(x, y);
        }
      }

      this.ctx.stroke();
    }

    // Draw labels
    this.ctx.fillStyle = "#f44336";
    this.ctx.font = "bold 12px Arial";
    this.ctx.fillText("High Threshold", 10, highY - 5);

    this.ctx.fillStyle = "#ff9800";
    this.ctx.fillText("Low Threshold", 10, lowY + 15);
  }

  trigger(type) {
    if (this.soundFiles.length === 0) return;

    const randomFile =
      this.soundFiles[Math.floor(Math.random() * this.soundFiles.length)];
    this.updateStatus(
      `Triggered (${type})! Playing: ${randomFile.name}`,
      "triggered",
    );

    this.playSound(randomFile);
  }

  playSound(file) {
    const audio = new Audio();
    audio.src = URL.createObjectURL(file);
    audio.play().catch((error) => {
      console.error("Error playing sound:", error);
    });

    // Clean up URL after playing
    audio.addEventListener("ended", () => {
      URL.revokeObjectURL(audio.src);
    });
  }

  updateStatus(message, className) {
    const status = document.getElementById("status");
    status.textContent = `Status: ${message}`;
    status.className = `status ${className}`;
  }
}

// Initialize the monitor when page loads
let monitor;
window.addEventListener("DOMContentLoaded", () => {
  monitor = new AudioTriggerMonitor();
});
