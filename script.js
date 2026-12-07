const productDetails = {
  'Burger Daging': {
    aliases: ['burger daging', 'burger sapi', 'burger dagingnya', 'burger klasik', 'klasik'],
    categories: ['burger'],
    advantage: 'pilihan bergaya klasik untuk menemani momen makan.'
  },
  'Burger Ayam Crispy': {
    aliases: ['burger ayam crispy', 'burger ayam', 'burger ayamnya', 'ayam crispy', 'crispy'],
    categories: ['burger', 'ayam'],
    advantage: 'alternatif bagi yang ingin pilihan burger ayam.'
  },
  'Kentang Goreng': {
    aliases: ['kentang goreng', 'kentang gorengnya', 'kentang', 'kentangnya', 'fries'],
    categories: ['camilan'],
    advantage: 'dideskripsikan sebagai teman santai untuk melengkapi pilihan.'
  },
  'Nugget Ayam': {
    aliases: ['nugget ayam', 'nugget ayamnya', 'nugget', 'nuggets'],
    categories: ['camilan', 'ayam'],
    advantage: 'pilihan camilan yang dideskripsikan untuk dinikmati kapan saja.'
  },
  'Paket Hemat': {
    aliases: ['paket hemat', 'paket hematnya', 'paket'],
    categories: ['paket'],
    advantage: 'pilihan demo dengan konsep praktis.'
  }
};

function readCardText(card, selector) {
  const element = card.querySelector(selector);
  if (!element) {
    throw new Error(`Elemen katalog "${selector}" tidak ditemukan pada kartu produk.`);
  }
  return element.textContent.trim();
}

const products = Array.from(document.querySelectorAll('.product-card')).map((card) => {
  const name = readCardText(card, '.product-info h3');
  const details = productDetails[name];
  if (!details) {
    throw new Error(`Detail chatbot untuk produk "${name}" belum tersedia.`);
  }

  return {
    ...details,
    name,
    description: readCardText(card, '.product-info p'),
    price: readCardText(card, '.product-bottom strong')
  };
});

const responseCycles = new Map();
const categoryTerms = [
  { category: 'burger', terms: ['burger', 'hamburger'] },
  { category: 'ayam', terms: ['ayam', 'chicken'] },
  { category: 'camilan', terms: ['camilan', 'cemilan', 'snack', 'santai'] },
  { category: 'paket', terms: ['paket', 'praktis'] }
];
const demoNotices = [
  'Data ini hanya untuk demonstrasi, bukan informasi resmi McDonald’s.',
  'Catatan: nama, deskripsi, dan harga di sini merupakan data demo.',
  'Ini simulasi untuk demo, bukan layanan atau katalog resmi McDonald’s.'
];
const unavailableInfoTopics = [
  { label: 'promo atau diskon', terms: ['promo', 'promosi', 'diskon', 'penawaran'] },
  { label: 'cabang atau alamat', terms: ['cabang', 'alamat'] },
  { label: 'pengiriman atau ongkir', terms: ['pengiriman', 'delivery', 'ongkir', 'pesan antar'] },
  { label: 'nutrisi atau kalori', terms: ['nutrisi', 'gizi', 'kalori', 'kalorinya'] },
  { label: 'alergi', terms: ['alergi', 'alergen', 'alergennya'] },
  {
    label: 'bahan, kandungan, atau isi produk',
    terms: ['bahan', 'bahannya', 'bahan dasar', 'terbuat dari', 'komposisi', 'kandungan', 'isi', 'isinya', 'terdiri dari', 'ingredients']
  },
  { label: 'stok atau ketersediaan', terms: ['stok', 'tersedia', 'ketersediaan'] },
  { label: 'jam operasional', terms: ['jam buka', 'jam operasional', 'buka sekarang', 'masih buka'] },
  { label: 'harga resmi', terms: ['harga resmi', 'harga ini resmi', 'harga resminya'] }
];

const menuToggle = document.querySelector('.menu-toggle');
const navLinks = document.querySelector('.nav-links');
const navAnchors = document.querySelectorAll('.nav-links a');
const chatPanel = document.querySelector('#chat-panel');
const chatLauncher = document.querySelector('.chat-launcher');
const chatClose = document.querySelector('.chat-close');
const chatForm = document.querySelector('#chat-form');
const chatInput = document.querySelector('#chat-input');
const chatMessages = document.querySelector('#chat-messages');

document.querySelector('#current-year').textContent = new Date().getFullYear();

