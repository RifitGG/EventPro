let currentEvents = [];
let currentTeam = [];
let selectedEvent = null;
let filteredEvents = [];
let filteredTeam = [];
let currentDate = new Date();
let selectedDate = null;

document.addEventListener('DOMContentLoaded', () => {
    loadEvents();
    loadTeam();
    
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
            const view = btn.dataset.view + '-view';
            document.getElementById(view).classList.add('active');
            
            if (btn.dataset.view === 'analytics') {
                updateAnalytics();
            } else if (btn.dataset.view === 'calendar') {
                renderCalendar();
            }
        });
    });
    
    document.getElementById('statusFilter').addEventListener('change', filterEvents);
    document.getElementById('searchInput').addEventListener('input', filterEvents);
    document.getElementById('roleFilter').addEventListener('change', filterTeam);
    
    const closeButtons = document.querySelectorAll('.close');
    closeButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            this.closest('.modal').classList.remove('active');
        });
    });
    
    window.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal')) {
            e.target.classList.remove('active');
        }
    });
});

async function loadEvents() {
    try {
        const response = await fetch('/api/events');
        currentEvents = await response.json();
        filteredEvents = currentEvents;
        displayEvents();
        updateStats();
    } catch (error) {
        console.error('Ошибка загрузки заказов:', error);
    }
}

async function loadTeam() {
    try {
        const response = await fetch('/api/team');
        const data = await response.json();
        console.log('Loaded team data:', data);
        console.log('Team count:', data.length);
        
        if (data.error) {
            console.error('API Error:', data.error);
            return;
        }
        
        currentTeam = data;
        filteredTeam = data;
        console.log('currentTeam:', currentTeam);
        console.log('filteredTeam:', filteredTeam);
        displayTeam();
        updateTeamStats();
    } catch (error) {
        console.error('Ошибка загрузки бригады:', error);
    }
}

function filterEvents() {
    const statusFilter = document.getElementById('statusFilter').value;
    const searchText = document.getElementById('searchInput').value.toLowerCase();
    
    filteredEvents = currentEvents.filter(event => {
        const matchStatus = statusFilter === 'all' || event.status === statusFilter;
        const matchSearch = event.client_name.toLowerCase().includes(searchText) ||
                           event.client_email.toLowerCase().includes(searchText) ||
                           event.client_phone.includes(searchText);
        return matchStatus && matchSearch;
    });
    
    displayEvents();
}

function filterTeam() {
    const roleFilter = document.getElementById('roleFilter').value;
    console.log('Filtering team by role:', roleFilter);
    
    filteredTeam = roleFilter === 'all' 
        ? currentTeam 
        : currentTeam.filter(member => member.role === roleFilter);
    
    console.log('Filtered team count:', filteredTeam.length);
    displayTeam();
}

function displayEvents() {
    const container = document.getElementById('eventsList');
    container.innerHTML = '';
    
    if (filteredEvents.length === 0) {
        container.innerHTML = '<div style="text-align: center; padding: 40px; color: #999;">Заказы не найдены</div>';
        return;
    }
    
    filteredEvents.forEach(event => {
        const card = document.createElement('div');
        card.className = 'event-card';
        card.onclick = () => showEventDetails(event);
        
        const statusMap = {
            'pending': 'Ожидает',
            'confirmed': 'Подтвержден',
            'completed': 'Завершен',
            'cancelled': 'Отменен'
        };
        
        const typeMap = {
            'wedding': 'Свадьба',
            'birthday': 'День рождения',
            'corporate': 'Корпоратив',
            'conference': 'Конференция',
            'other': 'Другое'
        };
        
        card.innerHTML = `
            <div class="event-header">
                <div class="event-title">${event.client_name} - ${typeMap[event.event_type]}</div>
                <div class="status-badge status-${event.status}">${statusMap[event.status]}</div>
            </div>
            <div class="event-info">
                <div class="info-item">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
                        <line x1="16" y1="2" x2="16" y2="6"/>
                        <line x1="8" y1="2" x2="8" y2="6"/>
                        <line x1="3" y1="10" x2="21" y2="10"/>
                    </svg>
                    ${event.event_date}
                </div>
                <div class="info-item">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <circle cx="12" cy="12" r="10"/>
                        <polyline points="12 6 12 12 16 14"/>
                    </svg>
                    ${event.event_time}
                </div>
                <div class="info-item">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                        <circle cx="9" cy="7" r="4"/>
                        <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
                        <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
                    </svg>
                    ${event.guests_count} гостей
                </div>
                <div class="info-item">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <line x1="12" y1="1" x2="12" y2="23"/>
                        <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
                    </svg>
                    ${event.budget} руб.
                </div>
                <div class="info-item">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                        <circle cx="12" cy="10" r="3"/>
                    </svg>
                    ${event.location}
                </div>
            </div>
        `;
        
        container.appendChild(card);
    });
}

