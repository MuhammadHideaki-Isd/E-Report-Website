// js/dashboard-technician.js
document.addEventListener('DOMContentLoaded', function () {
  // === 1. Cek login & role ===
  const currentUser = JSON.parse(localStorage.getItem('current_user'));
  if (!currentUser || currentUser.role !== 'technician') {
    window.location.href = './login.html';
    return;
  }

  // Tampilkan nama user
  document.getElementById('welcomeUser').querySelector('span').textContent = currentUser.username;

  // === 2. Ambil data teknisi ===
  const technicianDataKey = `technician_data_${currentUser.id}`;
  let technicianData = JSON.parse(localStorage.getItem(technicianDataKey)) || {
    tickets: [],
    installations: []
  };

  // === 3. Ambil tiket dari pelanggan ===
  const supportTickets = JSON.parse(localStorage.getItem('support_tickets')) || [];

  // Gabungkan tiket yang ditangani teknisi ini
  const allTickets = [
    ...supportTickets.map(t => ({ ...t, assigned: false })),
    ...technicianData.tickets.map(t => ({ ...t, assigned: true }))
  ];

  // Kelompokkan berdasarkan status
  const pendingTickets = allTickets.filter(t => t.status === 'pending');
  const progressTickets = allTickets.filter(t => t.status === 'progress');
  const doneTickets = allTickets.filter(t => t.status === 'selesai');

  // Tampilkan jumlah tiket
  document.getElementById('ticketCount').textContent = `${pendingTickets.length} baru`;

  // === 4. Render Tiket ===
  const ticketsContainer = document.getElementById('ticketsContainer');
  const noTickets = document.getElementById('noTickets');

  if (allTickets.length > 0) {
    [pendingTickets, progressTickets, doneTickets].forEach((group, idx) => {
      if (group.length === 0) return;

      const statusLabels = ['Menunggu', 'Dikerjakan', 'Selesai'];
      const statusColors = ['bg-yellow-100 text-yellow-800', 'bg-blue-100 text-blue-800', 'bg-green-100 text-green-800'];

      // Header status
      const header = document.createElement('div');
      header.className = 'mb-3';
      header.innerHTML = `<h3 class="font-medium text-gray-700">${statusLabels[idx]}</h3>`;
      ticketsContainer.appendChild(header);

      // Daftar tiket
      group.forEach(ticket => {
        const ticketEl = document.createElement('div');
        ticketEl.className = 'bg-white p-4 rounded-lg border border-gray-200 shadow-sm';
        ticketEl.innerHTML = `
          <div class="flex justify-between">
            <div>
              <h4 class="font-bold text-gray-800">${ticket.customerName}</h4>
              <p class="text-sm text-gray-600 mt-1">${ticket.issue}</p>
              <p class="text-xs text-gray-500 mt-2">Dibuat: ${new Date(ticket.createdAt).toLocaleDateString('id-ID')}</p>
            </div>
            <span class="px-2 py-1 text-xs font-semibold rounded-full ${statusColors[idx]}">
              ${statusLabels[idx]}
            </span>
          </div>
          ${ticket.status !== 'selesai' ? `
            <div class="mt-3 pt-3 border-t border-gray-100 flex space-x-2">
              ${ticket.status === 'pending' ? `
                <button class="update-status px-3 py-1 bg-blue-600 text-white text-xs rounded hover:bg-blue-700" 
                  data-id="${ticket.id}" data-status="progress">
                  Mulai Kerjakan
                </button>
              ` : ''}
              ${ticket.status === 'progress' ? `
                <button class="update-status px-3 py-1 bg-green-600 text-white text-xs rounded hover:bg-green-700" 
                  data-id="${ticket.id}" data-status="selesai">
                  Selesai
                </button>
              ` : ''}
            </div>
          ` : ''}
        `;
        ticketsContainer.appendChild(ticketEl);
      });
    });
  } else {
    noTickets.classList.remove('hidden');
  }

  // === 5. Render Jadwal Pemasangan ===
  const installTable = document.getElementById('installationsTableBody');
  const noInstallations = document.getElementById('noInstallations');

  if (technicianData.installations.length > 0) {
    technicianData.installations.forEach(install => {
      const row = document.createElement('tr');
      row.innerHTML = `
        <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">${install.customerName}</td>
        <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">${install.address}</td>
        <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">${install.date}</td>
        <td class="px-6 py-4 whitespace-nowrap text-sm">
          <button class="delete-install text-red-600 hover:text-red-800" data-id="${install.id}">
            Hapus
          </button>
        </td>
      `;
      installTable.appendChild(row);
    });
  } else {
    noInstallations.classList.remove('hidden');
    installTable.innerHTML = '<tr><td colspan="4" class="px-6 py-4 text-center text-sm text-gray-500">Tidak ada jadwal.</td></tr>';
  }

  // === 6. Event Listener: Update Status Tiket ===
  document.querySelectorAll('.update-status').forEach(btn => {
    btn.addEventListener('click', function() {
      const ticketId = this.getAttribute('data-id');
      const newStatus = this.getAttribute('data-status');

      // Cari tiket di support_tickets
      const supportTickets = JSON.parse(localStorage.getItem('support_tickets')) || [];
      const ticketIndex = supportTickets.findIndex(t => t.id === ticketId);

      if (ticketIndex !== -1) {
        // Pindahkan ke data teknisi
        const ticket = { ...supportTickets[ticketIndex], status: newStatus };
        technicianData.tickets.push(ticket);
        // Hapus dari support_tickets
        supportTickets.splice(ticketIndex, 1);
        localStorage.setItem('support_tickets', JSON.stringify(supportTickets));
      } else {
        // Cari di data teknisi
        const techTicketIndex = technicianData.tickets.findIndex(t => t.id === ticketId);
        if (techTicketIndex !== -1) {
          technicianData.tickets[techTicketIndex].status = newStatus;
        }
      }

      // Simpan data teknisi
      localStorage.setItem(technicianDataKey, JSON.stringify(technicianData));
      location.reload();
    });
  });

  // === 7. Event Listener: Tambah Pemasangan ===
  document.getElementById('addInstallation').addEventListener('click', () => {
    document.getElementById('installModal').classList.remove('hidden', 'opacity-0', 'pointer-events-none');
    setTimeout(() => document.getElementById('installModal').classList.remove('opacity-0'), 10);
  });

  document.getElementById('cancelInstall').addEventListener('click', () => {
    document.getElementById('installModal').classList.add('opacity-0', 'pointer-events-none');
    setTimeout(() => document.getElementById('installModal').classList.add('hidden'), 300);
  });

  document.getElementById('saveInstall').addEventListener('click', () => {
    const customer = document.getElementById('installCustomer').value.trim();
    const address = document.getElementById('installAddress').value.trim();
    const date = document.getElementById('installDate').value;

    if (!customer || !address || !date) {
      alert('Semua field wajib diisi!');
      return;
    }

    technicianData.installations.push({
      id: Date.now().toString(),
      customerName: customer,
      address: address,
      date: date
    });

    localStorage.setItem(technicianDataKey, JSON.stringify(technicianData));
    document.getElementById('installModal').classList.add('opacity-0', 'pointer-events-none');
    setTimeout(() => {
      document.getElementById('installModal').classList.add('hidden');
      location.reload();
    }, 300);
  });

  // === 8. Event Listener: Hapus Jadwal ===
  document.querySelectorAll('.delete-install').forEach(btn => {
    btn.addEventListener('click', function() {
      if (!confirm('Yakin hapus jadwal ini?')) return;
      
      const installId = this.getAttribute('data-id');
      technicianData.installations = technicianData.installations.filter(inst => inst.id !== installId);
      localStorage.setItem(technicianDataKey, JSON.stringify(technicianData));
      location.reload();
    });
  });

  // === 9. Logout ===
  document.getElementById('logoutBtn').addEventListener('click', () => {
    localStorage.removeItem('current_user');
    window.location.href = './login.html';
  });
});