function closeNavigation() {
  menuToggle.setAttribute('aria-expanded', 'false');
  menuToggle.setAttribute('aria-label', 'Buka navigasi');
  navLinks.classList.remove('is-open');
}

menuToggle.addEventListener('click', () => {
  const isExpanded = menuToggle.getAttribute('aria-expanded') === 'true';
  menuToggle.setAttribute('aria-expanded', String(!isExpanded));
  menuToggle.setAttribute('aria-label', isExpanded ? 'Buka navigasi' : 'Tutup navigasi');
  navLinks.classList.toggle('is-open', !isExpanded);
});

navAnchors.forEach((anchor) => anchor.addEventListener('click', closeNavigation));

function addMessage(text, sender) {
  const message = document.createElement('div');
  message.className = `chat-message ${sender}`;
  message.textContent = text;
  chatMessages.append(message);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function setChatOpen(isOpen) {
  chatPanel.classList.toggle('is-open', isOpen);
  chatPanel.setAttribute('aria-hidden', String(!isOpen));
  chatLauncher.classList.toggle('is-open', isOpen);
  chatLauncher.setAttribute('aria-expanded', String(isOpen));
  chatLauncher.setAttribute('aria-label', isOpen ? 'Tutup chatbot' : 'Buka chatbot');

  if (isOpen) {
    if (!chatMessages.dataset.greeted) {
      addMessage('Hai! Aku asisten menu demo. Tanya tentang menu atau harga simulasi, ya. Harga dan menu di sini bukan informasi resmi McDonald’s.', 'bot');
      chatMessages.dataset.greeted = 'true';
    }
    chatInput.focus();
  } else {
    chatLauncher.focus();
  }
}

chatLauncher.addEventListener('click', () => {
  setChatOpen(chatPanel.classList.contains('is-open') === false);
});
chatClose.addEventListener('click', () => setChatOpen(false));

function normalizeText(value) {
  return value
    .toLocaleLowerCase('id-ID')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function containsPhrase(text, phrase) {
  return ` ${text} `.includes(` ${normalizeText(phrase)} `);
}

function hasAnyPhrase(text, phrases) {
  return phrases.some((phrase) => containsPhrase(text, phrase));
}

function rotate(key, options) {
  const index = responseCycles.get(key) || 0;
  responseCycles.set(key, index + 1);
  return options[index % options.length];
}

function demoNotice() {
  return rotate('demo-notice', demoNotices);
}

function getExplicitProducts(text) {
  return products.filter((product) =>
    product.aliases.some((alias) => containsPhrase(text, alias))
  );
}

function getMentionedCategories(text, explicitProducts = []) {
  const matchedAliases = explicitProducts.flatMap((product) =>
    product.aliases.filter((alias) => containsPhrase(text, alias))
  );

  return categoryTerms
    .filter(({ terms }) => terms.some((term) =>
      containsPhrase(text, term)
      && !matchedAliases.some((alias) => containsPhrase(alias, term))
    ))
    .map(({ category }) => category);
}

function getCategoryProducts(categories) {
  return products.filter((product) =>
    product.categories.some((category) => categories.includes(category))
  );
}

function getMenuItems(includeDetails = false, items = products) {
  return items.map((product) => {
    if (includeDetails) {
      return `${product.name}: ${product.description} Keunggulan demo: ${product.advantage} Harga simulasi ${product.price}.`;
    }
    return `${product.name} — ${product.price}`;
  }).join('\n');
}

function getProductResponse(product) {
  const opening = rotate(`product:${product.name}`, [
    `${product.name}:`,
    `Untuk ${product.name},`,
    `Di katalog demo, ${product.name}`
  ]);
  return `${opening} ${product.description} Keunggulan demo: ${product.advantage} Harga simulasi: ${product.price}. ${demoNotice()}`;
}

function getPriceResponse(items) {
  const opening = rotate('price-opening', [
    'Harga simulasi yang tercatat:',
    'Berikut harga dari kartu menu demo:',
    'Ini daftar harga simulasi saat ini:'
  ]);
  return `${opening}\n${getMenuItems(false, items)}\n${demoNotice()}`;
}

function getRecommendationResponse(text, explicitProducts, categoryProducts) {
  let candidates = explicitProducts.length ? explicitProducts : categoryProducts;
  const wantsCheapest = hasAnyPhrase(text, ['paling murah', 'termurah', 'yang murah', 'budget']);
  const wantsMostExpensive = hasAnyPhrase(text, ['paling mahal', 'termahal']);

  if (wantsCheapest || wantsMostExpensive) {
    const sorted = [...(candidates.length ? candidates : products)].sort((first, second) => {
      const difference = Number(first.price.replace(/\D/g, '')) - Number(second.price.replace(/\D/g, ''));
      return wantsCheapest ? difference : -difference;
    });
    candidates = sorted.slice(0, 1);
  } else if (!candidates.length) {
    const defaultPicks = rotate('default-recommendation', [
      ['Burger Daging', 'Kentang Goreng'],
      ['Burger Ayam Crispy', 'Nugget Ayam'],
      ['Paket Hemat', 'Kentang Goreng']
    ]);
    candidates = products.filter((product) => defaultPicks.includes(product.name));
  }

  const opening = rotate('recommendation-opening', [
    'Dari pilihan yang kamu sebut,',
    'Berdasarkan preferensimu,',
    'Untuk selera yang kamu cari,'
  ]);
  const picks = candidates.slice(0, 2)
    .map((product) => `${product.name} (${product.price}) — ${product.description}`)
    .join('\n');
  const reason = wantsCheapest
    ? 'Ini pilihan dengan harga simulasi paling rendah dari kandidat tersebut.'
    : wantsMostExpensive
      ? 'Ini pilihan dengan harga simulasi paling tinggi dari kandidat tersebut.'
      : 'Saran ini hanya berdasarkan kategori dan deskripsi demo.';

  return `${opening}\n${picks}\n${reason} ${demoNotice()}`;
}

function getComparisonResponse(text, explicitProducts) {
  let comparedProducts = explicitProducts;
  if (comparedProducts.length < 2) {
    const categories = getMentionedCategories(text, explicitProducts);
    const relatedProducts = getCategoryProducts(categories)
      .filter((product) => !explicitProducts.includes(product));
    comparedProducts = [...explicitProducts, ...relatedProducts];
  }

  if (comparedProducts.length < 2) {
    return 'Boleh sebutkan dua menu yang ingin dibandingkan? Misalnya Burger Daging dan Burger Ayam Crispy.';
  }

  const comparison = comparedProducts.map((product) =>
    `${product.name}: ${product.description} Harga simulasi ${product.price}.`
  ).join('\n');
  const opening = rotate('comparison-opening', [
    'Perbedaannya menurut data demo:',
    'Kalau dibandingkan dari deskripsi demo:',
    'Ringkasnya, tiap pilihan demo punya deskripsi berbeda:'
  ]);
  return `${opening}\n${comparison}\nPerbandingan ini hanya berdasarkan deskripsi demo, bukan bahan atau informasi resmi.`;
}

function getResponse(input) {
  const text = normalizeText(input);
  const explicitProducts = getExplicitProducts(text);
  const categories = getMentionedCategories(text, explicitProducts);
  const categoryProducts = getCategoryProducts(categories);
  const relevantProducts = explicitProducts.length ? explicitProducts : categoryProducts;
  const asksForDifference = hasAnyPhrase(text, [
    'beda', 'bedanya', 'perbedaan', 'bandingkan', 'bandingin', 'dibanding', 'versus', 'vs'
  ]);
  const asksForPrice = hasAnyPhrase(text, [
    'harga', 'harganya', 'berapa', 'brp', 'berapaan', 'rupiah', 'biaya', 'price'
  ]);
  const asksForDetails = hasAnyPhrase(text, [
    'deskripsi', 'keunggulan', 'kelebihan', 'jelaskan', 'jelasin', 'ceritakan',
    'ceritain', 'tentang', 'detail', 'info', 'apa itu'
  ]);
  const asksForAll = hasAnyPhrase(text, ['semua', 'seluruh', 'tiap', 'setiap', 'semuanya']);
  const asksForRecommendation = hasAnyPhrase(text, [
    'rekomendasi', 'rekomen', 'saran', 'sarankan', 'mending', 'pilih', 'pilihin',
    'cocok', 'favorit'
  ]) || (
    hasAnyPhrase(text, ['aku suka', 'saya suka', 'pengen', 'pengin', 'mau yang', 'mau menu', 'lagi mau', 'lagi pengin'])
    && !asksForPrice
    && !asksForDetails
  ) || (
    hasAnyPhrase(text, ['paling murah', 'termurah', 'yang murah', 'budget', 'paling mahal', 'termahal'])
    && !asksForPrice
  );

  if (hasAnyPhrase(text, [
    ...unavailableInfoTopics.flatMap(({ terms }) => terms),
    'isi paket', 'komposisi paket'
  ])) {
    const unavailableTopics = unavailableInfoTopics
      .filter(({ terms }) => hasAnyPhrase(text, terms))
      .map(({ label }) => label);
    const topicText = unavailableTopics.length ? unavailableTopics.join(', ') : 'isi atau komposisi produk';
    return `Maaf, data demo tidak menyediakan informasi ${topicText}. Aku tidak akan menebak; yang tersedia hanya nama, deskripsi demo, dan harga simulasi.`;
  }

  if (asksForDifference) {
    return getComparisonResponse(text, explicitProducts);
  }

  if (asksForRecommendation) {
    return getRecommendationResponse(text, explicitProducts, categoryProducts);
  }

  if (asksForPrice) {
    let priceItems = relevantProducts.length ? relevantProducts : products;
    if (hasAnyPhrase(text, ['paling murah', 'termurah', 'yang murah', 'paling mahal', 'termahal'])) {
      const sorted = [...priceItems].sort((first, second) => {
        const difference = Number(first.price.replace(/\D/g, '')) - Number(second.price.replace(/\D/g, ''));
        return hasAnyPhrase(text, ['paling mahal', 'termahal']) ? -difference : difference;
      });
      priceItems = sorted.slice(0, 1);
    }
    return getPriceResponse(priceItems);
  }

  if (asksForAll && hasAnyPhrase(text, ['produk', 'menu', 'deskripsi', 'keunggulan'])) {
    return `Berikut ringkasan seluruh produk demo:\n${getMenuItems(true)}\n${demoNotice()}`;
  }

  if (explicitProducts.length === 1) {
    return getProductResponse(explicitProducts[0]);
  }

  if (explicitProducts.length > 1 || (asksForDetails && categoryProducts.length)) {
    const items = explicitProducts.length ? explicitProducts : categoryProducts;
    return `Ringkasan pilihan demo:\n${getMenuItems(true, items)}\n${demoNotice()}`;
  }

  if (categoryProducts.length) {
    return `Pilihan ${categories.join(' dan ')} di katalog demo:\n${getMenuItems(false, categoryProducts)}\n${demoNotice()}`;
  }

  if (hasAnyPhrase(text, ['menu', 'daftar', 'apa aja', 'ada apa', 'pilihannya', 'lihat'])) {
    return `Ini menu yang tersedia di katalog demo:\n${getMenuItems()}\n${demoNotice()}`;
  }

  if (asksForDetails || hasAnyPhrase(text, ['fitur', 'unggul'])) {
    return `Keunggulan dari deskripsi demo:\n${getMenuItems(true)}\n${demoNotice()}`;
  }

  if (hasAnyPhrase(text, ['halo', 'hai', 'hi', 'pagi', 'siang', 'sore', 'malam'])) {
    return rotate('greeting', [
      'Hai! Aku asisten demo. Mau tanya deskripsi, harga simulasi, atau rekomendasi menu?',
      'Halo! Aku bisa bantu soal pilihan menu dan harga simulasi di demo ini.',
      'Hai, senang membantu! Sebutkan menu yang ingin kamu kenali.'
    ]);
  }

  return rotate('unknown', [
    'Maaf, aku belum menangkap maksudnya. Coba sebut nama menu atau tanya harga, deskripsi, rekomendasi, maupun perbedaannya.',
    'Maaf, aku belum paham pertanyaan itu. Aku bisa bantu tentang menu dan harga simulasi yang ada di demo.',
    'Boleh diperjelas? Tanyakan tentang salah satu produk demo, katalog harga, rekomendasi, atau perbandingan menu.'
  ]);
}

function sendMessage(text) {
  const trimmedText = text.trim();
  if (!trimmedText) return;

  addMessage(trimmedText, 'user');
  addMessage(getResponse(trimmedText), 'bot');
}

chatForm.addEventListener('submit', (event) => {
  event.preventDefault();
  sendMessage(chatInput.value);
  chatInput.value = '';
  chatInput.focus();
});

document.querySelectorAll('.quick-questions button').forEach((button) => {
  button.addEventListener('click', () => sendMessage(button.dataset.question));
});

document.querySelectorAll('.product-ask').forEach((button) => {
  button.addEventListener('click', () => {
    setChatOpen(true);
    sendMessage(`Ceritakan tentang ${button.dataset.product}`);
  });
});