function updateStats() {
    document.getElementById('totalEvents').textContent = currentEvents.length;
    document.getElementById('pendingEvents').textContent = 
        currentEvents.filter(e => e.status === 'pending').length;
    document.getElementById('confirmedEvents').textContent = 
        currentEvents.filter(e => e.status === 'confirmed').length;
    document.getElementById('completedEvents').textContent = 
        currentEvents.filter(e => e.status === 'completed').length;
}

function updateTeamStats() {
    const totalTeam = currentTeam.length;
    const availableTeam = currentTeam.filter(m => m.available === 1 || m.available === true).length;
    const busyTeam = totalTeam - availableTeam;
    
    document.getElementById('totalTeam').textContent = totalTeam;
    
    const availableElement = document.getElementById('availableTeam');
    const busyElement = document.getElementById('busyTeam');
    
    if (availableElement) {
        availableElement.textContent = availableTeam;
    }
    
    if (busyElement) {
        busyElement.textContent = busyTeam;
    }
}

function displayTeam() {
    const container = document.getElementById('teamList');
    console.log('displayTeam called, filteredTeam:', filteredTeam);
    
    if (!container) {
        console.error('teamList container not found!');
        return;
    }
    
    container.innerHTML = '';
    
    if (!filteredTeam || filteredTeam.length === 0) {
        container.innerHTML = '<div style="text-align: center; padding: 40px; color: #999; grid-column: 1/-1;">Сотрудники не найдены</div>';
        console.log('No team members to display');
        return;
    }
    
    console.log('Displaying', filteredTeam.length, 'team members');
    
    const avatarColors = ['#667eea', '#764ba2', '#f093fb', '#4facfe', '#43e97b', '#fa709a', '#fee140', '#30cfd0'];
    
    filteredTeam.forEach((member, index) => {
        const card = document.createElement('div');
        card.className = 'team-card';
        
        const initials = member.name.split(' ').map(n => n[0]).join('');
        const color = avatarColors[index % avatarColors.length];
        
        card.innerHTML = `
            <div class="team-avatar" style="background: ${color}">
                <svg viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                    <circle cx="12" cy="7" r="4"/>
                </svg>
            </div>
            <div class="team-name">${member.name}</div>
            <div class="team-role">${member.role}</div>
            <div class="team-phone">${member.phone}</div>
            <div class="availability-badge ${member.available ? 'available' : 'busy'}">
                ${member.available ? 'Доступен' : 'Занят'}
            </div>
        `;
        
        container.appendChild(card);
    });
}

