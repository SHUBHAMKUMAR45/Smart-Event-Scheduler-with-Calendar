// Application State
const AppState = {
    currentDate: new Date(2025, 7, 21), // August 21, 2025
    currentView: 'month',
    selectedEvent: null,
    isCreatingEvent: false,
    draggedEvent: null,
    theme: 'dark',
    sidebarOpen: false,
    aiAssistantOpen: false,
    
    // Data from JSON
    users: [
        {
            id: "1", name: "John Smith", email: "john@company.com", avatar: "👨‍💼",
            role: "admin", department: "Engineering", timezone: "UTC-8", status: "online"
        },
        {
            id: "2", name: "Sarah Johnson", email: "sarah@company.com", avatar: "👩‍💻",
            role: "editor", department: "Design", timezone: "UTC-5", status: "busy"
        },
        {
            id: "3", name: "Mike Chen", email: "mike@company.com", avatar: "👨‍🔬",
            role: "viewer", department: "Research", timezone: "UTC+8", status: "away"
        }
    ],
    
    events: [
        {
            id: "1", title: "Team Standup", description: "Daily sync with the development team",
            start: "2025-08-22T09:00:00", end: "2025-08-22T09:30:00", category: "meeting",
            color: "#3B82F6", attendees: ["1", "2"], location: "Conference Room A",
            recurring: "daily", createdBy: "1"
        },
        {
            id: "2", title: "Product Design Review", description: "Review new feature designs with stakeholders",
            start: "2025-08-22T14:00:00", end: "2025-08-22T15:30:00", category: "meeting",
            color: "#8B5CF6", attendees: ["1", "2", "3"], location: "Design Studio",
            recurring: null, createdBy: "2"
        },
        {
            id: "3", title: "Client Presentation", description: "Present Q4 roadmap to key clients",
            start: "2025-08-23T10:00:00", end: "2025-08-23T11:00:00", category: "presentation",
            color: "#EF4444", attendees: ["1"], location: "Boardroom",
            recurring: null, createdBy: "1"
        },
        {
            id: "4", title: "Code Review Session", description: "Review pull requests and discuss architecture",
            start: "2025-08-21T16:00:00", end: "2025-08-21T17:00:00", category: "work",
            color: "#10B981", attendees: ["1", "3"], location: "Virtual",
            recurring: "weekly", createdBy: "1"
        },
        {
            id: "5", title: "Lunch Break", description: "Personal time for lunch",
            start: "2025-08-22T12:00:00", end: "2025-08-22T13:00:00", category: "personal",
            color: "#F59E0B", attendees: [], location: "Cafeteria",
            recurring: "daily", createdBy: "1"
        }
    ],
    
    categories: [
        {id: "meeting", name: "Meeting", color: "#3B82F6", icon: "👥"},
        {id: "work", name: "Work", color: "#10B981", icon: "💼"},
        {id: "personal", name: "Personal", color: "#F59E0B", icon: "🏠"},
        {id: "presentation", name: "Presentation", color: "#EF4444", icon: "📊"},
        {id: "travel", name: "Travel", color: "#8B5CF6", icon: "✈️"}
    ]
};

// Utility Functions
const Utils = {
    formatDate: (date, format = 'full') => {
        const options = {
            full: { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' },
            short: { month: 'short', day: 'numeric' },
            time: { hour: '2-digit', minute: '2-digit' },
            monthYear: { year: 'numeric', month: 'long' }
        };
        return new Intl.DateTimeFormat('en-US', options[format]).format(date);
    },
    
    isSameDay: (date1, date2) => {
        return date1.getDate() === date2.getDate() &&
               date1.getMonth() === date2.getMonth() &&
               date1.getFullYear() === date2.getFullYear();
    },
    
    isToday: (date) => {
        const today = new Date(2025, 7, 21); // Set current date for demo
        return Utils.isSameDay(date, today);
    },
    
    getWeekStart: (date) => {
        const d = new Date(date);
        const day = d.getDay();
        const diff = d.getDate() - day;
        return new Date(d.setDate(diff));
    },
    
    addDays: (date, days) => {
        const result = new Date(date);
        result.setDate(result.getDate() + days);
        return result;
    },
    
    generateId: () => {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    },
    
    showToast: (message, type = 'success') => {
        const container = document.querySelector('.toast-container');
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.innerHTML = `
            <div style="display: flex; align-items: center; gap: 8px;">
                <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
                <span>${message}</span>
            </div>
        `;
        
        container.appendChild(toast);
        setTimeout(() => toast.classList.add('show'), 100);
        
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => {
                if (container.contains(toast)) {
                    container.removeChild(toast);
                }
            }, 300);
        }, 3000);
    }
};

