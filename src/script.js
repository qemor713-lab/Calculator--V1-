document.addEventListener('DOMContentLoaded', () => {
    // --- DOM Elements ---
    const calendarGrid = document.getElementById('calendarGrid');
    const monthYearDisplay = document.getElementById('monthYear');
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    const addEventBtn = document.getElementById('addEventBtn');
    const goToTodayBtn = document.getElementById('goToTodayBtn');
    const darkModeToggle = document.getElementById('darkModeToggle'); // New Toggle Button
    const modal = document.getElementById('eventModal');
    const closeBtn = document.querySelector('.close-btn');
    const eventForm = document.getElementById('eventForm');

    // --- State Variables ---
    const today = new Date();
    let currentMonth = today.getMonth();
    let currentYear = today.getFullYear();
    
    let events = JSON.parse(localStorage.getItem('calendarEvents')) || []; 

    const monthNames = [
        "January", "February", "March", "April", "May", "June",
        "July", "August", "September", "October", "November", "December"
    ];

    // --- DARK MODE LOGIC ---
    function enableDarkMode() {
        document.body.classList.add('dark-mode');
        localStorage.setItem('darkMode', 'enabled');
        darkModeToggle.textContent = '☀️ Light Mode';
    }

    function disableDarkMode() {
        document.body.classList.remove('dark-mode');
        localStorage.setItem('darkMode', 'disabled');
        darkModeToggle.textContent = '🌙 Dark Mode';
    }

    // Check localStorage for preference on load
    if (localStorage.getItem('darkMode') === 'enabled') {
        enableDarkMode();
    } else {
        disableDarkMode();
    }

    darkModeToggle.addEventListener('click', () => {
        if (document.body.classList.contains('dark-mode')) {
            disableDarkMode();
        } else {
            enableDarkMode();
        }
    });

    // --- CORE CALENDAR LOGIC (Render, Navigation, Events - Unchanged) ---

    function renderCalendar() {
        calendarGrid.innerHTML = ''; 
        
        const firstDayOfMonth = new Date(currentYear, currentMonth, 1).getDay();
        const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
        
        monthYearDisplay.textContent = `${monthNames[currentMonth]} ${currentYear}`;

        for (let i = 0; i < firstDayOfMonth; i++) {
            const emptyCell = document.createElement('div');
            emptyCell.classList.add('date-cell', 'faded');
            calendarGrid.appendChild(emptyCell);
        }

        for (let day = 1; day <= daysInMonth; day++) {
            const dateCell = document.createElement('div');
            dateCell.classList.add('date-cell');
            dateCell.textContent = day;
            
            const dateString = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            dateCell.dataset.date = dateString; 

            const isToday = day === today.getDate() && 
                            currentMonth === today.getMonth() && 
                            currentYear === today.getFullYear();
            
            if (isToday) {
                dateCell.classList.add('current-day');
            }
            
            // DISPLAY EVENTS
            const dayEvents = events.filter(event => event.date === dateString);
            
            if (dayEvents.length > 0) {
                dayEvents.forEach(event => {
                    const marker = document.createElement('div');
                    marker.classList.add('event-marker');
                    if (event.type === 'birthday') {
                        marker.classList.add('birthday-marker');
                    }
                    if (dateCell.querySelector('.event-marker') === null) {
                         dateCell.appendChild(marker);
                    }
                });
                dateCell.title = dayEvents.map(e => `${e.type === 'birthday' ? '🎂 ' : ''}${e.title}`).join('\n');
            }

            calendarGrid.appendChild(dateCell);
        }
    }

    function goToToday() {
        currentMonth = today.getMonth();
        currentYear = today.getFullYear();
        renderCalendar();
    }

    function goToPreviousMonth() {
        currentMonth--;
        if (currentMonth < 0) {
            currentMonth = 11;
            currentYear--;
        }
        renderCalendar();
    }

    function goToNextMonth() {
        currentMonth++;
        if (currentMonth > 11) {
            currentMonth = 0;
            currentYear++;
        }
        renderCalendar();
    }
    
    function saveEvent(title, date, type) {
        if (!title || !date) return;
        
        events.push({ title, date, type });
        localStorage.setItem('calendarEvents', JSON.stringify(events));
        renderCalendar(); 
    }

    // --- Event Listeners ---
    prevBtn.addEventListener('click', goToPreviousMonth);
    nextBtn.addEventListener('click', goToNextMonth);
    goToTodayBtn.addEventListener('click', goToToday);

    addEventBtn.onclick = function() {
        modal.style.display = "block";
        const todayString = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
        document.getElementById('eventDate').value = todayString;
    }

    closeBtn.onclick = function() {
        modal.style.display = "none";
    }

    window.onclick = function(event) {
        if (event.target === modal) {
            modal.style.display = "none";
        }
    }

    eventForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const title = document.getElementById('eventTitle').value;
        const date = document.getElementById('eventDate').value;
        const type = document.getElementById('eventType').value;
        
        saveEvent(title, date, type);
        
        eventForm.reset();
        modal.style.display = "none";
    });

    // Initial render
    renderCalendar();
});