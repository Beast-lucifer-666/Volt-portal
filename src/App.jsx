import { useEffect, useState } from 'react';
import {
  Wifi,
  Lock,
  Download,
  RefreshCw,
  AlertTriangle,
  ShieldAlert,
  Activity,
  Check,
  Copy,
  ExternalLink,
  Smartphone,
  Cpu,
  CheckCircle2,
  Globe,
  Zap,
} from 'lucide-react';
import { fetchLatestFirmware, formatBytes } from './services/githubRelease';

function CopyBadge({ value, label }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback ignored if clipboard is unavailable
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="copy-badge"
      title={`Copy ${label || value}`}
    >
      <code>{value}</code>
      {copied ? <Check size={14} className="icon-success" /> : <Copy size={14} />}
    </button>
  );
}

export default function App() {
  const [release, setRelease] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadRelease = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchLatestFirmware('Beast-lucifer-666', 'Volt-v1');
      setRelease(data);
    } catch (err) {
      setError(err.message || 'Failed to fetch latest firmware from GitHub.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRelease();
  }, []);

  const formattedDate = release?.publishedAt
    ? new Date(release.publishedAt).toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      })
    : null;

  return (
    <div className="page">
      <header className="topbar">
        <div className="container topbar-inner">
          <div className="brand">
            <img
              src={`${import.meta.env.BASE_URL}volt-logo.png`}
              alt="Volt logo"
              className="brand-logo"
            />
            <div>
              <span className="brand-title">VOLT</span>
              <span className="brand-sub">Smart Energy &amp; Firmware Hub</span>
            </div>
          </div>
          <nav className="nav-links">
            <a href="#firmware">Downloads</a>
            <a href="#setup-portal">Setup</a>
            <a href="#ota-update">Update</a>
            <a href="#oled-symbols">OLED</a>
            <a href="#safety">Safety</a>
            <a
              href="https://beast-lucifer-666.github.io/Volt-web/"
              target="_blank"
              rel="noreferrer"
              className="nav-cta"
            >
              Volt Web <ExternalLink size={13} />
            </a>
          </nav>
        </div>
      </header>

      <main className="container main-content">
        {/* Hero & Live GitHub Firmware Download */}
        <section id="firmware" className="hero-card">
          <div className="hero-text">
            <div className="hero-brand">
              <img
                src={`${import.meta.env.BASE_URL}volt-logo.png`}
                alt="Volt logo"
                className="hero-logo"
              />
              <div>
                <h1 className="hero-volt-title">VOLT</h1>
                <p className="hero-subtitle">
                  Smart Home Energy Monitoring, Firmware &amp; Setup Guide
                </p>
              </div>
            </div>
            <p className="hero-desc">
              Track live voltage, current, and power consumption, control home
              appliances remotely, and monitor energy analytics and safety alerts
              through Firebase real-time sync—on both the{' '}
              <strong>Volt Android App</strong> and <strong>Volt Web</strong>.
              Download the latest ESP32 firmware (<code>.bin</code>) and app (
              <code>.apk</code>) below, or follow the setup manual.
            </p>
            <div className="hero-actions">
              <a
                href="https://beast-lucifer-666.github.io/Volt-web/"
                target="_blank"
                rel="noreferrer"
                className="web-btn"
              >
                <Globe size={18} />
                Open Volt Web Dashboard
                <ExternalLink size={15} />
              </a>
            </div>
          </div>

          <div className="firmware-box">
            <div className="firmware-box-header">
              <div>
                <h2>Latest Volt Release</h2>
                <p className="repo-label">
                  Source: <code>Beast-lucifer-666/Volt-v1</code>
                </p>
              </div>
              <button
                type="button"
                onClick={loadRelease}
                disabled={loading}
                className="icon-btn"
                title="Refresh release from GitHub"
              >
                <RefreshCw size={16} className={loading ? 'spin' : ''} />
              </button>
            </div>

            {loading && (
              <div className="firmware-state">
                Checking GitHub Releases for the latest firmware &amp; APK...
              </div>
            )}

            {!loading && error && (
              <div className="firmware-error">
                <AlertTriangle size={18} />
                <div>
                  <strong>Could not load release automatically</strong>
                  <p>{error}</p>
                  <a
                    href="https://github.com/Beast-lucifer-666/Volt-v1/releases"
                    target="_blank"
                    rel="noreferrer"
                    className="text-link"
                  >
                    Open GitHub Releases <ExternalLink size={14} />
                  </a>
                </div>
              </div>
            )}

            {!loading && !error && release && (
              <div className="firmware-details">
                <div className="meta-row">
                  <span className="version-tag">{release.tagName}</span>
                  {formattedDate && (
                    <span className="meta-date">Released {formattedDate}</span>
                  )}
                </div>

                {release.primaryAsset ? (
                  <>
                    <div className="asset-info">
                      <div>
                        <div className="asset-name">{release.primaryAsset.name}</div>
                        <div className="asset-size">
                          ESP32 Firmware &bull; {formatBytes(release.primaryAsset.size)}
                        </div>
                      </div>
                    </div>

                    <a
                      href={release.primaryAsset.browser_download_url}
                      className="download-btn"
                    >
                      <Download size={18} />
                      Download Firmware (.bin)
                    </a>
                  </>
                ) : (
                  <div className="firmware-error">
                    <AlertTriangle size={18} />
                    <div>
                      <strong>No .bin file attached to {release.tagName}</strong>
                      <p>
                        Check the release page on GitHub for available assets.
                      </p>
                    </div>
                  </div>
                )}

                {release.apkAsset ? (
                  <div className="apk-section">
                    <div className="asset-info">
                      <div>
                        <div className="asset-name">{release.apkAsset.name}</div>
                        <div className="asset-size">
                          Volt Android App &bull; {formatBytes(release.apkAsset.size)}
                        </div>
                      </div>
                    </div>

                    <a
                      href={release.apkAsset.browser_download_url}
                      className="download-btn apk-btn"
                    >
                      <Smartphone size={18} />
                      Download Volt App (.apk)
                    </a>
                  </div>
                ) : (
                  <div className="apk-missing">
                    No <code>.apk</code> attached to {release.tagName} yet.
                  </div>
                )}

                <div className="firmware-footer">
                  <a
                    href={release.htmlUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-link"
                  >
                    View release notes on GitHub <ExternalLink size={14} />
                  </a>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Manual Sections */}
        <div className="manual-grid">
          {/* 1. Open the ESP32 setup portal */}
          <section id="setup-portal" className="card">
            <div className="card-header">
              <span className="step-num">1</span>
              <Smartphone size={20} />
              <h2>Open the ESP32 setup portal</h2>
            </div>
            <ol className="step-list">
              <li>Turn on the ESP32 device.</li>
              <li>
                On your phone, open <strong>Wi‑Fi settings</strong>.
              </li>
              <li>
                Connect to: <CopyBadge value="ESP32-Setup" label="Wi-Fi SSID" />
              </li>
              <li>
                Open a browser and enter:{' '}
                <CopyBadge value="http://192.168.4.1" label="Portal URL" />
              </li>
              <li>
                If the automatic page does not appear, turn off mobile data and
                enter the address manually.
              </li>
            </ol>
          </section>

          {/* 2. Portal login */}
          <section className="card">
            <div className="card-header">
              <span className="step-num">2</span>
              <Lock size={20} />
              <h2>Portal login</h2>
            </div>
            <p className="card-intro">When prompted, enter:</p>
            <div className="cred-grid">
              <div className="cred-item">
                <span className="cred-label">Username</span>
                <CopyBadge value="admin" label="Username" />
              </div>
              <div className="cred-item">
                <span className="cred-label">Password</span>
                <CopyBadge value="smart-energy-update" label="Password" />
              </div>
            </div>
          </section>

          {/* 3. Connect the ESP32 to Wi-Fi */}
          <section className="card">
            <div className="card-header">
              <span className="step-num">3</span>
              <Wifi size={20} />
              <h2>Connect the ESP32 to Wi‑Fi</h2>
            </div>
            <ol className="step-list">
              <li>
                Open <strong>Configure WiFi</strong>.
              </li>
              <li>Select the customer’s 2.4 GHz Wi‑Fi network.</li>
              <li>Enter the Wi‑Fi password.</li>
              <li>
                Tap <strong>Save</strong>.
              </li>
              <li>The ESP32 will connect to the selected network.</li>
            </ol>
            <div className="note-box">
              The saved Wi‑Fi details remain stored in the ESP32. Re-uploading
              firmware is not required when changing Wi‑Fi.
            </div>
          </section>

          {/* 4. Change Wi-Fi later */}
          <section className="card">
            <div className="card-header">
              <span className="step-num">4</span>
              <RefreshCw size={20} />
              <h2>Change Wi‑Fi later</h2>
            </div>
            <ol className="step-list">
              <li>
                Connect your phone to <CopyBadge value="ESP32-Setup" />.
              </li>
              <li>
                Open <CopyBadge value="http://192.168.4.1" />.
              </li>
              <li>Log in.</li>
              <li>
                Select <strong>Configure WiFi</strong>.
              </li>
              <li>Choose the new Wi‑Fi network and save.</li>
            </ol>
            <div className="note-box">
              The ESP32 continues trying to reconnect to the previously saved
              network while the setup portal is available.
            </div>
          </section>

          {/* 5. Firmware update from a phone */}
          <section id="ota-update" className="card card-wide">
            <div className="card-header">
              <span className="step-num">5</span>
              <Download size={20} />
              <h2>Firmware update from a phone</h2>
            </div>
            <ol className="step-list two-col">
              <li>
                Connect your phone to <code>ESP32-Setup</code>, or connect to the
                same Wi‑Fi network as the ESP32.
              </li>
              <li>Open the ESP32 portal.</li>
              <li>Log in.</li>
              <li>
                Tap <strong>Update</strong>.
              </li>
              <li>
                Choose the supplied firmware file:{' '}
                <CopyBadge value="oled_video.ino.bin" label="Firmware file" />
              </li>
              <li>Start the upload.</li>
              <li>Watch the upload percentage.</li>
              <li>Do not switch off the ESP32 during the update.</li>
              <li>After completion, wait for the ESP32 to restart.</li>
            </ol>
            <div className="warning-box">
              <AlertTriangle size={18} />
              <span>
                Only use the firmware <code>.bin</code> file. Do not upload{' '}
                <code>.ino</code>, <code>.elf</code>, <code>.map</code>, or other
                build files.
              </span>
            </div>
          </section>

          {/* 6. Wi-Fi symbols on the OLED */}
          <section id="oled-symbols" className="card">
            <div className="card-header">
              <span className="step-num">6</span>
              <Wifi size={20} />
              <h2>Wi‑Fi symbols on the OLED</h2>
            </div>
            <p className="card-intro">
              The Wi‑Fi symbol shows both signal strength and internet status.
            </p>
            <ul className="symbol-list">
              <li>
                <span className="bars bars-3" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </span>
                <span>
                  <strong>Three bars:</strong> strong Wi‑Fi signal
                </span>
              </li>
              <li>
                <span className="bars bars-2" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </span>
                <span>
                  <strong>Two bars:</strong> medium Wi‑Fi signal
                </span>
              </li>
              <li>
                <span className="bars bars-1" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </span>
                <span>
                  <strong>One bar:</strong> weak Wi‑Fi signal
                </span>
              </li>
              <li>
                <span className="bars bars-0" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </span>
                <span>
                  <strong>No symbol:</strong> not connected to Wi‑Fi
                </span>
              </li>
              <li>
                <span className="status-dot steady" aria-hidden="true" />
                <span>
                  <strong>Steady symbol:</strong> Wi‑Fi and internet connected
                </span>
              </li>
              <li>
                <span className="status-dot blinking" aria-hidden="true" />
                <span>
                  <strong>Blinking symbol:</strong> Wi‑Fi connected, but internet
                  unavailable
                </span>
              </li>
            </ul>
            <div className="note-box">
              The ESP32 continues displaying local sensor readings and controlling
              relays even when the internet is unavailable.
            </div>
          </section>

          {/* 7. Connection test */}
          <section className="card">
            <div className="card-header">
              <span className="step-num">7</span>
              <Activity size={20} />
              <h2>Connection test</h2>
            </div>
            <p className="card-intro">
              Open the portal and select <strong>Connection Test</strong>. It
              reports:
            </p>
            <ul className="check-list">
              <li>
                <CheckCircle2 size={16} /> Wi‑Fi connection status
              </li>
              <li>
                <CheckCircle2 size={16} /> ESP32 IP address
              </li>
              <li>
                <CheckCircle2 size={16} /> Gateway reachability
              </li>
              <li>
                <CheckCircle2 size={16} /> Internet latency
              </li>
            </ul>
          </section>

          {/* 8. Voltage threshold and safety lockout */}
          <section id="safety" className="card card-wide safety-card">
            <div className="card-header">
              <span className="step-num">8</span>
              <ShieldAlert size={20} />
              <h2>Voltage threshold and safety lockout</h2>
            </div>
            <p className="card-intro">
              The ESP32 continuously monitors the AC voltage.
            </p>
            <ul className="bullet-list">
              <li>
                If the voltage falls to <strong>160 V or below</strong>, all
                relays switch OFF automatically.
              </li>
              <li>
                This protects connected equipment from low-voltage operation.
              </li>
              <li>
                Firebase relay commands cannot turn the relays ON while voltage
                is 160 V or below.
              </li>
              <li>
                The relays become available again when the voltage rises above
                160 V.
              </li>
              <li>
                If no valid voltage is received for 5 seconds, the ESP32 reports{' '}
                <strong>0 V</strong>, <strong>0 current</strong>, and{' '}
                <strong>0 power</strong> to Firebase and updates the OLED display.
              </li>
              <li>
                The safety lockout remains active until a valid voltage above
                160 V is detected.
              </li>
            </ul>
          </section>

          {/* 9. Important precautions */}
          <section className="card card-wide">
            <div className="card-header">
              <span className="step-num">9</span>
              <AlertTriangle size={20} />
              <h2>Important precautions</h2>
            </div>
            <ul className="bullet-list">
              <li>Use a 2.4 GHz Wi‑Fi network.</li>
              <li>Keep the ESP32 powered during firmware updates.</li>
              <li>
                Do not disconnect power while the update percentage is running.
              </li>
              <li>
                Do not share the <code>.ino</code> source code with customers.
              </li>
              <li>
                If the portal cannot be opened, reconnect the phone to{' '}
                <code>ESP32-Setup</code> and try{' '}
                <code>http://192.168.4.1</code> again.
              </li>
            </ul>
          </section>
        </div>
      </main>

      <footer className="footer">
        <div className="container">
          Volt &bull;{' '}
          <a
            href="https://beast-lucifer-666.github.io/Volt-web/"
            target="_blank"
            rel="noreferrer"
          >
            Volt Web Dashboard
          </a>{' '}
          &bull; Firmware &amp; APK fetched from{' '}
          <a
            href="https://github.com/Beast-lucifer-666/Volt-v1/releases"
            target="_blank"
            rel="noreferrer"
          >
            GitHub Releases
          </a>
        </div>
      </footer>
    </div>
  );
}