// Calendar Renderer
const CalendarRenderer = {
    renderMonthView: () => {
        const monthBody = document.querySelector('.month-body');
        if (!monthBody) return;
        
        monthBody.innerHTML = '';
        
        const firstDay = new Date(AppState.currentDate.getFullYear(), AppState.currentDate.getMonth(), 1);
        const lastDay = new Date(AppState.currentDate.getFullYear(), AppState.currentDate.getMonth() + 1, 0);
        const startDate = Utils.getWeekStart(firstDay);
        
        for (let i = 0; i < 42; i++) {
            const currentDate = Utils.addDays(startDate, i);
            const dayElement = document.createElement('div');
            dayElement.className = 'month-day';
            
            if (currentDate.getMonth() !== AppState.currentDate.getMonth()) {
                dayElement.classList.add('other-month');
            }
            
            if (Utils.isToday(currentDate)) {
                dayElement.classList.add('today');
            }
            
            const dayEvents = AppState.events.filter(event => {
                const eventDate = new Date(event.start);
                return Utils.isSameDay(eventDate, currentDate);
            });
            
            dayElement.innerHTML = `
                <div class="day-number">${currentDate.getDate()}</div>
                <div class="day-events">
                    ${dayEvents.map(event => `
                        <div class="month-event" style="background: ${event.color}" data-event-id="${event.id}">
                            ${event.title}
                        </div>
                    `).join('')}
                </div>
            `;
            
            dayElement.addEventListener('click', (e) => {
                e.preventDefault();
                if (e.target.classList.contains('month-event')) {
                    const eventId = e.target.dataset.eventId;
                    EventManager.openEventModal(eventId);
                } else {
                    EventManager.createEventAt(currentDate);
                }
            });
            
            monthBody.appendChild(dayElement);
        }
    },
    
    renderWeekView: () => {
        const weekHeader = document.querySelector('.week-header');
        const weekBody = document.querySelector('.week-body');
        const timeGutter = document.querySelector('.week-view .time-gutter');
        
        if (!weekHeader || !weekBody || !timeGutter) return;
        
        // Clear existing content
        weekHeader.innerHTML = '';
        weekBody.innerHTML = '';
        timeGutter.innerHTML = '<div class="time-slot"></div>';
        
        // Generate time labels
        for (let hour = 0; hour < 24; hour++) {
            const timeSlot = document.createElement('div');
            timeSlot.className = 'time-slot';
            timeSlot.innerHTML = `<div class="time-label">${hour === 0 ? '12 AM' : hour <= 12 ? `${hour} AM` : `${hour - 12} PM`}</div>`;
            timeGutter.appendChild(timeSlot);
        }
        
        // Generate week days
        const weekStart = Utils.getWeekStart(AppState.currentDate);
        const weekDays = document.createElement('div');
        weekDays.className = 'week-days';
        
        for (let i = 0; i < 7; i++) {
            const currentDate = Utils.addDays(weekStart, i);
            const dayHeader = document.createElement('div');
            dayHeader.className = 'week-day-header';
            
            if (Utils.isToday(currentDate)) {
                dayHeader.classList.add('today');
            }
            
            dayHeader.innerHTML = `
                <div>${Utils.formatDate(currentDate, 'short')}</div>
                <div style="font-size: 12px; opacity: 0.7;">${currentDate.getDate()}</div>
            `;
            weekHeader.appendChild(dayHeader);
            
            const dayColumn = document.createElement('div');
            dayColumn.className = 'week-day-column';
            
            // Add time slots
            for (let hour = 0; hour < 24; hour++) {
                const timeSlot = document.createElement('div');
                timeSlot.className = 'time-slot';
                timeSlot.addEventListener('click', () => {
                    const eventTime = new Date(currentDate);
                    eventTime.setHours(hour, 0, 0, 0);
                    EventManager.createEventAt(eventTime);
                });
                dayColumn.appendChild(timeSlot);
            }
            
            weekDays.appendChild(dayColumn);
        }
        
        weekBody.appendChild(weekDays);
        
        // Add events for this week
        const weekEvents = AppState.events.filter(event => {
            const eventDate = new Date(event.start);
            const eventWeekStart = Utils.getWeekStart(eventDate);
            return Utils.isSameDay(eventWeekStart, weekStart);
        });
        
        weekEvents.forEach(event => {
            const eventDate = new Date(event.start);
            const dayIndex = eventDate.getDay();
            const dayColumn = weekDays.children[dayIndex];
            
            if (dayColumn) {
                const eventElement = document.createElement('div');
                eventElement.className = 'event';
                eventElement.style.background = event.color;
                eventElement.dataset.eventId = event.id;
                
                const startTime = new Date(event.start);
                const endTime = new Date(event.end);
                const top = (startTime.getHours() * 60 + startTime.getMinutes());
                const height = (endTime.getTime() - startTime.getTime()) / (1000 * 60);
                
                eventElement.style.position = 'absolute';
                eventElement.style.top = `${top}px`;
                eventElement.style.height = `${height}px`;
                eventElement.style.left = '4px';
                eventElement.style.right = '4px';
                eventElement.style.zIndex = '10';
                
                eventElement.innerHTML = `
                    <div class="event-title">${event.title}</div>
                    <div class="event-time">${Utils.formatDate(startTime, 'time')} - ${Utils.formatDate(endTime, 'time')}</div>
                `;
                
                eventElement.addEventListener('click', (e) => {
                    e.stopPropagation();
                    EventManager.openEventModal(event.id);
                });
                
                dayColumn.appendChild(eventElement);
            }
        });
    },
    
    renderDayView: () => {
        const dayBody = document.querySelector('.day-body');
        const timeGutter = document.querySelector('.day-view .time-gutter');
        
        if (!dayBody || !timeGutter) return;
        
        // Clear existing content
        dayBody.innerHTML = '';
        timeGutter.innerHTML = '';
        
        // Generate time labels and slots
        for (let hour = 0; hour < 24; hour++) {
            const timeSlot = document.createElement('div');
            timeSlot.className = 'time-slot';
            timeSlot.innerHTML = `<div class="time-label">${hour === 0 ? '12 AM' : hour <= 12 ? `${hour} AM` : `${hour - 12} PM`}</div>`;
            timeGutter.appendChild(timeSlot);
            
            const dayTimeSlot = document.createElement('div');
            dayTimeSlot.className = 'time-slot';
            dayTimeSlot.addEventListener('click', () => {
                const eventTime = new Date(AppState.currentDate);
                eventTime.setHours(hour, 0, 0, 0);
                EventManager.createEventAt(eventTime);
            });
            dayBody.appendChild(dayTimeSlot);
        }
        
        // Add events for current day
        const dayEvents = AppState.events.filter(event => {
            const eventDate = new Date(event.start);
            return Utils.isSameDay(eventDate, AppState.currentDate);
        });
        
        dayEvents.forEach(event => {
            const eventElement = document.createElement('div');
            eventElement.className = 'event';
            eventElement.style.background = event.color;
            eventElement.dataset.eventId = event.id;
            
            const startTime = new Date(event.start);
            const endTime = new Date(event.end);
            const top = (startTime.getHours() * 60 + startTime.getMinutes());
            const height = (endTime.getTime() - startTime.getTime()) / (1000 * 60);
            
            eventElement.style.position = 'absolute';
            eventElement.style.top = `${top}px`;
            eventElement.style.height = `${height}px`;
            eventElement.style.left = '8px';
            eventElement.style.right = '8px';
            eventElement.style.zIndex = '10';
            
            eventElement.innerHTML = `
                <div class="event-title">${event.title}</div>
                <div class="event-time">${Utils.formatDate(startTime, 'time')} - ${Utils.formatDate(endTime, 'time')}</div>
            `;
            
            eventElement.addEventListener('click', () => EventManager.openEventModal(event.id));
            dayBody.appendChild(eventElement);
        });
    },
    
    renderAgendaView: () => {
        const agendaContainer = document.querySelector('.agenda-container');
        if (!agendaContainer) return;
        
        agendaContainer.innerHTML = '';
        
        // Group events by date for next 14 days
        const eventsByDate = {};
        const currentWeek = Utils.getWeekStart(AppState.currentDate);
        
        for (let i = 0; i < 14; i++) {
            const date = Utils.addDays(currentWeek, i);
            const dateKey = date.toDateString();
            eventsByDate[dateKey] = {
                date: date,
                events: AppState.events.filter(event => {
                    const eventDate = new Date(event.start);
                    return Utils.isSameDay(eventDate, date);
                })
            };
        }
        
        Object.values(eventsByDate).forEach(({ date, events }) => {
            if (events.length === 0) return;
            
            const section = document.createElement('div');
            section.className = 'agenda-section';
            
            section.innerHTML = `
                <div class="agenda-date">${Utils.formatDate(date)}</div>
                <div class="agenda-events">
                    ${events.map(event => {
                        const startTime = new Date(event.start);
                        const endTime = new Date(event.end);
                        const category = AppState.categories.find(cat => cat.id === event.category);
                        
                        return `
                            <div class="agenda-event" data-event-id="${event.id}">
                                <div class="agenda-event-header">
                                    <div class="agenda-event-time">
                                        ${Utils.formatDate(startTime, 'time')} - ${Utils.formatDate(endTime, 'time')}
                                    </div>
                                    <div class="agenda-event-title">${event.title}</div>
                                    <div class="agenda-event-category" style="background: ${category?.color}20; color: ${category?.color};">
                                        ${category?.icon} ${category?.name}
                                    </div>
                                </div>
                                <div class="agenda-event-description">${event.description}</div>
                                <div class="agenda-event-meta">
                                    <span><i class="fas fa-map-marker-alt"></i> ${event.location}</span>
                                    <span><i class="fas fa-users"></i> ${event.attendees.length} attendees</span>
                                </div>
                            </div>
                        `;
                    }).join('')}
                </div>
            `;
            
            agendaContainer.appendChild(section);
        });
        
        // Add click handlers
        agendaContainer.addEventListener('click', (e) => {
            const eventElement = e.target.closest('.agenda-event');
            if (eventElement) {
                const eventId = eventElement.dataset.eventId;
                EventManager.openEventModal(eventId);
            }
        });
    },
    
    renderMiniCalendar: () => {
        const miniGrid = document.querySelector('.mini-calendar__grid');
        const miniTitle = document.querySelector('.mini-calendar__title');
        
        if (!miniGrid || !miniTitle) return;
        
        miniTitle.textContent = Utils.formatDate(AppState.currentDate, 'monthYear');
        
        // Clear existing days
        const existingDays = miniGrid.querySelectorAll('.mini-day');
        existingDays.forEach(day => day.remove());
        
        const firstDay = new Date(AppState.currentDate.getFullYear(), AppState.currentDate.getMonth(), 1);
        const startDate = Utils.getWeekStart(firstDay);
        
        for (let i = 0; i < 42; i++) {
            const currentDate = Utils.addDays(startDate, i);
            const dayElement = document.createElement('div');
            dayElement.className = 'mini-day';
            dayElement.textContent = currentDate.getDate();
            
            if (Utils.isToday(currentDate)) {
                dayElement.classList.add('today');
            }
            
            const hasEvents = AppState.events.some(event => {
                const eventDate = new Date(event.start);
                return Utils.isSameDay(eventDate, currentDate);
            });
            
            if (hasEvents) {
                dayElement.classList.add('has-events');
            }
            
            dayElement.addEventListener('click', () => {
                AppState.currentDate = new Date(currentDate);
                CalendarRenderer.updateCurrentView();
                UIManager.updateDateDisplay();
            });
            
            miniGrid.appendChild(dayElement);
        }
    },
    
    updateCurrentView: () => {
        const views = document.querySelectorAll('.calendar-view');
        views.forEach(view => view.classList.remove('active'));
        
        const activeView = document.querySelector(`.${AppState.currentView}-view`);
        if (activeView) {
            activeView.classList.add('active');
        }
        
        switch (AppState.currentView) {
            case 'month':
                CalendarRenderer.renderMonthView();
                break;
            case 'week':
                CalendarRenderer.renderWeekView();
                break;
            case 'day':
                CalendarRenderer.renderDayView();
                break;
            case 'agenda':
                CalendarRenderer.renderAgendaView();
                break;
        }
        
        CalendarRenderer.renderMiniCalendar();
    }
};

