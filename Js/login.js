document.addEventListener('DOMContentLoaded', function () {
  // === Helper Function untuk Local Storage ===
  const storage = {
    get: (key) => {
      const item = localStorage.getItem(key);
      try {
        return item ? JSON.parse(item) : [];
      } catch (e) {
        console.warn('Error parsing localStorage item:', key);
        return [];
      }
    },
    set: (key, value) => localStorage.setItem(key, JSON.stringify(value)),
    getCurrentUser: () => {
      const item = localStorage.getItem('current_user');
      try {
        return item ? JSON.parse(item) : null;
      } catch (e) {
        return null;
      }
    }
  };

  // Inisialisasi database jika belum ada
  if (!localStorage.getItem('users')) {
    storage.set('users', []);
  }

  // === Routing Sederhana ===
  const showSection = (sectionId) => {
    document.getElementById('loginSection')?.classList.toggle('hidden', sectionId !== 'login');
    document.getElementById('registerSection')?.classList.toggle('hidden', sectionId !== 'register');
  };

  // === Event Listener Switch Halaman ===
  document.getElementById('showRegister')?.addEventListener('click', (e) => {
    e.preventDefault();
    showSection('register');
  });

  document.getElementById('showLogin')?.addEventListener('click', (e) => {
    e.preventDefault();
    showSection('login');
  });

  // === Registrasi Akun ===
  document.getElementById('registerForm')?.addEventListener('submit', (e) => {
    e.preventDefault();

    const username = document.getElementById('regUsername').value;
    const password = document.getElementById('regPassword').value;
    const role = document.getElementById('regRole').value;

    // Validasi sederhana
    if (!username || !password) {
      alert('Username dan password wajib diisi!');
      return;
    }

    const users = storage.get('users');

    // Cek username duplikat
    if (users.some(user => user.username === username)) {
      alert('Username sudah digunakan!');
      return;
    }

    // Buat user baru
    const newUser = {
      id: Date.now().toString(),
      username,
      password: btoa(password), // "Hash" sederhana (hanya untuk demo)
      role,
      created_at: new Date().toISOString()
    };

    // Simpan ke localStorage
    users.push(newUser);
    storage.set('users', users);

    
    if (role === 'customer') {
      // Data dummy 
      storage.set(`customer_data_${newUser.id}`, {
        packages: [
          {
            id: "pkg1",
            name: "Internet 20Mbps",
            speed: "20 Mbps",
            price: 250000,
            active: true,
            startDate: new Date().toISOString().split('T')[0]
          }
        ],
        payments: [
          {
            month: "Oktober 2025",
            amount: 250000,
            status: "paid",
            date: new Date().toISOString().split('T')[0]
          }
        ],
        wishlist: [
           { id: "pkg1", name: "Internet 10Mbps", speed: "10 Mbps", price: 150000 },
    { id: "pkg2", name: "Internet 20Mbps", speed: "20 Mbps", price: 250000 },
    { id: "pkg3", name: "Internet 50Mbps", speed: "50 Mbps", price: 450000 },
    { id: "pkg4", name: "Internet 100Mbps", speed: "100 Mbps", price: 750000 }
        ]
      });
    } else {
      // Data untuk teknisi (bisa dikosongkan atau diisi dummy)
      storage.set(`technician_data_${newUser.id}`, {
        tickets: [],
        installations: []
      });
    }

    alert('Akun berhasil dibuat! Silakan login.');
    showSection('login');
  });

  // === Login dengan Local Storage ===
  document.getElementById('loginForm')?.addEventListener('submit', (e) => {
    e.preventDefault();

    const username = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    const users = storage.get('users');
    const user = users.find(u =>
      u.username === username &&
      u.password === btoa(password)
    );

    if (user) {
      // Simpan session
      localStorage.setItem('current_user', JSON.stringify({
        id: user.id,
        username: user.username,
        role: user.role
      }));

      // Arahkan ke dashboard sesuai role
      if (user.role === 'customer') {
        window.location.href = './dashboard-customer.html';
      } else {
        window.location.href = './dashboard-technician.html';
      }
    } else {
      // Tampilkan modal error
      const modal = document.getElementById('errorModal');
      if (modal) {
        modal.classList.remove('opacity-0', 'pointer-events-none');

        const icon = modal.querySelector('.animate-fade-in');
        if (icon) {
          icon.style.animation = 'none';
          setTimeout(() => {
            icon.style.animation = 'fade-in 0.3s ease-out forwards';
          }, 10);
        }
      }
    }
  });

  // === Tutup Modal ===
  document.getElementById('closeModal')?.addEventListener('click', () => {
    const modal = document.getElementById('errorModal');
    if (modal) {
      modal.classList.add('opacity-0', 'pointer-events-none');
    }
  });

  // === Auto-redirect jika sudah login ===
  const currentUser = storage.getCurrentUser();
  if (currentUser) {
    if (currentUser.role === 'customer') {
      window.location.href = './dashboard-customer.html';
    } else {
      window.location.href = './dashboard-technician.html';
    }
  }
});