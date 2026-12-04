// --- 1. ЛОГИКА ДЛЯ СТРАНИЦ КАТАЛОГА (И ПОИСКА) ---
const catalogGrid = document.getElementById('catalogGrid');

if (catalogGrid) {
    const searchInput = document.getElementById('searchInput');
    const filterLocation = document.getElementById('filterLocation');
    const filterCategory = document.getElementById('filterCategory');
    const filterMaterial = document.getElementById('filterMaterial');
    const filterPeriod = document.getElementById('filterPeriod');

    // Проверяем, не перешли ли мы из строки поиска с главной страницы
    const urlParams = new URLSearchParams(window.location.search);
    const searchFromUrl = urlParams.get('search');
    
    if (searchFromUrl) {
        searchInput.value = searchFromUrl;
    }

    function renderItems(items) {
        catalogGrid.innerHTML = ''; 
        if (items.length === 0) {
            catalogGrid.innerHTML = '<p style="grid-column: 1/-1; text-align: center; font-size: 18px;">По вашему запросу ничего не найдено.</p>';
            return;
        }

        items.forEach(item => {
            const card = document.createElement('div');
            card.className = 'catalog-item';
            
            const locationName = item.location === 'timirevo' ? 'Тимирево' : item.location === 'petrovskoe' ? 'Петровское' : 'Михайловское';
            const categoryName = item.category === 'weapons' ? 'Вооружение' : 'Предметы быта';

            card.innerHTML = `
                <img src="${item.image}" alt="${item.title}">
                <h3>${item.title}</h3>
                <p><strong>Место:</strong> ${locationName}</p>
                <p><strong>Категория:</strong> ${categoryName}</p>
                <p><strong>Материал:</strong> ${item.material}</p>
                <p><strong>Период:</strong> ${item.period}</p>
            `;
            catalogGrid.appendChild(card);
        });
    }

    function filterCatalog() {
        const query = searchInput.value.toLowerCase();
        const loc = filterLocation.value;
        const cat = filterCategory.value;
        const mat = filterMaterial.value;
        const per = filterPeriod.value;

        const filtered = itemsDatabase.filter(item => {
            const matchSearch = item.title.toLowerCase().includes(query) || item.type.toLowerCase().includes(query);
            const matchLocation = loc === 'all' || item.location === loc;
            const matchCategory = cat === 'all' || item.category === cat;
            const matchMaterial = mat === 'all' || item.material === mat;
            const matchPeriod = per === 'all' || item.period === per;

            return matchSearch && matchLocation && matchCategory && matchMaterial && matchPeriod;
        });

        renderItems(filtered);
    }

    // Слушатели событий
    searchInput.addEventListener('input', filterCatalog);
    filterLocation.addEventListener('change', filterCatalog);
    filterCategory.addEventListener('change', filterCatalog);
    filterMaterial.addEventListener('change', filterCatalog);
    filterPeriod.addEventListener('change', filterCatalog);

    // Первоначальная отрисовка с учетом фильтров
    filterCatalog();
}


// --- 2. ЛОГИКА СИСТЕМЫ ПАПОК (ДЛЯ СТРАНИЦ МОГИЛЬНИКОВ) ---
const folderSystem = document.getElementById('folderSystem');

if (folderSystem) {
    const currentLocation = folderSystem.dataset.location; 
    const breadcrumbsContainer = document.getElementById('breadcrumbs');
    
    // Переводы ключей в читаемый вид
    const dict = {
        m: "Мужские захоронения",
        f: "Женские захоронения",
        any: "Без привязки к полу",
        weapons: "Вооружение",
        byit: "Предметы быта"
    };

    let currentPath = []; 
    const levels = ['gender', 'subCategory', 'type'];

    function renderFolders() {
        let filteredItems = itemsDatabase.filter(item => item.location === currentLocation);

        currentPath.forEach(step => {
            filteredItems = filteredItems.filter(item => item[step.level] === step.value);
        });

        const currentLevelIndex = currentPath.length;

        folderSystem.innerHTML = '';
        breadcrumbsContainer.innerHTML = '';

        // Рисуем хлебные крошки
        let breadcrumbsHTML = `<span onclick="goToLevel(-1)">Начало</span>`;
        currentPath.forEach((step, index) => {
            breadcrumbsHTML += `<span class="separator">/</span><span onclick="goToLevel(${index})">${dict[step.value] || step.value.charAt(0).toUpperCase() + step.value.slice(1)}</span>`;
        });
        breadcrumbsContainer.innerHTML = breadcrumbsHTML;

        // Рисуем папки или карточки
        if (currentLevelIndex < levels.length) {
            const levelKey = levels[currentLevelIndex];
            let folderValues = [];

            // Жестко задаем три папки на первом уровне (пол)
            if (levelKey === 'gender') {
                folderValues = ['m', 'f', 'any'];
            } else {
                folderValues = [...new Set(filteredItems.map(item => item[levelKey]))];
            }

            if (folderValues.length === 0) {
                folderSystem.innerHTML = '<p style="text-align: center; font-size: 18px; color: #7d6e5c; padding: 40px;">В этой категории пока нет добавленных находок.</p>';
                return;
            }

            const grid = document.createElement('div');
            grid.className = 'folder-grid';

            folderValues.forEach(val => {
                const folder = document.createElement('div');
                folder.className = 'folder-card';
                folder.innerText = dict[val] || val.charAt(0).toUpperCase() + val.slice(1);
                
                folder.onclick = () => {
                    currentPath.push({ level: levelKey, value: val });
                    renderFolders();
                };
                grid.appendChild(folder);
            });

            folderSystem.appendChild(grid);

        } else {
            // Достигли дна (выбран тип), выводим карточки
            if (filteredItems.length === 0) {
                folderSystem.innerHTML = '<p style="text-align: center; font-size: 18px; color: #7d6e5c; padding: 40px;">Находки этого типа еще не добавлены в базу.</p>';
                return;
            }

            const grid = document.createElement('div');
            grid.className = 'catalog-grid'; 

            filteredItems.forEach(item => {
                const card = document.createElement('div');
                card.className = 'catalog-item';
                card.innerHTML = `
                    <img src="${item.image}" alt="${item.title}">
                    <h3>${item.title}</h3>
                    <p><strong>Материал:</strong> ${item.material}</p>
                    <p><strong>Период:</strong> ${item.period}</p>
                `;
                grid.appendChild(card);
            });

            folderSystem.appendChild(grid);
        }
    }

    // Глобальная функция для возврата назад по крошкам
    window.goToLevel = function(index) {
        if (index === -1) {
            currentPath = []; 
        } else {
            currentPath = currentPath.slice(0, index + 1); 
        }
        renderFolders();
    }

    renderFolders();
}