async function showEventDetails(event) {
    selectedEvent = event;
    const modal = document.getElementById('eventModal');
    const details = document.getElementById('eventDetails');
    
    const typeMap = {
        'wedding': 'Свадьба',
        'birthday': 'День рождения',
        'corporate': 'Корпоратив',
        'conference': 'Конференция',
        'other': 'Другое'
    };
    
    let servicesHtml = 'Не выбраны';
    if (event.services && event.services.trim()) {
        const servicesList = event.services.split(',').map(s => s.trim()).filter(s => s);
        if (servicesList.length > 0) {
            servicesHtml = '<ul class="services-list">';
            servicesList.forEach(service => {
                servicesHtml += `<li>${service}</li>`;
            });
            servicesHtml += '</ul>';
        }
    }
    
    details.innerHTML = `
        <div class="detail-row">
            <div class="detail-label">Клиент</div>
            <div class="detail-value">${event.client_name}</div>
        </div>
        <div class="detail-row">
            <div class="detail-label">Email</div>
            <div class="detail-value">${event.client_email}</div>
        </div>
        <div class="detail-row">
            <div class="detail-label">Телефон</div>
            <div class="detail-value">${event.client_phone}</div>
        </div>
        <div class="detail-row">
            <div class="detail-label">Тип мероприятия</div>
            <div class="detail-value">${typeMap[event.event_type]}</div>
        </div>
        <div class="detail-row">
            <div class="detail-label">Дата и время</div>
            <div class="detail-value">${event.event_date} в ${event.event_time}</div>
        </div>
        <div class="detail-row">
            <div class="detail-label">Количество гостей</div>
            <div class="detail-value">${event.guests_count}</div>
        </div>
        <div class="detail-row">
            <div class="detail-label">Место проведения</div>
            <div class="detail-value">${event.location}</div>
        </div>
        <div class="detail-row">
            <div class="detail-label">Бюджет</div>
            <div class="detail-value">${event.budget} руб.</div>
        </div>
        <div class="detail-row">
            <div class="detail-label">Дополнительные услуги</div>
            <div class="detail-value">${servicesHtml}</div>
        </div>
        <div class="detail-row">
            <div class="detail-label">Особые пожелания</div>
            <div class="detail-value">${event.special_requests || 'Нет'}</div>
        </div>
        <div class="status-buttons">
            <button class="btn btn-confirm" onclick="updateStatus('confirmed')">Подтвердить</button>
            <button class="btn btn-complete" onclick="updateStatus('completed')">Завершить</button>
            <button class="btn btn-cancel" onclick="updateStatus('cancelled')">Отменить</button>
        </div>
    `;
    
    await loadAssignments(event.id);
    modal.classList.add('active');
}

async function loadAssignments(eventId) {
    try {
        const response = await fetch(`/api/assignments/${eventId}`);
        const assignments = await response.json();
        
        const teamSelect = document.getElementById('teamSelect');
        teamSelect.innerHTML = '';
        
        if (assignments.length > 0) {
            const assignedDiv = document.createElement('div');
            assignedDiv.className = 'assigned-list';
            assignedDiv.innerHTML = '<h4>Назначенные сотрудники:</h4>';
            assignments.forEach(a => {
                assignedDiv.innerHTML += `<div class="assigned-member">${a.name} - ${a.role}</div>`;
            });
            teamSelect.appendChild(assignedDiv);
        }
        
        currentTeam.forEach(member => {
            const isAssigned = assignments.some(a => a.id === member.id);
            const isAvailable = member.available === 1 || member.available === true;
            const isBusy = !isAvailable && !isAssigned;
            
            const item = document.createElement('div');
            item.className = 'team-select-item';
            
            let buttonText = 'Назначить';
            let buttonClass = '';
            let isDisabled = false;
            
            if (isAssigned) {
                buttonText = '✓ Назначен';
                buttonClass = 'assigned';
                isDisabled = true;
            } else if (isBusy) {
                buttonText = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="vertical-align: middle; margin-right: 4px;"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>Занят';
                buttonClass = 'busy';
                isDisabled = true;
            }
            
            item.innerHTML = `
                <div class="team-info">
                    <strong>${member.name}</strong>
                    <span>${member.role}${isBusy ? ' • Занят другим заказом' : ''}</span>
                </div>
                <button class="btn-assign ${buttonClass}" 
                        onclick="assignTeam(${member.id})"
                        ${isDisabled ? 'disabled' : ''}>
                    ${buttonText}
                </button>
            `;
            
            teamSelect.appendChild(item);
        });
    } catch (error) {
        console.error('Ошибка загрузки назначений:', error);
    }
}

async function updateStatus(status) {
    try {
        await fetch(`/api/events/${selectedEvent.id}/status`, {
            method: 'PUT',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({status})
        });
        
        closeModal();
        await loadEvents();
        filterEvents();
    } catch (error) {
        console.error('Ошибка обновления статуса:', error);
    }
}

async function assignTeam(teamId) {
    try {
        await fetch('/api/assign', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({
                event_id: selectedEvent.id,
                team_id: teamId
            })
        });
        
        await loadAssignments(selectedEvent.id);
    } catch (error) {
        console.error('Ошибка назначения:', error);
    }
}

function closeModal() {
    document.getElementById('eventModal').classList.remove('active');
    selectedEvent = null;
}

