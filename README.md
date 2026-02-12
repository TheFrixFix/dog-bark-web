# Audio Trigger Monitor (JavaScript/HTML)

A pure JavaScript/HTML application that monitors your microphone and plays random sounds when audio thresholds are exceeded. This version runs entirely in the browser using the Web Audio API.

## AI Note

Original single html file app created with sonnet 4.5

## Features

- **Live Audio Monitoring**: Real-time visualization of audio levels from your microphone
- **Dual Threshold System**:
  - **High Threshold**: Triggers immediately when sound exceeds this level
  - **Low Threshold**: Triggers when multiple smaller sounds occur within a time window
- **Customizable Settings**:
  - Adjustable high and low thresholds via sliders
  - Configurable cumulative trigger count and time window
  - Microphone selection dropdown
  - Sensitivity adjustment
- **Random Sound Playback**: Plays a random sound from your selected files when triggered
- **Visual Feedback**: Live canvas plot with threshold lines showing current audio levels
- **2-Second Deadzone**: Prevents rapid re-triggering

## Installation

**No installation required!** This is a standalone HTML file that runs in any modern web browser.

## Usage

1. **Open the file**:
   - Double-click `audio_trigger.html` to open it in your default browser
   - Or drag and drop the file into your browser window

2. **Grant microphone permission**:
   - Your browser will ask for microphone access - click "Allow"

3. **Configure the application**:
   - **Select Microphone**: Choose your audio input device from the dropdown
   - **Select Sound Files**: Click "Choose Files" and select multiple audio files (WAV, MP3, OGG, etc.)
   - **Adjust Thresholds**:
     - **High Threshold**: For immediate triggering on loud sounds (red line)
     - **Low Threshold**: For cumulative detection of quieter sounds (orange line)
     - **Sensitivity**: Adjust how audio levels are displayed
   - **Cumulative Settings**:
     - **Cumulative Triggers**: Number of low-threshold hits needed
     - **Within (seconds)**: Time window for counting hits

4. **Start monitoring**:
   - Click "Start Monitoring"
   - The canvas will show live audio levels
   - When triggered, a random sound from your selected files will play

5. **Stop monitoring**:
   - Click "Stop Monitoring" when done

## How It Works

### Web Audio API
This application uses the browser's Web Audio API to:
- Access microphone input
- Analyze audio in real-time using an AnalyserNode
- Calculate RMS (Root Mean Square) values for audio level detection

### High Threshold Trigger
When the audio level exceeds the high threshold, a sound is played immediately.

### Cumulative Trigger
The cumulative trigger activates when a certain number of sounds above the low threshold occur within a specified time window. For example, with settings of "3 triggers within 5 seconds", three small sounds within 5 seconds will trigger playback.

### 2-Second Deadzone
A 2-second cooldown prevents the same sound from triggering multiple times in rapid succession.

## Browser Compatibility

Works in all modern browsers that support:
- Web Audio API
- getUserMedia API
- HTML5 Canvas
- File API

Tested on:
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Supported Audio Formats

The browser's native audio element supports various formats depending on your browser:
- **Universally supported**: WAV, MP3
- **Widely supported**: OGG, WebM
- **Safari/iOS**: M4A, AAC
- **Chrome/Firefox**: FLAC

For best compatibility, use **WAV** or **MP3** files.

## Privacy & Security

- **All processing happens locally in your browser** - no data is sent to any server
- Microphone access is only active when monitoring is started
- Sound files are loaded into memory and played locally
- No cookies or tracking

## Troubleshooting

### Microphone not detected
- Ensure your browser has microphone permissions
- Check your system's microphone settings
- Try reloading the page and granting permission again

### No sound plays when triggered
- Make sure you've selected sound files
- Check that your selected files are supported audio formats
- Verify your system audio is not muted
- Check browser console (F12) for errors

### Audio levels look wrong
- Adjust the **Sensitivity** slider
- Lower sensitivity (left) = more sensitive (better for quiet environments)
- Higher sensitivity (right) = less sensitive (better for loud environments)

### Browser blocks autoplay
- Some browsers require user interaction before playing audio
- Click "Start Monitoring" to enable audio playback
- Check browser settings for autoplay permissions

## Customization

You can customize the application by editing the HTML file:

### Adjust Constants
In the `AudioTriggerMonitor` constructor, you can modify:
```javascript
this.cooldownPeriod = 2.0;  // Deadzone between triggers (seconds)
this.maxLevels = 500;        // Number of data points to display
```

### Change Visual Appearance
Modify the `<style>` section to customize colors, fonts, and layout.

### Adjust Audio Analysis
In the `AudioTriggerMonitor` constructor:
```javascript
this.analyser.fftSize = 2048;              // FFT size for analysis
this.analyser.smoothingTimeConstant = 0.3; // Smoothing (0-1)
```

## Example Use Cases

- **Clap-activated sound effects**: Set high threshold to detect claps
- **Conversation detector**: Use cumulative trigger to detect when people start talking
- **Percussion trigger**: Use for drum practice or rhythm games
- **Door knock detector**: Detect and respond to knocks
- **Pet activity monitor**: Detect when pets are active and making noise
- **Interactive installations**: Create sound-responsive art installations
- **Gaming**: Voice-activated game mechanics
- **Accessibility**: Sound-based control systems

## Advantages Over Desktop Version

- ✅ No installation required
- ✅ Works on any operating system
- ✅ Works on mobile devices (with touch support)
- ✅ No Python dependencies
- ✅ Easy to share (single HTML file)
- ✅ Automatic updates by refreshing the page

## Limitations

- Requires a modern browser with Web Audio API support
- May have slightly higher latency than native desktop applications
- Browser autoplay policies may require user interaction
- Mobile browser support may vary

## License

This project is open source and available for personal and educational use.

## Credits

Built with:
- Vanilla JavaScript (ES6+)
- Web Audio API
- HTML5 Canvas API
- CSS3
