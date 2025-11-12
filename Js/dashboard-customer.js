// js/dashboard-customer.js
function formatRupiah(angka) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0
  }).format(angka);
}

document.addEventListener('DOMContentLoaded', function () {
  // === 1. Cek login & role ===
  const currentUser = JSON.parse(localStorage.getItem('current_user'));
  if (!currentUser || currentUser.role !== 'customer') {
    window.location.href = './login.html';
    return;
  }

  // Tampilkan nama user
  const welcomeSpan = document.getElementById('welcomeUser');
  if (welcomeSpan) {
    welcomeSpan.innerHTML = `Halo, <span class="font-medium">${currentUser.username}</span>`;
  }

  //2. Ambil data customer
  const customerDataKey = `customer_data_${currentUser.id}`;
  const customerData = JSON.parse(localStorage.getItem(customerDataKey)) || {
    packages: [],
    payments: [],
    wishlist: []
  };

  console.log('Data customer:', customerData);

  //3. Render Paket Aktif
  const packagesContainer = document.getElementById('activePackages');
  if (packagesContainer) {
    const activePkgs = customerData.packages.filter(p => p.active);
    if (activePkgs.length > 0) {
      activePkgs.forEach(pkg => {
        const pkgEl = document.createElement('div');
        pkgEl.className = 'bg-white p-4 rounded-lg border border-gray-200 shadow-sm';
        pkgEl.innerHTML = `
          <div class="flex justify-between items-start">
            <div>
              <h3 class="font-bold text-gray-800">${pkg.name}</h3>
              <p class="text-sm text-gray-600 mt-1">${pkg.speed || 'Kecepatan tidak diketahui'}</p>
            </div>
            <span class="bg-red-100 text-red-800 text-xs font-medium px-2.5 py-0.5 rounded-full">Aktif</span>
          </div>
          <div class="mt-3 pt-3 border-t border-gray-100">
            <p class="text-lg font-bold text-gray-900">${formatRupiah(pkg.price)}</p>
            <p class="text-xs text-gray-500">Sejak ${pkg.startDate || '-'}</p>
            <button class="mt-2 w-full py-1.5 bg-white text-red-600 text-xs rounded-lg hover:bg-gray-700 transition deactivate-pkg" data-id="${pkg.id}">
              Nonaktifkan
            </button>
          </div>
        `;
        packagesContainer.appendChild(pkgEl);
      });
    } else {
      packagesContainer.innerHTML = '<p class="text-gray-500 col-span-full">Belum ada paket aktif.</p>';
    }
  }

  // === 4. Render Paket Tidak Aktif ===
  const inactiveContainer = document.getElementById('inactivePackages');
  if (inactiveContainer) {
    const inactivePkgs = customerData.packages.filter(p => !p.active);
    if (inactivePkgs.length > 0) {
      inactivePkgs.forEach(pkg => {
        const pkgEl = document.createElement('div');
        pkgEl.className = 'bg-gray-100 p-4 rounded-lg border border-gray-200';
        pkgEl.innerHTML = `
          <div class="flex justify-between items-start">
            <div>
              <h3 class="font-bold text-gray-700 line-through">${pkg.name}</h3>
              <p class="text-sm text-gray-500 mt-1">Berakhir: ${pkg.endDate || pkg.startDate}</p>
            </div>
            <span class="bg-gray-200 text-gray-700 text-xs font-medium px-2.5 py-0.5 rounded-full">Tidak Aktif</span>
          </div>
          <p class="text-gray-600 mt-2">${formatRupiah(pkg.price)}</p>
        `;
        inactiveContainer.appendChild(pkgEl);
      });
    } else {
      inactiveContainer.innerHTML = '<p class="text-gray-500">Tidak ada paket tidak aktif.</p>';
    }
  }

  // === 5. Render Riwayat Pembayaran ===
  const paymentTable = document.getElementById('paymentTableBody');
  if (paymentTable) {
    if (customerData.payments.length > 0) {
      customerData.payments.forEach(payment => {
        const row = document.createElement('tr');
        row.innerHTML = `
          <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">${payment.month}</td>
          <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">${formatRupiah(payment.amount)}</td>
          <td class="px-6 py-4 whitespace-nowrap">
            <span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
              payment.status === 'paid' 
                ? 'bg-green-100 text-green-800' 
                : 'bg-yellow-100 text-yellow-800'
            }">
              ${payment.status === 'paid' ? 'Lunas' : 'Belum Bayar'}
            </span>
          </td>
        `;
        paymentTable.appendChild(row);
      });
    } else {
      paymentTable.innerHTML = '<tr><td colspan="3" class="px-6 py-4 text-center text-sm text-gray-500">Tidak ada riwayat pembayaran.</td></tr>';
    }
  }

  // === 6. Render Wishlist ===
  const wishlistContainer = document.getElementById('wishlistContainer');
  const emptyWishlist = document.getElementById('emptyWishlist');
  if (wishlistContainer && emptyWishlist) {
    if (customerData.wishlist.length > 0) {
      customerData.wishlist.forEach(item => {
        const itemEl = document.createElement('div');
        itemEl.className = 'bg-white p-4 rounded-lg border border-gray-200 shadow-sm';
        itemEl.innerHTML = `
          <h3 class="font-bold text-gray-800">${item.name}</h3>
          <p class="text-lg font-bold text-red-600 mt-2">${formatRupiah(item.price)}</p>
          <button class="mt-3 w-full py-2 bg-red-600 text-white text-sm rounded-lg hover:bg-red-700 transition buy-from-wishlist" data-id="${item.id}">
            Beli Sekarang
          </button>
        `;
        wishlistContainer.appendChild(itemEl);
      });
    } else {
      emptyWishlist.classList.remove('hidden');
    }
  }

  // === 7. Event Listener: Beli dari Wishlist ===
  document.querySelectorAll('.buy-from-wishlist').forEach(button => {
    button.addEventListener('click', function () {
      const pkgId = this.getAttribute('data-id');
      let currentData = JSON.parse(localStorage.getItem(customerDataKey)) || {
        packages: [],
        payments: [],
        wishlist: []
      };

      const pkgIndex = currentData.wishlist.findIndex(item => item.id === pkgId);
      if (pkgIndex === -1) return;

      const pkg = currentData.wishlist[pkgIndex];
      currentData.packages.push({
        id: pkg.id,
        name: pkg.name,
        speed: pkg.speed || 'Kecepatan tidak diketahui',
        price: pkg.price,
        active: true,
        startDate: new Date().toISOString().split('T')[0]
      });

      currentData.payments.push({
        month: new Date().toLocaleString('id-ID', { month: 'long', year: 'numeric' }),
        amount: pkg.price,
        status: 'paid',
        date: new Date().toISOString().split('T')[0]
      });

      currentData.wishlist.splice(pkgIndex, 1);
      localStorage.setItem(customerDataKey, JSON.stringify(currentData));
      location.reload();
    });
  });

  //  8. Event Listener: Nonaktifkan Paket ===
  document.querySelectorAll('.deactivate-pkg').forEach(button => {
    button.addEventListener('click', function () {
      const pkgId = this.getAttribute('data-id');
      let currentData = JSON.parse(localStorage.getItem(customerDataKey)) || {
        packages: [],
        payments: [],
        wishlist: []
      };

      const pkgIndex = currentData.packages.findIndex(p => p.id === pkgId);
      if (pkgIndex === -1) return;

      currentData.packages[pkgIndex].active = false;
      currentData.packages[pkgIndex].endDate = new Date().toISOString().split('T')[0];
      localStorage.setItem(customerDataKey, JSON.stringify(currentData));
      location.reload();
    });
  });

  // === 9. Logout ===
  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      localStorage.removeItem('current_user');
      window.location.href = './login.html';
    });
  }

  // === 10. Modal Lapor Gangguan ===
  const reportBtn = document.getElementById('reportIssue');
  const reportModal = document.getElementById('reportModal');
  const cancelBtn = document.getElementById('cancelReport');
  const submitBtn = document.getElementById('submitReport');
  const issueDesc = document.getElementById('issueDescription');

  if (reportBtn && reportModal && cancelBtn && submitBtn) {
    reportBtn.addEventListener('click', () => {
      reportModal.classList.remove('hidden', 'opacity-0', 'pointer-events-none');
      setTimeout(() => reportModal.classList.remove('opacity-0'), 10);
    });

    const closeModal = () => {
      reportModal.classList.add('opacity-0', 'pointer-events-none');
      setTimeout(() => reportModal.classList.add('hidden'), 300);
    };

    cancelBtn.addEventListener('click', closeModal);
    reportModal.addEventListener('click', (e) => {
      if (e.target === reportModal) closeModal();
    });

    submitBtn.addEventListener('click', () => {
      const description = issueDesc.value.trim();
      if (description) {
        const tickets = JSON.parse(localStorage.getItem('support_tickets')) || [];
        tickets.push({
          id: Date.now().toString(),
          customerId: currentUser.id,
          customerName: currentUser.username,
          issue: description,
          status: 'pending',
          createdAt: new Date().toISOString()
        });
        localStorage.setItem('support_tickets', JSON.stringify(tickets));
        alert('Laporan gangguan berhasil dikirim!');
        issueDesc.value = '';
        closeModal();
      } else {
        alert('Silakan isi deskripsi gangguan.');
      }
    });
  }
});