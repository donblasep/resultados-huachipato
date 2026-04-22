const matchesGrid = document.getElementById('matches-grid');
const paginationContainer = document.getElementById('pagination');

// Stats Elements
const statTotal = document.getElementById('stat-total');
const statWins = document.getElementById('stat-wins');
const statDraws = document.getElementById('stat-draws');
const statLosses = document.getElementById('stat-losses');

// Filter Elements
const searchInput = document.getElementById('search-input');
const opponentSelect = document.getElementById('opponent-select');
const yearSelect = document.getElementById('year-select');
const locationSelect = document.getElementById('location-select');
const resultSelect = document.getElementById('result-select');
const goalsSelect = document.getElementById('goals-select');
const specialSelect = document.getElementById('special-select');
const sortSelect = document.getElementById('sort-select');
const resetBtn = document.getElementById('reset-btn');

// Mobile Menu Elements
const mobileFilterToggle = document.getElementById('mobile-filter-toggle');
const closeFiltersBtn = document.getElementById('close-filters-btn');
const filtersSidebar = document.getElementById('filters-sidebar');

// Pagination State
let currentPage = 1;
const itemsPerPage = 50;
let filteredMatches = [];

function parseSpanishDate(dateStr) {
    const monthMap = {
        'enero': 1, 'febrero': 2, 'marzo': 3, 'abril': 4, 'mayo': 5, 'junio': 6,
        'julio': 7, 'agosto': 8, 'septiembre': 9, 'octubre': 10, 'noviembre': 11, 'diciembre': 12
    };
    const regex = /(\d{1,2})\s+de\s+([A-Za-z]+)(?:,\s*|\s+)(\d{4})/;
    const match = dateStr.match(regex);
    if (match) {
        let day = match[1].padStart(2, '0');
        let monthName = match[2].toLowerCase();
        let monthNumber = monthMap[monthName] ? monthMap[monthName].toString().padStart(2, '0') : '01';
        let year = match[3];
        return parseInt(`${year}${monthNumber}${day}`);
    }
    const yearMatch = dateStr.match(/\b(19|20)\d{2}\b/);
    return yearMatch ? parseInt(`${yearMatch[0]}0000`) : 0;
}

// Initialize App
function init() {
    if (typeof allMatches === 'undefined') {
        matchesGrid.innerHTML = '<div class="empty-state">Error: No se cargaron los datos de los partidos. Asegúrese de que all_matches.js exista y esté enlazado correctamente.</div>';
        return;
    }

    // Ordenar de más reciente a más antiguo
    allMatches.sort((a, b) => parseSpanishDate(b.date) - parseSpanishDate(a.date));

    filteredMatches = [...allMatches];

    // Populate Filters
    populateOpponents();
    populateYears();

    // Event Listeners
    searchInput.addEventListener('input', () => { currentPage = 1; applyFilters(); });
    opponentSelect.addEventListener('change', () => { currentPage = 1; applyFilters(); });
    yearSelect.addEventListener('change', () => { currentPage = 1; applyFilters(); });
    locationSelect.addEventListener('change', () => { currentPage = 1; applyFilters(); });
    resultSelect.addEventListener('change', () => { currentPage = 1; applyFilters(); });
    goalsSelect.addEventListener('change', () => { currentPage = 1; applyFilters(); });
    specialSelect.addEventListener('change', () => { currentPage = 1; applyFilters(); });
    sortSelect.addEventListener('change', () => { currentPage = 1; applyFilters(); });
    resetBtn.addEventListener('click', resetFilters);

    // Mobile Menu Listeners
    if (mobileFilterToggle && closeFiltersBtn && filtersSidebar) {
        mobileFilterToggle.addEventListener('click', () => {
            filtersSidebar.classList.add('open');
            document.body.style.overflow = 'hidden';
        });
        closeFiltersBtn.addEventListener('click', () => {
            filtersSidebar.classList.remove('open');
            document.body.style.overflow = '';
        });
    }

    // Initial render
    applyFilters();
}

function normalizeTeamName(name) {
    return name.trim();
}

function isHuachipato(teamName) {
    return teamName.toLowerCase().includes('huachipato');
}

function getMatchResultForHuachipato(match) {
    const isHome = isHuachipato(match.homeTeam);

    if (match.homeScore === match.awayScore) return 'draw';

    if (match.homeScore > match.awayScore) {
        return isHome ? 'win' : 'loss';
    } else {
        return isHome ? 'loss' : 'win';
    }
}

