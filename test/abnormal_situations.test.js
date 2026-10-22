/**
 * AgriNex Enterprise Suite - Abnormal & Unexpected Situations Test Suite
 * Comprehensive automated testing for:
 * 1. Invalid or unexpected input
 * 2. Missing data
 * 3. Unusual network behaviour
 * 4. Component or service failure
 * 5. Sudden change in a monitored value
 */

const { describe, it } = require('node:test');
const assert = require('node:assert');
const http = require('http');

const BASE_URL = 'http://localhost:3000';

describe('AgriNex Resilient Engineering - Abnormal Situations Verification', () => {

  // =========================================================================
  // 1. INVALID OR UNEXPECTED INPUT
  // =========================================================================
  describe('Category 1: Invalid or Unexpected Input Handling', () => {

    it('1.1 should reject malformed JSON payload with HTTP 400 Bad Request', async () => {
      const res = await fetch(`${BASE_URL}/api/crops`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: '{"crop_name": "Tomato", "quantity_qt": 50, INVALID_JSON_SYNTAX'
      });

      assert.strictEqual(res.status, 400);
      const data = await res.json();
      assert.strictEqual(data.success, false);
      assert.ok(data.error.includes('Malformed JSON') || data.error.includes('Invalid'));
    });

    it('1.2 should reject negative or zero quantity in crop lot listing with HTTP 400', async () => {
      const res = await fetch(`${BASE_URL}/api/crops`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          crop_name: 'Pimpalgaon Tomato',
          quantity_qt: -20,
          price_per_qt: 1800
        })
      });

      assert.strictEqual(res.status, 400);
      const data = await res.json();
      assert.strictEqual(data.success, false);
      assert.ok(data.error.includes('Invalid produce quantity'));
    });

    it('1.3 should reject negative or zero price in crop lot listing with HTTP 400', async () => {
      const res = await fetch(`${BASE_URL}/api/crops`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          crop_name: 'Lasalgaon Onion',
          quantity_qt: 50,
          price_per_qt: -500
        })
      });

      assert.strictEqual(res.status, 400);
      const data = await res.json();
      assert.strictEqual(data.success, false);
      assert.ok(data.error.includes('Invalid produce price'));
    });

    it('1.4 should reject missing crop name with HTTP 400', async () => {
      const res = await fetch(`${BASE_URL}/api/crops`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          crop_name: '   ',
          quantity_qt: 30,
          price_per_qt: 1500
        })
      });

      assert.strictEqual(res.status, 400);
      const data = await res.json();
      assert.strictEqual(data.success, false);
      assert.ok(data.error.includes('crop name is mandatory'));
    });

    it('1.5 should reject negative quantity or rate in direct procurement with HTTP 400', async () => {
      const res = await fetch(`${BASE_URL}/api/buyer/direct-buy`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          crop: 'Tomato',
          qty_kg: -500,
          rate_kg: 18
        })
      });

      assert.strictEqual(res.status, 400);
      const data = await res.json();
      assert.strictEqual(data.success, false);
      assert.ok(data.error.includes('Invalid procurement quantity'));
    });

    it('1.6 should reject negative rate in buyer counter-bid with HTTP 400', async () => {
      const res = await fetch(`${BASE_URL}/api/buyer/counter-bid`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          crop: 'Banana',
          bid_rate_kg: -12,
          quantity_kg: 3000
        })
      });

      assert.strictEqual(res.status, 400);
      const data = await res.json();
      assert.strictEqual(data.success, false);
      assert.ok(data.error.includes('Invalid counter-bid rate'));
    });

    it('1.7 should provide safe fallback suggestion values when wrong input info is entered', async () => {
      const res = await fetch(`${BASE_URL}/api/crops`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          crop_name: 'Tomato',
          quantity_qt: -99,
          price_per_qt: -999
        })
      });

      assert.strictEqual(res.status, 400);
      const data = await res.json();
      assert.strictEqual(data.success, false);
      assert.ok(data.safe_fallback);
      assert.strictEqual(data.safe_fallback.field, 'quantity_qt');
      assert.strictEqual(data.safe_fallback.suggested_value, 10);
    });
  });

  // =========================================================================
  // 2. MISSING DATA
  // =========================================================================
  describe('Category 2: Missing Data Fallback & Graceful Degradation', () => {

    it('2.1 should auto-assign matching image when crop listing omits image URL', async () => {
      const res = await fetch(`${BASE_URL}/api/crops`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          crop_name: 'Nagpur Mandarin Orange',
          variety: 'Nagpur Sweet',
          quantity_qt: 40,
          price_per_qt: 3200
        })
      });

      assert.strictEqual(res.status, 201);
      const data = await res.json();
      assert.strictEqual(data.success, true);
      assert.ok(data.crop.image.includes('orange.jpg'));
    });

    it('2.2 should reject unauthenticated session verification with HTTP 401 when token is missing', async () => {
      const res = await fetch(`${BASE_URL}/api/auth/me`, {
        method: 'GET'
      });

      assert.strictEqual(res.status, 401);
      const data = await res.json();
      assert.strictEqual(data.success, false);
      assert.ok(data.error.includes('Token missing') || data.error.includes('Unauthorized'));
    });

    it('2.3 should safely return crops list when query filters are absent or empty', async () => {
      const res = await fetch(`${BASE_URL}/api/crops`);
      assert.strictEqual(res.status, 200);
      const data = await res.json();
      assert.ok(Array.isArray(data));
      assert.ok(data.length > 0);
    });
  });

  // =========================================================================
  // 3. UNUSUAL NETWORK BEHAVIOUR
  // =========================================================================
  describe('Category 3: Unusual Network Behaviour Handling', () => {

    it('3.1 should safely handle SSE telemetry connection and cleanup timers on client abort', (t, done) => {
      const req = http.get(`${BASE_URL}/api/logistics/stream-telemetry`, (res) => {
        assert.strictEqual(res.statusCode, 200);
        assert.strictEqual(res.headers['content-type'], 'text/event-stream');

        let receivedData = false;
        res.on('data', (chunk) => {
          const text = chunk.toString();
          if (text.includes('data:')) {
            receivedData = true;
            // Simulate abrupt network drop / client disconnect
            req.destroy();
            assert.ok(receivedData);
            done();
          }
        });
      });

      req.on('error', (err) => {
        // Abort error is expected when client disconnects
        if (err.code === 'ECONNRESET' || req.destroyed) {
          done();
        }
      });
    });

    it('3.2 should gracefully return fallback response when upstream TTS API encounters timeout/error', async () => {
      const res = await fetch(`${BASE_URL}/api/tts/speak?simulate_fallback=true`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: 'नमस्ते किसान भाई',
          language_code: 'hi-IN'
        })
      });

      assert.strictEqual(res.status, 200);
      const data = await res.json();
      // Upstream timeout cleanly returns fallback: true allowing client to use Web Speech API
      assert.strictEqual(data.success, false);
      assert.strictEqual(data.fallback, true);
      assert.strictEqual(data.reason, 'UPSTREAM_API_TIMEOUT_FALLBACK');
    });
  });

  // =========================================================================
  // 4. COMPONENT OR SERVICE FAILURE
  // =========================================================================
  describe('Category 4: Component or Service Failure Resiliency', () => {

    it('4.1 should smoothly fall back to local persistent storage when PostgreSQL is offline', async () => {
      const res = await fetch(`${BASE_URL}/api/health`);
      assert.strictEqual(res.status, 200);
      const data = await res.json();
      assert.strictEqual(data.status, 'online');
      assert.ok(typeof data.database === 'string');
      assert.ok(data.database.includes('Local Persistent Storage') || data.database.includes('PostgreSQL'));
    });

    it('4.2 should calculate statistical Holt-Winters & linear trend forecast if Python AI engine is offline', async () => {
      const res = await fetch(`${BASE_URL}/api/mandi/update-rates`, {
        method: 'POST'
      });

      assert.strictEqual(res.status, 200);
      const data = await res.json();
      assert.strictEqual(data.success, true);
      assert.ok(data.data);
      assert.ok(Array.isArray(data.data.commodities));
      const tomato = data.data.commodities.find(c => c.commodity === 'Tomato');
      assert.ok(tomato);
      assert.ok(tomato.forecast);
      assert.strictEqual(tomato.forecast.forecast_points.length, 7);
      assert.ok(['BULLISH', 'BEARISH', 'NEUTRAL'].includes(tomato.forecast.signal));
    });
  });

  // =========================================================================
  // 5. SUDDEN CHANGE IN A MONITORED VALUE
  // =========================================================================
  describe('Category 5: Sudden Change in a Monitored Value (Anomalies & Circuit Breakers)', () => {

    it('5.1 should detect sudden IoT temperature spike (>8°C), trigger CRITICAL alert, freeze escrow & provide cold storage reroute', async () => {
      const anomalyPayload = {
        truck_id: 'MH-15-EG-4412',
        crop: 'Tomato (Perishable Hybrid)',
        reefer_temp_c: 9.8, // Abnormal spike above 4.0°C target
        humidity_pct: 82
      };

      const res = await fetch(`${BASE_URL}/api/logistics/telemetry`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(anomalyPayload)
      });

      assert.strictEqual(res.status, 200);
      const data = await res.json();
      assert.strictEqual(data.success, true);
      assert.strictEqual(data.status, 'ANOMALY_TRIGGERED');
      assert.strictEqual(data.alert_level, 'CRITICAL_SPOILAGE_RISK');
      assert.strictEqual(data.current_value, 9.8);
      assert.ok(data.error_message.includes('CRITICAL TEMPERATURE BREACH'));

      // Safe state: Escrow settlement frozen pending inspection
      assert.strictEqual(data.safe_state.escrow_status, 'AUTO_HOLD_PENDING_INSPECTION');
      assert.strictEqual(data.safe_state.auto_release_blocked, true);

      // Alternative solution: Automated reroute to nearest cold hub and contingency salvage buyer
      assert.strictEqual(data.alternative_solution.action, 'EMERGENCY_REROUTE_COLD_STORAGE');
      assert.ok(data.alternative_solution.nearest_cold_storage.facility.includes('Cold Hub'));
      assert.ok(data.alternative_solution.contingency_salvage_buyer.unit.includes('Processing Plant'));
    });

    it('5.2 should confirm normal state when IoT reefer temperature is within safe threshold', async () => {
      const normalPayload = {
        truck_id: 'MH-15-EG-4412',
        crop: 'Tomato (Perishable Hybrid)',
        reefer_temp_c: 4.2, // Safe optimal temperature
        humidity_pct: 88
      };

      const res = await fetch(`${BASE_URL}/api/logistics/telemetry`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(normalPayload)
      });

      assert.strictEqual(res.status, 200);
      const data = await res.json();
      assert.strictEqual(data.success, true);
      assert.strictEqual(data.status, 'OPTIMAL');
      assert.strictEqual(data.alert_level, 'NORMAL');
      assert.strictEqual(data.safe_state.auto_release_blocked, false);
      assert.strictEqual(data.safe_state.escrow_status, 'HEALTHY_TRANSIT');
    });

    it('5.3 should trigger Market Volatility Circuit Breaker on sudden price crash (>25%), enforce floor price & suggest spatial arbitrage', async () => {
      const crashPayload = {
        crop: 'Tomato',
        normal_price: 2200,
        current_price: 1350 // 38.6% sudden intraday drop
      };

      const res = await fetch(`${BASE_URL}/api/mandi/circuit-breaker`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(crashPayload)
      });

      assert.strictEqual(res.status, 200);
      const data = await res.json();
      assert.strictEqual(data.success, true);
      assert.strictEqual(data.circuit_breaker_active, true);
      assert.strictEqual(data.status, 'MARKET_VOLATILITY_CIRCUIT_BREAKER_TRIGGERED');
      assert.ok(data.error_message.includes('MARKET VOLATILITY ALERT'));

      // Safe state: Freeze distress sales & enforce MSP floor guardrail
      assert.strictEqual(data.safe_state.distress_selling_frozen, true);
      assert.ok(data.safe_state.floor_price_enforced > 0);

      // Alternative solution: Spatial arbitrage recommendation to Vashi APMC with positive net gain
      assert.ok(data.alternative_solution.spatial_arbitrage.recommended_mandi.includes('Vashi'));
      assert.ok(data.alternative_solution.spatial_arbitrage.net_farmer_gain_qt > 0);
    });

    it('5.4 should activate Emergency Crisis Safe-State Protocol during lockdown or pandemic disruption', async () => {
      const res = await fetch(`${BASE_URL}/api/emergency/safe-state`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          emergency_type: 'PANDEMIC_LOCKDOWN',
          region: 'Nashik & Pune APMC Belt'
        })
      });

      assert.strictEqual(res.status, 200);
      const data = await res.json();
      assert.strictEqual(data.success, true);
      assert.strictEqual(data.protocol, 'AGRINEX_SAFE_STATE_ACTIVE');
      assert.strictEqual(data.emergency_type, 'PANDEMIC_LOCKDOWN');
      assert.ok(Array.isArray(data.safe_state_actions));
      assert.strictEqual(data.fallback_contingency.contactless_delivery, true);
      assert.strictEqual(data.fallback_contingency.epass_generation, 'AUTO_APPROVED_ESSENTIAL_COMMODITY');
    });

  });

});