// Event Management
const EventManager = {
    openEventModal: (eventId = null) => {
        const modal = document.querySelector('.event-modal');
        const form = document.querySelector('.event-form');
        const title = document.querySelector('.modal-title');
        
        if (!modal || !form || !title) {
            console.error('Modal elements not found');
            return;
        }
        
        if (eventId) {
            const event = AppState.events.find(e => e.id === eventId);
            if (event) {
                title.textContent = 'Edit Event';
                EventManager.populateForm(form, event);
                AppState.selectedEvent = event;
            }
        } else {
            title.textContent = 'Create Event';
            form.reset();
            AppState.selectedEvent = null;
        }
        
        modal.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
        Utils.showToast('Event modal opened', 'info');
    },
    
    closeEventModal: () => {
        const modal = document.querySelector('.event-modal');
        if (modal) {
            modal.classList.add('hidden');
            document.body.style.overflow = '';
            AppState.selectedEvent = null;
        }
    },
    
    createEventAt: (date) => {
        const form = document.querySelector('.event-form');
        if (!form) return;
        
        const startInput = form.querySelector('[name="start"]');
        const endInput = form.querySelector('[name="end"]');
        
        if (startInput && endInput) {
            // Set default times
            const startTime = new Date(date);
            const endTime = new Date(date);
            endTime.setHours(endTime.getHours() + 1);
            
            startInput.value = startTime.toISOString().slice(0, 16);
            endInput.value = endTime.toISOString().slice(0, 16);
        }
        
        EventManager.openEventModal();
    },
    
    populateForm: (form, event) => {
        if (!form || !event) return;
        
        const fields = {
            title: event.title,
            description: event.description,
            location: event.location,
            category: event.category,
            recurring: event.recurring || ''
        };
        
        Object.entries(fields).forEach(([name, value]) => {
            const field = form.querySelector(`[name="${name}"]`);
            if (field) field.value = value;
        });
        
        const startDate = new Date(event.start);
        const endDate = new Date(event.end);
        const startField = form.querySelector('[name="start"]');
        const endField = form.querySelector('[name="end"]');
        
        if (startField) startField.value = startDate.toISOString().slice(0, 16);
        if (endField) endField.value = endDate.toISOString().slice(0, 16);
        
        // Set attendees
        event.attendees.forEach(attendeeId => {
            const checkbox = form.querySelector(`#attendee-${attendeeId}`);
            if (checkbox) checkbox.checked = true;
        });
    },
    
    saveEvent: () => {
        const form = document.querySelector('.event-form');
        if (!form) return;
        
        const formData = new FormData(form);
        
        const eventData = {
            title: formData.get('title') || 'Untitled Event',
            description: formData.get('description') || '',
            start: formData.get('start'),
            end: formData.get('end'),
            category: formData.get('category') || 'meeting',
            location: formData.get('location') || '',
            recurring: formData.get('recurring') || null,
            attendees: Array.from(form.querySelectorAll('input[type="checkbox"]:checked'))
                           .map(cb => cb.value)
                           .filter(val => val && !['reminders', 'weather'].includes(val)),
            createdBy: "1"
        };
        
        if (AppState.selectedEvent) {
            // Update existing event
            Object.assign(AppState.selectedEvent, eventData);
            Utils.showToast('Event updated successfully');
        } else {
            // Create new event
            const category = AppState.categories.find(cat => cat.id === eventData.category);
            const newEvent = {
                id: Utils.generateId(),
                color: category?.color || '#3B82F6',
                ...eventData
            };
            AppState.events.push(newEvent);
            Utils.showToast('Event created successfully');
        }
        
        EventManager.closeEventModal();
        CalendarRenderer.updateCurrentView();
        AIAssistant.checkForConflicts();
    }
};