function getMatchYear(match) {
    // Extract year from date string (usually the last 4 digits)
    const matchYear = match.date.match(/\b(19|20)\d{2}\b/);
    if (matchYear) return matchYear[0];
    // fallback to tournament name
    const tourneyYear = match.tournament.match(/\b(19|20)\d{2}\b/);
    return tourneyYear ? tourneyYear[0] : "Desconocido";
}

function getOpponent(match) {
    return isHuachipato(match.homeTeam) ? match.awayTeam : match.homeTeam;
}

function populateOpponents() {
    const opponents = new Set();
    allMatches.forEach(match => {
        const opponent = getOpponent(match);
        if (opponent && !isHuachipato(opponent)) {
            opponents.add(normalizeTeamName(opponent));
        }
    });

    const sortedOpponents = Array.from(opponents).sort();
    sortedOpponents.forEach(team => {
        const option = document.createElement('option');
        option.value = team;
        option.textContent = team;
        opponentSelect.appendChild(option);
    });
}

function populateYears() {
    const years = new Set();
    allMatches.forEach(match => {
        const year = getMatchYear(match);
        if (year !== "Desconocido") {
            years.add(year);
        }
    });

    const sortedYears = Array.from(years).sort((a, b) => b - a); // Descending order
    sortedYears.forEach(year => {
        const option = document.createElement('option');
        option.value = year;
        option.textContent = year;
        yearSelect.appendChild(option);
    });
}

function applyFilters() {
    const searchTerm = searchInput.value.toLowerCase();
    const opponent = opponentSelect.value;
    const year = yearSelect.value;
    const location = locationSelect.value;
    const result = resultSelect.value;
    const goals = goalsSelect.value;
    const special = specialSelect.value;
    const sort = sortSelect.value;

    filteredMatches = allMatches.filter(match => {
        // Search text (tournament, stadium, date)
        if (searchTerm) {
            const searchString = `${match.tournament} ${match.stadium} ${match.date}`.toLowerCase();
            if (!searchString.includes(searchTerm)) return false;
        }

        // Opponent
        if (opponent !== 'all') {
            const matchOpponent = getOpponent(match);
            if (normalizeTeamName(matchOpponent) !== opponent) return false;
        }

        // Year
        if (year !== 'all') {
            if (getMatchYear(match) !== year) return false;
        }

        // Location
        if (location !== 'all') {
            const isHome = isHuachipato(match.homeTeam);
            if (location === 'home' && !isHome) return false;
            if (location === 'away' && isHome) return false;
        }

        // Result
        if (result !== 'all') {
            if (getMatchResultForHuachipato(match) !== result) return false;
        }

        // Goals
        const totalGoals = match.homeScore + match.awayScore;
        if (goals === 'over2' && totalGoals <= 2) return false;
        if (goals === 'over4' && totalGoals <= 4) return false;
        if (goals === 'zero' && totalGoals !== 0) return false;

        // Special
        if (special !== 'all') {
            const isHome = isHuachipato(match.homeTeam);
            const huachipatoGoals = isHome ? match.homeScore : match.awayScore;
            const opponentGoals = isHome ? match.awayScore : match.homeScore;
            const goalDiff = huachipatoGoals - opponentGoals;

            if (special === 'clean_sheet' && opponentGoals > 0) return false;
            if (special === 'goleada_favor' && goalDiff < 3) return false;
            if (special === 'goleada_contra' && goalDiff > -3) return false;
        }

        return true;
    });

    // Sorting
    if (sort === 'date_desc') {
        filteredMatches.sort((a, b) => parseSpanishDate(b.date) - parseSpanishDate(a.date));
    } else if (sort === 'date_asc') {
        filteredMatches.sort((a, b) => parseSpanishDate(a.date) - parseSpanishDate(b.date));
    } else if (sort === 'most_goals') {
        filteredMatches.sort((a, b) => (b.homeScore + b.awayScore) - (a.homeScore + a.awayScore));
    } else if (sort === 'best_diff') {
        filteredMatches.sort((a, b) => {
            const getDiff = (m) => {
                const isHome = isHuachipato(m.homeTeam);
                return isHome ? (m.homeScore - m.awayScore) : (m.awayScore - m.homeScore);
            };
            return getDiff(b) - getDiff(a);
        });
    }

    updateStats();
    renderPage();
}

