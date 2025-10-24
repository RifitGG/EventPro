CREATE DATABASE IF NOT EXISTS event_management;
USE event_management;

CREATE TABLE events (
    id INT AUTO_INCREMENT PRIMARY KEY,
    client_name VARCHAR(100) NOT NULL,
    client_email VARCHAR(100) NOT NULL,
    client_phone VARCHAR(20) NOT NULL,
    event_type VARCHAR(50) NOT NULL,
    event_date DATE NOT NULL,
    event_time TIME NOT NULL,
    guests_count INT NOT NULL,
    location VARCHAR(200) NOT NULL,
    budget DECIMAL(10, 2) NOT NULL,
    special_requests TEXT,
    status VARCHAR(20) DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE team_members (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    role VARCHAR(50) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    available BOOLEAN DEFAULT TRUE
);

CREATE TABLE assignments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    event_id INT NOT NULL,
    team_member_id INT NOT NULL,
    assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (event_id) REFERENCES events(id),
    FOREIGN KEY (team_member_id) REFERENCES team_members(id)
);

INSERT INTO team_members (name, role, phone) VALUES
('Иван Петров', 'Координатор', '+7-900-123-4567'),
('Мария Сидорова', 'Декоратор', '+7-900-234-5678'),
('Алексей Смирнов', 'Техник', '+7-900-345-6789'),
('Ольга Кузнецова', 'Кейтеринг', '+7-900-456-7890');
