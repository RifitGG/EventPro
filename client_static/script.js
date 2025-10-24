let currentStep = 1;
const totalSteps = 3;

document.addEventListener('DOMContentLoaded', function() {
    showStep(currentStep);
    
    
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    const submitBtn = document.getElementById('submitBtn');
    
    if (prevBtn) {
        prevBtn.addEventListener('click', () => changeStep(-1));
    }
    
    if (nextBtn) {
        nextBtn.addEventListener('click', () => changeStep(1));
    }
    
    if (submitBtn) {
        submitBtn.addEventListener('click', submitForm);
    }
    
    
    const form = document.getElementById('bookingForm');
    if (form) {
        form.addEventListener('change', updateSummary);
        form.addEventListener('input', updateSummary);
    }
    
    
    const dateInput = document.querySelector('input[name="date"]');
    if (dateInput) {
        const today = new Date().toISOString().split('T')[0];
        dateInput.min = today;
    }
});

function showStep(step) {
    const steps = document.querySelectorAll('.form-step');
    const progressSteps = document.querySelectorAll('.progress-step');
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    const submitBtn = document.getElementById('submitBtn');
    
    
    steps.forEach(s => s.classList.remove('active'));
    
    
    if (steps[step - 1]) {
        steps[step - 1].classList.add('active');
    }
    
    
    progressSteps.forEach((ps, index) => {
        ps.classList.remove('active', 'completed');
        if (index + 1 < step) {
            ps.classList.add('completed');
        } else if (index + 1 === step) {
            ps.classList.add('active');
        }
    });
    
    
    if (prevBtn) {
        prevBtn.style.display = step === 1 ? 'none' : 'block';
    }
    
    if (nextBtn) {
        nextBtn.style.display = step === totalSteps ? 'none' : 'block';
    }
    
    if (submitBtn) {
        submitBtn.style.display = step === totalSteps ? 'block' : 'none';
    }
    
    
    if (step === totalSteps) {
        updateSummary();
    }
}

function changeStep(direction) {
    
    if (direction === 1 && !validateStep(currentStep)) {
        return;
    }
    
    const newStep = currentStep + direction;
    
    if (newStep >= 1 && newStep <= totalSteps) {
        currentStep = newStep;
        showStep(currentStep);
    }
}

function validateStep(step) {
    const steps = document.querySelectorAll('.form-step');
    const currentStepElement = steps[step - 1];
    
    if (!currentStepElement) return true;
    
    const inputs = currentStepElement.querySelectorAll('input[required], select[required], textarea[required]');
    let isValid = true;
    
    inputs.forEach(input => {
        if (!input.value.trim()) {
            input.style.borderColor = '#dc3545';
            isValid = false;
            
            setTimeout(() => {
                input.style.borderColor = '';
            }, 2000);
        } else {
            input.style.borderColor = '';
        }
    });
    
    if (!isValid) {
        showMessage('Пожалуйста, заполните все обязательные поля', 'error');
        setTimeout(() => hideMessage(), 3000);
    }
    
    return isValid;
}

function updateSummary() {
    const summaryContent = document.getElementById('summaryContent');
    if (!summaryContent) return;
    
    const name = document.querySelector('input[name="name"]')?.value || '';
    const email = document.querySelector('input[name="email"]')?.value || '';
    const phone = document.querySelector('input[name="phone"]')?.value || '';
    const eventType = document.querySelector('select[name="event_type"]')?.value || '';
    const eventDate = document.querySelector('input[name="date"]')?.value || '';
    const eventTime = document.querySelector('input[name="time"]')?.value || '';
    const guests = document.querySelector('input[name="guests"]')?.value || '';
    const budget = document.querySelector('input[name="budget"]')?.value || '';
    const location = document.querySelector('input[name="location"]')?.value || '';
    
   
    const services = [];
    const serviceCheckboxes = document.querySelectorAll('.checkbox-group input[type="checkbox"]:checked');
    serviceCheckboxes.forEach(cb => {
        const label = cb.closest('.checkbox-label');
        if (label) {
            services.push(label.textContent.trim());
        }
    });
    
    const eventTypes = {
        'wedding': 'Свадьба',
        'birthday': 'День рождения',
        'corporate': 'Корпоратив',
        'conference': 'Конференция',
        'exhibition': 'Выставка',
        'party': 'Вечеринка',
        'other': 'Другое'
    };
    
    const summary = [
        { label: 'Имя', value: name },
        { label: 'Email', value: email },
        { label: 'Телефон', value: phone },
        { label: 'Тип мероприятия', value: eventTypes[eventType] || eventType },
        { label: 'Дата', value: eventDate },
        { label: 'Время', value: eventTime },
        { label: 'Количество гостей', value: guests },
        { label: 'Бюджет', value: budget ? `${budget} ₽` : '' },
        { label: 'Место проведения', value: location },
        { label: 'Дополнительные услуги', value: services.length > 0 ? services.join(', ') : 'Не выбраны' }
    ];
    
    summaryContent.innerHTML = summary.map(item => {
        if (!item.value) return '';
        return `
            <div class="summary-item">
                <span class="summary-label">${item.label}:</span>
                <span class="summary-value">${item.value}</span>
            </div>
        `;
    }).join('');
}

function submitForm(e) {
    e.preventDefault();
    
    if (!validateStep(totalSteps)) {
        return;
    }
    
    const form = document.getElementById('bookingForm');
    const formData = new FormData(form);
    
    
    const services = [];
    const serviceCheckboxes = document.querySelectorAll('.checkbox-group input[type="checkbox"]:checked');
    serviceCheckboxes.forEach(cb => {
        services.push(cb.value);
    });
    
    const data = {
        client_name: formData.get('name'),
        client_email: formData.get('email'),
        client_phone: formData.get('phone'),
        event_type: formData.get('event_type'),
        event_date: formData.get('date'),
        event_time: formData.get('time'),
        guests_count: parseInt(formData.get('guests')),
        budget: parseFloat(formData.get('budget')),
        location: formData.get('location'),
        services: services.join(', '),
        status: 'pending'
    };
    
    fetch('/api/book', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
    })
    .then(response => response.json())
    .then(result => {
        if (result.success) {
            showMessage('Ваша заявка успешно отправлена! Мы свяжемся с вами в ближайшее время.', 'success');
            setTimeout(() => {
                form.reset();
                currentStep = 1;
                showStep(currentStep);
                hideMessage();
            }, 3000);
        } else {
            showMessage('Ошибка при отправке заявки: ' + (result.error || 'Неизвестная ошибка'), 'error');
        }
    })
    .catch(error => {
        console.error('Ошибка:', error);
        showMessage('Произошла ошибка при отправке формы. Попробуйте позже.', 'error');
    });
}

function showMessage(text, type) {
    const message = document.getElementById('message');
    if (message) {
        message.textContent = text;
        message.className = `message ${type}`;
    }
}

function hideMessage() {
    const message = document.getElementById('message');
    if (message) {
        message.style.display = 'none';
        message.className = 'message';
    }
}