// AI Assistant
const AIAssistant = {
    togglePanel: () => {
        const panel = document.querySelector('.ai-assistant');
        if (!panel) return;
        
        AppState.aiAssistantOpen = !AppState.aiAssistantOpen;
        
        if (AppState.aiAssistantOpen) {
            panel.classList.remove('hidden');
            Utils.showToast('AI Assistant activated', 'info');
        } else {
            panel.classList.add('hidden');
        }
    },
    
    checkForConflicts: () => {
        const conflicts = [];
        
        AppState.events.forEach(event1 => {
            AppState.events.forEach(event2 => {
                if (event1.id !== event2.id) {
                    const start1 = new Date(event1.start);
                    const end1 = new Date(event1.end);
                    const start2 = new Date(event2.start);
                    const end2 = new Date(event2.end);
                    
                    if ((start1 < end2 && end1 > start2)) {
                        conflicts.push({event1, event2});
                    }
                }
            });
        });
        
        if (conflicts.length > 0) {
            Utils.showToast(`${conflicts.length} scheduling conflicts detected`, 'warning');
        }
    },
    
    sendMessage: (message) => {
        const messagesContainer = document.querySelector('.chat-messages');
        if (!messagesContainer) return;
        
        const userMessage = document.createElement('div');
        userMessage.className = 'chat-message user';
        userMessage.innerHTML = `
            <div class="message-avatar">👤</div>
            <div class="message-content">
                <div class="message-text">${message}</div>
            </div>
        `;
        messagesContainer.appendChild(userMessage);
        
        // Simulate AI response
        setTimeout(() => {
            const aiMessage = document.createElement('div');
            aiMessage.className = 'chat-message ai';
            aiMessage.innerHTML = `
                <div class="message-avatar">🤖</div>
                <div class="message-content">
                    <div class="message-text">${AIAssistant.generateResponse(message)}</div>
                </div>
            `;
            messagesContainer.appendChild(aiMessage);
            messagesContainer.scrollTop = messagesContainer.scrollHeight;
        }, 1000);
        
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    },
    
    generateResponse: (message) => {
        const responses = {
            'schedule': 'I can help you schedule meetings. Would you like me to find the best time for your team?',
            'conflict': 'I found a few scheduling conflicts. Let me suggest some alternatives.',
            'meeting': 'I can help you set up a meeting. What time works best for everyone?',
            'optimize': 'Based on your calendar patterns, I recommend scheduling important tasks in the morning.',
            'weather': 'I can check the weather for your outdoor events. Which event would you like me to check?'
        };
        
        const lowerMessage = message.toLowerCase();
        for (const [key, response] of Object.entries(responses)) {
            if (lowerMessage.includes(key)) {
                return response;
            }
        }
        
        return "I'm here to help with your scheduling needs. You can ask me about conflicts, optimal meeting times, or weather for outdoor events.";
    }
};

