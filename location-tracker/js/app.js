class LocationTracker {
    constructor() {
        this.contacts = JSON.parse(localStorage.getItem('locationContacts')) || [];
        this.locationHistory = JSON.parse(localStorage.getItem('locationHistory')) || [];
        this.map = null;
        this.markers = new Map();
        this.currentLocation = null;
        
        this.initializeApp();
        this.bindEvents();
    }

    initializeApp() {
        this.renderContacts();
        this.renderLocationHistory();
        this.initializeMap();
        this.updateLocationDisplay();
    }

    bindEvents() {
        // Add contact form
        document.getElementById('addContactForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addContact();
        });

        // Current location button
        document.getElementById('getCurrentLocation').addEventListener('click', () => {
            this.getCurrentLocation();
        });

        // Share location button
        document.getElementById('shareLocation').addEventListener('click', () => {
            this.shareCurrentLocation();
        });

        // Clear history button
        document.getElementById('clearHistory').addEventListener('click', () => {
            this.clearHistory();
        });

        // Export data button
        document.getElementById('exportData').addEventListener('click', () => {
            this.exportData();
        });

        // Modal close
        document.querySelector('.close').addEventListener('click', () => {
            this.closeModal();
        });

        // Click outside modal to close
        document.getElementById('locationModal').addEventListener('click', (e) => {
            if (e.target.id === 'locationModal') {
                this.closeModal();
            }
        });
    }

    // Contact Management
    addContact() {
        const name = document.getElementById('contactName').value.trim();
        const mobile = document.getElementById('mobileNumber').value.trim();

        if (!name || !mobile) {
            this.showNotification('Please fill in all fields', 'error');
            return;
        }

        if (!this.validateMobileNumber(mobile)) {
            this.showNotification('Please enter a valid mobile number', 'error');
            return;
        }

        // Check if contact already exists
        if (this.contacts.some(contact => contact.mobile === mobile)) {
            this.showNotification('Contact with this mobile number already exists', 'error');
            return;
        }

        const contact = {
            id: Date.now().toString(),
            name: name,
            mobile: mobile,
            addedAt: new Date().toISOString(),
            lastLocation: null,
            locationHistory: []
        };

        this.contacts.push(contact);
        this.saveContacts();
        this.renderContacts();
        this.clearContactForm();
        this.showNotification('Contact added successfully!', 'success');
    }

    validateMobileNumber(mobile) {
        // Basic mobile number validation
        const mobilePattern = /^[\+]?[1-9][\d]{0,15}$/;
        return mobilePattern.test(mobile.replace(/[\s\-\(\)]/g, ''));
    }

    removeContact(contactId) {
        if (confirm('Are you sure you want to remove this contact?')) {
            this.contacts = this.contacts.filter(contact => contact.id !== contactId);
            this.markers.delete(contactId);
            this.saveContacts();
            this.renderContacts();
            this.showNotification('Contact removed successfully!', 'success');
        }
    }

    clearContactForm() {
        document.getElementById('contactName').value = '';
        document.getElementById('mobileNumber').value = '';
    }

    // Location Management
    getCurrentLocation() {
        const btn = document.getElementById('getCurrentLocation');
        const originalText = btn.innerHTML;
        btn.innerHTML = '<span class="loading"></span> Getting Location...';
        btn.disabled = true;

        if (!navigator.geolocation) {
            this.showNotification('Geolocation is not supported by this browser', 'error');
            btn.innerHTML = originalText;
            btn.disabled = false;
            return;
        }

        const options = {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 60000
        };

        navigator.geolocation.getCurrentPosition(
            (position) => {
                this.currentLocation = {
                    latitude: position.coords.latitude,
                    longitude: position.coords.longitude,
                    accuracy: position.coords.accuracy,
                    timestamp: new Date().toISOString()
                };

                this.updateLocationDisplay();
                this.addToLocationHistory(this.currentLocation);
                this.updateMapLocation(this.currentLocation);
                
                btn.innerHTML = originalText;
                btn.disabled = false;
                document.getElementById('shareLocation').disabled = false;
                
                this.showNotification('Location retrieved successfully!', 'success');
            },
            (error) => {
                let message = 'Error getting location: ';
                switch (error.code) {
                    case error.PERMISSION_DENIED:
                        message += 'Permission denied';
                        break;
                    case error.POSITION_UNAVAILABLE:
                        message += 'Position unavailable';
                        break;
                    case error.TIMEOUT:
                        message += 'Request timeout';
                        break;
                    default:
                        message += 'Unknown error';
                        break;
                }
                this.showNotification(message, 'error');
                btn.innerHTML = originalText;
                btn.disabled = false;
            },
            options
        );
    }

    shareCurrentLocation() {
        if (!this.currentLocation) {
            this.showNotification('No current location available', 'error');
            return;
        }

        const locationText = `My current location: https://maps.google.com/?q=${this.currentLocation.latitude},${this.currentLocation.longitude}`;
        
        if (navigator.share) {
            navigator.share({
                title: 'My Current Location',
                text: locationText,
                url: `https://maps.google.com/?q=${this.currentLocation.latitude},${this.currentLocation.longitude}`
            }).catch(() => {
                this.fallbackShare(locationText);
            });
        } else {
            this.fallbackShare(locationText);
        }
    }

    fallbackShare(text) {
        if (navigator.clipboard) {
            navigator.clipboard.writeText(text).then(() => {
                this.showNotification('Location copied to clipboard!', 'success');
            }).catch(() => {
                this.showLocationModal(text);
            });
        } else {
            this.showLocationModal(text);
        }
    }

    showLocationModal(text) {
        const modal = document.getElementById('locationModal');
        const content = document.getElementById('modalContent');
        content.innerHTML = `
            <p><strong>Share this location:</strong></p>
            <textarea readonly style="width: 100%; height: 100px; margin: 10px 0; padding: 10px; border: 1px solid #ddd; border-radius: 4px;">${text}</textarea>
            <button class="btn btn-primary" onclick="document.execCommand('copy'); this.textContent = 'Copied!';">Copy to Clipboard</button>
        `;
        modal.style.display = 'block';
    }

    updateLocationDisplay() {
        const locationInfo = document.getElementById('currentLocationInfo');
        
        if (!this.currentLocation) {
            locationInfo.innerHTML = '<p>No location data available. Click "Get My Location" to retrieve your current position.</p>';
            return;
        }

        const timestamp = new Date(this.currentLocation.timestamp);
        locationInfo.innerHTML = `
            <p><strong>Latitude:</strong> ${this.currentLocation.latitude.toFixed(6)}</p>
            <p><strong>Longitude:</strong> ${this.currentLocation.longitude.toFixed(6)}</p>
            <p><strong>Accuracy:</strong> ${Math.round(this.currentLocation.accuracy)} meters</p>
            <p><strong>Last Updated:</strong> ${timestamp.toLocaleString()}</p>
            <p><strong>Google Maps:</strong> <a href="https://maps.google.com/?q=${this.currentLocation.latitude},${this.currentLocation.longitude}" target="_blank">View on Map</a></p>
        `;
    }

    addToLocationHistory(location) {
        const historyItem = {
            id: Date.now().toString(),
            latitude: location.latitude,
            longitude: location.longitude,
            accuracy: location.accuracy,
            timestamp: location.timestamp,
            address: null // Could be enhanced with reverse geocoding
        };

        this.locationHistory.unshift(historyItem);
        
        // Keep only last 50 entries
        if (this.locationHistory.length > 50) {
            this.locationHistory = this.locationHistory.slice(0, 50);
        }

        this.saveLocationHistory();
        this.renderLocationHistory();
    }

    // Map Management
    initializeMap() {
        try {
            this.map = L.map('map').setView([40.7128, -74.0060], 13); // Default to NYC

            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                attribution: '© OpenStreetMap contributors'
            }).addTo(this.map);

            // Add click event to map
            this.map.on('click', (e) => {
                const { lat, lng } = e.latlng;
                this.showLocationDetails(lat, lng, 'Map Click');
            });

        } catch (error) {
            console.error('Error initializing map:', error);
            document.querySelector('.map-container').innerHTML = '<p>Map could not be loaded. Please check your internet connection.</p>';
        }
    }

    updateMapLocation(location) {
        if (!this.map) return;

        const { latitude, longitude } = location;
        
        // Center map on location
        this.map.setView([latitude, longitude], 15);

        // Remove existing current location marker
        if (this.markers.has('current')) {
            this.map.removeLayer(this.markers.get('current'));
        }

        // Add new marker
        const marker = L.marker([latitude, longitude])
            .addTo(this.map)
            .bindPopup(`
                <strong>Your Current Location</strong><br>
                Lat: ${latitude.toFixed(6)}<br>
                Lng: ${longitude.toFixed(6)}<br>
                Accuracy: ${Math.round(location.accuracy)}m
            `);

        this.markers.set('current', marker);
    }

    showLocationDetails(lat, lng, title = 'Location') {
        const modal = document.getElementById('locationModal');
        const content = document.getElementById('modalContent');
        
        content.innerHTML = `
            <h4>${title}</h4>
            <p><strong>Latitude:</strong> ${lat.toFixed(6)}</p>
            <p><strong>Longitude:</strong> ${lng.toFixed(6)}</p>
            <p><strong>Google Maps:</strong> <a href="https://maps.google.com/?q=${lat},${lng}" target="_blank">View on Google Maps</a></p>
            <button class="btn btn-primary" onclick="navigator.clipboard.writeText('${lat},${lng}').then(() => this.textContent = 'Coordinates Copied!')">Copy Coordinates</button>
        `;
        
        modal.style.display = 'block';
    }

    // Rendering Methods
    renderContacts() {
        const contactsList = document.getElementById('contactsList');
        
        if (this.contacts.length === 0) {
            contactsList.innerHTML = `
                <div class="empty-state">
                    <div class="empty-state-icon">👥</div>
                    <p>No contacts added yet.</p>
                    <p>Add a contact above to start tracking locations.</p>
                </div>
            `;
            return;
        }

        contactsList.innerHTML = this.contacts.map(contact => `
            <div class="contact-card" data-contact-id="${contact.id}">
                <div class="contact-header">
                    <div class="contact-name">${contact.name}</div>
                    <div class="contact-number">${contact.mobile}</div>
                </div>
                <div class="contact-actions">
                    <button class="btn btn-secondary btn-small" onclick="locationTracker.simulateLocation('${contact.id}')">📍 Simulate Location</button>
                    <button class="btn btn-info btn-small" onclick="locationTracker.viewContactHistory('${contact.id}')">📊 View History</button>
                    <button class="btn btn-danger btn-small" onclick="locationTracker.removeContact('${contact.id}')">🗑️ Remove</button>
                </div>
            </div>
        `).join('');
    }

    renderLocationHistory() {
        const historyList = document.getElementById('locationHistory');
        
        if (this.locationHistory.length === 0) {
            historyList.innerHTML = `
                <div class="empty-state">
                    <div class="empty-state-icon">📍</div>
                    <p>No location history available.</p>
                    <p>Get your location to start building history.</p>
                </div>
            `;
            return;
        }

        historyList.innerHTML = this.locationHistory.map(item => {
            const timestamp = new Date(item.timestamp);
            return `
                <div class="history-item" onclick="locationTracker.showLocationDetails(${item.latitude}, ${item.longitude}, 'History Location')">
                    <div class="history-timestamp">${timestamp.toLocaleString()}</div>
                    <div class="history-location">
                        📍 ${item.latitude.toFixed(6)}, ${item.longitude.toFixed(6)}
                        (±${Math.round(item.accuracy)}m)
                    </div>
                </div>
            `;
        }).join('');
    }

    // Utility Methods
    simulateLocation(contactId) {
        const contact = this.contacts.find(c => c.id === contactId);
        if (!contact) return;

        // Generate random location around NYC for demonstration
        const baseLat = 40.7128;
        const baseLng = -74.0060;
        const randomLat = baseLat + (Math.random() - 0.5) * 0.1;
        const randomLng = baseLng + (Math.random() - 0.5) * 0.1;

        const simulatedLocation = {
            latitude: randomLat,
            longitude: randomLng,
            accuracy: Math.floor(Math.random() * 50) + 10,
            timestamp: new Date().toISOString(),
            contactId: contactId,
            contactName: contact.name
        };

        // Add marker to map
        if (this.map) {
            const marker = L.marker([randomLat, randomLng])
                .addTo(this.map)
                .bindPopup(`
                    <strong>${contact.name}</strong><br>
                    ${contact.mobile}<br>
                    Lat: ${randomLat.toFixed(6)}<br>
                    Lng: ${randomLng.toFixed(6)}
                `);
            
            this.markers.set(contactId, marker);
        }

        // Update contact's last location
        contact.lastLocation = simulatedLocation;
        if (!contact.locationHistory) contact.locationHistory = [];
        contact.locationHistory.unshift(simulatedLocation);

        // Keep only last 20 locations per contact
        if (contact.locationHistory.length > 20) {
            contact.locationHistory = contact.locationHistory.slice(0, 20);
        }

        this.saveContacts();
        this.showNotification(`Simulated location for ${contact.name}`, 'info');
    }

    viewContactHistory(contactId) {
        const contact = this.contacts.find(c => c.id === contactId);
        if (!contact) return;

        const modal = document.getElementById('locationModal');
        const content = document.getElementById('modalContent');
        
        const history = contact.locationHistory || [];
        
        content.innerHTML = `
            <h4>Location History - ${contact.name}</h4>
            <p><strong>Mobile:</strong> ${contact.mobile}</p>
            ${history.length === 0 ? 
                '<p>No location history available for this contact.</p>' :
                `<div style="max-height: 300px; overflow-y: auto;">
                    ${history.map(item => `
                        <div style="padding: 10px; margin: 5px 0; background: #f7fafc; border-radius: 4px; cursor: pointer;" 
                             onclick="locationTracker.showLocationOnMap(${item.latitude}, ${item.longitude})">
                            <strong>${new Date(item.timestamp).toLocaleString()}</strong><br>
                            📍 ${item.latitude.toFixed(6)}, ${item.longitude.toFixed(6)} (±${Math.round(item.accuracy)}m)
                        </div>
                    `).join('')}
                </div>`
            }
        `;
        
        modal.style.display = 'block';
    }

    showLocationOnMap(lat, lng) {
        if (this.map) {
            this.map.setView([lat, lng], 16);
        }
        this.closeModal();
    }

    clearHistory() {
        if (confirm('Are you sure you want to clear all location history?')) {
            this.locationHistory = [];
            this.saveLocationHistory();
            this.renderLocationHistory();
            this.showNotification('Location history cleared!', 'success');
        }
    }

    exportData() {
        const data = {
            contacts: this.contacts,
            locationHistory: this.locationHistory,
            exportDate: new Date().toISOString(),
            version: '1.0'
        };

        const blob = new Blob([JSON.stringify(data, null, 2)], {
            type: 'application/json'
        });

        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `location-tracker-data-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        this.showNotification('Data exported successfully!', 'success');
    }

    closeModal() {
        document.getElementById('locationModal').style.display = 'none';
    }

    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease forwards';
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }, 3000);
    }

    // Storage Methods
    saveContacts() {
        localStorage.setItem('locationContacts', JSON.stringify(this.contacts));
    }

    saveLocationHistory() {
        localStorage.setItem('locationHistory', JSON.stringify(this.locationHistory));
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.locationTracker = new LocationTracker();
});

// Add CSS animation for notification slide out
const style = document.createElement('style');
style.textContent = `
    @keyframes slideOutRight {
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);