function updateAnalytics() {
    const typeCount = {};
    const locationCount = {};
    let totalRevenue = 0;
    let completedCount = 0;
    
    currentEvents.forEach(event => {
        typeCount[event.event_type] = (typeCount[event.event_type] || 0) + 1;
        locationCount[event.location] = (locationCount[event.location] || 0) + 1;
        
        if (event.status === 'completed') {
            totalRevenue += parseFloat(event.budget);
            completedCount++;
        }
    });
    
    document.getElementById('totalRevenue').textContent = totalRevenue.toLocaleString('ru-RU') + ' ₽';
    document.getElementById('avgBudget').textContent = 
        currentEvents.length > 0 
            ? Math.round(totalRevenue / completedCount || 0).toLocaleString('ru-RU') + ' ₽'
            : '0 ₽';
    document.getElementById('completedCount').textContent = completedCount;
    
    createEventTypeChart(typeCount);
    
    const locationsList = document.getElementById('locationsList');
    locationsList.innerHTML = '';
    Object.entries(locationCount)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .forEach(([location, count]) => {
            const item = document.createElement('div');
            item.className = 'location-item';
            item.innerHTML = `
                <span class="location-name">${location}</span>
                <span class="location-count">${count} заказ(ов)</span>
            `;
            locationsList.appendChild(item);
        });
    
    updateTeamWorkload();
}

function createEventTypeChart(typeCount) {
    const typeMap = {
        'wedding': 'Свадьба',
        'birthday': 'День рождения',
        'corporate': 'Корпоратив',
        'conference': 'Конференция',
        'exhibition': 'Выставка',
        'party': 'Вечеринка',
        'other': 'Другое'
    };
    
    const chartContainer = document.getElementById('eventTypeChart');
    chartContainer.innerHTML = '';
    
    if (Object.keys(typeCount).length === 0) {
        chartContainer.innerHTML = '<div style="text-align: center; padding: 40px; color: #999;">Нет данных для отображения</div>';
        return;
    }
    
    const colors = ['#667eea', '#764ba2', '#f093fb', '#4facfe', '#43e97b', '#fa709a', '#fee140'];
    const total = Object.values(typeCount).reduce((sum, count) => sum + count, 0);
    
    Object.entries(typeCount).forEach(([type, count], index) => {
        const percentage = (count / total * 100).toFixed(1);
        const item = document.createElement('div');
        item.className = 'chart-item';
        item.style.marginBottom = '15px';
        
        item.innerHTML = `
            <div style="display: flex; justify-content: space-between; margin-bottom: 5px;">
                <span style="font-weight: 600;">${typeMap[type] || type}</span>
                <span style="color: #666;">${count} (${percentage}%)</span>
            </div>
            <div style="background: #e9ecef; border-radius: 10px; height: 20px; overflow: hidden;">
                <div style="background: ${colors[index % colors.length]}; height: 100%; width: ${percentage}%; transition: width 0.3s;"></div>
            </div>
        `;
        
        chartContainer.appendChild(item);
    });
}

async function updateTeamWorkload() {
    const workloadMap = {};
    
    for (const member of currentTeam) {
        try {
            const response = await fetch(`/api/team-workload/${member.id}`);
            const data = await response.json();
            workloadMap[member.name] = data.count || 0;
        } catch (error) {
            workloadMap[member.name] = 0;
        }
    }
    
    const maxWorkload = Math.max(...Object.values(workloadMap), 1);
    const workloadDiv = document.getElementById('teamWorkload');
    workloadDiv.innerHTML = '';
    
    Object.entries(workloadMap)
        .sort((a, b) => b[1] - a[1])
        .forEach(([name, count]) => {
            const item = document.createElement('div');
            item.className = 'workload-item';
            const percentage = (count / maxWorkload) * 100;
            
            item.innerHTML = `
                <span class="workload-name">${name}</span>
                <div class="workload-bar">
                    <div class="workload-fill" style="width: ${percentage}%"></div>
                </div>
                <span class="workload-count">${count} заказ(ов)</span>
            `;
            workloadDiv.appendChild(item);
        });
}