// UI Manager
const UIManager = {
    init: () => {
        UIManager.setupEventListeners();
        UIManager.updateDateDisplay();
        CalendarRenderer.updateCurrentView();
        UIManager.initializeTheme();
        console.log('UI Manager initialized');
    },
    
    setupEventListeners: () => {
        // Theme toggle
        const themeToggle = document.querySelector('.theme-toggle');
        if (themeToggle) {
            themeToggle.addEventListener('click', UIManager.toggleTheme);
        }
        
        // View switcher
        document.querySelectorAll('.view-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                document.querySelectorAll('.view-btn').forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                AppState.currentView = e.target.dataset.view;
                CalendarRenderer.updateCurrentView();
                UIManager.updateDateDisplay();
                Utils.showToast(`Switched to ${AppState.currentView} view`);
            });
        });
        
        // Navigation buttons
        document.querySelectorAll('.nav-btn[data-direction]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const direction = e.target.closest('[data-direction]').dataset.direction;
                UIManager.navigateDate(direction);
            });
        });
        
        const todayBtn = document.querySelector('.today-btn');
        if (todayBtn) {
            todayBtn.addEventListener('click', () => {
                AppState.currentDate = new Date(2025, 7, 21);
                CalendarRenderer.updateCurrentView();
                UIManager.updateDateDisplay();
                Utils.showToast('Navigated to today');
            });
        }
        
        // Mini calendar navigation
        document.querySelectorAll('.mini-nav-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const direction = e.target.closest('[data-direction]').dataset.direction;
                UIManager.navigateMiniCalendar(direction);
            });
        });
        
        // Sidebar toggle
        const sidebarToggle = document.querySelector('.sidebar-toggle');
        if (sidebarToggle) {
            sidebarToggle.addEventListener('click', UIManager.toggleSidebar);
        }
        
        // AI Assistant toggle
        const aiToggle = document.querySelector('.ai-assistant-toggle');
        if (aiToggle) {
            aiToggle.addEventListener('click', AIAssistant.togglePanel);
        }
        
        const aiClose = document.querySelector('.ai-close');
        if (aiClose) {
            aiClose.addEventListener('click', AIAssistant.togglePanel);
        }
        
        // Create event button
        const createEventBtn = document.querySelector('.create-event-btn');
        if (createEventBtn) {
            createEventBtn.addEventListener('click', () => {
                EventManager.openEventModal();
            });
        }
        
        // Modal handlers
        const modalClose = document.querySelector('.modal-close');
        const modalCancel = document.querySelector('.modal-cancel');
        const eventSave = document.querySelector('.event-save');
        const modalBackdrop = document.querySelector('.modal-backdrop');
        
        if (modalClose) modalClose.addEventListener('click', EventManager.closeEventModal);
        if (modalCancel) modalCancel.addEventListener('click', EventManager.closeEventModal);
        if (eventSave) eventSave.addEventListener('click', EventManager.saveEvent);
        if (modalBackdrop) modalBackdrop.addEventListener('click', EventManager.closeEventModal);
        
        // Advanced options toggle
        const advancedToggle = document.querySelector('.toggle-advanced');
        if (advancedToggle) {
            advancedToggle.addEventListener('click', (e) => {
                const content = document.querySelector('.advanced-content');
                const icon = e.target.querySelector('i');
                if (content && icon) {
                    content.classList.toggle('hidden');
                    icon.classList.toggle('fa-chevron-down');
                    icon.classList.toggle('fa-chevron-up');
                }
            });
        }
        
        // Meeting link generators
        document.querySelectorAll('[data-platform]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const platform = e.target.closest('[data-platform]').dataset.platform;
                const link = `https://${platform}.example.com/meeting/${Utils.generateId()}`;
                Utils.showToast(`${platform.charAt(0).toUpperCase() + platform.slice(1)} link generated`);
            });
        });
        
        // Chat functionality
        const chatInput = document.querySelector('.chat-input');
        const chatSend = document.querySelector('.chat-send');
        
        if (chatSend) {
            chatSend.addEventListener('click', () => {
                if (chatInput && chatInput.value.trim()) {
                    AIAssistant.sendMessage(chatInput.value);
                    chatInput.value = '';
                }
            });
        }
        
        if (chatInput) {
            chatInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter' && chatInput.value.trim()) {
                    AIAssistant.sendMessage(chatInput.value);
                    chatInput.value = '';
                }
            });
        }
        
        // User menu toggle
        const userAvatar = document.querySelector('.user-avatar');
        if (userAvatar) {
            userAvatar.addEventListener('click', (e) => {
                e.stopPropagation();
                const dropdown = document.querySelector('.user-dropdown');
                if (dropdown) {
                    dropdown.classList.toggle('hidden');
                }
            });
        }
        
        document.addEventListener('click', () => {
            const dropdown = document.querySelector('.user-dropdown');
            if (dropdown) {
                dropdown.classList.add('hidden');
            }
        });
        
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey || e.metaKey) {
                switch (e.key) {
                    case 'n':
                        e.preventDefault();
                        EventManager.openEventModal();
                        break;
                    case 't':
                        e.preventDefault();
                        AppState.currentDate = new Date(2025, 7, 21);
                        CalendarRenderer.updateCurrentView();
                        UIManager.updateDateDisplay();
                        break;
                }
            }
            
            if (e.key === 'Escape') {
                EventManager.closeEventModal();
                if (AppState.aiAssistantOpen) {
                    AIAssistant.togglePanel();
                }
            }
        });
        
        console.log('Event listeners set up');
    },
    
    navigateDate: (direction) => {
        const amount = direction === 'prev' ? -1 : 1;
        
        switch (AppState.currentView) {
            case 'month':
                AppState.currentDate.setMonth(AppState.currentDate.getMonth() + amount);
                break;
            case 'week':
                AppState.currentDate.setDate(AppState.currentDate.getDate() + (amount * 7));
                break;
            case 'day':
                AppState.currentDate.setDate(AppState.currentDate.getDate() + amount);
                break;
            case 'agenda':
                AppState.currentDate.setDate(AppState.currentDate.getDate() + (amount * 7));
                break;
        }
        
        CalendarRenderer.updateCurrentView();
        UIManager.updateDateDisplay();
    },
    
    navigateMiniCalendar: (direction) => {
        const amount = direction === 'prev' ? -1 : 1;
        AppState.currentDate.setMonth(AppState.currentDate.getMonth() + amount);
        CalendarRenderer.renderMiniCalendar();
        UIManager.updateDateDisplay();
    },
    
    updateDateDisplay: () => {
        const currentDateElement = document.querySelector('.current-date');
        if (!currentDateElement) return;
        
        switch (AppState.currentView) {
            case 'month':
                currentDateElement.textContent = Utils.formatDate(AppState.currentDate, 'monthYear');
                break;
            case 'week':
                const weekStart = Utils.getWeekStart(AppState.currentDate);
                const weekEnd = Utils.addDays(weekStart, 6);
                currentDateElement.textContent = `${Utils.formatDate(weekStart, 'short')} - ${Utils.formatDate(weekEnd, 'short')} ${weekStart.getFullYear()}`;
                break;
            case 'day':
                currentDateElement.textContent = Utils.formatDate(AppState.currentDate);
                break;
            case 'agenda':
                currentDateElement.textContent = `Agenda - ${Utils.formatDate(AppState.currentDate, 'monthYear')}`;
                break;
        }
    },
    
    toggleSidebar: () => {
        const sidebar = document.querySelector('.sidebar');
        if (sidebar) {
            AppState.sidebarOpen = !AppState.sidebarOpen;
            sidebar.classList.toggle('open', AppState.sidebarOpen);
        }
    },
    
    toggleTheme: () => {
        AppState.theme = AppState.theme === 'dark' ? 'light' : 'dark';
        document.body.setAttribute('data-color-scheme', AppState.theme);
        
        const icon = document.querySelector('.theme-toggle i');
        if (icon) {
            icon.className = AppState.theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
        }
        
        localStorage.setItem('theme', AppState.theme);
        Utils.showToast(`Switched to ${AppState.theme} mode`);
    },
    
    initializeTheme: () => {
        const savedTheme = localStorage.getItem('theme') || 'dark';
        AppState.theme = savedTheme;
        document.body.setAttribute('data-color-scheme', savedTheme);
        
        const icon = document.querySelector('.theme-toggle i');
        if (icon) {
            icon.className = savedTheme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
        }
    }
};

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM loaded, initializing app...');
    UIManager.init();
    
    // Show welcome message
    setTimeout(() => {
        Utils.showToast('Welcome to Smart Event Scheduler!', 'info');
    }, 1000);
    
    // Simulate AI suggestions after a delay
    setTimeout(() => {
        AIAssistant.checkForConflicts();
    }, 3000);
});