function resetFilters() {
    searchInput.value = '';
    opponentSelect.value = 'all';
    yearSelect.value = 'all';
    locationSelect.value = 'all';
    resultSelect.value = 'all';
    goalsSelect.value = 'all';
    specialSelect.value = 'all';
    sortSelect.value = 'date_desc';
    currentPage = 1;
    applyFilters();
}

function updateStats() {
    statTotal.textContent = filteredMatches.length;

    let wins = 0, draws = 0, losses = 0;

    filteredMatches.forEach(match => {
        const res = getMatchResultForHuachipato(match);
        if (res === 'win') wins++;
        else if (res === 'draw') draws++;
        else if (res === 'loss') losses++;
    });

    statWins.textContent = wins;
    statDraws.textContent = draws;
    statLosses.textContent = losses;
}

function renderPage() {
    matchesGrid.innerHTML = '';
    paginationContainer.innerHTML = '';

    if (filteredMatches.length === 0) {
        matchesGrid.innerHTML = '<div class="empty-state">No se encontraron partidos con los filtros aplicados.</div>';
        return;
    }

    const totalPages = Math.ceil(filteredMatches.length / itemsPerPage);
    if (currentPage > totalPages) currentPage = totalPages;

    const startIdx = (currentPage - 1) * itemsPerPage;
    const endIdx = startIdx + itemsPerPage;
    const pageMatches = filteredMatches.slice(startIdx, endIdx);

    pageMatches.forEach(match => {
        matchesGrid.appendChild(createMatchCard(match));
    });

    renderPagination(totalPages);
}

function createMatchCard(match) {
    const card = document.createElement('div');
    card.className = 'match-card';

    const result = getMatchResultForHuachipato(match);
    let resultLabel = 'EMPATE';
    let badgeClass = 'badge-draw';

    if (result === 'win') { resultLabel = 'VICTORIA'; badgeClass = 'badge-win'; }
    if (result === 'loss') { resultLabel = 'DERROTA'; badgeClass = 'badge-loss'; }

    const isHomeHuachi = isHuachipato(match.homeTeam);
    const isAwayHuachi = isHuachipato(match.awayTeam);

    card.innerHTML = `
        <div class="match-header">
            <span class="match-date">${match.date}</span>
            <span class="match-tournament" title="${match.tournament}">${match.tournament}</span>
        </div>
        
        <div class="match-teams">
            <div class="team home ${isHomeHuachi ? 'is-huachipato' : ''}">
                <span class="team-name">${match.homeTeam}</span>
            </div>
            
            <div class="score-box">
                <span>${match.homeScore}</span>
                <span style="color: var(--text-muted); font-weight: normal; font-size: 1rem;">-</span>
                <span>${match.awayScore}</span>
            </div>
            
            <div class="team away ${isAwayHuachi ? 'is-huachipato' : ''}">
                <span class="team-name">${match.awayTeam}</span>
            </div>
        </div>
        
        <div class="match-footer">
            <span>📍 ${match.stadium}</span>
            <span class="match-result-badge ${badgeClass}">${resultLabel}</span>
        </div>
    `;
    return card;
}

function renderPagination(totalPages) {
    if (totalPages <= 1) return;

    // Prev Button
    const prevBtn = document.createElement('button');
    prevBtn.className = 'page-btn';
    prevBtn.textContent = '«';
    prevBtn.disabled = currentPage === 1;
    prevBtn.addEventListener('click', () => {
        if (currentPage > 1) {
            currentPage--;
            renderPage();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    });
    paginationContainer.appendChild(prevBtn);

    // Page logic for showing somewhat limited page numbers if there are too many pages
    let startPage = Math.max(1, currentPage - 2);
    let endPage = Math.min(totalPages, startPage + 4);

    if (endPage - startPage < 4) {
        startPage = Math.max(1, endPage - 4);
    }

    for (let i = startPage; i <= endPage; i++) {
        const btn = document.createElement('button');
        btn.className = `page-btn ${currentPage === i ? 'active' : ''}`;
        btn.textContent = i;
        btn.addEventListener('click', () => {
            currentPage = i;
            renderPage();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
        paginationContainer.appendChild(btn);
    }

    // Next Button
    const nextBtn = document.createElement('button');
    nextBtn.className = 'page-btn';
    nextBtn.textContent = '»';
    nextBtn.disabled = currentPage === totalPages;
    nextBtn.addEventListener('click', () => {
        if (currentPage < totalPages) {
            currentPage++;
            renderPage();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    });
    paginationContainer.appendChild(nextBtn);
}

// Start application
document.addEventListener('DOMContentLoaded', () => {
    init();
});