function renderCalendar() {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    
    const monthNames = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
                       'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
    
    document.getElementById('currentMonth').textContent = `${monthNames[month]} ${year}`;
    
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const daysInPrevMonth = new Date(year, month, 0).getDate();
    
    const calendarGrid = document.getElementById('calendarGrid');
    calendarGrid.innerHTML = `
        <div class="calendar-header">
            <div class="calendar-day-header">Пн</div>
            <div class="calendar-day-header">Вт</div>
            <div class="calendar-day-header">Ср</div>
            <div class="calendar-day-header">Чт</div>
            <div class="calendar-day-header">Пт</div>
            <div class="calendar-day-header">Сб</div>
            <div class="calendar-day-header">Вс</div>
        </div>
        <div class="calendar-days" id="calendarDays"></div>
    `;
    
    const daysContainer = document.getElementById('calendarDays');
    const startDay = firstDay === 0 ? 6 : firstDay - 1;
    
    for (let i = startDay - 1; i >= 0; i--) {
        const day = daysInPrevMonth - i;
        const dayDiv = createCalendarDay(day, month - 1, year, true);
        daysContainer.appendChild(dayDiv);
    }
    
    for (let day = 1; day <= daysInMonth; day++) {
        const dayDiv = createCalendarDay(day, month, year, false);
        daysContainer.appendChild(dayDiv);
    }
    
    const remainingDays = 42 - daysContainer.children.length;
    for (let day = 1; day <= remainingDays; day++) {
        const dayDiv = createCalendarDay(day, month + 1, year, true);
        daysContainer.appendChild(dayDiv);
    }
    
    document.getElementById('prevMonth').onclick = () => {
        currentDate.setMonth(currentDate.getMonth() - 1);
        renderCalendar();
    };
    
    document.getElementById('nextMonth').onclick = () => {
        currentDate.setMonth(currentDate.getMonth() + 1);
        renderCalendar();
    };
}

function createCalendarDay(day, month, year, isOtherMonth) {
    const dayDiv = document.createElement('div');
    dayDiv.className = 'calendar-day';
    
    if (isOtherMonth) {
        dayDiv.classList.add('other-month');
    }
    
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const today = new Date();
    const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    
    if (dateStr === todayStr) {
        dayDiv.classList.add('today');
    }
    
    const dayEvents = currentEvents.filter(e => e.event_date === dateStr);
    
    if (dayEvents.length > 0) {
        dayDiv.classList.add('has-events');
    }
    
    dayDiv.innerHTML = `
        <div class="calendar-day-number">${day}</div>
        <div class="calendar-day-dots">
            ${dayEvents.slice(0, 3).map(() => '<div class="event-dot"></div>').join('')}
        </div>
    `;
    
    dayDiv.onclick = () => {
        document.querySelectorAll('.calendar-day').forEach(d => d.classList.remove('selected'));
        dayDiv.classList.add('selected');
        selectedDate = dateStr;
        showDayEvents(dateStr, dayEvents);
        
        showDayEventsModal(dateStr, dayEvents);
    };
    
    return dayDiv;
}

function showDayEventsModal(dateStr, events) {
    const modal = document.getElementById('dayEventsModal');
    const dateTitle = document.getElementById('modalDayDate');
    const eventsList = document.getElementById('modalDayEventsList');
    
    const date = new Date(dateStr + 'T00:00:00');
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    const formattedDate = date.toLocaleDateString('ru-RU', options);
    
    dateTitle.textContent = `Мероприятия на ${formattedDate}`;
    
    if (events.length === 0) {
        eventsList.innerHTML = `
            <div style="text-align: center; padding: 60px 20px; color: #999;">
                <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" style="margin-bottom: 20px; opacity: 0.3;">
                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
                    <line x1="16" y1="2" x2="16" y2="6"/>
                    <line x1="8" y1="2" x2="8" y2="6"/>
                    <line x1="3" y1="10" x2="21" y2="10"/>
                </svg>
                <p style="font-size: 18px; font-weight: 500; color: #666; margin: 0;">На этот день мероприятий нет</p>
            </div>
        `;
        modal.classList.add('active');
        return;
    }
    
    const typeMap = {
        'wedding': 'Свадьба',
        'birthday': 'День рождения',
        'corporate': 'Корпоратив',
        'conference': 'Конференция',
        'exhibition': 'Выставка',
        'party': 'Вечеринка',
        'other': 'Другое'
    };
    
    const statusMap = {
        'pending': 'Ожидает',
        'confirmed': 'Подтвержден',
        'completed': 'Завершен',
        'cancelled': 'Отменен'
    };
    
    eventsList.innerHTML = '';
    
    events.forEach(event => {
        const eventCard = document.createElement('div');
        eventCard.className = 'modal-event-card';
        eventCard.onclick = () => {
            closeDayEventsModal();
            setTimeout(() => showEventDetails(event), 300);
        };
        
        eventCard.innerHTML = `
            <div class="modal-event-header">
                <div class="modal-event-time">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <circle cx="12" cy="12" r="10"/>
                        <polyline points="12 6 12 12 16 14"/>
                    </svg>
                    ${event.event_time}
                </div>
                <span class="status-badge status-${event.status}">${statusMap[event.status]}</span>
            </div>
            <div class="modal-event-title">${event.client_name}</div>
            <div class="modal-event-details">
                <div class="modal-event-info">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <circle cx="12" cy="12" r="10"/>
                        <line x1="12" y1="8" x2="12" y2="12"/>
                        <line x1="12" y1="16" x2="12.01" y2="16"/>
                    </svg>
                    ${typeMap[event.event_type] || event.event_type}
                </div>
                <div class="modal-event-info">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                        <circle cx="12" cy="10" r="3"/>
                    </svg>
                    ${event.location}
                </div>
                <div class="modal-event-info">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                        <circle cx="9" cy="7" r="4"/>
                        <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
                        <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
                    </svg>
                    ${event.guests_count} гостей
                </div>
                <div class="modal-event-info">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <line x1="12" y1="1" x2="12" y2="23"/>
                        <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
                    </svg>
                    ${parseFloat(event.budget).toLocaleString('ru-RU')} ₽
                </div>
            </div>
        `;
        
        eventsList.appendChild(eventCard);
    });
    
    modal.classList.add('active');
}

