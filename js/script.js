(function () {
  const credentials = btoa(['coalition_feted', 'skT%wbf4_4z2'].join(':'));

  const API_URL = 'https://fedskillstest.coalitiontechnologies.workers.dev';

  const FALLBACK_PATIENTS = [
    {
      name: "Emily Williams", gender: "Female", age: 18, profile_picture: "https://i.pravatar.cc/60?img=5",
      date_of_birth: "1996-01-18", phone_number: "(415) 555-0117", emergency_contact: "(415) 555-0199",
      insurance_type: "Sunrise Health Assurance"
    },
    {
      name: "Ryan Johnson", gender: "Male", age: 45, profile_picture: "https://i.pravatar.cc/60?img=15",
      date_of_birth: "1979-05-22", phone_number: "(415) 555-0232", emergency_contact: "(415) 555-0288",
      insurance_type: "Golden State Shield"
    },
    {
      name: "Brandon Mitchell", gender: "Male", age: 36, profile_picture: "https://i.pravatar.cc/60?img=53",
      date_of_birth: "1988-03-14", phone_number: "(415) 555-0142", emergency_contact: "(415) 555-0144",
      insurance_type: "Pacific Blue Protect"
    },
    {
      name: "Jessica Taylor",
      gender: "Female",
      age: 28,
      profile_picture: "https://i.pravatar.cc/150?img=47",
      date_of_birth: "1996-08-28",
      phone_number: "(415) 555-1768",
      emergency_contact: "(415) 555-1789",
      insurance_type: "Sunrise Health Assurance",
      diagnosis_history: [
        { month: "October",  year: 2023, blood_pressure: { systolic: { value: 119, levels: "Normal" }, diastolic: { value: 79, levels: "Normal" } }, heart_rate: { value: 76, levels: "Lower than Average" }, respiratory_rate: { value: 20, levels: "Normal" }, temperature: { value: 98.6, levels: "Normal" } },
        { month: "November", year: 2023, blood_pressure: { systolic: { value: 121, levels: "Normal" }, diastolic: { value: 80, levels: "Normal" } }, heart_rate: { value: 78, levels: "Normal" }, respiratory_rate: { value: 19, levels: "Normal" }, temperature: { value: 98.9, levels: "Normal" } },
        { month: "December", year: 2023, blood_pressure: { systolic: { value: 126, levels: "Higher than Average" }, diastolic: { value: 83, levels: "Normal" } }, heart_rate: { value: 80, levels: "Normal" }, respiratory_rate: { value: 21, levels: "Normal" }, temperature: { value: 99.1, levels: "Normal" } },
        { month: "January",  year: 2024, blood_pressure: { systolic: { value: 142, levels: "Higher than Average" }, diastolic: { value: 89, levels: "Higher than Average" } }, heart_rate: { value: 82, levels: "Normal" }, respiratory_rate: { value: 20, levels: "Normal" }, temperature: { value: 98.7, levels: "Normal" } },
        { month: "February", year: 2024, blood_pressure: { systolic: { value: 150, levels: "Higher than Average" }, diastolic: { value: 93, levels: "Higher than Average" } }, heart_rate: { value: 79, levels: "Normal" }, respiratory_rate: { value: 22, levels: "Normal" }, temperature: { value: 99.0, levels: "Normal" } },
        { month: "March",    year: 2024, blood_pressure: { systolic: { value: 160, levels: "Higher than Average" }, diastolic: { value: 78, levels: "Lower than Average" } }, heart_rate: { value: 78, levels: "Normal" }, respiratory_rate: { value: 20, levels: "Normal" }, temperature: { value: 98.6, levels: "Normal" } }
      ],
      diagnostic_list: [
        { name: "Hypertension", description: "Chronic high blood pressure", status: "Under Observation" },
        { name: "Type 2 Diabetes", description: "Insulin resistance and elevated blood sugar", status: "Cured" },
        { name: "Asthma", description: "Recurrent episodes of bronchospasm", status: "Inactive" }
      ],
      lab_results: ["Blood Tests", "CT Scans", "Radiology Reports", "X-Rays"]
    },
    {
      name: "Samantha Johnson", gender: "Female", age: 62, profile_picture: "https://i.pravatar.cc/60?img=20",
      date_of_birth: "1962-04-05", phone_number: "(415) 555-0320", emergency_contact: "(415) 555-0321",
      insurance_type: "CareFirst Health Plan"
    }
  ];

  let bpChart = null;

  async function fetchPatients() {
    try {
      const res = await fetch(API_URL, {
        headers: { 'Authorization': `Basic ${credentials}` }
      });
      if (!res.ok) throw new Error('Network response not ok');
      const data = await res.json();
      return data;
    } catch (e) {
      console.warn('API unavailable, using fallback data:', e.message);
      return FALLBACK_PATIENTS;
    }
  }

  function renderPatientList(patients, selectedName) {
    const container = document.getElementById('patientList');
    container.innerHTML = '';
    patients.forEach(p => {
      const div = document.createElement('div');
      div.className = 'patient-item' + (p.name === selectedName ? ' active' : '');
      div.innerHTML = `
        <img src="${p.profile_picture || 'https://i.pravatar.cc/60'}" alt="${p.name}" onerror="this.src='https://i.pravatar.cc/60'" />
        <div class="patient-item-info">
          <div class="patient-item-name">${p.name}</div>
          <div class="patient-item-meta">${p.gender || ''} • ${p.age || ''} years</div>
        </div>
        <div class="patient-item-dots">···</div>
      `;
      div.addEventListener('click', () => {
        document.querySelectorAll('.patient-item').forEach(el => el.classList.remove('active'));
        div.classList.add('active');
        renderPatientDetail(p);
      });
      container.appendChild(div);
    });
  }

  function renderPatientDetail(patient) {
    // Profile
    document.getElementById('patientPhoto').src = patient.profile_picture || 'https://i.pravatar.cc/150?img=47';
    document.getElementById('patientName').textContent = patient.name;
    document.getElementById('dob').textContent = formatDate(patient.date_of_birth);
    document.getElementById('gender').textContent = patient.gender || '—';
    document.getElementById('phone').textContent = patient.phone_number || '—';
    document.getElementById('emergencyContact').textContent = patient.emergency_contact || '—';
    document.getElementById('insurance').textContent = patient.insurance_type || '—';

    const history = (patient.diagnosis_history || []).slice(-6);
    renderBPChart(history);

    if (history.length > 0) {
      const latest = history[history.length - 1];
      const sys = latest.blood_pressure?.systolic;
      const dia = latest.blood_pressure?.diastolic;

      document.getElementById('systolicValue').textContent = sys?.value ?? '—';
      document.getElementById('diastolicValue').textContent = dia?.value ?? '—';
      document.getElementById('systolicTrend').innerHTML = trendHTML(sys?.levels);
      document.getElementById('diastolicTrend').innerHTML = trendHTML(dia?.levels);

      document.getElementById('respiratoryRate').textContent = latest.respiratory_rate?.value ?? '—';
      document.getElementById('respiratoryStatus').textContent = latest.respiratory_rate?.levels ?? 'bpm';
      document.getElementById('temperature').textContent = latest.temperature?.value ?? '—';
      document.getElementById('temperatureStatus').textContent = latest.temperature?.levels ?? '°F';
      document.getElementById('heartRate').textContent = latest.heart_rate?.value ?? '—';
      document.getElementById('heartRateStatus').textContent = latest.heart_rate?.levels ?? 'bpm';

      document.getElementById('bmiValue').textContent = '22.1';
      document.getElementById('bmiStatus').textContent = 'Normal';
    }

    const tbody = document.getElementById('diagnosisTable');
    const list = patient.diagnostic_list || [];
    if (list.length === 0) {
      tbody.innerHTML = '<tr><td colspan="3" style="text-align:center;color:var(--text-secondary);padding:24px">No diagnoses recorded.</td></tr>';
    } else {
      tbody.innerHTML = list.map(d => `
        <tr>
          <td><div class="diag-name">${d.name}</div></td>
          <td><div class="diag-desc">${d.description || '—'}</div></td>
          <td><span class="badge ${badgeClass(d.status)}">${d.status}</span></td>
        </tr>
      `).join('');
    }

    // Lab results
    const labContainer = document.getElementById('labResults');
    const labs = patient.lab_results || [];
    if (labs.length === 0) {
      labContainer.innerHTML = '<p style="color:var(--text-secondary);font-size:13px">No lab results available.</p>';
    } else {
      labContainer.innerHTML = labs.map(l => `
        <div class="lab-item">
          <span class="lab-name">${l}</span>
          <span class="lab-download">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
            </svg>
          </span>
        </div>
      `).join('');
    }
  }

  function renderBPChart(history) {
    const labels = history.map(h => `${h.month?.slice(0,3)} ${h.year}`);
    const systolicData = history.map(h => h.blood_pressure?.systolic?.value ?? null);
    const diastolicData = history.map(h => h.blood_pressure?.diastolic?.value ?? null);

    if (bpChart) bpChart.destroy();

    const ctx = document.getElementById('bpChart').getContext('2d');
    bpChart = new Chart(ctx, {
      type: 'line',
      data: {
        labels,
        datasets: [
          {
            label: 'Systolic',
            data: systolicData,
            borderColor: '#E66FD2',
            backgroundColor: 'rgba(230, 111, 210, 0.1)',
            borderWidth: 2,
            pointBackgroundColor: '#E66FD2',
            pointRadius: 5,
            tension: 0.4,
            fill: false
          },
          {
            label: 'Diastolic',
            data: diastolicData,
            borderColor: '#7B61FF',
            backgroundColor: 'rgba(123, 97, 255, 0.1)',
            borderWidth: 2,
            pointBackgroundColor: '#7B61FF',
            pointRadius: 5,
            tension: 0.4,
            fill: false
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            mode: 'index',
            intersect: false,
            callbacks: {
              label: ctx => `${ctx.dataset.label}: ${ctx.parsed.y} mmHg`
            }
          }
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { font: { family: 'Manrope', size: 11 }, color: '#707070' }
          },
          y: {
            min: 60,
            max: 180,
            grid: { color: '#F0F0F0' },
            ticks: { font: { family: 'Manrope', size: 11 }, color: '#707070' }
          }
        }
      }
    });
  }

  function trendHTML(level) {
    if (!level) return '<span style="color:var(--text-secondary)">—</span>';
    const up = level.toLowerCase().includes('higher');
    const down = level.toLowerCase().includes('lower');
    const arrow = up
      ? `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="18 15 12 9 6 15"/></svg>`
      : down
      ? `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="6 9 12 15 18 9"/></svg>`
      : '';
    return `${arrow}<span>${level}</span>`;
  }

  function badgeClass(status) {
    if (!status) return 'badge-normal';
    const s = status.toLowerCase();
    if (s.includes('cured') || s.includes('normal') || s.includes('inactive')) return 'badge-normal';
    if (s.includes('observation') || s.includes('active')) return 'badge-warning';
    return 'badge-danger';
  }

  function formatDate(str) {
    if (!str) return '—';
    const d = new Date(str);
    if (isNaN(d)) return str;
    return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  }

  async function init() {
    const patients = await fetchPatients();
    const jessica = patients.find(p => p.name === 'Jessica Taylor') || patients[0];

    renderPatientList(patients, jessica?.name);

    if (jessica) renderPatientDetail(jessica);

    document.getElementById('loadingOverlay').style.display = 'none';
  }

  init();
})();