function closeDayEventsModal() {
    document.getElementById('dayEventsModal').classList.remove('active');
}

function showDayEvents(dateStr, events) {
    const container = document.getElementById('dayEventsList');
    
    if (events.length === 0) {
        container.innerHTML = '<p style="color: #999; text-align: center;">На этот день мероприятий нет</p>';
        return;
    }
    
    const typeMap = {
        'wedding': 'Свадьба',
        'birthday': 'День рождения',
        'corporate': 'Корпоратив',
        'conference': 'Конференция',
        'other': 'Другое'
    };
    
    container.innerHTML = '';
    events.forEach(event => {
        const item = document.createElement('div');
        item.className = 'day-event-item';
        item.onclick = () => showEventDetails(event);
        
        item.innerHTML = `
            <div class="day-event-time">${event.event_time}</div>
            <div class="day-event-title">${event.client_name}</div>
            <div class="day-event-type">${typeMap[event.event_type]} • ${event.location}</div>
        `;
        
        container.appendChild(item);
    });
}

function exportReport() {
    const reportType = document.getElementById('reportType')?.value || 'html';
    
    if (reportType === 'html') {
        exportToHTML();
    } else if (reportType === 'csv') {
        exportToCSV();
    }
}

function exportToHTML() {
    const typeMap = {
        'wedding': 'Свадьба',
        'birthday': 'День рождения',
        'corporate': 'Корпоратив',
        'conference': 'Конференция',
        'exhibition': 'Выставка',
        'party': 'Вечеринка',
        'other': 'Другое'
    };
    
    const statusMap = {
        'pending': 'Ожидает',
        'confirmed': 'Подтвержден',
        'completed': 'Завершен',
        'cancelled': 'Отменен'
    };
    
    const totalEvents = currentEvents.length;
    const completedEvents = currentEvents.filter(e => e.status === 'completed').length;
    const totalRevenue = currentEvents
        .filter(e => e.status === 'completed')
        .reduce((sum, e) => sum + parseFloat(e.budget), 0);
    
    const html = `
<!DOCTYPE html>
<html lang="ru">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Отчет о мероприятиях - ${new Date().toLocaleDateString('ru-RU')}</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            padding: 40px;
            background: #f5f7fa;
        }
        .container {
            max-width: 1200px;
            margin: 0 auto;
            background: white;
            padding: 40px;
            border-radius: 12px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.1);
        }
        .header {
            text-align: center;
            margin-bottom: 40px;
            padding-bottom: 20px;
            border-bottom: 3px solid #667eea;
        }
        h1 {
            color: #1e3c72;
            font-size: 32px;
            margin-bottom: 10px;
        }
        .date {
            color: #7f8c8d;
            font-size: 16px;
        }
        .stats-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
            gap: 20px;
            margin-bottom: 40px;
        }
        .stat-card {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 25px;
            border-radius: 10px;
            text-align: center;
        }
        .stat-value {
            font-size: 36px;
            font-weight: bold;
            margin-bottom: 5px;
        }
        .stat-label {
            font-size: 14px;
            opacity: 0.9;
        }
        table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 20px;
        }
        th {
            background: #1e3c72;
            color: white;
            padding: 15px;
            text-align: left;
            font-weight: 600;
        }
        td {
            padding: 12px 15px;
            border-bottom: 1px solid #e9ecef;
        }
        tr:hover {
            background: #f8f9fa;
        }
        .status {
            padding: 5px 12px;
            border-radius: 20px;
            font-size: 12px;
            font-weight: 600;
            display: inline-block;
        }
        .status-pending { background: #fff3cd; color: #856404; }
        .status-confirmed { background: #d1ecf1; color: #0c5460; }
        .status-completed { background: #d4edda; color: #155724; }
        .status-cancelled { background: #f8d7da; color: #721c24; }
        .footer {
            margin-top: 40px;
            padding-top: 20px;
            border-top: 2px solid #e9ecef;
            text-align: center;
            color: #7f8c8d;
        }
        @media print {
            body { padding: 0; background: white; }
            .container { box-shadow: none; }
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="vertical-align: middle; margin-right: 10px;">
                    <line x1="12" y1="20" x2="12" y2="10"/>
                    <line x1="18" y1="20" x2="18" y2="4"/>
                    <line x1="6" y1="20" x2="6" y2="16"/>
                </svg>
                Отчет о мероприятиях
            </h1>
            <p class="date">Сформирован: ${new Date().toLocaleString('ru-RU')}</p>
        </div>
        
        <div class="stats-grid">
            <div class="stat-card">
                <div class="stat-value">${totalEvents}</div>
                <div class="stat-label">Всего заказов</div>
            </div>
            <div class="stat-card">
                <div class="stat-value">${completedEvents}</div>
                <div class="stat-label">Завершено</div>
            </div>
            <div class="stat-card">
                <div class="stat-value">${totalRevenue.toLocaleString('ru-RU')} ₽</div>
                <div class="stat-label">Общая выручка</div>
            </div>
        </div>
        
        <h2 style="color: #1e3c72; margin-bottom: 15px;">Список заказов</h2>
        <table>
            <thead>
                <tr>
                    <th>№</th>
                    <th>Дата</th>
                    <th>Клиент</th>
                    <th>Тип</th>
                    <th>Гостей</th>
                    <th>Бюджет</th>
                    <th>Статус</th>
                </tr>
            </thead>
            <tbody>
                ${currentEvents.map((event, index) => `
                    <tr>
                        <td>${index + 1}</td>
                        <td>${event.event_date}</td>
                        <td>${event.client_name}</td>
                        <td>${typeMap[event.event_type] || event.event_type}</td>
                        <td>${event.guests_count}</td>
                        <td>${parseFloat(event.budget).toLocaleString('ru-RU')} ₽</td>
                        <td><span class="status status-${event.status}">${statusMap[event.status]}</span></td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
        
        <div class="footer">
            <p>Система управления мероприятиями © 2025</p>
        </div>
    </div>
</body>
</html>
    `;
    
    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Отчет_${new Date().toISOString().split('T')[0]}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

function exportToCSV() {
    const typeMap = {
        'wedding': 'Свадьба',
        'birthday': 'День рождения',
        'corporate': 'Корпоратив',
        'conference': 'Конференция',
        'exhibition': 'Выставка',
        'party': 'Вечеринка',
        'other': 'Другое'
    };
    
    const statusMap = {
        'pending': 'Ожидает',
        'confirmed': 'Подтвержден',
        'completed': 'Завершен',
        'cancelled': 'Отменен'
    };
    
    let csv = 'Дата,Время,Клиент,Email,Телефон,Тип мероприятия,Гостей,Место,Бюджет,Услуги,Статус\n';
    
    currentEvents.forEach(event => {
        const row = [
            event.event_date,
            event.event_time,
            event.client_name,
            event.client_email,
            event.client_phone,
            typeMap[event.event_type] || event.event_type,
            event.guests_count,
            `"${event.location}"`,
            event.budget,
            `"${event.services || ''}"`,
            statusMap[event.status]
        ];
        csv += row.join(',') + '\n';
    });
    
    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Отчет_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}
